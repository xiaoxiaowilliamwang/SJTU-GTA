"""Check the project's rebuilt surface parking, without any study imagery.

From the project directory, run python qa/check_parking12.py after generating
buildings, environment and web/data.js. All input files are local project
outputs. Nothing is written. The optional input paths support isolated builds.
"""
from argparse import ArgumentParser
from collections import Counter
from pathlib import Path
import json
import pickle
import sys

import numpy as np
import shapely as S
from shapely import LineString, Point, Polygon, STRtree

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import cars12
import parking12


def require(ok,message):
    if not ok:raise ValueError(message)


def options():
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('--environment',type=Path,default=ROOT/'build/environment.pkl')
    ap.add_argument('--buildings',type=Path,default=ROOT/'build/buildings.pkl')
    ap.add_argument('--instances',type=Path,default=ROOT/'build/instances.json')
    ap.add_argument('--web',type=Path,default=ROOT/'web/data.js')
    ap.add_argument('--extra-views',type=Path,
                    help='Optional camera JSON of {name: [east,north,yaw,pitch,fov]}')
    return ap.parse_args()


def mesh_tests(objects,instances,poses):
    processed=set()
    for name,transforms,has_lod in instances:
        if not name.startswith(cars12.PREFIX):continue
        require(has_lod,f'{name} has no simplified mesh')
        require(np.allclose(transforms,poses[name],atol=.00015,rtol=0),
                f'{name} transforms disagree with the saved poses')
        footprint=Polygon(cars12.footprint(name))
        require(footprint.is_valid,f'{name} has an invalid collision outline')
        processed.add(name)
        for key in (name,name+'_lod'):
            v,faces=objects[key]
            require(np.isfinite(v).all(),f'{key} contains non-finite coordinates')
            require(abs(v[:,2].min())<.0003,f'{key} has no tyre at ground level')
            require(S.contains_xy(footprint.buffer(.0005),v[:,0],v[:,1]).all(),
                    f'{key} extends outside its collision outline')
            for m,f in faces.items():
                tri=v[f]
                n=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
                require(np.all(np.linalg.norm(n,axis=1)>1e-8),f'{key}/{m} has degenerate triangles')
    require(processed==set(poses),'One or more parked models are missing from the scene')
    return len(processed)


def clearance(data,index,shapes,extra_views=None):
    distances={}
    def record(group,items,minimum):
        values=[(shapes[index.nearest(g)].distance(g)-radius,key) for key,g,radius in items]
        if not values:return
        d,key=min(values)
        require(d>=minimum,f'{group} {key}: only {d:.3f} m clear')
        distances[group]=round(d,3)
    record('road_edge',((q['id'],LineString(q['points']),q['width']*.5)
                        for q in data['roads'] if len(q['points'])>1),.28)
    record('door',((b['id'],Point(b[k][:2]),0.)
                   for b in data['buildings'] for k in ('entry','walkDoor') if b.get(k)),.30)
    record('bike_area',((a['id'],Polygon(a['points']).buffer(0),0.)
                        for a in data['areas'] if a['kind']=='bike_parking'),.05)
    views={}
    if extra_views is not None:
        data={**data,'viewsExtra':json.loads(extra_views.read_text())}
    for key in [k for k in data if k.startswith(('views','streetViews'))]:
        for name,entry in data.get(key,{}).items():
            v=entry.get('pose') if isinstance(entry,dict) else entry
            if v:views[key+'/'+name]=v[:3]
    import cameras,wucourt12
    views['Wu Hall west court']=wucourt12.VIEW[:3]
    for name,eye,target,_ in cameras.shots:
        if eye[2]<=5.1:
            t=np.arctan2(target[0]-eye[0],target[1]-eye[1])
            views['shot/'+name]=[*eye[:2],t]
    record('view',((k,Point(v[:2]),0.) for k,v in views.items()),.65)
    # The first part of the look direction must also be unobstructed.
    def ray(x,y,t):
        return LineString([(x,y),(x+5.2*np.sin(t),y+5.2*np.cos(t))])
    record('view_forward_5m',((k,ray(*v),0.) for k,v in views.items() if len(v)==3),.65)
    # Check the same inflated footprints used by web/prepare.py, one
    # complete segment at a time (a clear endpoint alone is insufficient).
    nav=data['navigation'];nodes=nav['nodes'];links=nav['links']
    segments=S.linestrings(np.asarray([[nodes[a][:2],nodes[b][:2]] for a,b,*_ in links]))
    hits=index.query(segments,predicate='dwithin',distance=.26)
    require(not hits.size,f'blocked route segments {hits[0,:8]}')
    return distances,len(links),len(views)


def check_ground(shapes,index,vehicles,environment,buildings,instances):
    # Require a walkable face at tyre height below the entire footprint,
    # not just a single ray under its centre. Conservatively count solids
    # in the occupied vertical band, retaining projected vertical faces.
    assets={s for key,_,_ in instances for s in (key,key+'_lod')}
    base=np.asarray([p[2] for name,p in vehicles])
    top=np.asarray([z+float(environment[name][0][:,2].max())*p[4]
                    for (name,p),z in zip(vehicles,base)])
    floors=[[] for _ in shapes];conflicts=[]
    for objects in (environment,buildings):
        for key,(v,groups) in objects.items():
            if key in assets or not len(v):continue
            if v[:,2].min()>top.max() or v[:,2].max()<base.min()-.002:continue
            bounds=S.box(*v[:,:2].min(0),*v[:,:2].max(0))
            if not index.query(bounds,predicate='intersects').size:continue
            for material,faces in groups.items():
                tri=v[faces]
                tri=tri[(tri[:,:,2].max(1)>=base.min()-.002)&(tri[:,:,2].min(1)<=top.max())]
                if not len(tri):continue
                screen=S.polygons(tri[:,:,:2])
                invalid=~S.is_valid(screen)
                screen[invalid]=S.convex_hull(screen[invalid])
                rows,cars=index.query(screen,predicate='intersects')
                for j,i in zip(rows,cars):
                    lo=tri[j,:,2].min();hi=tri[j,:,2].max()
                    if lo<top[i] and hi>base[i]+.11:
                        conflicts.append((key,material,int(i)))
                    if lo>=base[i]-.002 and hi<=base[i]+.002 and screen[j].area>0:
                        floors[i].append(screen[j])
    missing=[round(shape.difference(S.union_all(p)).area,5) for shape,p in zip(shapes,floors)]
    require(max(missing)<.003,f'vehicle {int(np.argmax(missing))} lacks {max(missing)} m² of supporting ground')
    require(not conflicts,f'static contact {Counter(conflicts).most_common(6)}')
    return max(missing)


def check_instances(shapes,index,environment,instances):
    # Exclude above-roof tree crowns. Intersect only nearby individual
    # faces, avoiding spurious overlaps caused by enclosing each tree in a box.
    contacts=[]
    for name,poses,_ in instances:
        if name.startswith(cars12.PREFIX) or not len(poses):continue
        v,groups=environment[name]
        if not len(v):continue
        r=np.linalg.norm(v[:,:2],axis=1).max()
        near,cars=index.query(S.points(poses[:,:2]),predicate='dwithin',distance=r*poses[:,4]+.015)
        if not len(near):continue
        faces=np.vstack(list(groups.values()))
        tri=v[faces]
        for j,i in zip(near,cars):
            x,y,z,a,scale=poses[j]
            zmin=tri[:,:,2].min(1)*scale+z
            zmax=tri[:,:,2].max(1)*scale+z
            p=tri[(zmin<1.86)&(zmax>.17),:,:2]
            if not len(p):continue
            c,s=np.cos(a)*scale,np.sin(a)*scale
            world=p@np.asarray([[c,s],[-s,c]])+[x,y]
            xy=S.convex_hull(S.polygons(world))
            if S.intersects(xy,shapes[i]).any():contacts.append((name,int(j),int(i)))
    require(not contacts,f'instance contact {contacts[:8]}')


def check_lining(environment,buildings,instances):
    """Catch markings floating above the floor or buried below an apron."""
    paint={parking12.WHITE,parking12.YELLOW}
    templates={s for key,_,_ in instances for s in (key,key+'_lod')}
    groups=[]
    for name,(v,fs) in environment.items():
        if name in templates:continue
        for m in paint.intersection(fs):
            t=v[fs[m]]
            height=t[:,:,2].mean(1).round(5)
            for h in np.unique(height):
                ink=S.union_all(S.polygons(t[height==h,:,:2]))
                if ink.area>.001:groups.append((name,h,ink))
    require(groups,'No surface parking markings found')
    index=STRtree([p for _,_,p in groups])
    below=[[] for _ in groups];above=[[] for _ in groups]
    for objects in (environment,buildings):
        for name,(v,fs) in objects.items():
            if name in templates or not len(v):continue
            bounds=S.box(*v[:,:2].min(0),*v[:,:2].max(0))
            targets=index.query(bounds,predicate='intersects')
            if not len(targets):continue
            for m,faces in fs.items():
                if m in paint:continue
                t=v[faces]
                z=t[:,:,2]
                t=t[(z.min(1)>-.072)&(z.max(1)<.85)&(np.ptp(z,axis=1)<.004)]
                if not len(t):continue
                xy=S.polygons(t[:,:,:2]);h=t[:,:,2].mean(1)
                for i in targets:
                    _,level,area=groups[i]
                    for mask,store in (((h<=level-.0002)&(h>level-.035),below),
                                       (h>level+.0002,above)):
                        candidates=xy[mask]
                        store[i].extend(candidates[S.intersects(candidates,area)])
    coverage=[]
    for (name,z,ink),floor,cover in zip(groups,below,above):
        free=ink.difference(S.union_all(floor)).area
        blocked=ink.intersection(S.union_all(cover)).area
        require(free<.002,f'{name}: {free:.4f} m² of floating markings')
        # Allow the painted end to terminate just underneath a kerb.
        require(blocked<ink.area*.03,f'{name}: {blocked:.4f} m² hidden by raised geometry')
        coverage.append(1.-blocked/ink.area)
    return len(groups),round(100*min(coverage),2)


def main(args):
    with args.buildings.open('rb') as f:buildings,_=pickle.load(f)
    with args.environment.open('rb') as f:environment,instances=pickle.load(f)
    raw=json.loads(args.instances.read_text())
    poses={name:p for name,p in raw.items() if name.startswith(cars12.PREFIX) and p}
    vehicles=[(name,p) for name,ps in poses.items() for p in ps]
    require(vehicles,'No parking instances. Regenerate the environment first.')
    cars=[Polygon(parking12.outline(name,p)) for name,p in vehicles]
    require(S.is_valid(cars).all(),'Invalid world-space car polygon')
    templates=mesh_tests(environment,instances,poses)
    index=STRtree(cars)
    nearest=index.nearest(cars)
    require(len(set(nearest))==len(cars),'Duplicate or overlapping vehicles')
    pairs=index.query(cars,predicate='dwithin',distance=1.)
    mask=pairs[0]<pairs[1]
    left,right=pairs[:,mask]
    gaps=S.distance(index.geometries[left],index.geometries[right])
    if len(gaps):require(gaps.min()>.119,'Two parked bodies are touching')
    web=json.JSONDecoder().raw_decode(args.web.read_text().split('=',1)[1].lstrip())[0]
    clear,links,views=clearance(web,index,cars,args.extra_views)
    missing=check_ground(cars,index,vehicles,environment,buildings,instances)
    check_instances(cars,index,environment,instances)
    lining,shown=check_lining(environment,buildings,instances)
    print(json.dumps({'vehicles':len(cars),'matched_lod_pairs':templates,
                      'clearance_m':clear,'views_checked':views,'route_links_checked':links,
                      'minimum_body_gap_m':round(float(gaps.min()),4) if len(gaps) else '>1',
                      'maximum_unsupported_area_m2':missing,
                      'lining_groups':lining,'minimum_uncovered_marking_percent':shown,
                      'static_intersections':0,'instance_intersections':0},
                     ensure_ascii=False,indent=2))


if __name__=='__main__':
    main(options())
