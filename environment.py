"""SJTU exterior kit. Local ENU metres, no downloaded mesh or image assets.
Run with Shapely >=2.1. Call generate(data, mesh) or assets() for the kit.
"""
from math import pi,tau,cos,sin,hypot,sqrt,atan2,floor,ceil
from random import Random
from collections import defaultdict
import shapely as S
from shapely import Point,LineString,Polygon,STRtree

steel='#485455'
silver='#b6baba'
stone='#b8b5a9'
white='#eceadd'
wood='#926141'
amber='#e3ab35'
glass='glass:#649095'
lit='light:#ffedb9'
red='#a53f34'
dark='#273235'
pave='road:#bfb6a9'
black='road:#595c60'

class Kit:
    """Primitive builder. Data is grouped by material to minimise draw calls."""
    def __init__(self):
        self.m=defaultdict(lambda:[[],[]])
    def add(self,m,v,f):
        verts,faces=self.m[m]; i=len(verts)
        verts.extend(v)
        faces.extend(tuple(j+i for j in face) for face in f)
    def box(self,m,p,size,a=0):
        x,y,z=p; d,e,h=[l/2 for l in size]; c,s=cos(a),sin(a)
        self.add(m,[(x+i*c-j*s,y+j*c+i*s,z+k) for k in (-h,h) for i,j in [(-d,-e),(d,-e),(d,e),(-d,e)]],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    def rod(self,m,p,q,r,b=None,n=6,cap=False):
        x,y,z=p; i,j,k=q[0]-x,q[1]-y,q[2]-z
        l=hypot(i,j,k)
        if l<1e-5:return
        t=hypot(i,j)
        u,v=(j/t,-i/t) if t>1e-5 else (1,0)
        d,e,f=-k*v/l,k*u/l,(i*v-j*u)/l
        ring=[(u*cos(a)+d*sin(a),v*cos(a)+e*sin(a),f*sin(a)) for a in (tau*w/n for w in range(n))]
        verts=[(X+R*w,Y+R*s,Z+R*t) for (X,Y,Z),R in [(p,r),(q,r if b is None else b)] for w,s,t in ring]
        faces=[(w,(w+1)%n,(w+1)%n+n,w+n) for w in range(n)]
        if cap:faces.extend(face for w in range(1,n-1) for face in ((0,w+1,w),(n,w+n,w+1+n)))
        self.add(m,verts,faces)
    def line(self,m,p,q,w,h,z):
        self.box(m,((p[0]+q[0])/2,(p[1]+q[1])/2,z),(hypot(q[0]-p[0],q[1]-p[1]),w,h),atan2(q[1]-p[1],q[0]-p[0]))
    def parts(self):
        return [(m,v,f) for m,(v,f) in self.m.items() if f]
    def flush(self,key,mesh):
        for m,v,f in self.parts():mesh(key,m,v,f)
    def fill(self,m,area,z):
        for shape in S.get_parts(area):
            if shape.area<.0005:continue
            for tri in S.get_parts(S.constrained_delaunay_triangles(shape)):
                if tri.area<1e-6:continue
                self.add(m,[(x,y,z) for x,y in list(tri.exterior.coords)[:3]],[(0,1,2) if tri.exterior.is_ccw else (0,2,1)])

greens=['leaf:#254932','leaf:#406536','leaf:#628841','leaf:#87a84d']
sage=['leaf:#304932','leaf:#4d6939','leaf:#829b52','leaf:#a3b965']
cherry=['leaf:#c77a80','leaf:#e7a7a9','leaf:#f3c8bf','leaf:#ffe2d7']
# total height, crown radius, start height ratio, palette
forms={'camphor':(10,4.25,.34,greens),'plane':(13,5.1,.34,sage),'ginkgo':(11,2.8,.31,sage),
       'redwood':(16,2.6,.22,greens),'sakura':(6.6,3.7,.32,cherry),'osmanthus':(5.8,2.4,.22,greens),
       'willow':(9,4.6,.38,sage),'shrub':(1.15,1,.11,greens)}

def plant(species,idx,far=False):
    """Tapered bifurcations, irregular clump envelopes and leaf sprays."""
    h,r,start,pal=forms[species]
    rng=Random(177+idx*161+int(100*h)); u=rng.uniform
    g=Kit(); bark='#665244' if species!='plane' else '#918571'
    top=(u(-.06,.06)*r,u(-.08,.08)*r,h*start)
    thick=min(.26,.021*h)
    g.rod(bark,(0,0,-.1),top,thick*1.35,thick,5 if far else 9)
    if not far:
        g.rod(bark,top,(top[0],top[1],.86*h),thick,.018)
        for i in range(4):
            a=i*pi*.5+idx
            g.rod(bark,(0,0,thick*3),(cos(a)*thick*3,sin(a)*thick*3,-.03),thick*.83,.025)
    n=5 if far else 13
    for i in range(n):
        t=i/(n-1); a=tau*i*.381966+u(-.19,.19)
        taper=(1-t)**(.31 if species in ('plane','camphor','sakura','willow','shrub') else .71)
        radial=taper*r*u(.47,.75)
        x,y=radial*cos(a),radial*sin(a)
        z=(start+.22*(1-start)+t*(1-start)*.59+u(-.025,.025))*h
        if species=='willow':z+=.06*h
        w=r*u(.39,.54)*(.58+.42*taper) * (1.31 if far else 1)
        dz=(1-start)*h*(.29 if far else .225)
        if not far:
            joint=(x*.52+u(-.12,.12),y*.52+u(-.12,.12),z*.46+top[2]*.54)
            g.rod(bark,(top[0],top[1],top[2]*(1+t*.56)),joint,thick*.56,thick*.33,5)
            g.rod(bark,joint,(x,y,z),thick*.33,.01,4)
            g.rod(bark,joint,(x-.42*w*sin(a),y+.42*w*cos(a),z+.18*dz),thick*.24,.01,4)
        sides=6 if far else 9
        pts=[(x,y,z-dz),(x,y,z+dz)]
        for j in range(sides):
            b=a+tau*j/sides; l=w*u(.76,1.16)
            pts.append((x+l*cos(b),y+l*sin(b),z+dz*u(-.32,.31)))
        for j in range(sides if far else 0):
            l=2+j;b=2+(j+1)%sides
            g.add(pal[(i+idx)%2],[pts[0],pts[b],pts[l]],[(0,1,2)])
            g.add(pal[1+(i+idx)%2],[pts[1],pts[l],pts[b]],[(0,1,2)])
        if far:continue
        # Leaf sprays distributed on an ellipsoid with non-uniform angular offsets
        for j in range(186):
            b=j*2.399963+u(-.25,.25)+a; p=u(-.94,.99)
            rad=sqrt(1-p*p)*u(.43,1.19)
            X,Y,Z=x+w*rad*cos(b),y+w*rad*sin(b),z+dz*p
            sz=u(.119,.238)*max(w,dz*.82); c,s=sz*cos(b),sz*sin(b)
            d=u(-1.1,1.12)*sz
            col=pal[max(0,min(3,int(2.16+p+u(-1.22,1.22))))]
            g.add(col,[(X-c,Y-s,Z-d),(X+.63*s,Y-.63*c,Z-.13*sz),(X+c,Y+s,Z+d),(X-.63*s,Y+.63*c,Z+.2*sz)],[(0,1,2),(0,2,3)])
        if species=='willow' and i<10:
            for j in range(17):
                b=j*tau/17; X=x+w*cos(b)*.85;Y=y+w*sin(b)*.85
                g.rod(pal[j%3],(X,Y,z),(X+u(-.64,.64),Y+u(-.64,.64),max(.6,z-u(2.8,5))),.074,.012,3)
    return g.parts()

def vehicle(typ):
    g=Kit(); B=g.box; R=g.rod
    if typ=='shuttle':
        B(white,(0,0,1.43),(6.6,2.18,2.05))
        B('#286d87',(0,0,.7),(6.65,2.23,.41))
        B(glass,(0,0,1.82),(6.64,2.21,1.02))
        for i in range(-3,4):B(white,(i,0,1.85),(.08,2.23,1.07))
        B(white,(-.5,0,2.6),(2.3,1.45,.32))
        for side in (-1,1):
            B(lit,(3.31,.8*side,1.02),(.12,.35,.14))
            B(red,(-3.31,.8*side,1.02),(.12,.25,.26))
            for x in (-2,2):
                R(dark,(x,.81*side,.445),(x,1.15*side,.445),.44,n=16,cap=True)
                R(silver,(x,1.15*side,.445),(x,1.18*side,.445),.25,n=14,cap=True)
        B(steel,(2.08,-1.12,1.42),(.87,.06,1.9))
        return g.parts()
    from cycles12 import vehicle as cycle
    return cycle(typ)

def furniture(kind):
    g=Kit();B=g.box;R=g.rod
    if kind=='lamp':
        R(steel,(0,0,0),(0,0,6.1),.105,.058,9)
        R(steel,(0,0,0),(0,0,.64),.18,.13,10,True)
        R(steel,(0,0,5.95),(0,-1.02,6.33),.052)
        B(steel,(0,-1.27,6.32),(.33,.8,.125));B(lit,(0,-1.27,6.24),(.28,.73,.063))
    elif kind in ('bench','stone_seat'):
        for sign in (-1,1):B(steel if kind=='bench' else stone,(.67*sign,0,.2),(.14,.45,.4))
        if kind=='bench':
            for sign in (-1,1):B(steel,(.67*sign,.215,.64),(.065,.064,.54))
            for j in range(5):B(wood,(0,(j-2)*.103,.447),(1.82,.092,.07))
            for j in range(3):B(wood,(0,.182,.64+.115*j),(1.82,.055,.1))
        else:B(stone,(0,0,.437),(1.84,.49,.125))
    elif kind=='bin':
        B(steel,(0,0,.54),(.93,.42,1.08));B(silver,(0,0,1.1),(1,.51,.085))
        for sign,m in [(-1,'#477388'),(1,'#437f62')]:
            B(m,(sign*.225,-.218,.42),(.417,.028,.755));B(dark,(sign*.225,-.222,.917),(.315,.03,.143))
    elif kind in ('sign','stop'):
        R(steel,(0,0,0),(0,0,2.85),.057)
        if kind=='sign':
            for i in range(3):
                B('#246767',((i%2-.5)*.48,0,2.69-.235*i),(1.2,.073,.21))
                B(white,((i%2-.5)*.48,-.04,2.69-.235*i),(.63,.01,.037))
        else:
            R('#32718b',(0,-.08,2.55),(0,.08,2.55),.31,n=14,cap=True)
            B(white,(0,-.086,2.55),(.34,.025,.18));B(red,(0,0,1.56),(.6,.13,1.09))
            B(white,(0,-.072,1.51),(.56,.025,.9))
            for i in range(7):B(steel,(0,-.09,1.19+.1*i),(.42,.032,.012))
    elif kind in ('notice','shelter'):
        w=2.8 if kind=='notice' else 5.4
        for s in (-1,1):R(steel,(s*(w/2-.15),0,0),(s*(w/2-.15),0,2.56),.055)
        if kind=='shelter':
            for s in (-1,1):R(steel,(s*(w/2-.15),0,2.28),(s*(w/2-.15),-1.03,2.53),.05)
            B(glass,(0,-.16,2.61),(w+0.25,2.53,.074))
            for i in range(4):B(steel,(0,-1.35+i*.79,2.67),(w+0.32,.059,.078))
        else:
            B(red,(0,0,2.44),(w,.18,.22));B(steel,(0,0,2.57),(w+.13,.48,.067))
            B(white,(0,0,1.65),(w-.35,.096,1.31))
            for i in range(4):
                B([amber,red,'#5f8da8','#71a49e'][i],(i*.585-.88,-.066,1.66),(.493,.044,.86))
    elif kind=='locker':
        B(steel,(0,0,1.04),(3.4,.62,2.08))
        for i in range(8):
            for j in range(6):
                B(white if i!=3 else amber,(-1.474+i*.421,-.323,.198+j*.34),(.407,.04,.323))
        B(glass,(-.21,-.352,1.45),(.32,.032,.41))
    elif kind=='vending':
        B(red,(0,0,.97),(1,.78,1.94));B(glass,(-.096,-.41,1.22),(.7,.05,1.19))
        B(dark,(-.09,-.415,.36),(.63,.04,.19))
        for i in range(5):
            for j in range(4):B([amber,white,red][(i+j)%3],(-.36+.135*i,-.443,.8+.26*j),(.093,.025,.17))
    elif kind=='planter':
        R('#9c5945',(0,0,0),(0,0,.51),.32,.48,12,True)
        for i in range(19):
            a=tau*i/19; x,y=.44*cos(a),.44*sin(a)
            R(greens[1],(0,0,.48),(x,y,.77+.074*sin(3*a)),.086,.016,4)
            R(cherry[1],(x,y,.75+.074*sin(3*a)),(x,y,.84+.074*sin(3*a)),.078,.018,5)
    elif kind=='reeds':
        rng=Random(751)
        for i in range(38):
            a=tau*i/38;x,y=.18*cos(a),.18*sin(a)
            g.add(sage[i%4],[(x-.042,y,0),(x+.042,y+.038,0),(x*rng.uniform(1,3),y*rng.uniform(1,3),rng.uniform(.39,1.1))],[(0,1,2)])
    elif kind=='fallen':
        rng=Random(313)
        for i in range(22):
            x,y=rng.uniform(-1,1),rng.uniform(-.71,.71)
            g.add(['#a98544','#916d38','#c3a75e'][i%3],[(x-.085,y,0),(x+.015,y-.047,.011),(x+.07,y+.018,0),(x,y+.052,.006)],[(0,1,2),(2,3,0)])
    elif kind=='hoop':
        R(steel,(0,0,0),(0,0,3.37),.069)
        B(white,(0,-.09,3.47),(1.82,.08,1.06))
        B(red,(0,-.14,3.29),(.62,.029,.44));B(white,(0,-.16,3.29),(.54,.03,.36))
        for i in range(14):
            def ring(i):return .231*cos(i*tau/14),-.39+.231*sin(i*tau/14),3.05
            R(red,ring(i),ring(i+1),.018,n=4)
            x,y,z=ring(i); R(white,(x,y,z),(.7*x,-.39+.7*(y+.39),2.72),.007,n=3)
    return g.parts()

def assets():
    import foliage6
    yield from foliage6.assets()
    import willow7
    yield 'tree_willow_lake',willow7.make(False),willow7.make(True)
    import third
    for name,paint in third.scooters.items():
        yield name,third.scooter(paint),None
    for sp in forms:
        for idx in range(1 if sp in ('willow','shrub') else 2):
            yield ('tree_'+sp+'_'+str(idx) if sp!='shrub' else 'shrub'),plant(sp,idx),plant(sp,idx,True)
    import cycles12
    for typ in ('bike','roadbike','ebike'):
        yield typ,cycles12.vehicle(typ),cycles12.vehicle(typ,True)
    yield 'shuttle',vehicle('shuttle'),None
    for typ in ('lamp','bench','stone_seat','sign','stop','notice','bin','locker','vending','planter','shelter','hoop','fallen','reeds'):
        yield typ,furniture(typ),None

def shape(d):
    return Polygon(d['points'],d.get('holes',[])).buffer(0)

def sample(line,s,offset=0):
    p=line.interpolate(s); a=line.interpolate(max(0,s-.15));b=line.interpolate(min(line.length,s+.15))
    t=atan2(b.y-a.y,b.x-a.x)
    return p.x-offset*sin(t),p.y+offset*cos(t),t

def axes(poly):
    a,b,c,_=list(poly.minimum_rotated_rectangle.exterior.coords)[:4]
    if hypot(a[0]-b[0],a[1]-b[1])<hypot(c[0]-b[0],c[1]-b[1]):a,c=c,a
    return poly.centroid.x,poly.centroid.y,atan2(b[1]-a[1],b[0]-a[0]),hypot(a[0]-b[0],a[1]-b[1]),hypot(c[0]-b[0],c[1]-b[1])

def courts(g,p,sport,put):
    x,y,t,L,W=axes(p)
    if sport not in ('basketball','soccer','tennis') or L<14 or W<8:return
    def pos(i,j):return x+i*cos(t)-j*sin(t),y+i*sin(t)+j*cos(t)
    A,B={'basketball':(28,15),'soccer':(105,68),'tennis':(24,11)}[sport]
    n,m=max(1,round(L/(A+3))),max(1,round(W/(B+2)))
    h=min(A,L/n-1.4)/2;w=min(B,W/m-1.4)/2
    for i in range(n):
        for j in range(m):
            u=(i-(n-1)/2)*L/n;v=(j-(m-1)/2)*W/m
            def P(a,b):return pos(u+a,v+b)
            if not all(p.contains(Point(P(l*h,k*w))) for l in [-1,1] for k in [-1,1]):continue
            def ln(a,b,c,d):g.line(white,P(a,b),P(c,d),.09,.009,.017)
            for k in (-1,1):
                ln(-h,k*w,h,k*w);ln(k*h,w,k*h,-w)
                if sport=='basketball':
                    put('hoop',*P(k*(h+.38),0),t-pi*k/2,.008)
                if sport=='soccer':
                    for j1 in [-1,1]:
                        g.rod(white,(*P(k*h,j1*3.66),.005),(*P(k*h,j1*3.66),2.44),.065)
                    g.rod(white,(*P(k*h,-3.66),2.44),(*P(k*h,3.66),2.44),.065)
                if sport=='tennis':
                    ln(-h,k*w*.76,h,k*w*.76);ln(0,0,k*h*.52,0);ln(k*h*.52,-w*.76,k*h*.52,w*.76)
                else:
                    a=k*h*.64;b=w*.36
                    ln(a,b,a,-b);ln(k*h,b,a,b);ln(k*h,-b,a,-b)
            ln(0,-w,0,w)
            if sport=='tennis':g.line(white,P(0,-w),P(0,w),.05,.05,.93)
            else:
                for j1 in range(24):
                    a=j1*tau/24;b=a+tau/24;d=min(h,w)*.24
                    ln(d*cos(a),d*sin(a),d*cos(b),d*sin(b))

def generate(data,mesh):
    import parking12
    import json
    from pathlib import Path
    rng=Random(81037); u=rng.uniform
    poses=defaultdict(list)
    def put(name,x,y,t=0,z=-.035,scale=1):
        poses[name].append(tuple(round(f,4) for f in (x,y,z,t,scale)))
    boundary=Polygon(data['boundary']).buffer(0);S.prepare(boundary)
    areas=[(q,shape(q)) for q in data['areas']]
    areas=[(q,p) for q,p in areas if p.geom_type=='Polygon' and p.area>.01]
    roads=[q for q in data['roads'] if len(q['points'])>1 and LineString(q['points']).length>.04]
    lines=[LineString(q['points']) for q in roads]
    surfaces=[l.buffer(q['width']*.5,quad_segs=4) for q,l in zip(roads,lines)]
    road_index=STRtree(surfaces)
    linear_index=STRtree(lines)
    def hits(ge,idx=road_index):return len(idx.query(ge,predicate='intersects'))>0
    walls=[shape(q) for q in data['buildings']]
    no_extra=STRtree(walls+[p for q,p in areas if q['kind'] in ('water','pitch','track','plaza','bike_parking','parking')])
    no_tree=STRtree([p.buffer(3.4) for p in walls]+surfaces+
            [Point(q['entry']).buffer(7) for q in data['buildings']]+
            [p for q,p in areas if q['kind'] in ('water','pitch','track','plaza','bike_parking','parking')])
    buckets=defaultdict(list)
    def free(x,y,r):
        i,j=floor(x/6),floor(y/6)
        if not S.contains_xy(boundary,x,y):return False
        for k in range(i-1,i+2):
            for l in range(j-1,j+2):
                for X,Y,R in buckets.get((k,l),()):
                    if hypot(x-X,y-Y)<r+R:return False
        return True
    def reserve(x,y,r):buckets[floor(x/6),floor(y/6)].append((x,y,r))
    def tree(x,y,sp,scale=1):
        r=(1.64 if sp!='shrub' else .66)*scale
        if not free(x,y,r) or len(no_tree.query(Point(x,y),predicate='dwithin',distance=.55)):return
        reserve(x,y,r)
        name='shrub' if sp=='shrub' else 'tree_'+sp+'_'+str(0 if sp=='willow' else rng.randrange(2))
        put(name,x,y,u(0,tau),-.038,scale)
    def accessory(name,x,y,t,r=.65,z=-.044):
        if free(x,y,r) and not len(no_extra.query(Point(x,y),predicate='dwithin',distance=r)) and not hits(Point(x,y)):
            reserve(x,y,r);put(name,x,y,t,z);return True
        return False
    # Land cover and stadiums. Duplicated OSM outlines are merged.
    seen=[]
    for q,p in areas:
        k=q['kind'];g=Kit()
        import courts10
        if q['id']=='w279490034':continue  # replaced with the paved student square
        if q['id'] in courts10.AREA_IDS:
            courts10.build_area(q,mesh)
            continue
        if q['id'] in ('w197995457','w375966621','w130800152'):
            from field10 import fieldparts
            from buildings import Batch
            bb=Batch(q['id'],mesh)
            fieldparts(q['id'],bb)
            bb.flush()
            continue
        if k=='track':
            if any(a.equals(p) for a in seen):continue
            seen.append(p)
            g.fill('road:#b75d4b',p,-.012)
            if p.area>2500:
                g.fill('grass:#5e9656',p.buffer(-9.4),-.005)
                for j in range(9):
                    lane=p.buffer(-.31-j*1.108,quad_segs=3)
                    if lane.geom_type=='Polygon' and not lane.is_empty:
                        pts=list(lane.exterior.coords)
                        for a,b in zip(pts,pts[1:]):g.line(white,a,b,.075,.009,-.004)
        elif k=='pitch':
            sport=q['tags'].get('sport')
            g.fill({'tennis':'road:#518485','basketball':'road:#ad6553','soccer':'grass:#598b4f'}.get(sport,'road:#64957b'),p,.004)
            courts(g,p,sport,put)
        elif k in ('wood','grass'):g.fill('grass:#63834b' if k=='wood' else 'grass:#87a759',p,-.041 if k=='wood' else -.035)
        elif k in ('parking','plaza','bike_parking'):
            if q["id"]=="w279303834":continue
            g.fill('road:#888885' if k=='parking' else pave,p,-.007)
            x,y,t,L,W=axes(p)
            def local(a,b):return x+a*cos(t)-b*sin(t),y+a*sin(t)+b*cos(t)
            if k=='parking' and W>=6 and not parking12.replaces(q['id']):
                for j in range(-int(L/5.2),int(L/5.2)+1):
                    a,b=local(j*2.6,-W*.5+.35),local(j*2.6,-W*.5+5)
                    if p.contains(LineString([a,b])):g.line(white,a,b,.085,.009,.001)
            if k=='bike_parking':
                for j in range(-int(L/1.55),int(L/1.55)+1):
                    a,b=local(j*.73,u(-.23,.23))
                    if rng.random()<.69 and p.contains(Point(a,b)) and not hits(Point(a,b)):put(rng.choice(('bike','bike','roadbike','ebike')),a,b,t+pi/2+u(-.19,.19),-.006)
                if L>=6 and W>=2.7 and p.contains(Point(x,y)):
                    for j in range(-int(L/12),int(L/12)+1):put('shelter',*local(j*5.85,.29),t,-.007)
        g.flush(q['id'],mesh)
    waters=S.union_all([p for q,p in areas if q['kind']=='water'])
    for i,p in enumerate(S.get_parts(waters)):
        g=Kit();g.fill('water:#498788',p,-.015)
        ring=LineString(p.exterior.coords)
        for a,b in zip(ring.coords, list(ring.coords)[1:]):
            for j in range(max(1,ceil(hypot(a[0]-b[0],a[1]-b[1])/5))):
                n=max(1,ceil(hypot(a[0]-b[0],a[1]-b[1])/5))
                def pos(k):return (a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n)
                if not (-527<pos(j)[0]<-403 and -389<pos(j)[1]<-286) and not hits(LineString([pos(j),pos(j+1)])):g.line(stone,pos(j),pos(j+1),.39,.22,.051)
        for j in range(0,int(ring.length),3):
            x,y,t=sample(ring,j)
            if hits(Point(x,y)):continue
            if rng.random()<.5:put('reeds',x,y,t,-.008,u(.68,1.41))
            offset=2.3 if not p.exterior.is_ccw else -2.3
            if rng.random()<.11:tree(*sample(ring,j,offset)[:2],'willow',u(.75,1.16))
            if rng.random()<.045:accessory(rng.choice(('bench','stone_seat')),*sample(ring,j,offset*1.43)[:2],t if offset>0 else t+pi,1)
        g.flush('water_'+str(i),mesh)
    # Navigation geometry, separate layers by road class. Intersection curbs clipped.
    import east13
    import underpasses
    road_levels={}
    for i,(q,l,p) in enumerate(zip(roads,lines,surfaces)):
        if q['id'] in ('w279307546','w130799872','w130799826','w130799837','north10-jiaohui-link'):continue
        g=Kit();k=q['kind'];w=q['width'];bridge=q['tags'].get('bridge')=='yes';high=k.startswith('motorway')
        foot=k in ('footway','pedestrian','path','steps')
        z=6.3 if high else .09 if bridge else .01 if foot else .017 if k=='cycleway' else .024
        m=pave if foot else 'road:#8c6157' if k=='cycleway' else black
        if q['id'].split(':')[0] in ('w279491481','w279491482','w279303833','w279491477','w279491478','w279491483'):m='road:#c9c0ae'
        # Avoid coincident road planes at junctions in Cycles.
        busy={road_levels[j] for j in road_index.query(p,predicate='intersects') if j in road_levels}
        rank=0
        while rank in busy:rank+=1
        road_levels[i]=rank
        g.fill(m,p,z+rank*.00045)
        if high:
            for j in range(8,int(l.length),31):
                x,y,t=sample(l,j)
                if underpasses.CLEAR.contains(Point(x,y)):continue
                g.box(stone,(x,y,3.1),(1.29,w*.34,6.31),t)
                g.box(stone,(x,y,5.76),(1.85,w*.97,1.04),t)
        if bridge or high or w>=5:
            for side in (-1,1):
                edge=l.offset_curve(side*(w*.5-.082),quad_segs=3)
                if not bridge and not high:
                    ids=[j for j in road_index.query(edge,predicate='intersects') if j!=i and not roads[j]['kind'].startswith('motorway')]
                    if ids:edge=edge.difference(S.union_all([surfaces[j] for j in ids]))
                    # The broad concrete crossing has no centreline kerbs.
                    if edge.intersects(underpasses.CLEAR):edge=edge.difference(underpasses.CLEAR)
                    if edge.intersects(east13.KERB_CUT):edge=edge.difference(east13.KERB_CUT)
                for piece in S.get_parts(edge):
                    for a,b in zip(piece.coords,list(piece.coords)[1:]):
                        length=hypot(b[0]-a[0],b[1]-a[1])
                        if length<.03:continue
                        g.line(stone,a,b,.22,.16,z+.018)
                        if bridge or high:
                            g.line(steel,a,b,.084,.085,z+1.04)
                            g.line(silver,a,b,.039,.049,z+.54)
                            if high:g.line(stone,a,b,.31,.59,z-.316)
                            n=ceil(length/2.43)
                            for j in range(n):
                                X=a[0]+(b[0]-a[0])*j/n;Y=a[1]+(b[1]-a[1])*j/n
                                g.box(stone,(X,Y,z+.52),(.148,.148,1.04))
        if w>=6:
            for j in range(4,int(l.length)-2,7):
                x,y,t=sample(l,j)
                if len(road_index.query(Point(x,y),predicate='intersects'))==1:
                    g.box(white if high else amber,(x,y,z+.009),(3.1,.114,.009),t)
            if not high and not bridge:
                for j in range(18,int(l.length),41):
                    x,y,t=sample(l,j,w*.5-.41)
                    g.box(steel,(x,y,z+.01),(.49,.35,.016),t)
                    for k1 in range(5):
                        a,b,_=sample(l,j+(k1-2)*.092,w*.5-.41)
                        g.box(dark,(a,b,z+.023),(.042,.298,.01),t)
                for j in range(31,int(l.length),81):
                    x,y,t=sample(l,j,-.97);g.rod(steel,(x,y,z),(x,y,z+.017),.32,n=12,cap=True)
        g.flush(q['id'],mesh)
    shuttle=False
    for q in data['pois']:
        k=q['kind'];x,y=q['points'][0]
        if k=='tree':tree(x,y,'camphor',u(.88,1.11));continue
        if k=='parcel_locker':put('locker',x,y);continue
        if k not in ('crossing','bus'):continue
        ids=linear_index.query(Point(x,y),predicate='dwithin',distance=10)
        ids=[i for i in ids if not roads[i]['kind'].startswith('motorway') and roads[i]['width']>=4]
        if not ids:continue
        idx=min(ids,key=lambda i:lines[i].distance(Point(x,y))-.27*roads[i]['width'])
        l=lines[idx];w=roads[idx]['width'];s=l.project(Point(x,y));a,b,t=sample(l,s)
        if k=='crossing':
            g=Kit()
            for j in range(1,int(w/.73)):
                X,Y,_=sample(l,s,-w*.5+j*.73)
                g.box(white,(X,Y,.044),(2.8,.36,.011),t)
            g.flush(q['id'],mesh)
        else:
            side=1 if (y-b)*cos(t)-(x-a)*sin(t)>0 else -1
            X,Y,_=sample(l,s,(w/2+1)*side)
            if accessory('stop',X,Y,t if side==1 else t+pi):
                if not shuttle and w>=6 and l.length>=19:
                    X,Y,T=sample(l,max(5,min(s,l.length-5)),side*(w/2-1.46))
                    put('shuttle',X,Y,T if side<0 else T+pi,.025)
                    shuttle=True
    # Track generically scattered street furniture separately from mapped POIs.
    fixed_counts={k:len(a) for k,a in poses.items()}
    for q,l in zip(roads,lines):
        if q['kind'].startswith('motorway') or q['tags'].get('bridge')=='yes':continue
        w=q['width'];L=l.length
        if w>=4 and L>13:
            for j in range(7,int(L),32):
                side=rng.choice([-1,1]);x,y,t=sample(l,j,side*(w*.5+.79))
                accessory('lamp',x,y,t if side>0 else t+pi,.31)
            for j in range(17,int(L),91):
                side=rng.choice([-1,1]);x,y,t=sample(l,j,side*(w*.5+1.7))
                accessory(rng.choice(['bench','bench','bin','notice','sign']),x,y,t if side>0 else t+pi,1.15)
        if w>=4 and L>17:
            sp={'思源南路':'camphor','宣怀大道':'plane','南洋西路':'sakura'}.get(q['name'],rng.choice(['camphor','camphor','plane','redwood','ginkgo','osmanthus']))
            for side in (-1,1):
                for j in range(4,int(L)-2,9 if w>=5 else 13):
                    if rng.random()>(.925 if w>=5 else .52):continue
                    x,y,t=sample(l,j+u(-1,1),side*(w*.5+u(1.62,2.77)))
                    tree(x,y,sp,u(.76,1.16))
                    if rng.random()<.22:
                        X,Y,T=sample(l,j,side*(w*.5-.94));put('fallen',X,Y,T,.036,u(.61,1.17))
        if w<4 and L>40:
            for j in range(15,int(L),48):
                x,y,t=sample(l,j,w*.5+1.24);accessory('bench',x,y,t,.92)
    for q,wall in zip(data['buildings'],walls):
        if q['kind'] not in ('dining','teaching','dorm','library','office'):continue
        x,y=q['entry']
        a,b=wall.centroid.coords[0];t=atan2(y-b,x-a)+pi/2
        def entry(i,j):return x+i*cos(t)+j*sin(t),y+i*sin(t)-j*cos(t)
        if q['kind'] in ('dining','teaching','library'):
            for side in (-1,1):
                accessory('planter',*entry(side*4.7,3.82),t,.55)
            accessory('vending',*entry(8,2.84),t,.8)
        if q['kind'] in ('dorm','dining','teaching'):
            if q['kind']=='dorm' and rng.random()<.16:accessory('locker',*entry(-7,3.9),t,1.89)
            for i in range(rng.randint(3,10)):
                X,Y=entry(6+i*.84,5+u(-.15,.15))
                accessory(rng.choice(('bike','roadbike','ebike')),X,Y,t+pi*.5+u(-.25,.25),.387)
        for i in range(-6,7):
            if abs(i)>2 and rng.random()<.77:tree(*entry(i*1.47,4.52),'shrub',u(.66,1.15))
    # Keep the mapped lockers and any site-specific objects added downstream.
    # Random shops, signs and street furniture lack per-site references.
    for k in ('notice','sign','vending','locker','planter','bin','bench','bike','roadbike','ebike'):
        if k in poses:del poses[k][fixed_counts.get(k,0):]
    for q,p in areas:
        k=q['kind']
        if k not in ('grass','wood'):continue
        x,y,X,Y=p.bounds
        S.prepare(p)
        for j in range(int((X-x)*(Y-y)/(31 if k=='wood' else 289))):
            a,b=u(x,X),u(y,Y)
            if S.contains_xy(p,a,b):tree(a,b,rng.choice(('camphor','camphor','ginkgo','redwood','osmanthus','shrub')),u(.62,1.12))
    # Keep the seed progression of the shared vegetation pass. Suppress free-floating
    # infill outside green areas so that inferred trees do not obscure open courts.
    zone=S.union_all([p for q,p in areas if q['kind'] in ('wood','grass')]);S.prepare(zone)
    precount={k:len(a) for k,a in poses.items()}
    x,y,X,Y=boundary.bounds
    for i in range(5200):
        a,b=u(x,X),u(y,Y)
        if len(road_index.query(Point(a,b),predicate='dwithin',distance=34)) and free(a,b,2.5):
            tree(a,b,rng.choice(('camphor','camphor','ginkgo','plane','osmanthus','shrub')),u(.65,1.03))
    for k,a in poses.items():
        if k.startswith('tree_') or k=='shrub':
            n=precount.get(k,0);a[n:]=[p for p in a[n:] if S.contains_xy(zone,*p[:2])]
    from buildings import Frame
    from siyuan import context
    from lakeside import clear_and_plant
    g=Kit();context(data,g,poses,Frame(None,(-360.988,-571.699),.355));g.flush('siyuan-court',mesh)
    # Suppress generic teaching-door props and infill trees in the two open courts.
    for arr in poses.values():
        arr[:]=[p for p in arr if not (-379<p[0]<-308 and -339<p[1]<-193 or -377<p[0]<-297 and -424<p[1]<-344)]
    clear_and_plant(data,poses)
    from main_library import plaza as library_plaza
    library_plaza(mesh,poses)
    import third,waterfront,dorm_east
    third.site(data,mesh,poses)
    waterfront.build(data,mesh,poses)
    dorm_east.site(data,mesh,poses)
    import site8
    site8.clear(poses)
    # Aerial canopy bands only. Keep the entry forecourts clear. Individual trees are proxies.
    from cameras import H,T
    for i in range(8):
        for j in (-43,-51):
            tree(*H(j+sin(i),-19+i*6.4,0)[:2],'camphor',1.04+.08*cos(i+j))
    for i in range(5):
        tree(*H(-27+6*i,-53,0)[:2],'camphor',1.06)
    for x,y in [(-16,-39),(-11,-42),(-9,-48),(-5,-51),(2,-57),(8,-62),(13,-68),(18,-70),(24,-75),(27,-81)]:
        tree(*H(x,y,0)[:2],'camphor',1.12)
    for side in (-1,1):
        for i in range(9):
            q=side*(1.15+i*.064)
            tree(*T(64*cos(q),64*sin(q),0)[:2],'camphor',1+.07*sin(i))
            tree(*T(-39+9*i,side*92,0)[:2],'camphor',.94+.07*sin(i))
    import site9,foliage6
    site9.adjust(poses)
    import site10
    site10.adjust(poses)
    # Canopy strips visible on the aerial. No added row on the entrance paving.
    from gates9 import E,S as southPoint,polar
    for i in range(9):
        tree(*E(35.2+sin(i)*1.04,5.8+5.26*i,0)[:2],'camphor',.96+cos(i)*.108)
        if i<5:tree(*E(23.34+5.1*i,5.6,0)[:2],'camphor',1.004)
        for sign in (-1,1):
            x,y=polar(sign,.28+.128*i,54+1.04*cos(i))
            tree(*southPoint(x,y,0)[:2],'camphor',.89+.134*sin(2*i))
    for sign in (-1,1):
        for i in range(6):
            tree(*southPoint(sign*(38+4.24*i),-49.46,0)[:2],'plane',.711)

    foliage6.upgrade(poses)
    import welcome11
    welcome11.clear(poses)
    import cyclecourts12
    cyclecourts12.build(data,mesh,poses)
    parking12.build(data,mesh,poses)
    underpasses.clear(poses)
    underpasses.plant(poses)
    Path('build').mkdir(exist_ok=True)
    Path('build/instances.json').write_text(json.dumps(poses,separators=(',',':')),encoding='utf-8')
    for name,parts,lod in assets():
        if poses[name]:mesh.instance(name,parts,poses[name],lod=lod)
    for name,parts,lod in parking12.assets():
        if poses[name]:mesh.instance(name,parts,poses[name],lod=lod)
    return {k:len(v) for k,v in poses.items()}

if __name__=='__main__':
    import json
    class Measure:
        tris=0
        def __call__(self,key,m,v,f):
            self.tris+=sum(len(t)-2 for t in f)
            assert all(0<=a<len(v) for face in f for a in face)
        def instance(self,name,parts,poses,lod=None):
            for m,v,f in parts:self(name,m,v,f)
    mesh=Measure()
    print(generate(json.load(open('gis/campus.json')),mesh));print('Base triangles',mesh.tris)
