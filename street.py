"""Street-level kit for the two routed legs in gis/course.json.
Public sources and uncertainty in street.md. No raster textures or copied signs.
"""
from math import sin, cos, pi, hypot, atan2, tau, ceil
from collections import Counter, defaultdict
from random import Random
import json
from pathlib import Path
import shapely as S
from shapely import LineString,Point,Polygon,STRtree
from environment import Kit,sample,plant
from buildings import Frame,Batch

HERE=Path(__file__).resolve().parent
PAPER='#fcf8ea';IRON='#404648';WINE='#943c37';CHALK='#d5d3cb'
TRIM='#b5b6b2';BRASS='#d9b57c';BLUE='#215794'

def street_plate(b,p,t,street,roman):
    f=Frame(b,p,t)
    f.post(IRON,0,0,-.045,2.96,.061)
    f.post(IRON,0,0,-.044,.423,.116)
    f.post(TRIM,0,0,.347,.076,.122)
    f.box('#c6cbc7',0,0,2.143,2.01,.12,.645)
    f.box(BLUE,0,0,2.337,1.969,.134,.433)
    f.box(PAPER,0,0,2.155,1.97,.134,.182)
    for face in (t,t+pi):
        a=Frame(b,p,face)
        a.label(PAPER,street,0,-.074,2.403,.293,1.24)
        a.label(IRON,roman,0,-.075,2.193,.108,.704)
        east=abs(cos(face))>abs(sin(face))
        dirs=('西','东') if east else ('南','北')
        if (cos(face) if east else sin(face))<0:dirs=dirs[::-1]
        for j,ch in zip((-1,1),dirs):a.label(PAPER,ch,j*.857,-.075,2.482,.117)
        a.panel(WINE,-.855,-.077,2.187,.087,.099)

def bed():
    """An irregular clump of evergreen liriope-like leaves, one instance template."""
    g=Kit();r=Random(125)
    for i in range(9):
        x=r.uniform(-.44,.44);y=r.uniform(-.25,.25)
        for j in range(12):
            a=j*tau/12+r.uniform(-.34,.34);l=r.uniform(.09,.257)
            h=r.uniform(.18,.383);w=r.uniform(.012,.037)
            def v(u,t,z):return x+u*l*cos(a)-t*w*sin(a),y+u*l*sin(a)+t*w*cos(a),z
            g.add(r.choice(('leaf:#497633','leaf:#5c8038','leaf:#344f25','leaf:#82964a')),[v(0,-1,0),v(0,1,0),v(.42,.78,h*.83),v(.42,-.78,h*.83),v(1,0,h)],[(0,1,2,3),(3,2,4)])
    return g.parts()

def bollard():
    g=Kit()
    g.rod(IRON,(0,0,-.08),(0,0,.83),.082,.069,10,True)
    g.rod('#868c8d',(0,0,-.057),(0,0,.093),.136,.123,10,True)
    for z in (.617,.716):g.rod('#e9c06a',(0,0,z),(0,0,z+.049),.081,.079,10)
    g.rod('#b2b6ae',(0,0,.814),(0,0,.85),.082,.067,10,True)
    return g.parts()

def grate(g,x,y,t,r):
    g.rod('#595755',(x,y,.024),(x,y,.036),r,n=22,cap=True)
    g.rod('#847f75',(x,y,.036),(x,y,.043),.92*r,n=22,cap=True)
    g.rod('#49494a',(x,y,.043),(x,y,.047),.865*r,n=22,cap=True)
    for j in range(-3,4):
        offset=j*r*.234
        length=2*max((r*.805)**2-offset**2,0)**.5
        g.box('#71716b',(x-sin(t)*offset,y+cos(t)*offset,.049),(length,.026,.006),t)

def generate(data,mesh):
    legs=json.loads((HERE/'gis/course.json').read_text())
    walk,bike=[LineString(v['points']) for v in legs[:2]]
    rand=Random(8608);u=rand.uniform
    counts=Counter()
    route=S.union_all([walk,bike])
    near=route.buffer(36)
    roads=[(q,LineString(q['points'])) for q in data['roads'] if near.intersects(LineString(q['points']))]
    import underpasses
    underpasses.generate(mesh)
    tunnel=next(l for q,l in roads if q['id']=='w415101555')
    counts['portal']=len(underpasses.CROSSINGS)
    hard=[Polygon(a['points']).buffer(.24) for a in data['buildings'] if near.intersects(Polygon(a['points']))]
    hard +=[Polygon(a['points']).buffer(3.51 if a['kind']=='water' else .2) for a in data['areas'] if a['kind'] not in ('grass','wood') and near.intersects(Polygon(a['points']))]
    hard +=[Point(a['entry']).buffer(3.42) for a in data['buildings']]
    hard +=[tunnel.buffer(7.95)]
    roadsurf=[l.buffer(q['width']*.5,quad_segs=5) for q,l in roads]
    ground=[poly for poly,(q,l) in zip(roadsurf,roads) if not q['kind'].startswith('motorway')]
    ground_idx=STRtree(ground)
    forbidden=STRtree(hard+roadsurf)
    building=STRtree(hard)
    dataset=HERE/'build/instances.json'
    if not dataset.exists():dataset=HERE/'gis/instances.json'
    prior=json.loads(dataset.read_text())
    covered=[];trunks=[]
    for key,poses in prior.items():
        if key in ('fallen','reeds'):continue
        for x,y,z,t,s in poses:
            p=Point(x,y)
            if not near.contains(p):continue
            radius=.41
            if key.startswith('tree_'):trunks.append(p);radius=.48
            elif key in ('shelter','shuttle','locker','notice'):radius=2.75
            elif key in ('bike','roadbike','ebike','bench'):radius=1.
            covered.append(p.buffer(radius,quad_segs=4))
    older=STRtree(covered)
    trees=STRtree(trunks)
    poses=defaultdict(list);added=[];roots=[]
    def ok(x,y,r):
        p=Point(x,y)
        if len(forbidden.query(p,predicate='dwithin',distance=r)):return False
        if len(older.query(p,predicate='dwithin',distance=r)):return False
        return all((x-X)**2+(y-Y)**2>(r+R)**2 for X,Y,R in added)
    def reserve(x,y,r):added.append((x,y,r))
    # Keep all hard street furniture and tree bases outside traversable lane buffers.
    def anchor(l,d,r):
        for shift in (0,-1.42,1.42,-2.74,2.74,-4.09,4.09,-6.5,6.5):
            for side in (-1,1):
                for inc in (0,.71,1.5):
                    station=max(.01,min(l.length-.01,d+shift))
                    x,y,t=sample(l,station,side*((2 if l==walk and station<369 else 3)+r+.36+inc))
                    if ok(x,y,r):
                        reserve(x,y,r)
                        return (x,y),t,side
    # Retain the spacing of the street plates and plantings after retiring the guideposts.
    for road,stations in [(walk,(5,142,192,359)),(bike,(7,34,102,242,407,559,679))]:
        for station in stations:anchor(road,station,1.02)
    for j,(d,name,latin) in enumerate(((23,'思源西路','SIYUAN XI LU'),(57,'思源南路','SIYUAN NAN LU'),(230,'思源南路','SIYUAN NAN LU'),(388,'思源南路','SIYUAN NAN LU'),(596,'思源南路','SIYUAN NAN LU'))):
        found=anchor(bike,d,1.09)
        if not found:continue
        p,t,side=found;b=Batch('course-plate-%02d'%j,mesh)
        street_plate(b,p,t,name,latin)
        b.flush();counts['street_plate']+=1
    for leg,l,start,end,width in [('west',walk,0,369,4),('north',bike,0,46,6),('east',bike,46,687,6),('last',bike,688,711,4)]:
        # Worn longitudinal pavement seams, square expansion joints, cast drain covers.
        g=Kit()
        for j in range(start+1,end-1,5):
            a=l.interpolate(j-.5);b=l.interpolate(min(end,j+4.5))
            x,y,t=sample(l,j);X,Y,T=sample(l,min(end,j+4.5))
            if abs(sin(t-T))>.28:continue
            if leg=='east':
                g.line('#6d6a64',sample(l,j,-width*.5+.20),sample(l,j,width*.5-.20),.019,.004,.031)
            for side in (-1,1):
                e=side*(width*.5-.18)
                g.line('#474a4b',sample(l,j,e),sample(l,min(end,j+5),e),.071,.005,.03)
            if j%45<5 and not tunnel.buffer(2).contains(Point(x,y)):
                grate(g,*sample(l,j,-width*.32),.303)
        g.flush('course-surface-'+leg,mesh)
        # Kerb/sidewalk paving built from individual local strips clipped at junctions.
        g=Kit()
        for side in (-1,1):
            for j in range(start+1,end-1,2):
                d=side*(width*.5+.009);outside=d+side*(1.68 if width>=6 else 1.05)
                a=sample(l,j,d);b=sample(l,j+2,d);c=sample(l,j+2,outside);e=sample(l,j,outside)
                if abs(sin(a[2]-b[2]))>.22:continue
                shape=Polygon([q[:2] for q in (a,b,c,e)]).buffer(0)
                if shape.area<1 or len(building.query(shape,predicate='intersects')):continue
                if any(shape.intersection(ground[jj]).area>.18 for jj in ground_idx.query(shape)):continue
                def pt(k,f):
                    return tuple(((1-k)*a[i]+k*b[i])*(1-f)+((1-k)*e[i]+k*c[i])*f for i in [0,1])
                p=[pt(0,0),pt(1,0),pt(1,1),pt(0,1)]
                g.add('road:#8e887f',[(x,y,.037) for x,y in p],[(0,1,2,3) if side>0 else (3,2,1,0)])
                for k in range(3):
                    for f in range(2):
                        v=[(*pt(U,V),.041) for U,V in [(k/3+.004,f/2+.005),((k+1)/3-.004,f/2+.005),((k+1)/3-.004,(f+1)/2-.005),(k/3+.004,(f+1)/2-.005)]]
                        g.add(rand.choice(('road:#b7ada0','road:#bfb6aa','road:#c3b9ad','road:#b5aea2')),v,[(0,1,2,3) if side>0 else (3,2,1,0)])
                g.line('#a39e94',e,c,.097,.112,.003)
                if width<6:g.line('#aba59a',a,b,.088,.122,-.001)
                counts['sidewalk_2m']+=1
            for j in range(start+3,end-1,7):
                X,Y,T=sample(l,j,side*(width*.5+u(1.89,2.97)))
                if not ok(X,Y,.73):continue
                p=Point(X,Y)
                if len(trees.query(p,predicate='dwithin',distance=5.71)) or any(hypot(X-m,Y-n)<5.7 for m,n in roots):continue
                if len(building.query(p,predicate='dwithin',distance=2.84)):continue
                roots.append((X,Y));reserve(X,Y,.71)
                poses['course_camphor'].append((X,Y,-.045,u(-pi,pi),u(.83,1.17)))
            for j in range(start+2,end-2):
                if rand.random()<.37:continue
                x,y,t=sample(l,j,side*(width*.5+(1.59 if width<6 else 2.18)+u(-.13,.15)))
                if ok(x,y,.47):
                    poses['course_groundcover'].append((x,y,-.05,t,u(.81,1.4)))
                    reserve(x,y,.391)
            for j in range(start+6,end-1,3):
                if not any(abs(j-d)<5 for d in ((151,201,236,370) if leg=='west' else (46,96,261,293,428,574,687))):continue
                x,y,t=sample(l,j,side*(width*.5+.33))
                if ok(x,y,.225):
                    poses['course_bollard'].append((x,y,.01,t,1))
                    reserve(x,y,.22)
        g.flush('course-paving-'+leg,mesh)
    import ground10,east13
    floors=STRtree([p for p in ground10.hard() if near.intersects(p)])
    for key,items in poses.items():
        if key in ('course_camphor','course_groundcover','course_bollard'):
            r=.51 if key=='course_camphor' else .18
            items[:]=[v for v in items if not east13.in_area(*v) and not len(floors.query(Point(*v[:2]),predicate='dwithin',distance=r))]
    underpasses.clear(poses)
    for key,obj,lod in [('course_camphor',plant('camphor',4),plant('camphor',4,True)),('course_groundcover',bed(),None),('course_bollard',bollard(),None)]:
        if poses[key]:mesh.instance(key,obj,poses[key],lod=lod)
        counts[key]=len(poses[key])
    checks=[min(poly.distance(Point(x,y)) for poly in ground)-r for x,y,r in added]
    assert not checks or min(checks)>0
    print('street:',dict(counts),'min added base to lane margin (m)',round(min(checks),3) if checks else '-')
    return dict(counts)
