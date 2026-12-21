"""Mechanical Engineering roundabout, aligned to the ring road and aerial.

The approach palm is on the median west of the island. The middle tree is a
deciduous canopy. The two small wordmarks face opposite approaches.
"""
from math import pi,tau,hypot,cos,sin
from random import Random
from shapely import Polygon,Point,box,LineString
from buildings import Frame,BOX
from campusletter12 import place
import engineering10 as eng

CX,CY=.652,-37.815
def basis(b=None):return eng.sub(eng.mechplane(b),CX,CY)
def entry(b=None):return eng.sub(eng.mechplane(b),8.725,-61.3,.406)
def front(b=None):return eng.sub(basis(b),.58,10.297,pi-.044)
def back(b=None):return eng.sub(basis(b),4.026,-9.485,.404)

def obstacles():
    p=basis()
    out=[[p.p(7.591*cos(j*tau/48),7.591*sin(j*tau/48))[:2] for j in range(48)]]
    for f,d in ((front(),2.831),(back(),2.934)):out.append(eng.mk(f,(0,0),d,.474))
    f=entry()
    for a,b in [(-10.65,0),(-30.25,-16.77)]:
        path=LineString([f.p(0,u)[:2] for u in (a,b)])
        out.append(list(path.buffer(1.189,quad_segs=6).exterior.coords)[:-1])
    return out

def letters(b):
    pale='enamel:#f4f0e6';rim='metal:#bcb5aa'
    red='enamel:#ab1130';side='metal:#780e29'
    g=front(b)
    g.box('#9d1935',0,0,.183,2.831,.472,.185)
    place(g,'me-front',.012,.092,.366,2.478,.803,pale,rim,.185,True)
    place(g,'me-heart',-.606,.092,.371,.837,.802,red,side,.188,True)
    a=back(b)
    a.box('#803034',0,0,.183,2.934,.438,.348)
    place(a,'me-welc',0,.084,.529,2.674,.477,pale,rim,.165,True)
    place(a,'me-hollow',.191,.093,.529,.349,.334,red,side,.183,True)

def flowers(f):
    # Narrow radial dividers, alternating heights and radii. The planting
    # appears as twelve offset beds in the campus map's aerial.
    rng=Random(14809);u=rng.uniform
    palette=[['#91412e','#d37130','#eda738','#ef8d2a','#c96a26'],
             ['#482f31','#532936','#713240','#653239','#573035'],
             ['#5d4255','#765768','#745361','#9d7083','#7d566a']]
    f.post('grass:#6a7b44',0,0,.191,.207,7.067,72)
    for j in range(12):
        a=j*tau/12+.131;d=a+tau/12
        r=7.584 if j%2==0 else 7.143
        k=(j+1)%3
        eng.ring(f,0,0,3.132,r,a,d,.187,.147,'#b2a699',18)
        eng.ring(f,0,0,3.257,r-.134,a+.009,d-.009,.334,.045,'#63503d',18)
        eng.ring(f,0,0,3.262,r-.141,a+.013,d-.013,.38,.082,'leaf:'+palette[k][0],18)
        # Slightly irregular upper surface, thin leaves below the flowering tips.
        for n in range(194):
            t=u(a+.025,d-.025);l=u(3.412,r-.238)
            x,y=l*cos(t),l*sin(t)
            rad=u(.116,.248);z=.505+u(-.034,.095)
            v=[f.p(x+rad*cos(t+i*tau/6),y+rad*sin(t+i*tau/6),.408+u(-.013,.08)) for i in range(6)]
            v.append(f.p(x,y,z))
            for i in (0,3):
                f.b.put('leaf:'+rng.choice(palette[k]),v,[(h,(h+1)%6,6) for h in range(i,i+3)])
            if k==0:
                for side in (-1,1):
                    r0=u(.024,.069);xx=x+side*.057
                    f.b.put('leaf:'+rng.choice(palette[k][1:]),
                            [f.p(xx+r0*cos(t+i*tau/5),y+r0*sin(t+i*tau/5),z+.024*u(-1,1)) for i in range(5)]+[f.p(xx,y,z+.048)],
                            [(i,(i+1)%5,5) for i in range(5)])
        # Dark ground luminaires, visible just above the outer edge.
        if j%3==2:
            p=eng.sub(f,(r-.42)*cos(a+.246),(r-.42)*sin(a+.246),a+.246)
            for s in (-1,1):p.box('#313231',0,.073*s,.348,.072,.023,.327)
            p.box('#343333',0,0,.647,.154,.183,.053)
            p.panel('#868678',0,-.092,.593,.097,.063)
    f.post('grass:#6e7844',0,0,.393,.192,3.197,48)
    for i in range(773):
        a=i*2.39996;l=u(.37,3.132)
        x=l*cos(a);y=l*sin(a);z=.548+.116*(1-l/3.2)
        for j in (0,1):
            t=a+j*2.48
            def at(s,h,b):return f.p(x+s*cos(t)-b*sin(t),y+s*sin(t)+b*cos(t),z+h)
            f.b.put('leaf:'+rng.choice(['#787e40','#7d8a49','#697c3b','#545b2e']),
                    [at(0,-.09,0),at(.089,.084,-.047),at(.18,.066,.003),at(.068,.097,.046)],[(0,1,2),(0,2,3)])

def median(b):
    f=entry(b)
    # The OSM service way goes down the east lane. Keep the centre strip
    # offset to the left of that lane, and leave the gap between the beds.
    f.box('road:#797a78',0,-11.67,-.025,10.82,45.174,.042)
    for x in (-5.46,5.46):
        f.box('#adaba1',x,-15.37,.016,.186,36.77,.132)
        f.box('road:#9a8a78',x*1.184,-15.37,.015,1.881,36.77,.126)
    for i,(a,d) in enumerate([(-10.65,0),(-30.25,-16.77)]):
        for edge,z,h,clr in [(1.319,.017,.102,'#b7b09e'),(1.129,.118,.015,'grass:#5d7138')]:
            p=LineString([(0,a),(0,d)]).buffer(edge,quad_segs=14)
            eng.slab(f,clr,list(p.exterior.coords)[:-1],z,h)
        for j in range(3):
            y=d-j*4.71-.263
            eng.palm(f,0,y,3.936-.246*cos(i+j*1.456))
            # Light scars along the heavy lower palm trunk.
            for k in range(16):
                f.post('#a48a63',0,y,.213+k*.203,.028,.289-.041*sin(k*.472),13)

def build(b):
    f=basis(b)
    f.post('road:#80807c',0,0,-.032,.06,16.795,96)
    f.post('#a59b88',0,0,.028,.139,11.701,120)
    f.post('road:#c2ae9c',0,0,.167,.016,11.686,120)
    eng.ring(f,0,0,11.412,11.698,0,tau,.17,.017,'#aa9f8e',120)
    for j in range(120):
        p=eng.sub(f,11.536*cos(j*tau/120),11.536*sin(j*tau/120),j*tau/120)
        p.box('#766d62',0,0,.187,.297,.013,.004)
    flowers(f);letters(b);median(b)

def adjust(poses):
    f=entry()
    for k,row in poses.items():
        if not k.startswith(('tree','lamp','shrub','fallen')):continue
        def keep(p):
            x,y=eng.inv(f,p);u,v=eng.inv(basis(),p)
            if -34.7<y<11.56 and abs(x)<7.44:return False
            return hypot(u,v)>16.83
        row[:]=[v for v in row if keep(v)]
    # One mature crown occupies the round planting. The street panorama was
    # taken in the leafless season, the summer aerial resolves the whole crown.
    poses.setdefault('tree_plane_near',[]).append((*basis().p(.13,.086,.571),.913,1.149))
