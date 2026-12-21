"""West entrance court between Wu Hall and the Upper Campus teaching wing.

Coordinates follow the entrance jambs already built in field10.wuentry().
The two curved ends and the covered connection remain open to pedestrians.
"""
from math import atan2, cos, sin, pi, hypot, tau
from random import Random
from shapely import Polygon, Point, LineString, box
from shapely.affinity import affine_transform
from environment import Kit
from field10 import wuentry

F=wuentry()
FRAME=(*F.o,F.a)
ASPHALT=.058
BIKES=(-38.70,17.93,-27.60,20.25)
BRICK='wall:#ad5848'
CAP='#c47860'
PAVERS='road:#a95543'
EDGE='#985044'
GRASS='grass:#929451'
STAIR='wall:#b76250'
CONCRETE='#c9b59c'
RAIL='metal:#737571'
ZONE='wu-upper-west'
_eye=F.p(-18.66,20.52)
_target=F.p(-35.49,23.81)
VIEW=[round(u,6) for u in (*_eye[:2],atan2(_target[0]-_eye[0],_target[1]-_eye[1]),.026,1.038)]

# The carriageway is continuous through the brick arch. The south-west
# notch is wider beside the cross-parked car than alongside the bicycle bay.
LANE=Polygon([(-43.73,16.043),(-39.46,16.043),(-38.96,17.83),
              (-27.479,17.83),(-27.479,30.798),(-27.75,31.12),(-43.73,31.12)])


def world(shape):
    a,b,c=FRAME
    return affine_transform(shape,[cos(c),-sin(c),sin(c),cos(c),a,b])


def obstacles():
    # Ground-floor projections only. The stairs above the double flight are
    # not additional walls and the walk through the teaching wing is open.
    shapes=[box(-32.61,31.00,-27.43,34.98),
            box(-27.436,28.68,-19.852,30.516),
            Point(-22.47,14.52).buffer(.47,quad_segs=4)]
    return [[[round(x,4),round(y,4)] for x,y in world(p).exterior.coords[:-1]]
            for p in shapes]


def _ribbon(g,m,x1,x2,y1,y2,height):
    # A sloped fascia with square ends. Its base follows the stair pitch.
    v=[(x,y,z+h) for h in (0,height)
       for x,z,y in ((x1[0],x1[1],y1),(x2[0],x2[1],y1),
                     (x2[0],x2[1],y2),(x1[0],x1[1],y2))]
    fs=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    g.add(m,v,fs if x2[0]>x1[0] else [f[::-1] for f in fs])


def _stairs(g):
    """The exterior return stair on the west end, outside stair_sites()."""
    def slab(m,x1,x2,y1,y2,z,h):
        g.box(m,((x1+x2)/2,(y1+y2)/2,z+h/2),(x2-x1,y2-y1,h))
    # Side stair photographed behind the first SUV, three shallow risers
    # away from the terrace and a bed of dark grass under the parapet.
    slab(BRICK,-27.51,-20.73,28.72,30.59,-.042,.606)
    slab(CAP,-27.51,-20.73,28.72,30.59,.564,.021)
    for i in range(3):
        x=-20.73+i*.294
        h=.585-(i+1)*.125
        slab(BRICK,x,x+.294,28.72,30.564,-.025,h+.025)
        slab('#d39b7d',x+.234,x+.299,28.72,30.564,h-.009,.021)
    slab('grass:#626433',-27.53,-20.85,28.19,28.70,.072,.078)
    slab(EDGE,-27.53,-20.85,28.141,28.2,.052,.122)
    # Floor heights match schools.py. Align the landing with the masonry,
    # avoiding the upper court's two existing gallery stairs.
    x0=-28.44
    x1=-31.41
    y0=31.032
    width=1.768
    start=.585
    slab(STAIR,-27.819,-27.406,29.43,30.958,-.028,start+.028)
    slab(STAIR,-28.74,-27.406,30.958,34.841,-.028,start+.028)
    slab(STAIR,-32.58,-31.4,32.683,33.001,-.05,14.03)
    slab(BRICK,-28.46,-27.431,32.713,32.96,-.03,16.15)
    for level in range(4):
        a=start+3.9*level
        m=a+1.95
        slab(STAIR,-32.593,x1,31.032,34.736,m-.29,.29)
        slab(STAIR,-32.599,-32.417,31.032,34.736,m-.23,.99)
        slab(STAIR,-32.593,x1,31.03,31.193,m-.26,1.02)
        slab(STAIR,-32.593,x1,34.55,34.734,m-.26,1.02)
        slab(STAIR,x0,-27.36,31.032,34.736,a+3.568,.332)
        slab(STAIR,x0,-27.353,31.032,31.212,a+3.63,1.031)
        for j in range(2):
            y=y0+j*1.925
            x,X=(x0,x1) if j==0 else (x1,x0)
            z=a+j*1.95
            n=12
            dx=(X-x)/n;dz=1.95/n
            _ribbon(g,'#9a5749',(x,z-.212),(X,z+1.738),y,y+width,.184)
            for k in range(n):
                u=x+(k+.5)*dx
                h=z+(k+1)*dz
                g.box('#b6745c',(u,y+width/2,h-.121),(abs(dx)+.002,width,.242))
                g.box(CONCRETE,(u-.39*dx,y+.883,h-.006),(.039,width-.018,.012))
            # Raised solid balustrade and a separate, slim dark handrail.
            edge=y+.072 if j==0 else y+width-.072
            _ribbon(g,STAIR,(x,z-.24),(X,z+1.71),edge-.075,edge+.075,1.008)
            _ribbon(g,CAP,(x,z+.765),(X,z+2.715),edge-.081,edge+.081,.021)
            g.rod(RAIL,(x,edge,z+.961),(X,edge,z+2.911),.021,n=7)
            for k in range(4):
                u=x+(X-x)*k/3;h=z+1.95*k/3
                g.rod(RAIL,(u,edge,h+.75),(u,edge,h+.964),.016,n=6)
        for y in (31.104,34.641):
            g.rod(RAIL,(-32.488,y,m+.961),(x1,y,m+.961),.021,n=7)
            g.rod(RAIL,(-32.488,y,m+.753),(-32.488,y,m+.964),.016,n=6)
        g.rod(RAIL,(-32.488,31.104,m+.961),(-32.488,34.641,m+.961),.021,n=7)


def _tiles(g,rng):
    # Real square red pavers continue to the red corridor. Individual
    # faces stop just short of the joints. No image is mapped onto them.
    z=.092
    g.fill('road:#73493e',box(-27.48,17.83,-13.762,30.506),z-.006)
    c=['road:#aa5849','road:#ae5c4b','road:#b5604f','road:#b36754']
    w=13.718/57;d=12.676/53
    for i in range(57):
        x=-27.48+i*w
        for j in range(53):
            y=17.83+j*d
            g.add(rng.choice(c),
                  [(x,y,z),(x+w-.008,y,z),(x+w-.008,y+d-.008,z),(x,y+d-.008,z)],
                  [(0,1,2,3)])
    # A narrow brick coping and several courses against the planted strip.
    for x0,x1,y,z in ((-39.05,-13.98,17.715,.332),(-43.05,-27.75,31.213,.376)):
        g.box('#8c5141',((x0+x1)/2,y,(z-.058)*.5),(x1-x0,.205,z+.058))
        n=round((x1-x0)/.239)
        dx=(x1-x0)/n
        for j in range(n):
            x=x0+dx*j
            g.add(rng.choice(('#b4745c','#c58569','#bb715b')),
                  [(x,y-.11,z+.006),(x+dx-.008,y-.11,z+.006),
                   (x+dx-.008,y+.11,z+.006),(x,y+.11,z+.006)],[(0,1,2,3)])
        for j in (1,2):
            g.box('#71493f',((x0+x1)/2,y,.042+j*.083),(x1-x0,.208,.006))


def _garden(g,poses,rng):
    from buildings import Frame
    from landmarks import _trimmed
    # The grass between the sloping windows and the lane is visibly dry
    # in the exploration shot; the bed along the glass is much darker.
    patch=Polygon([(-42.916,9.24),(-14.084,9.25),(-14.084,17.618),
                   (-38.958,17.618),(-39.383,15.985),(-42.916,15.985)])
    g.fill(GRASS,patch,.237)
    # Seal the exposed sides of the shallow bank.
    for p,q in zip(patch.exterior.coords,patch.exterior.coords[1:]):
        g.add('#716752',[(*p,-.044),(*q,-.044),(*q,.236),(*p,.236)],[(0,1,2,3)])
    g.fill('grass:#44633f',Polygon([(-42.85,9.25),(-14.12,9.25),(-14.12,11.53),
        (-24.33,11.7),(-30.7,10.45),(-33.946,11.997),(-32.859,15.843),(-42.85,15.843)]),.246)
    line=LineString([(-14.22,12.253),(-23.662,12.253),(-25.42,11.973),
                     (-28.47,10.688),(-30.568,10.471),(-32.45,10.713),(-35.38,11.68)])
    n=round(line.length/.372)
    def section(i,v):
        p=line.interpolate(i*line.length/n)
        a=line.interpolate(max(0,i*line.length/n-.15));b=line.interpolate(i*line.length/n+.15)
        theta=atan2(b.y-a.y,b.x-a.x)
        return p.x-v*sin(theta),p.y+v*cos(theta),.264
    for i in range(n):
        for j in range(3):
            v=(j-1.5)*.31
            A=section(i,v);B=section(i+.941,v)
            C=section(i+.941,v+.29);D=section(i,v+.29)
            g.add(rng.choice(('road:#777872','road:#888780','road:#6f736e')),[A,B,C,D],[(0,1,2,3)])
    # Short leaves at the foot of the brick wall, also visible below
    # the red ledge on the opposite side. Do not scatter trees here.
    for xmin,xmax,ymin,ymax,z,n in [(-25.54,-14.29,9.43,11.28,.235,690),
                                    (-27.44,-20.99,28.29,28.65,.143,96)]:
        for j in range(n):
            x=rng.uniform(xmin,xmax);y=rng.uniform(ymin,ymax)
            for a in (rng.random()*tau,rng.random()*tau):
                u,v=.039*cos(a),.039*sin(a)
                g.add(rng.choice(('leaf:#395941','leaf:#38584b','leaf:#708154')),
                  [(x-u,y-v,z),(x+u,y+v,z),(x-4*v,y+4*u,z+rng.uniform(.121,.258))],
                  [(0,1,2)])
    class Adapter:
        put=staticmethod(g.add)
    g.rod('#654833',(-22.47,14.52,.211),(-22.47,14.52,.71),.042,.032,7)
    _trimmed(Frame(Adapter(),(-22.47,14.52),.31),0,0,.398,.573,.694)
    # Canopies on the two photographed banks. Reuse the existing near and
    # far foliage templates and retain the older road planting behind them.
    for k,x,y,z,a,sc in [
        ('tree_camphor_near',-33.88,14.66,.207,.12,.865),
        ('tree_camphor_near',-36.95,34.8,.003,2.55,.997),
        ('shrub',-35.97,14.39,.193,2.37,1.54),
        ('shrub',-37.61,14.10,.193,3.64,1.42),
        ('shrub',-35.49,15.13,.193,3.41,1.14),
        ('shrub',-38.21,12.66,.193,1.14,1.33),
        ('shrub',-36.20,12.69,.193,4.64,1.61)]:
        poses.setdefault(k,[]).append([*F.p(x,y,z),a,sc])


def _parking_symbol(g):
    # The white car pictogram is legible. The small lines of text are not.
    # Do not publish conjectural parking restrictions or times.
    x=-34.87;y=31.245
    g.rod('metal:#b3b9b3',(x,y,.249),(x,y,2.984),.037,n=8)
    g.box('#888e90',(x,y-.033,2.385),(.698,.045,1.092))
    g.box('#19539b',(x,y-.058,2.385),(.683,.012,1.076))
    y-=.067
    m='#edefdf';z=2.21
    def face(m,pts,v=0):
        g.add(m,[(x+u,y-v,z+w)for u,w in pts],[(0,1,2,3)])
    face(m,[(-.186,-.08),(.186,-.08),(.186,.064),(-.186,.064)])
    face(m,[(-.186,.064),(.186,.064),(.126,.188),(-.126,.188)])
    face('#19539b',[(-.129,.062),(.129,.062),(.098,.151),(-.098,.151)],.002)
    for sign in (-1,1):
        u=.125*sign
        face(m,[(u-.031,-.133),(u+.031,-.133),(u+.031,-.078),(u-.031,-.078)])
        g.rod('#19539b',(x+u,y-.002,z+.01),(x+u,y-.006,z+.01),.022,n=8,cap=True)


def build(mesh,poses):
    # One automatic avenue tree stood in the westernmost parking space.
    # The avenue canopy in both photographs is behind the brick coping.
    for k,locations in poses.items():
        if not k.startswith('tree_ginkgo_'):continue
        for i,p in enumerate(locations):
            dx,dy=p[0]-F.o[0],p[1]-F.o[1]
            u,v=dx*F.c+dy*F.s,dy*F.c-dx*F.s
            if -42.0<u<-41.0 and 27.8<v<28.6:
                locations[i]=[*F.p(u,34.12,p[2]),*p[3:]]
    # Replace only the old three conifers seen straight down the lane.
    # The current ground-level view shows broad crowns on these centres.
    for k in ('tree_redwood_0','tree_redwood_1'):
        retained=[]
        for p in poses.get(k,[]):
            dx,dy=p[0]-F.o[0],p[1]-F.o[1]
            u,v=dx*F.c+dy*F.s,dy*F.c-dx*F.s
            if -50.81<u<-49.34 and 12.7<v<39.65:
                new=[*p[:4],.862 if v<22 else .879]
                poses.setdefault('tree_plane_near',[]).append(new)
            else:retained.append(p)
        if k in poses:poses[k]=retained
    g=Kit()
    rng=Random(9213)
    g.fill('road:#4c4e50',LANE,ASPHALT)
    _tiles(g,rng)
    _garden(g,poses,rng)
    _stairs(g)
    _parking_symbol(g)
    for m,vs,fs in g.parts():
        mesh('wu-west-court',m,[F.p(*v) for v in vs],fs)
