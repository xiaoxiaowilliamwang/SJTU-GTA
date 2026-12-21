"""Build an offline routing graph from the cleaned, metric OSM features.

Retain shared OSM way vertices, never connect overpasses by planar intersection.
Flag obstacles using the same ground footprints as the walk collision system.
"""
from pathlib import Path
from math import ceil,dist
import json
from collections import defaultdict,Counter
from shapely import Polygon, LineString, STRtree

ROOT=Path(__file__).resolve().parents[1]
def dump(x):
    return json.dumps(x,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def compile_network(d):
    # The four covered public passages have a different ground footprint.
    solids=[Polygon(p).buffer(.26) for p in d['site9Solids']+d['site10Solids']]
    for b in d['buildings']:
        if b['id']=='w279309242':continue
        if 'courtFootprints' in b:
            solids.extend(Polygon(r).buffer(.26) for r in b['courtFootprints'])
        else:
            solids.append(Polygon(b.get('exteriorV5',b['points']),b.get('holes') or []).buffer(.26))
    lakes=[Polygon(b.get('exteriorV5',b['points']),b.get('holes') or []).buffer(0)
        for b in d['areas'] if b['kind']=='water' and len(b['points'])>2]
    # Intersections on mapped roadways are allowed to span water where the
    # cartography omits bridge tags, as long as the road mesh itself exists.
    tree=STRtree(solids)
    # Keep cars off the entire East Upper forecourt, even where the old
    # OSM parking outline overlaps a drop-off. The other modes can cross it.
    import parking12
    apron=next(Polygon(a['points']) for a in d['areas'] if a['id']==parking12.EAST)
    car_limits=STRtree([*solids,apron.buffer(.26)])
    ids={}; nodes=[]; edges=[]; skipped=0
    def nid(p):
        k=tuple(p)
        if k not in ids:
            ids[k]=len(nodes)
            nodes.append(p)
        return ids[k]
    for r in d['roads']:
        t=r['tags']
        flags=int(r['walk']) | (2*int(r['bike']))
        if not flags: continue
        direction=t.get('oneway:bicycle',t.get('oneway','yes' if t.get('junction')=='roundabout' else 'no'))
        forward=(flags & 1) if direction=='-1' else flags
        back=(flags & 1) if direction in ('yes','1','true') else flags
        motor=(r['kind'] in ('service','living_street','residential','secondary') and r['width']>=4
               and not any(t.get(k) in ('private','no') for k in ('motorcar','motor_vehicle','vehicle','access')))
        oneway=t.get('oneway','yes' if t.get('junction')=='roundabout' else 'no')
        p=r['points']
        for a,b in zip(p,p[1:]):
            m=max(1,ceil(dist(a,b)/8))
            prev=a
            for j in range(1,m+1):
                q=b if j==m else [round(u+(v-u)*j/m,3) for u,v in zip(a,b)]
                if dist(prev,q)>.01:
                    segment=LineString([prev,q])
                    if tree.query(segment,predicate='intersects').size:
                        skipped+=1
                    else:
                        f,bw=forward,back
                        # Clearance from the road axis, including the .26 m
                        # already allowed in the pedestrian collision mesh.
                        if motor and not car_limits.query(segment,predicate='dwithin',distance=1.04).size:
                            if oneway!='-1':f|=4
                            if oneway not in ('yes','1','true'):bw|=4
                        edges.append([nid(prev),nid(q),f,bw,r['id']])
                prev=q
    # Last metres across the main library plaza, walk only. Join an existing
    # road node. Do not modify OSM or create a bike route up the stairs.
    from math import cos,sin,atan2
    angle=atan2(30.958,80.19)
    def south(x,y):
        return [round(v,3) for v in (257.863+cos(angle)*x-sin(angle)*y,307.323+sin(angle)*x+cos(angle)*y)]
    prev=min((i for i,j,f,r,k in edges if k=='w572409484'),key=lambda i:dist(nodes[i],south(34,-56)))
    for y in [-49,-43,-38,-33,-28,-23,-18,-13,-9,-5,-1]:
        cur=nid(south(34 if y<=-23 else 32,y))
        edges.append([prev,cur,1,1,'library-plaza-estimate'])
        prev=cur
    # Only pedestrians cross the Wenjun Road apron, recessed porch and
    # waterfront terrace. These are estimates, separate from OSM road data.
    from third import world
    road={i for i,j,f,r,k in edges if k=='w130800017'}
    def walk(start,uv):
        prev=start
        for u,v in uv:
            cur=nid(world(u,v))
            edges.append([prev,cur,1,1,'third-apron-estimate'])
            prev=cur
        return prev
    for v,door in [(6.7,31.54),(35.2,26.52),(76,31.08)]:
        at=min(road,key=lambda i:dist(nodes[i],world(49,v)))
        walk(at,[(46,v),(42,v),(37,v),(33,v),(door,v)])
    walk(nid(world(42,6.7)),[(42,v) for v in (13,20,27,35.2,42,48,55,62,69,76)])
    head=next(r for r in d['roads'] if r['id']=='w279307546')['points'][0]
    split=walk(nid(head),[(23.6,-8.45)])
    walk(split,[(29.5,-8.45),(30,-9),(35,-9),(40,-9),(42,-9),(42,-4),(42,1),(42,6.7)])
    lakeside=walk(split,[(23.85,-5),(23.85,-2),(23.85,-.72)])
    walk(lakeside,[(26.5,-.89),(30.4,-.89),(31.58,-.82),(31.54,.56),(31.54,3.55),(31.54,6.7)])
    # Join the two plazas at the nearest existing foot-accessible nodes.
    from site7 import xy
    for road,approach in [
        ('w572408274',[xy(u,v) for u,v in [(-4,-18.1),(-4.25,-14),(-3.79,-10.61),(-2.49,-7.43),(-.75,-5.12),(.5,-3.47),(2.64,-2.03),(5.02,-.09),(8.09,.08),(10.04,-.6),(13.1,-.85)]]),
        ('w539852460',[(-410.3,-188.4),(-412,-186),(-411.1,-181.3),(-410.6,-178.08)])]:
        prev=min({k for i,j,f,b,r in edges if r==road for k in (i,j)},key=lambda k:dist(nodes[k],approach[0]))
        for p in approach:
            cur=nid(list(p));edges.append([prev,cur,1,1,'siyuan-walk-estimate']);prev=cur
    from site8 import connect
    connect(nodes,edges,nid)
    # Keep the flower border free of paths. Approach on foot from the north side of the road.
    from welcome11 import world,CX
    prev=min({k for i,j,f,b,r in edges if r=='w1207226515' for k in (i,j)},key=lambda k:dist(nodes[k],world(CX,87.)[:2]))
    for x,y in [(CX,90.4),(CX,95.3),(CX,99.61)]:
        cur=nid(list(world(x,y)[:2]));edges.append([prev,cur,1,1,'siyuan-flowerbed-estimate']);prev=cur
    from civic10 import connect_clinic
    connect_clinic(nodes,edges,nid)
    import east13
    east13.connect(nodes,edges,nid,tree)
    nav=dict(nodes=nodes,links=edges,
        schema='nodes [east,north] metres; links [from,to,forwardMask,reverseMask,sourceRoadId]. bit 1 walk; bit 2 cycle; bit 4 car.',
        source='© OpenStreetMap contributors, ODbL 1.0',origin=d['origin'],excludedSegments=skipped)
    for kind,mask in [('walk',1),('bike',2),('car',4)]:
        adj=defaultdict(set)
        for i,j,f,r,_ in edges:
            if (f|r)&mask: adj[i].add(j);adj[j].add(i)
        visited=set(); components=[]
        for i in adj:
            if i in visited:continue
            seen={i};todo=[i]
            while todo:
                more=adj[todo.pop()]-seen
                seen.update(more);todo.extend(more)
            components.append(seen);visited.update(seen)
        main=max(components,key=len,default=set())
        nav[kind]=dict(components=len(components),largestWeakComponentSize=len(main),nodeCount=len(visited))
        for b in d['buildings']:
            target=b['entry'] or b['points'][0]
            if kind=='walk':target=b.get('walkDoor',target)
            nearest=min(main,key=lambda i:dist(target,nodes[i]),default=None)
            b.setdefault('routeNodes',{})[kind]=nearest
    return nav

if __name__=='__main__':
    d=json.loads((ROOT/'gis/campus.json').read_text())
    import sys
    sys.path.insert(0,str(ROOT))
    from main_library import Frame,ORIGIN,A,tower_outline
    from schools import gallery_outline
    for item in d['buildings']:
        if item['id'] in ('w279301638','w279302448','w279302446'):
            from schools import school_collision
            item['courtFootprints']=school_collision(item)
        if item['id']=='w1467754477':
            f=Frame(None,ORIGIN,A)
            item['exteriorV4']=[f.p(x,y)[:2] for x,y in list(tower_outline(item)[2].exterior.coords)[:-1]]
        if item['id']=='w279309910':
            item['exteriorV4']=list(gallery_outline(item)[2].exterior.coords)[:-1]
        # Retain the GIS silhouette, but use the model's ground-floor line
        # for walking. U points to Wenjun Road, V runs north along the front.
        if item['id'] in ('w279301641','w539852457','w539852458'):
            from third import world
            outline=item['points'][:]
            if item['id']=='w279301641':
                outline[9:9]=[world(31,31),world(25.7,31),world(25.7,46.65),world(31,46.65)]
            elif item['id']=='w539852457':
                outline[2]=world(31,0)
            else:
                outline[1]=world(30.76,71)
                outline[2]=world(30.76,82.3)
            item['exteriorV5']=outline
    from site7 import xy
    d['pois'].append(dict(id='west',name='思源湖小广场',aliases=['湖名石','西岸小广场','思源湖广场','思源湖石'],kind='square',positionEstimated=True,points=[xy(0,0)],walkDoor=xy(5.02,-.09)))
    from site8 import attach
    attach(d)
    import site9
    site9.attach(d)
    import site10
    site10.attach(d)
    import engineering10
    engineering10.science_pois(d)
    import parking12,lee8,wucourt12,cyclecourts12
    d['site10Solids'].extend(lee8.entrance_obstacles())
    # Walking and routing use the actual silhouettes of accepted car poses.
    d['site10Solids'].extend(parking12.obstacles())
    d['interactiveParking']=parking12.interactive_bays(d)
    d['site10Solids'].extend(wucourt12.obstacles())
    instances=json.loads((ROOT/'build/instances.json').read_text())
    d['site10Solids'].extend(cyclecourts12.obstacles(instances))
    # These are the same trunks shown in the stadium perimeter strips and
    # beside the gym entrance, including the break beside the west gate.
    from south13 import T
    from shapely import Point
    for key,items in instances.items():
        if not key.startswith('tree_'):continue
        for x,y,z,a,r in items:
            dx=x-T.o[0];dy=y-T.o[1]
            u,v=dx*T.c+dy*T.s,dy*T.c-dx*T.s
            if -57<u<65 and -93<v<143:
                d['site10Solids'].append(list(Point(x,y).buffer(.206*r,quad_segs=3).exterior.coords)[:-1])
    d['site10Floors'].extend(cyclecourts12.floors())
    # Original survey polygon is retained in gis/campus.json.
    for a in d['areas']:
        if a['id']==parking12.EAST:
            a['kind']='square'
            a['tags']={'highway':'pedestrian','area':'yes','parking':'no'}
            d['site10Floors'].append([.052,a['points'],a.get('holes') or []])
    from welcome11 import world, CX, CY
    d['pois'].append(dict(id='welcome11',name='思源门花坛',aliases=['上海交通大学欢迎您','欢迎您','欢迎牌','菁菁堂广场','南洋南路花坛'],kind='square',positionEstimated=True,points=[world(CX,CY)[:2]],walkDoor=world(CX,99.61)[:2]))
    import underpasses
    underpasses.attach(d)
    g=compile_network(d)
    (ROOT/'gis/navigation.json').write_text(dump(g))
    (ROOT/'gis/building_routes.json').write_text(dump({b['id']:b['routeNodes'] for b in d['buildings']}))
    print('routing',len(g['nodes']),len(g['links']),g['walk'],g['bike'],g['car'])
    d['navigation']=g
    import viewpoints10
    viewpoints10.add(d)
    import closeups12
    closeups12.attach(d)
    d['views10']['east15-16']=dict(place='w283749968',title='东15 与东16之间 · 俯瞰',
        group='二餐北侧 东十五 东十六 东15和东16',pose=[119.35,57.8,2.783,-.36,1.08],altitude=21)
    (ROOT/'web/data.js').write_text('window.CAMPUS='+dump(d).replace('</','<\\/')+';\n')
