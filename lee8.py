"""T. D. Lee Library. Campus x along the south field, y to Nanyang North Rd.
Local origin at OSM rectangular footprint centre. See LEE8.md for sources."""
from math import pi,atan2,hypot,cos,sin
from random import Random
from shapely import Polygon,box,union_all
from buildings import Frame,tess
SAND='#dfd0ba'; DARK='#233038'; RED='#a15846'; METAL='#889294'
PANE='glass:#364e59'
O=(-790.664,254.706)
A=atan2(17.525,47.969)
TOP=23.25
# Facade plane with a true perforated surface and recessed returns.
def wall(f,outline,holes,depth=.52,stone=True):
    rng=Random(1214)
    def clip(x,z,w,h):return tuple(round(v,6) for v in (x-w/2,z-h/2,x+w/2,z+h/2))
    cuts=[clip(*r) for r in holes]
    surface=Polygon(outline,[box(*r).exterior.coords for r in cuts])
    from shapely import is_valid_reason
    assert surface.is_valid,is_valid_reason(surface)
    def facet(col,q):
        f.b.put(col,[f.p(*v) for v in q],[(0,1,2,3)])
    def panel(poly,col):
        v=[f.p(x,0,z) for tri in tess(poly) for x,z in tri]
        if v:f.b.put(col,v,[(i,i+1,i+2) for i in range(0,len(v),3)])
    if stone:
        lo,bt,hi,tp=surface.bounds
        x=lo
        while x<hi:
            w=rng.choice([.68,.82,.94,1.05,1.12])
            z=bt-rng.random()*1.45
            while z<tp:
                h=rng.choice([.75,1.15,1.30,1.6,1.75,2.2])
                v=surface.intersection(box(round(x,6),z,round(x+w,6),z+h))
                if v.area>.000001:
                    panel(v,rng.choice(['#deceba','#ddcfba','#dfd3c0','#e5d8c4','#e1d1bc','#d7c6ae','#e0d5c0']))
                z+=h
            x+=w
    else:panel(surface,RED)
    for x,z,w,h in holes:
        y=min(depth,.9*w)
        r=x+w/2;l=x-w/2;t=z+h/2;a=z-h/2
        q=[(l,a),(r,a),(r,t),(l,t)]
        for (u,v),(j,k) in zip(q,q[1:]+q[:1]):
            facet('#baab97' if stone else '#81402a',[(u,0,v),(j,0,k),(j,y,k),(u,y,v)])
        f.panel(DARK if w<.25 else PANE,x,y,a,w,h)
        if w>2:
            n=max(2,round(w/.93))
            for i in range(1,n):f.box(DARK,l+i*w/n,y-.026,a,.05,.07,h)
            if h>2:f.box(DARK,x,y-.026,t-.8,w,.07,.067)
def glass(f,w,lo,hi,n,doors=()):
    for j in range(n):
        x=(j+.5)*w/n
        z=lo(x);h=hi(x)
        x1=x-w/n/2;x2=x+w/n/2
        f.b.put(['glass:#324750','glass:#37525f','glass:#2f4656'][j%3],
              [f.p(u,0,k) for u,k in [(x1,lo(x1)),(x2,lo(x2)),(x2,hi(x2)),(x1,hi(x1))]],[(0,1,2,3)])
        f.box(DARK,x1,-.066,lo(x1),.112,.17,hi(x1)-lo(x1))
        for hz in [h-.93-(j%3)*.26,z+2.42]:
            if z+.38<hz<h-.17:f.box(DARK,x,-.068,hz,w/n,.114,.07)
        if j in doors:
            f.box(METAL,x+(.42 if j%2==0 else -.42),-.15,z+.85,.035,.08,.63)
            f.box('#a5b0b1',x,-.106,z+1.3,w/n,.035,.055)
    f.box(DARK,w,-.065,lo(w),.112,.17,hi(w)-lo(w))
# Continuous view, 3d.sjtu.cn → 闵行 → 李政道图书馆 → face north along
# the entrance. Twin stainless heads, fixed curved panes and three leaves.
PLANTERS=(-24.76,-22.58,-20.37,-18.16,-15.94,-13.73,-11.52,-9.29,-7.08,
          -4.88,-2.64,-.41,1.72,9.87,12.05,14.29,16.48,18.65,20.94,23.19,25.35)
def entrance_obstacles():
    from shapely import Point,box
    f=Frame(None,O,A)
    rings=[Point(17.235,y).buffer(1.383,quad_segs=7) for y in (5.421,9.215)]
    for v in PLANTERS:
        u=35.204-.013*v
        rings.append(box(u-.24,v-.484,u+.24,v+.484))
    return [[[round(q,5) for q in f.p(x,y)[:2]] for x,y in p.exterior.coords[:-1]] for p in rings]

def vestibule(f):
    from gates9 import trim
    from hall8 import frame
    from random import Random
    cage='metal:#c4c3b9';steel='metal:#a0a4a3';dark='#4b5558'
    def arc(x,y,lo,hi,r,a,b,m,n=20):
        q=[f.p(x+r*cos(a+i*(b-a)/n),y+r*sin(a+i*(b-a)/n),z) for z in (lo,hi) for i in range(n+1)]
        f.b.put(m,q,[(i,i+1,n+i+2,n+i+1) for i in range(n)])
    for j,v in enumerate([5.421,9.215]):
        x=17.235;r=1.348
        f.post('#474843',x,v,.624,.02,r+.012,48)
        f.post(cage,x,v,3.217,.357,r+.006,48)
        for h in (3.191,3.567):f.post(steel,x,v,h,.027,1.383,48)
        for s in (-1,1):
            a,b=(.81,1.78) if s==1 else (-1.78,-.81)
            arc(x,v,.653,3.19,r,a,b,'autoglass:#637b80',13)
            for z,h in [(.657,.038),(1.651,.079),(3.106,.031)]:arc(x,v,z,z+h,r+.013,a,b,steel,13)
            for ang in (a,b):f.post(cage,x+r*cos(ang),v+r*sin(ang),.625,2.59,.035,9)
        f.post('#d0cec5',x,v,.646,2.54,.052,12)
        for k in range(3):
            ang=.447-.93*j+2*pi*k/3
            g=frame(f,x,v,ang)
            g.panel('autoglass:#364e54',.665,0,.666,1.304,2.521)
            for z in (.656,1.691,3.138):g.box(steel,.654,0,z,1.31,.045,.036)
            g.post(cage,1.312,0,.65,2.529,.023,8)
            for s in (-1,1):g.box(steel,.654,.044*s,1.721,1.306,.04,.039)
    # False-colour panes on the former door bank have been replaced by a
    # single mullion system outside the two cylindrical openings.
    for v in [-.99,.19,1.422,2.64,3.888,7.338,10.766,11.879,13.235,14.752]:
        f.box('metal:#677377',17.215,v,.631,.117,.068,2.823)
    for v in (1.313,1.572):
        f.post(cage,17.346,v,1.499,.743,.021,9)
        for z in (1.53,2.19):trim(f,cage,(17.198,v,z),(17.34,v,z),.017)
    for j in range(13):f.box('#817f79',24.992,-2.733+1.41*j,.618,15.482,.009,.005)
    for j in range(37):f.box('#918e85',17.401+.417*j,5.986,.618,.008,18.866,.005)
    for j in range(9):
        f.box('#444d54',23.109,-4.634+j*2.345,7.907,11.184,.018,.025)
    for j in range(4):f.box('#444d54',18.084+j*2.444,4.89,7.907,.016,19.81,.025)
    # Grey-green kerb boxes on both sides of the gap leading to 4th canteen.
    rng=Random(925)
    for j,v in enumerate(PLANTERS):
        u=35.204-.013*v
        f.box('#343c3c',u,v,.044,.412,.893,.075)
        f.box('#475354',u,v,.118,.457,.954,.548)
        f.box('metal:#414b50',u,v,.654,.481,.971,.044)
        f.box('#473c32',u,v,.695,.411,.908,.013)
        f.box('#415333',u,v,.708,.39,.889,.095)
        for k in range(37):
            dx=rng.uniform(-.232,.232);dy=rng.uniform(-.464,.464)
            z=.857-.079*((dx/.241)**2+(dy/.52)**2)+rng.uniform(-.021,.031)
            rad=rng.uniform(.043,.082)
            colour=rng.choice(['#a83451','#c75b7a','#b64762','#9f2d49','#d27289','#923945'])
            for h in range(3):
                a=rng.random()*pi;d=rad*cos(a);e=rad*sin(a)
                f.b.put(colour,[f.p(u+dx+x,v+dy+y,z+t) for x,y,t in [(0,0,-.091),(d,e,0),(.38*e,-.38*d,.027),(-d,-e,.007)]],[(0,1,2),(0,2,3)])
    for v in (-18.39,11.05):
        f.post('#70716c',33.97,v,.041,.009,.333,22)
        f.post('#8a8a80',33.97,v,.05,.003,.286,22)
def build(b,d):
    f=Frame(b,O,A)
    def quad(m,*pts):b.put(m,[f.p(*a) for a in pts],[(0,1,2,3)])
    def floor(m,q,z):
        v=[f.p(x,y,z) for tri in tess(Polygon(q)) for x,y in tri]
        b.put(m,v,[(i,i+1,i+2) for i in range(0,len(v),3)])
    def frame(x,y,a):return Frame(b,f.p(x,y),A+a)
    def edge(m,x,y,X,Y,z,h,t):
        frame(x,y,atan2(Y-y,X-x)).box(m,hypot(X-x,Y-y)/2,0,z,hypot(X-x,Y-y),t,h)
    def rail(x,y,z,X,Y,Z,n):
        a=atan2(Y-y,X-x);u=frame(x,y,a);w=hypot(X-x,Y-y)
        for j in range(n+1):
            u.post('#74797a',w*j/n,0,z+(Z-z)*j/n-.1,1.13,.034,7)
        for dx,dy in [(0,-.036),(.036,0),(0,.036),(-.036,0)]:
            p,q=dx,dy;r,s=-dy,dx
            b.put(METAL,[u.p(t,k,v+l+1.03) for t,k,v,l in [(0,p,z,q),(w,p,Z,q),(w,r,Z,s),(0,r,z,s)]],[(0,1,2,3)])
    # South elevation. Two perforated registers, ribbon recesses, and the
    # triangular bank of smaller holes above the climbing glass facade.
    D=hypot(39,8)
    south=frame(-17,-1,atan2(-8,39))
    holes=[]
    for z,count,slots in [(19,24,[(1,16)]),(14,29,[(2,3),(0,9),(1,14),(2,19)])]:
        for j in range(3):
            row=[i for r,i in slots if r==j]
            for i in range(count):
                if any(a<i<a+3 for a in row):continue
                span=3 if i in row else 1
                holes.append((3.15+(i+(span-1)/2)*1.105,z+1.11*(j-1),.685+(span-1)*1.105,.78))
    holes.append((34.03,19.1,3.78,2.66))
    for j,n in enumerate([42,36,28,22,15,8,3]):
        holes.extend((2.95+i*.623,11.625-j*.586,.192,.205) for i in range(n))
    cut=[(0,5.1),(30.5,11.61),(32.2,10.6),(D,10.6)]
    wall(south,cut+[(D,TOP),(0,TOP)],holes)
    from campusletter12 import stack,place
    stack(south,'lee',37.55,-.002,13.423,
        [(-.03,5.56,.691,.988),(.01,4.50,.91,.815),(.029,3.331,.963,.86),
         (-.027,2.24,.695,.803),(.022,1.113,.654,.926),(.047,0,.866,.924)],
        'metal:#423a33','#292523',.053)
    for (a,z),(x,t) in zip(cut,cut[1:]):
        b.put('#ab9d89',[south.p(a,0,z),south.p(a,5.2,z),south.p(x,5.2,t),south.p(x,0,t)],[(0,1,2,3)])
    g=Frame(b,south.p(0,4.43),south.a)
    glass(g,34,lambda x:.14+.185*x,lambda x:5.4+.203*x,26,(16,17,18,19))
    # East entrance, opposite the fourth dining hall.
    east=frame(22,0,pi/2)
    spots=[(u,15.2+z,.22,.245) for u in [i*.73-4 for i in range(26)] for z in [0,.62]]
    for z in [3.4,8.6,14.2,19.65]:
        if z>10:
            spots.append((22.8,z,3.2,1.74 if z>16 else 1.45))
        elif z<5:
            spots.extend((u,z+k,.88,.58) for k in [-.63,.63] for u in [21.5,22.94,24.38])
        else:spots.extend((u,z,.85,1.48) for u in [21.6,23,24.4])
        spots.extend((u,z,.88,1.78) for u in ([26.15,27.8] if z>10 else [26.15]))
    spots.extend([(23.55,10.77,6.8,.56),(29.75,10.77,1.5,.52)])
    spots.extend((u,2.5+j*.65,.2,.25) for u in [15.8,16.55,17.3,18.35,19.1] for j in range(3))
    wall(east,[(-9,10.6),(14.9,10.6),(14.9,0),(31.8,0),(31.8,TOP),(-9,TOP)],spots)
    for z in [14.2,19.65]:east.box(SAND,22.8,.104,z-.12,3.22,.36,.28)
    f.box(SAND,19.61,14.97,0,4.78,.14,10.67)
    # The small horizontal inscription faces into the recess, under the
    # canopy, perpendicular to the outer road frontage (JJC east oblique).
    place(f,'lee',19.302,14.893,3.235,3.153,.492,'metal:#39322e','#272724',.041)
    # Nine vertical joints adjacent to the edge of the curtain wall.
    for j in range(1,9):f.box('#ab9f8d',17.238+j*.522,14.896,.61,.009,.009,7.309)
    for j in range(1,14):f.box('#ad9e8c',19.606,14.896,.629+j*.55,4.781,.008,.009)
    f.box('#b5ac9d',19.55,3.1,10.54,4.9,23.6,.15)
    f.box('#394154',22.9,4.9,7.92,11.91,20,.56)
    f.box('#565c69',28.87,4.9,8.11,.09,20.02,.35)
    glass(frame(17.09,-7.14,pi/2),22.04,lambda x:.54,lambda x:10.6,18,(6,7))
    for i in range(4):f.box('#b8b3ac',25.12-i*.22,6,.02+i*.15,16.24-i*.44,19,.15)
    rail(25,15.45,.62,31.65,15.45,.62,5)
    f.box('road:#c8c2b9',29.14,.02,.006,13.84,68,.029)
    for j in range(55):f.box('#aca7a0',29.13,j*1.24-33.4,.035,13.8,.014,.005)
    for j in range(8):f.box('#aca7a0',23.5+j*1.5,.02,.035,.015,67.9,.005)
    # Entry shadow reveals behind the screen
    f.box('#323337',16.3,2.8,0,.19,24,10.75)
    f.box('#323337',.2,5.5,0,33,.2,10.75)
    f.box('#bcae9d',19,-5.4,9.45,5.6,.17,1.22)
    f.box('#bcae9d',16.75,-3.9,7.1,.4,4,3.5)
    vestibule(f)
    # West face and re-entrant terrace, using the plan's notch.
    west=frame(-17,34,-pi/2)
    hw=[]
    for h in [3.1,8.4,13.75,19.7]:
        hw.extend([(x,h,.53,1.65) for x in [1.8,3.9,4.98]])
    hw.extend([(11.3,10.4,.64,4.2),(11.3,16.1,.64,3.6)])
    hw.extend((x,z,.59,.62) for z in (18.5,19.63,20.75,2.1,3.2,4.3) for x in [9.2,10.32,11.44,12.56])
    hw.extend((19+j*1.32,10.85,.62,.77) for j in range(3))
    hw.extend((29+i*1.31,11.3+j*1.07,.63,.69) for j in range(2) for i in range(3))
    wall(west,[(0,0),(30.4,0),(30.4,5.1),(35,5.1),(35,TOP),(25.9,TOP),(25.9,12.3),(16.6,12.3),(16.6,TOP),(0,TOP)],hw)
    f.box(SAND,-14.3,17.48,12.15,5.4,.16,TOP-12.15)
    f.box(SAND,-14.3,8.02,12.15,5.4,.16,TOP-12.15)
    f.box('#b4aa98',-14.3,12.75,12.2,5.4,9.3,.1)
    glass(frame(-11.62,17.45,-pi/2),9.42,lambda x:12.3,lambda x:TOP,7)
    f.box(SAND,-16.2,3.575,0,1.65,.1,5.1)
    # Back elevation with north reading room glazing set behind the two ends.
    n=frame(22,34,pi)
    wall(n,[(0,0),(8.2,0),(8.2,TOP),(0,TOP)],[(4,h,3,1.77) for h in [3,8.5,14.5,20]])
    wall(n,[(32.5,0),(39,0),(39,TOP),(32.5,TOP)],[(35.64,h,3.35,1.44) for h in [3,8.5,14.5,20]])
    glass(frame(13.8,33.73,pi),24.3,lambda x:.1,lambda x:TOP-.2,18)
    for z in [0,4.8,10.12,15.65,21.91]:n.box(SAND,20.35,.08,z,24.3,.5,1.34)
    glass(frame(22,31.8,pi/2),2.2,lambda x:0,lambda x:TOP,2)
    # Roof perimeter and the trapezoid skylight above the atrium.
    roof=[(-17,-1),(22,-9),(22,34),(-17,34),(-17,17.4),(-11.55,17.4),(-11.55,8.1),(-17,8.1)]
    floor('#9f9b91',roof,TOP-.47)
    for u,v in zip(roof,roof[1:]+roof[:1]):edge(SAND,*u,*v,TOP-.47,.48,.24)
    sky=[(-8,7.6),(10,4.1),(10,19.2),(-8,19.2)]
    floor('glass:#708388',sky,TOP-.18)
    for u,v in zip(sky,sky[1:]+sky[:1]):edge(METAL,*u,*v,TOP-.47,.36,.21)
    for i in range(1,12):
        x=-8+1.5*i
        edge('#626767',x,7.6-3.5*i/12,x,19.2,TOP-.19,.06,.081)
    for i in range(1,7):edge('#626767',-8,7.6+11.6*i/7,10,4.1+15.1*i/7,TOP-.19,.053,.062)
    # Raked auditorium enclosure. Its south face leans back, with offset
    # stone courses on all three sides. Wide public stairs rise to the east.
    h=9.8
    low=-23.2
    def start(z):return min(22.,low+(22-low)*z/h)
    def front(z):return -32.6+.78*z
    def rear(x):return -1.8-.2*x
    def rise(x):return h*(x-low)/(22-low)
    # Cut the red stone into courses around recessed glazing. The short
    # southeast opening continues down into the ground at the sunken ramp.
    south_slots=[(-5.1,2.07,2.4,2.97),(5.,2.07,6.55,2.97),(7.42,2.07,8.96,2.97),(10.3,0,16.55,1.24)]
    east_slots=[(-20,2.27,-13.05,3.1),(-19.26,4.82,-11.97,5.63),(-9.4,2.27,-7.39,3.1),(-11.55,4.82,-10.,5.63)]
    def cladding(slots,front_side):
        def p(x,z,m=0):
            return (x,front(z)+m,z) if front_side else (22-m,x,z)
        windows=union_all([box(*rect) for rect in slots])
        rng=Random(44+front_side)
        for i in range(16):
            z=i*h/16;t=z+h/16
            def course(z,t):
                limits=lambda q: (start(q),22.) if front_side else (front(q),rear(22))
                l,r=limits(z);u,v=limits(t)
                return Polygon([(l,z),(r,z),(v,t),(u,t)]).difference(windows)
            for m,Z,T,dis in [("#6f321e",z,z+.048,0),(None,z+.048,t,0)]:
                v=course(Z,T)
                x=v.bounds[0]
                while x<v.bounds[2]:
                    X=x+rng.uniform(1.7,3.36)
                    col=m or rng.choice(['#944c3b','#9a523f','#9e5541','#a55744','#a75d48'])
                    for tri in tess(v.intersection(box(x,Z,X,T))):
                        u=[f.p(*p(a,c,dis)) for a,c in tri]
                        b.put(col,u,[(0,1,2)])
                    x=X
        for l,z,r,t in slots:
            depth=.54
            for a,c in zip([(l,z),(r,z),(r,t),(l,t)],[(r,z),(r,t),(l,t),(l,z)]):
                quad('#783717',p(*a,-.014),p(*c,-.014),p(*c,depth),p(*a,depth))
            quad('#162127',p(l,z,depth),p(r,z,depth),p(r,t,depth),p(l,t,depth))
            n=max(2,round((r-l)/.78))
            for j in range(1,n):
                x=l+(r-l)*j/n
                quad('#3a4142',p(x-.036,z,depth-.026),p(x+.036,z,depth-.026),p(x+.036,t,depth-.026),p(x-.036,t,depth-.026))
    cladding(south_slots,True)
    cladding(east_slots,False)
    quad(RED,(22,rear(22),0),(low,rear(low),0),(low,rear(low),.2),(22,rear(22),h))
    # Sloped cap along the solid outer stair cheek.
    def lip(x,o=0):return (x,front(rise(x))+.37+o,rise(x)+1)
    quad(RED,(low,front(0),0),(22,front(h),h),lip(22),lip(low))
    quad(RED,lip(low),lip(22),lip(22,.46),lip(low,.46))
    quad('#8e492d',lip(low,.46),lip(22,.46),(22,front(h)+.83,h-.28),(low,front(0)+.83,-.28))
    quad(RED,(low,front(0),0),lip(low),lip(low,.46),(low,front(0)+.83,0))
    quad(RED,(22,front(h),h),(22,front(h)+.83,h),lip(22,.46),lip(22))
    for sy in [-36.4,-33.23]:rail(9.7,sy,.06,25.2,sy,.06,11)
    f.box('road:#625d54',17.45,-34.81,.04,15.54,3.12,.014)
    f.box('road:#625d54',13.42,-32.28,.033,6.3,1.33,.012)
    f.box('#715441',17.5,-36.4,.04,15.52,.23,.21)
    f.box('#715441',20.76,-33.23,.04,8.94,.21,.21)
    for i in range(62):
        x=start(h*i/62);u=start(h*(i+1)/62);z=h*(i+1)/62
        a=front(z);c=rear(u)
        f.box('#ada69d',(x+u)/2,(a+c)/2,z-h/62-.2,u-x,c-a,.2+h/62)
        f.box('#c6beb3',x+.049,(a+c)/2,z-.017,.096,c-a,.02)
        for sy in [c-.42]:
            f.box(RED,(x+u)/2,sy+.21,z-.28,u-x,.43,.64)
        if i%4==0:
            f.box('#bab5ab',(x+u)/2,-14,z-.22,u-x,5.4,.48)
    for i in range(2):
        x=start(h*.5*i);u=start(h*.5*(i+1))
        for sy in [-5.6,-22.3]:
            rail(x,sy,rise(x)+.1,u,sy,rise(u)+.1,12)
    f.box('road:#b5b0a7',-21.8,0,-.024,11.0,68,.062)
    f.box('road:#b5b0a7',.18,-34.75,-.021,54.7,4.31,.06)
