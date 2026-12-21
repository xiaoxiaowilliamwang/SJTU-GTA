"""Non-motor parking in the SJTU aerial and street views.

Frames are in metres. Use the edges of the pavement, existing trees and
crossings to align each row. Codes describe a representative parked mix,
never a live count. Keep the entire East Upper Building entrance clear.
"""
from math import atan2, sin, cos, pi, tau, hypot
from random import Random
from functools import lru_cache
import shapely as S
from shapely import Point, Polygon, LineString, box
from shapely.affinity import affine_transform
from buildings import Frame
from environment import Kit
import parking12, hall8, main_library, lee8, wucourt12

G=Frame(None,parking12.GATE_XY,parking12.GATE_ANGLE)
E=Frame(None,(317.005,-175.319),.35380342)
H=Frame(None,hall8.BASE,hall8.ANGLE)
W=wucourt12.F
M=Frame(None,main_library.ORIGIN,main_library.A)
L=Frame(None,lee8.O,lee8.A)
# Junction of the angled grid at Jingjing Hall and Siyuan's longitudinal axis.
EXT=Polygon([(-60,29.88),(-51.16,27.14),(-45.34,31.17),(-42.6,31.61),
             (-32.72,18.92),(-27.15,18.92),(-27.15,82.06),(-43.75,82.06),
             (-59.21,72.48)])
BEDS=[
    Polygon([(-30.26,81.45),(-35.93,76.15),(-32.09,72.74),(-33.52,71.14),(-30.26,68.42)]),
    Polygon([(-30.32,67.48),(-36.24,61.61),(-30.32,55.82)]),
    Polygon([(-30.28,53.13),(-36.71,46.46),(-30.28,39.83)]),
    Polygon([(-44.18,33.52),(-48.37,28.32),(-41.42,30.15)])]
TC=[(-4.51,17.28,.812),(2.81,17.28,.538),(-4.95,-5.56,.661),(2.81,-5.56,.543),
    (-4.78,-15.25,.786),(2.83,-15.25,.492)]
TREEBOX=[box(x-.892,y-.892,x+.892,y+.892) for x,y,_ in TC]
KINDS={'k':'scooter_ink','w':'scooter_ivory','t':'scooter_gray','p':'scooter_rose',
       'c':'bike','b':'roadbike','v':'ebike'}
def world(f,p):
    return affine_transform(p,[f.c,-f.s,f.s,f.c,*f.o[:2]])

def poly(q):return [[round(x,5),round(y,5)] for x,y in q.exterior.coords[:-1]]

@lru_cache(None)
def layout():
    rng=Random(640300)
    out=[]
    def place(f,k,x,y,a,z):
        v=(*f.p(x,y,z),f.a+a,rng.uniform(.925,1.006))
        out.append((KINDS[k.lower()],tuple(round(t,6) for t in v)))
    def row(f,pt,Q,codes,z,dir=1):
        x,y=pt;dx=Q[0]-x;dy=Q[1]-y
        a=atan2(dy,dx)
        for j,k in enumerate(codes):
            if k=='-':continue
            t=(j+.5)/len(codes)
            s=rng.uniform(-.102,.102)
            place(f,k,x+dx*t-s*sin(a),y+dy*t+s*cos(a),a+dir*pi/2+
                  (pi if k.isupper() else 0)+rng.uniform(-.11,.11),z)
    # Three banks on the east edge, with open gaps between the planters.
    row(G,(-28.59,39.92),(-28.68,53.12),'tkcKvttkw-kcKt',.076)
    row(G,(-28.68,55.63),(-28.68,67.63),'kt-twKkkbKtcv',.076)
    row(G,(-28.66,69.13),(-28.55,80.46),'cc-vtC-kckVt',.076)
    row(G,(-42.75,36.85),(-28.85,19.69),'c-tKck--vbCkkt-kv--t-cc',.076)
    row(G,(-48.635,29.89),(-45.124,34.394),'kc-ttC',.076,-1)
    # Keep the other locations' original placement jitter unchanged.
    for _ in range(13*2):rng.random()
    row(W,(-38.62,19.05),(-27.73,19.03),'kcvt-tKvbktw',wucourt12.ASPHALT,-1)
    # Two dark scooters at the west end of the main library's south front.
    place(M,'t',-18.16,-1.511,pi-.155,.037)
    place(M,'k',-14.78,-1.632,.269,.037)
    # Planters stop before the small group opposite the fourth canteen.
    place(L,'p',34.824,-26.516,pi-.211,.035)
    place(L,'k',34.492,-27.689,pi+.234,.035)
    place(L,'b',34.651,-28.815,pi-.199,.035)
    return out

@lru_cache(None)
def outline(kind):
    # Include mirror stalks, the leaned handlebar and the extended stand.
    # Both the near and distant meshes must fit the same collision shape.
    if kind.startswith('scooter_'):
        import third
        parts=third.scooter(third.scooters[kind])
    else:
        import cycles12
        parts=cycles12.vehicle(kind)+cycles12.vehicle(kind,True)
    return S.MultiPoint([p[:2] for _,vs,_ in parts for p in vs]).convex_hull

def footprint(p,kind):
    x,y,_,a,s=p
    c,d=s*cos(a),s*sin(a)
    return affine_transform(outline(kind),[c,-d,d,c,x,y])

def obstacles(instances):
    # Use the exported poses, including the existing rows at Bao, the
    # canteens and the mapped lots. Never introduce a second set of poses.
    bodies=[poly(footprint(p,k).simplify(.012)) for k in sorted(set(KINDS.values()))
            for p in instances[k]]
    return ([poly(world(G,q)) for q in BEDS]+[poly(world(E,q)) for q in TREEBOX]+bodies)
def floors():
    return [[.076,poly(world(G,EXT)),[]],[.058,poly(wucourt12.world(wucourt12.LANE)),[]]]

def edging(g,p,lo,hi,colour):
    coords=list(p.exterior.coords)
    for (x,y),(X,Y) in zip(coords,coords[1:]):
        g.add(colour,[(x,y,lo),(X,Y,lo),(X,Y,hi),(x,y,hi)],[(0,1,2,3) if p.exterior.is_ccw else (0,3,2,1)])
def garden(g,q,n):
    p=world(G,q.buffer(-.177,join_style='mitre').buffer(.177,quad_segs=3))
    edging(g,p,.071,.263,'#8f8781')
    edging(g,p,.263,.305,'#c4b8a8')
    soil=p.buffer(-.19,join_style='mitre')
    g.fill('road:#bbb4a7',p-soil,.305)
    g.fill('#5a4436',soil,.296)
    rng=Random(2334+n)
    red=['#693c34','#79423b','#713631','#935348','#814b3c','#644131']
    green=['#6e783d','#7f8c3f','#8a914a','#617636']
    palette=red if n<3 else green
    g.fill('leaf:'+palette[0],soil.buffer(-.052),.382)
    edging(g,soil.buffer(-.052),.282,.382,'leaf:'+palette[0])
    # Irregular crowns at bedding-plant height, inset from the stone rim.
    reach=soil.buffer(-.119)
    a,b,c,d=reach.bounds
    for i in range(1+int((c-a)/.236)):
        for j in range(1+int((d-b)/.233)):
            x=a+.236*i+rng.uniform(-.063,.063)
            y=b+.233*j+rng.uniform(-.06,.06)
            if not S.contains_xy(reach,x,y):continue
            z=rng.uniform(.438,.574);r=rng.uniform(.15,.228);t=rng.random()*tau
            vertices=[(x+r*cos(t+k*tau/6),y+r*sin(t+k*tau/6),.322+.096*rng.random()) for k in range(6)]
            vertices.append((x,y,z))
            for k in range(0,6,3):
                g.add('leaf:'+rng.choice(palette),vertices,[(j,(j+1)%6,6) for j in range(k,k+3)])

def plaza(mesh):
    g=Kit()
    p=world(G,EXT)
    edging(g,p,-.055,.076,'#a49f98')
    g.fill('road:#c1bdb5',p,.076)
    # Continue the hall's orthogonal square grid round to the bridge apron.
    grid=parking12._Ink()
    for j in range(-21,20):
        w=.122 if j%2 else .184
        grid.line(0,4*j,80,4*j,w,'road:#a69f99')
        grid.line(4*j,-92,4*j,-14,w,'road:#a69f99')
    grid.flush(g,(*H.o,H.a),.079,p)
    for i,q in enumerate(BEDS):garden(g,q,i)
    g.flush('jingjing-side-apron',mesh)

def east(mesh,poses):
    # The teaching entrance is a pedestrian approach. Keep only the
    # six tree pits, with the yellow clear box drawn by parking12.
    g=Kit()
    for i,(q,(x,y,sc)) in enumerate(zip(TREEBOX,TC)):
        # Square flush granite edge and soil surround.
        pit=world(E,q)
        g.fill('road:#c1b9a9',pit,.083)
        edging(g,pit,.052,.083,'#978e83')
        g.fill('#75624c',pit.buffer(-.142,join_style='mitre'),.086)
        for j in range(26):
            a=i+j*2.4;r=.247+.489*(j%7)/7
            g.box('#826f54' if j%2 else '#605845',E.p(x+r*cos(a),y+r*sin(a),.088),(.138,.041,.011),a)
        poses['tree_camphor_'+str(i%2)].append((*E.p(x,y,.079),i*1.637,sc))
    g.flush('east-upper-tree-pits',mesh)

def build(data,mesh,poses):
    # The old mapped lots sometimes overlap a service lane. Test full
    # handlebars and wheels after placement to preserve the seeded layout.
    roads=S.STRtree([LineString(r['points']).buffer(.5*r['width'])
                     for r in data['roads'] if len(r['points'])>1])
    for k in ('bike','roadbike','ebike'):
        poses[k][:]=[p for p in poses[k] if abs(p[2]+.006)>.0005 or
                     not roads.query(footprint(p,k),predicate='intersects').size]
    plaza(mesh)
    east(mesh,poses)
    for k,p in layout():poses.setdefault(k,[]).append(p)
