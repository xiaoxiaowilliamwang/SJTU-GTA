"""Test fitted two-wheeler clearances against the built near and distant meshes.
Run in the project root after environment export and web/prepare.py.
"""
from pathlib import Path
import json, pickle, sys
import shapely as S
from shapely.affinity import affine_transform
import numpy as np
from math import cos, sin

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import cyclecourts12 as court
import cars12, parking12

def east_approach(data):
    """Protect the full surveyed forecourt, including the area outside the yellow box."""
    source=json.loads((ROOT/'gis/campus.json').read_text())
    def find(doc,kind):
        areas=[a for a in doc['areas'] if a['id']==parking12.EAST]
        assert len(areas)==1 and areas[0]['kind']==kind,('东上院',parking12.EAST,kind)
        area=areas[0]
        if kind=='square':
            tags=area.get('tags',{})
            assert tags.get('parking')=='no' and tags.get('amenity')!='parking'
        shape=S.Polygon(area['points'],area.get('holes'))
        assert shape.is_valid and shape.area>0,('东上院',kind,'invalid polygon')
        return shape
    original=find(source,'parking')
    assert original.equals(find(data,'square')),'东上院 forecourt boundary differs from GIS'
    return original

def run():
    data=json.loads((ROOT/'web/data.js').read_text().split('=',1)[1].strip().rstrip(';'))
    nav=json.loads((ROOT/'gis/navigation.json').read_text())
    with (ROOT/'build/environment.pkl').open('rb') as f:
        models,instances=pickle.load(f)
    poses=json.loads((ROOT/'build/instances.json').read_text())
    east=east_approach(data)
    S.prepare(east)
    cars=0
    expected={(k,tuple(p)) for k,p in court.layout()}
    bodies=[]
    kinds=set(court.KINDS.values())
    total=sum(len(poses[k]) for k in kinds)
    for k,transforms,lod in instances:
        car=k.startswith(cars12.PREFIX)
        if k not in kinds and not car:continue
        assert np.allclose(transforms,poses[k],atol=.00015,rtol=0),k
        meshes=[k,k+'_lod'] if lod else [k]
        verts=np.vstack([models[m][0] for m in meshes])
        assert np.isfinite(verts).all() and abs(verts[:,2].min())<.001,k
        shape=S.MultiPoint(verts[:,:2]).convex_hull
        if not car:assert shape.hausdorff_distance(court.outline(k))<.0001,k
        for pose in poses[k]:
            x,y,z,a,s=pose
            c,d=s*cos(a),s*sin(a)
            body=affine_transform(shape,[c,-d,d,c,x,y])
            assert not east.intersects(body),('东上院 vehicle footprint',k,pose)
            if car:
                cars+=1
                continue
            bodies.append(body)
            expected.discard((k,tuple(pose)))
    assert cars==sum(len(v) for k,v in poses.items() if k.startswith(cars12.PREFIX)) and cars
    assert not expected and len(bodies)==total and total
    tree=S.STRtree(bodies)
    a,b=tree.query(bodies,predicate='intersects')
    assert not (a!=b).any(),('overlapping pairs',list(zip(a[a<b],b[a<b]))[:5])
    def check(name,targets,gap=0):
        shapes=list(targets)
        a,b=tree.query(shapes,predicate='dwithin',distance=gap)
        assert not len(b),(name,[(j,bodies[i].centroid.wkt) for j,i in zip(a[:3],b[:3])])
        return len(shapes)
    check('road',(S.LineString(r['points']).buffer(.5*r['width']) for r in data['roads'] if len(r['points'])>1))
    check('water',(S.Polygon(a['points']).buffer(0) for a in data['areas'] if a['kind']=='water'))
    check('trunk',(S.Point(p[:2]) for k,v in poses.items() if k.startswith('tree_') for p in v),.215)
    check('wall',(S.Polygon(b['points'],b.get('holes')).buffer(0) for b in data['buildings']))
    check('door',(S.Point(b[k][:2]) for b in data['buildings'] for k in ('entry','walkDoor') if b.get(k)),.3)
    nodes=nav['nodes']
    links=check('route',(S.LineString([nodes[a],nodes[b]]) for a,b,*_ in nav['links']),.30)
    views=[v.get('pose') if isinstance(v,dict) else v for k,group in data.items()
           if k.startswith(('views','streetViews')) for v in group.values()]
    n=check('view',(S.Point(v[:2]) for v in views if v),.35)
    print({'two_wheelers':total,'surveyed_groups_instances':len(court.layout()),
           'navigation_links':links,'web_views':n,'intersections':0,
           'east_approach_vehicles_checked':cars+total,'east_approach_intersections':0})

if __name__=='__main__':
    run()
