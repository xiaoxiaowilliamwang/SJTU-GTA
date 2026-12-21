"""East roundabout, student square and the checked paving by No. 2 Dining Hall.

Dimensions in metres in the local court frame. Source layers and uncertainties
are in EAST13.md. All hardscape and barriers use the same plan in every output.
"""
from functools import lru_cache
from math import sin,cos,pi,tau,atan2,hypot,ceil
from random import Random
import shapely as S
from shapely import box,Point,LineString,Polygon
from shapely.affinity import affine_transform, rotate
from buildings import Frame
from environment import Kit

F=Frame(None,(46.31,-39.364),.355)
SQ='w279490034'
ISLAND='east13-island'
STAGE='east13-stage'
PAVE=.097
ROAD=.076
# Measured relative to the two court corners and the circle. This curve
# keeps the continuous access from the S4 walkway to Wenjun Road.
PLAZA=Polygon([(-71,-9.2),(-38,-9.34),(-28.5,-10),(-25.5,-16.6),(-21.1,-22),
 (-14.4,-27.42),(-6.97,-30.25),(.41,-31.05),(7.2,-30.58),(10.55,-40.1),
 (13.65,-46.4),(13.35,-62.8),(18.63,-67.15),(8.9,-68.28),(5.14,-68.34),
 (3.74,-65.52),(-44.76,-65.27),(-44.85,-68.2),(-54.82,-68.2),(-54.78,-55.32),
 (-56.42,-50.1),(-58.65,-43.84),(-59.04,-38.48),(-58.21,-31.07),(-63.94,-30.25),
 (-70.07,-24.16)])
# East stage seen almost square-on in the aerial. Maintain a clear apron.
DECK=box(29.27,-14.08,53.4,11.81)
APRON=Polygon([(27.4,-13.302),(53.9,-13.302),(56.41,-18.62),(53.14,-24.025),
    (32.57,-15.82),(27.81,-14.19)])
RING=Point(0,0).buffer(30.81,quad_segs=56)
def wp(x,y):
    return list(map(lambda a:round(a,5),F.p(x,y)[:2]))
def world(p):
    return affine_transform(p,[F.c,-F.s,F.s,F.c,*F.o])
def local(x,y,*_):
    u=x-F.o[0];v=y-F.o[1]
    return (u*F.c+v*F.s,v*F.c-u*F.s)
def ring(p):
    return [wp(x,y) for x,y in list(p.exterior.coords)[:-1]]
def record(k,name,aliases,outline,centre,door,note):
    return dict(id=k,name=name,aliases=aliases,points=ring(outline),entry=wp(*door),walkDoor=wp(*door),
      position=wp(*centre)+[0],category='校园地标',levels=1,height=3.45,kind='square',
      heightEstimated=True,entryEstimated=True,courtFootprints=[],note=note)
RECORDS=[
 record(SQ,'东转小广场',['东转','东转广场','三角区','东区三角区'],PLAZA,(-26,-40),(-10,-47),
 '校图航拍和家园网东二区照片中的扇形石砖、绕树池的曲线、展架、石墩木座、砖边树池及场边长椅。'),
 record(ISLAND,'东区大转盘',['东转','东转花坛','东区转盘'],RING,(-1,3),(-5,-10.64),
 '两片不对称绿岛，北侧放射状色块、中心半圆和南侧弯月状地被。'),
 record(STAGE,'东转小舞台',['东转','二餐小舞台','东区小舞台','东转林下广场','二餐西侧'],DECK,(41.3,-1.13),(41.3,-1.13),
 '二餐西面树下浅色方格，红色交点和树丛。位置根据地砖照片及航拍比对推定。')]
LINKS={SQ:'https://ourhome.sjtu.edu.cn/article/923',STAGE:'https://youth.sjtu.edu.cn/index_news/1304.html'}
def attach(d):
    import south13 as south, courts10
    for a in d['areas']:
        if a['id']=='w351345830':a['name']=''  # same mapped track, no duplicate map pin
        if a['id']==south.TRACK:a['walkDoor']=south.T.p(-46,-33.24)[:2]
        if a['id']==courts10.LOC[17][0]:a['walkDoor']=courts10.basis(17).p(22.943,24.13)[:2]
        if a['id']==SQ:
            a.update(RECORDS[0])
        if a['id']=='w154260410':
            a.update(name='南区体育场',aliases=list(dict.fromkeys([*a.get('aliases',[]),'南体','南区田径场','南体操场','南体跑道'])))
        if a['id']=='w157184431':
            a.update(name='东转篮排球场',aliases=list(dict.fromkeys([*a.get('aliases',[]),'东转','东区大转盘篮排球场','东区篮球场','东转排球场'])))
def curve(a,*segments):
    out=[a]
    for u,v,end in segments:
        start=out[-1]
        for j in range(1,21):
            t=j/20;r=1-t
            out.append(tuple(r**3*start[k]+3*r*r*t*u[k]+3*r*t*t*v[k]+t**3*end[k] for k in (0,1)))
    return LineString(out)
def rect(x,y,w,d,t=0):
    return rotate(box(x-w/2,y-d/2,x+w/2,y+d/2),t,use_radians=True)
def lump(points,r=.43):
    return Polygon(points).buffer(-r).buffer(r,quad_segs=6)
def top(g,m,p,z):
    g.fill(m,p,z)
def edge(g,m,p,b,t):
    for poly in S.get_parts(p):
        if poly.geom_type!='Polygon':continue
        for line in [poly.exterior,*poly.interiors]:
            v=list(line.coords)
            for a,c in zip(v,v[1:]):
                if hypot(c[0]-a[0],c[1]-a[1])>.002:
                    g.add(m,[(*a,b),(*c,b),(*c,t),(*a,t)],[(0,1,2,3)])
def slab(g,m,side,p,b,t):
    top(g,m,p,t);edge(g,side,p,b,t)
def rail(g,a,b,z,r,mat):
    g.rod(mat,(*a,z),(*b,z),r,n=8,cap=True)
def make_hedge(g,region,z,h,tones,seed,density=2.84):
    # Low mounded tops catch skylight. Branches are kept inside each band.
    if region.is_empty:return
    rng=Random(seed)
    slab(g,tones[0],tones[0],region,z,z+h*.66)
    inner=region.buffer(-.14)
    if inner.is_empty:return
    x,y,X,Y=inner.bounds
    for _ in range(int(density*(X-x)*(Y-y))):
        u,v=rng.uniform(x,X),rng.uniform(y,Y)
        if not S.contains_xy(inner,u,v):continue
        r=rng.uniform(.135,.341)
        col=rng.choice(tones)
        a=rng.random()*tau
        peak=(u,v,z+h*rng.uniform(.92,1.19))
        verts=[peak]+[(u+r*cos(a+i*tau/6),v+r*sin(a+i*tau/6),z+h*rng.uniform(.51,.69)) for i in range(6)]
        g.add(col,verts,[(0,i+1,(i+1)%6+1) for i in range(6)])
LIME=['leaf:#546531','leaf:#6c803b','leaf:#87964a','leaf:#6f893f']
CLARET=['leaf:#5d3037','leaf:#773845','leaf:#663139','leaf:#934852']
BOTTLE=['leaf:#34482c','leaf:#415b2c','leaf:#495f32','leaf:#587340']
SILVER='metal:#aeaead'
BARK='#78695c'
def drive():
    ways=[LineString([(-71,-5.51),(-31,-5.41),(-24,-6.82),(10.37,-13.75),(18.97,-15.86),(37.85,-23),(57,-31.5)]).buffer(4.76,cap_style=2),
      LineString([(8.3,22.34),(33.6,22.3)]).buffer(3.83,cap_style=2),
      LineString([(-2.42,21),(-2.46,30.99)]).buffer(3.56,cap_style=2),
      LineString([(10.23,-22.47),(15.2,-39.1)]).buffer(4.17,cap_style=2)]
    return S.union_all([RING]+ways)
DRIVE=drive()
KERB_CUT=world(DRIVE.buffer(.18))

def circular(g,blocks,trees):
    # The island axis follows the diagonal crossing, not the road to the court.
    phi=-.196
    def rot(p):
        return rotate(p,phi,(0,0),use_radians=True)
    def xy(x,y):
        return (x*cos(phi)-y*sin(phi),x*sin(phi)+y*cos(phi))
    asphalt=DRIVE
    slab(g,'road:#b1aaa2','road:#918c87',asphalt,.019,ROAD)
    grey=Polygon([(17,-28),(22,-1),(32,-4),(58,-24),(61,-44)]).intersection(asphalt)
    top(g,'road:#797c80',grey,ROAD+.003)
    top(g,'road:#787779',asphalt.intersection(box(-75,-13,-29,2)),ROAD+.002)
    # Entry arrows and crosswalks are visible on the east and west approaches.
    for x,y,a,n,len_ in [(30.84,-20.35,-.372,9,5.48),(-34.8,-5.62,0,6,3.14)]:
        for j in range(n):
            d=(j-(n-1)/2)*.939
            g.box('road:#e0ddd3',(x-d*sin(a),y+d*cos(a),ROAD+.006),(len_,.44,.005),a)
    g.line('road:#d5bb71',(33.4,-21.1),(56.55,-31.25),.113,.004,ROAD+.006)
    g.line('road:#f4eae1',(33.4,-21.1),(34.59,-17.73),.128,.004,ROAD+.006)
    # Short pale joints, not an unbroken stripe over the central apron.
    g.line('road:#e4dfd1',(-13.00,-3.05),(-24.19,-13.43),.901,.005,ROAD+.004)
    g.line('road:#e7e0cb',(7.7,15.21),(19.05,21.97),.722,.005,ROAD+.004)
    for x,y in [(-21.3,-9.2),(6.1,19.86),(24.3,-14.5),(-28,-4.86)]:
        g.rod('#72716b',(x,y,ROAD),(x,y,ROAD+.01),.282,n=24,cap=True)
        for j in (-.13,0,.13):g.box('#52524c',(x+j,y,ROAD+.012),(.02,.42,.004))
    origin=(-1.09,-5.58)
    def fan(p):
        from shapely.affinity import translate
        return rot(translate(p,*origin))
    # Five-metre drive, raised edging, shallow planted concentric fan.
    outline=Point(0,0).buffer(17.72,quad_segs=40).intersection(box(-19,0,19,19))
    area=fan(outline)
    blocks.append(area)
    slab(g,'#bcaf9c','#877d72',area,ROAD,.231)
    inset=outline.buffer(-.215)
    top(g,'grass:#587035',fan(inset),.238)
    rim=outline.buffer(-.24).difference(Point(0,0).buffer(14.50,quad_segs=40))
    make_hedge(g,fan(rim),.236,.351,BOTTLE,7)
    for j in range(9):
        t0=j*pi/9+.021;t1=(j+.75)*pi/9
        wedge=Polygon([(r*cos(t),r*sin(t)) for r,ta,tb in [(14.13,t0,t1),(5.945,t1,t0)] for t in [ta+(tb-ta)*k/9 for k in range(10)]])
        make_hedge(g,fan(wedge),.238,.331,CLARET if j%2 else ['leaf:#704045','leaf:#8f5950','leaf:#844139'],43+j,4.1)
        t=(t0+t1)/2
        u,v=xy(origin[0]+13.21*cos(t),origin[1]+13.21*sin(t))
        trees.append(('shrub',u,v,.24,1.055))
    for r,y,h,c in [(6.03,.23,.484,'grass:#526c32'),(4.296,.22,.342,'grass:#838172'),(2.021,.22,.354,'grass:#888149')]:
        p=Point(0,0).buffer(r,quad_segs=26).intersection(box(-8,y,8,8))
        slab(g,c,'#626746',fan(p),.227,h)
    arc=Point(0,0).buffer(4.36).intersection(box(-5,.215,5,5)).difference(Point(0,0).buffer(2.10))
    make_hedge(g,fan(arc),.36,.176,['leaf:#777289','leaf:#9993a9','leaf:#96859d'],34,12)
    x,y=xy(-4.08,3.72)
    trees.append(('camphor',x,y,.236,1.21))
    lower=rot(Polygon([(x,-15.34-5.51*(1-(x/12.35)**2)) for x in [-12.35+i*24.7/38 for i in range(39)]]))
    blocks.append(lower)
    slab(g,'#c3b6a6','#85817a',lower,ROAD,.215)
    make_hedge(g,lower.buffer(-.16),.214,.465,LIME,19)
    purple=rot(Polygon([(x,-15.63-1.475*(1-(x/7.44)**2)) for x in [-7.44+i*14.88/30 for i in range(31)]]))
    make_hedge(g,purple,.59,.132,['leaf:#663343','leaf:#743a53','leaf:#87455f'],20,6)
    for j in range(-4,5):
        u=1.99*j
        trees.append(('shrub',*xy(u,-19.86+u*u*.035),.26,.435))

def display(g,blocks,a,b,z,back=False):
    # Open frames stay empty between student events.
    dx=b[0]-a[0];dy=b[1]-a[1];w=hypot(dx,dy);t=atan2(dy,dx)
    def at(x,y,h):
        return (a[0]+cos(t)*x-sin(t)*y,a[1]+sin(t)*x+cos(t)*y,z+h)
    bays=ceil(w/4.71) if back else 7
    for j in range(bays+1):
        x=w*j/bays
        g.box(SILVER,at(x,0,1.52),(.13,.122,3.04),t)
        g.box('metal:#848786',at(x,0,.082),(.236,.244,.17),t)
        g.box('#a5a59e',at(x,0,3.058),(.177,.174,.074),t)
    for h in (.44,2.986):g.box(SILVER,at(w/2,0,h),(w+.09,.093,.081),t)
    if back:
        g.box('#666865',at(w/2,.029,1.691),(w-.125,.052,2.444),t)
        g.box('#949697',at(w/2,0,1.695),(w-.189,.019,2.408),t)
    blocks.append(LineString([a,b]).buffer(.088,cap_style=3))

# The four dark surrounds in the aerial are distinct from the low brick wells.
# Local metre offsets derived from the four corners of the basketball slab.
SQUARE_WELLS=((-56.4,-28.4),(-56.1,-36.7),(-49.9,-52.2),(-46.8,-42.2),
              (-38.5,-36.3),(-38.3,-42.4),(-38.6,-48.4),(-38.3,-54.2),(-38.3,-60.5),
              (-29.1,-60.3),(-14.4,-47.6),(-7.4,-47.9),(-4.1,-53.5),(2.1,-54.5))
SURROUNDS=(5,7,10,12)
# Bench locations within the fence-side belt are estimates from ground views.
FENCE_BENCHES=((-25.03,-66.57),(-18.16,-66.63))

def surround(g,blocks,x,y,z=PAVE):
    # Stone piers with darker feet and a shallow rebate below the timber.
    # The front of each seat is open. Keep soil and leaves in the middle.
    d=1.038
    for i in (-1,1):
        for j in (-1,1):
            u,v=x+i*d,y+j*d
            g.box('#827d72',(u,v,z+.019),(.491,.491,.04))
            g.box('#ada89e' if i==j else '#b7b2a9',(u,v,z+.227),(.517,.517,.394))
            g.box('#c6c3b9',(u,v,z+.43),(.509,.509,.018))
    for j in range(4):
        a=j*pi*.5
        def plank(m,u,v,h,w,b,t):
            g.box(m,(x+u*cos(a)-(v+d)*sin(a),y+u*sin(a)+(v+d)*cos(a),z+h),(w,b,t),a)
        for side in (-1,1):
            plank('metal:#40372e',0,side*.146,.359,1.59,.043,.052)
            plank('metal:#53463e',side*.727,0,.381,.055,.376,.029)
        for i in range(5):
            plank(('#5d392b','#664231','#704732','#694736','#603d2f')[i],0,(i-2)*.084,.412,1.571,.076,.06)
    blocks.append(rect(x,y,2*d+.516,2*d+.516))

def bench(g,blocks,x,y):
    # Looking away from the court. Curved metal ends visible in the November
    # festival photo, separate from the low seats around the tree wells.
    z=.107
    for j,m in enumerate(('#734b37','#764b3a','#815443','#704833','#805545')):
        g.box(m,(x,y+.097*j-.19,z+.416),(1.744,.088,.046))
        if j<3:g.box(m,(x,y-.221-.023*j,z+.564+.105*j),(1.744,.045,.095))
    for side in (-1,1):
        u=x+.823*side
        def link(a,b,r):
            g.rod('metal:#834639',(u,y+a[0],z+a[1]),(u,y+b[0],z+b[1]),r,n=8,cap=True)
        link((-.24,.367),(.24,.367),.026)
        link((-.205,.32),(-.318,.821),.025)
        for sign in (-1,1):
            link((.216*sign,-.046),(-.116*sign,.381),.024)
        arc=[(.246*cos(pi*j/16),.373+.263*sin(pi*j/16)) for j in range(17)]
        for a,b in zip(arc,arc[1:]):link(a,b,.022)
    blocks.append(rect(x,y-.03,1.78,.606))

def fork(g,x,y,side):
    # The low fork is visible below the crowns, especially in the April side view.
    def p(u,v,w):return (x+side*u,y+v,PAVE+w)
    for a,b,r,t in [((0,0,.78),(.38,.185,1.51),.148,.124),
                    ((.38,.185,1.51),(.51,.16,2.46),.126,.108),
                    ((.51,.16,2.46),(.87,.28,3.54),.108,.081),
                    ((.87,.28,3.54),(1.66,.45,4.28),.083,.036),
                    ((.51,.16,2.46),(1.21,-.41,3.11),.078,.043),
                    ((1.21,-.41,3.11),(1.39,-.76,3.88),.048,.024)]:
        g.rod('#655446',p(*a),p(*b),r,t,n=9)

def litter(g,blocks,x,y,t,z):
    g.box('metal:#84837c',(x,y,z+.382),(.61,.467,.777),t)
    g.box('#646259',(x,y,z+.802),(.652,.494,.12),t)
    g.box('#64615c',(x,y,z+.046),(.66,.492,.091),t)
    g.box('metal:#c2b8a3',(x,y,z+.895),(.696,.54,.066),t)
    g.box('#ccb651',(x+.246*sin(t),y-.246*cos(t),z+.654),(.456,.028,.176),t)
    for h,m,d,w in [(.656,'#81775c',.249,.131),(.633,'#afa070',.254,.071),(.211,'#352e27',.25,.104),(.151,'#958875',.257,.029)]:
        g.box(m,(x+d*sin(t),y-d*cos(t),z+h),(.361,.018,w),t)
    blocks.append(rect(x,y,.66,.54,t))

# The thin brick kerbs are not a continuous fence around the square.
def well(g,blocks,trees,x,y,sz=1.97,scale=.87,sp='camphor',brick=True,z=PAVE,surrounded=False):
    p=rect(x,y,sz,sz)
    if not surrounded:blocks.append(p)
    slab(g,'grass:#373629' if surrounded else 'grass:#62673b','#817266',p,z,z+.045)
    if brick:
        n=round(sz/.236)
        for side in (-1,1):
            for k in range(n):
                u=-sz/2+(k+.5)*sz/n
                col=['#885946','#976956','#946453','#a6755c'][int((3*k+side+x)%4)]
                g.box(col,(x+u,y+side*(sz-.108)/2,z+.064),(sz/n-.008,.107,.124))
                g.box(col,(x+side*(sz-.108)/2,y+u*(sz-.21)/sz,z+.064),(.107,(sz-.21)/n-.007,.125))
    # Narrow clumps of strap-like leaves.
    rng=Random(round(319*x+131*y))
    # Liriope rises well above the low curb on the eastern approach.
    dense=brick and (x,y) in SQUARE_WELLS
    for _ in range(round((32 if dense else 24 if surrounded else 5.5)*sz**2)):
        u=x+rng.uniform(-.415,.415)*sz;v=y+rng.uniform(-.415,.415)*sz
        for j in range(9 if dense or surrounded else 7):
            a=rng.random()*tau
            h=rng.uniform(.25,.478) if dense else rng.uniform(.32,.542) if surrounded else rng.uniform(.13,.28)
            c,s=cos(a),sin(a)
            pts=[(u-s*.019,v+c*.019,z+.046),(u+s*.02,v-c*.02,z+.046),
                 (u+h*.29*c+s*.021,v+h*.29*s-c*.021,z+h),
                 (u+h*c,v+h*s,z+.043+h*(.28 if dense else .52)),(u+h*.29*c-s*.021,v+h*.29*s+c*.021,z+h)]
            g.add(rng.choice(BOTTLE),pts,[(0,1,2,4),(4,2,3)])
    if sp:
        trees.append((sp,x,y,z+.045,scale))
        if sp=='plane':
            g.rod('#d4d0ba',(x,y,z+.049),(x,y,z+.955),.276*scale,.247*scale,12,True)

def student_square(g,blocks,trees):
    # Follow the two changes of direction and the loop in the eastern strip.
    # The paving and inlay are complementary polygons with no coplanar overlap.
    east=curve((6.4,-48.1),
       ((3,-44.05),(-5.81,-42.93),(-4.8,-49.03)),
       ((-4.52,-51.42),(-.4,-50.24),(-.21,-53.74)),
       ((-.18,-57.3),(-6,-57.12),(-8.65,-54.25)),
       ((-11.54,-51.53),(-14.55,-54.98),(-16.94,-54.56)),
       ((-19.07,-53.75),(-18.91,-49.17),(-20.45,-45.1)),
       ((-22.11,-41.52),(-15.98,-40.98),(-16.24,-44.83)),
       ((-16.45,-47.71),(-21,-52.26),(-24.3,-53.05)),
       ((-32.48,-51.88),(-41.75,-50.57),(-49.82,-52.21)))
    west=curve((-70.44,-18.15),((-67.6,-27.64),(-60.54,-29.81),(-59.09,-27.96)),
       ((-56.24,-25.63),(-56.46,-24.25),(-53.99,-24.58)),
       ((-47.48,-25.22),(-52.98,-30.96),(-56.42,-37.53)))
    branch=LineString([(-55.42,-35.53),(-41.77,-37.67),(-42.51,-50.57)])
    joint=S.union_all([v.buffer(.921,cap_style=2,join_style=2) for v in (east,west,branch)])
    paving=PLAZA.difference(RING.buffer(.066))
    top(g,'fanstone:#cec6bf',paving.difference(joint),PAVE)
    top(g,'road:#85666a',paving.intersection(joint),PAVE)
    edge(g,'#958d82',paving,-.035,PAVE)
    # Narrow service paths at the fence plus an east-side connection.
    verge=box(-71,-68.33,12.32,-65.23)
    slab(g,'road:#ad9c89','#77716b',verge.difference(paving),.002,.065)
    strip=box(-43.92,-68.28,4.94,-66.17).difference(box(-13.51,-68.5,-11.19,-66))
    slab(g,'grass:#65573a','#877b67',strip,.067,.125)
    for x,y,sc in [(-41.1,-66.96,.92),(-35.12,-67.04,1.02),(-27.49,-67.26,1.09),
                   (-22.39,-66.69,.97),(-14.04,-67.01,1.02),(-6.91,-66.44,.99),
                   (-3.53,-66.57,.94),(1.24,-67.32,.98)]:
        trees.append(('plane',x,y,.118,sc))
        blocks.append(Point(x,y).buffer(.33))
        g.rod('#d6d1bd',(x,y,.103),(x,y,1.023),.31*sc,.271*sc,12,True)
    for x,y in FENCE_BENCHES:bench(g,blocks,x,y)
    # Seven open bays of the aluminium display frame, parallel to the courts.
    display(g,blocks,(-29.7,-64.21),(4.09,-64.21),PAVE)
    # The square island by the west entrance and staggered display frames.
    centre=rect(-42.54,-26.82,9.64,11.98,-.018)
    blocks.append(centre)
    slab(g,'#a4866a','#897365',centre,PAVE,.217)
    make_hedge(g,centre.buffer(-.15),.216,.417,BOTTLE,47,1.7)
    for x,y in [(-45.18,-30.13),(-42.22,-24.14),(-39.79,-30.21)]:
        trees.append(('camphor',x,y,.27,.82))
    display(g,blocks,(-47.45,-20.35),(-37.76,-20.69),PAVE,True)
    display(g,blocks,(-35.99,-22.07),(-35,-27.77),PAVE,True)
    display(g,blocks,(-29.83,-26.95),(-26.77,-30.79),PAVE,True)
    # Irregular planted islands survive in the gap between both paved panels.
    beds=[([(-30.72,-29.28),(-27.64,-32.42),(-30.96,-38.02),(-32.47,-36.18)],.47),
          ([(-31.42,-43.03),(-29.62,-42.32),(-26.63,-45.71),(-29.97,-50.04),(-30.86,-49.7)],.72),
          ([(-27.88,-41.44),(-21.14,-39.95),(-22.66,-44.84)],.679),
          ([(-25.18,-47.38),(-23.96,-46.73),(-21.47,-48.94),(-23.12,-49.86)],.461)]
    for j,(ps,r) in enumerate(beds):
        p=lump(ps,r)
        blocks.append(p)
        slab(g,'#948571','#807361',p,PAVE,.196)
        make_hedge(g,p.buffer(-.158),.195,.382,[BOTTLE,CLARET,LIME,BOTTLE][j],136+j)
    for x,y in [(-28.47,-38.55),(-26.52,-50.38)]:
        p=Point(x,y).buffer(1.112,quad_segs=8)
        blocks.append(p)
        make_hedge(g,p,PAVE,.449,BOTTLE,72)
    for i,(x,y) in enumerate(SQUARE_WELLS):
        sc=(.87,.86,.822,.56,0,.899,0,.887,0,1.08,.91,.817,.955,.75)[i]
        sp=None if not sc else 'plane' if i in (7,9) else 'square' if i in (11,12) else 'camphor'
        if i in SURROUNDS:
            well(g,blocks,trees,x,y,1.613,sc,sp,False,surrounded=True)
            surround(g,blocks,x,y)
            if i in (10,11,12):fork(g,x,y,-1 if i==11 else 1)
        else:
            well(g,blocks,trees,x,y,2.32 if i<3 else 1.946,sc,sp,i in (0,1,2,11,13))
    # The metal receptacles project behind the seat in the north view.
    for x in (-2.73,-6.48):litter(g,blocks,x,-63.33,pi,PAVE)
    # Narrow tree strip along the southern half of the traffic circle.
    for j,(x,y) in enumerate([(-64,-13.7),(-58,-14.7),(-51.83,-15.22),(-45.9,-15.47),
                (-39,-16.41),(-32.19,-20.56),(-25.1,-29.94),(-17.06,-35.07),(-11.71,-36.61),
                (-5.2,-37.92),(3.95,-42.55),(8,-48.5),(9.6,-55),(10.94,-60.4)]):
        well(g,blocks,trees,x,y,1.856,.81+.06*sin(j),'plane' if 4<=j<10 else 'camphor',j<5)
    # Painted cycle rectangle and yellow/black speed strip at the lip.
    a=atan2(-.855,6.36)
    x,y=-4.06,-34.7
    for k in (-1,1):
        g.box('road:#e1d9cc',(x-.865*k*sin(a),y+.865*k*cos(a),PAVE+.003),(5.06,.089,.005),a)
        g.box('road:#e3dbcb',(x+2.491*k*cos(a),y+2.491*k*sin(a),PAVE+.003),(.082,1.74,.005),a)
    def at(u,v):return x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)
    for c in (-.492,.492):
        for j in range(14):
            q=tau*j/14;r=tau*(j+1)/14
            g.line('#d2cfc7',at(c+.265*cos(q),.265*sin(q)-.141),at(c+.265*cos(r),.265*sin(r)-.141),.044,.005,PAVE+.003)
    for a1,a2 in [((-.49,-.14),(-.21,.174)),((-.49,-.14),(-.012,-.14)),((-.012,-.14),(.336,.213)),((.49,-.14),(.29,.336)),((.29,.336),(.441,.366)),((-.228,.222),(.324,.208)),((-.228,.248),(-.012,-.14)),((-.317,.288),(-.114,.288))]:
        g.line('#d4d3cb',at(*a1),at(*a2),.044,.005,PAVE+.003)
    for j in range(13):
        X,Y=at((j-6)*.348,1.29)
        g.box('#d6ac40' if j%2 else '#3b3834',(X,Y,.114),(.334,.268,.046),a)
    for j in range(20):
        trees.append(('camphor',-61.6-4.4*(j%3)+.54*sin(j),-29.66-(j//3)*5.45,.008,.754+.17*cos(j)))
    # Only the visible low pale structure and its slatted canopy are modelled.
    x,y=-51.48,-61.65
    blocks.append(rect(x,y,4.96,5.35))
    g.box('wall:#cdcfcf',(x,y,1.286),(4.96,5.35,2.608))
    g.box('#dbdcd6',(x,y,2.638),(5.23,5.51,.16))
    for i in range(9):
        g.box('metal:#716b65',(x,y+.54-i*.339,2.827),(4.863,.146,.229))

def small_stage(g,blocks,trees):
    z=.112
    corner(g,blocks,trees)
    # Six equal modules per square, white border and darker inserts at crossings.
    x0,y0=41.312,-.718
    g.box('road:#807c72',(x0,y0,.043),(25.25,25.25,.111))
    rng=Random(8265)
    for j in range(-36,36):
        for k in range(-36,36):
            m='#a24f3e' if k%6==0 and j%6==0 else '#ded4c0' if k%6==0 or j%6==0 else rng.choice(['#bfb5a4','#bdb4a5','#b8af9f','#c2b9aa'])
            x=x0+(k+.5)*.35;y=y0+(j+.5)*.35
            w=.172
            g.add('road:'+m,[(x-w,y-w,z),(x+w,y-w,z),(x+w,y+w,z),(x-w,y+w,z)],[(0,1,2,3)])
    for x,y,h in [(30.4,9.43,1.07),(35.85,10.12,1.21),(42.33,10.44,1.04),(48.71,10.65,1.24),(52.21,8.56,1.05),
                  (52.28,2.61,1.11),(51.54,-3.8,1.19),(49.64,-10.04,1.01),(43.61,-11.27,1.07),(36.1,-11.06,1.14),
                  (30.3,-8.97,.79),(30.05,-2.77,1.12),(30.21,3.19,1.08)]:
        well(g,blocks,trees,x,y,2.061,h,'camphor',False,z)
    for b in (box(32.07,9.293,39.3,11.492),box(42.3,9.293,50.24,11.492),box(50.51,-6.588,53.38,6.77),box(39.12,-12.67,48.68,-10.145)):
        blocks.append(b)
        make_hedge(g,b,z,.751,BOTTLE,83,3.11)
    # Sloped edge facing the east crossing. The footway follows the
    # two bends of the road as far as the side path to the dining hall.
    slab(g,'road:#a18278','#93837b',APRON,.012,.101)
    top(g,'road:#aa9e93',box(39.1,11.86,43.54,20.28),.058)
    a=-.372;c,s=cos(a),sin(a)
    def at(x,y,z):return (30.84+c*x-s*y,-20.35+s*x+c*y,z)
    def piece(m,x,y,z,w,d,h):
        g.box(m,at(x,y,z),(w,d,h),a)
    for j in range(-3,25):
        x=j*.96
        h=.034 if abs(x)<2.8 else .153
        piece('#c3b8a3',x,4.842,.074+h/2,.949,.219,h)
        if j<=-4 or j>=4:piece('#e0ae44',x,4.839,.077+h,.945,.201,.012)
        if j>=-3:
            piece('#baae96',x,-4.815,.123,.948,.18,.176)
            piece('#d9a93b',x,-4.815,.215,.946,.169,.018)
    # A paired bin, open handles and separate slots. Do not copy the
    # temporary stall, people or promotional displays in the photographs.
    dx,dy=-1.62,5.64
    x,y,_=at(dx,dy,0)
    blocks.append(rect(x,y,1.36,.638,a))
    for k in (-1,1):
        off=dx+k*.317
        piece('#564638',off,dy,.558,.617,.577,.853)
        piece('#392e25',off,dy,.875,.572,.592,.182)
        piece('#43372f' if k<0 else '#365972',off,dy+.296,.496,.528,.026,.484)
        piece('#bbb3a7',off,dy+.316,.63,.168,.015,.026)
        for cx in (-.23,.23):piece('#79614d',off+cx,dy+.301,.907,.046,.092,.303)
    piece('#594939',dx,dy,1.058,1.347,.689,.117)
    piece('#a78863',dx,dy,1.117,1.341,.676,.035)
    piece('#2c2c2b',dx,dy,.145,1.291,.622,.109)
    for i in (6.91,9.64,11.73):
        x,y,_=at(i,4.421,0)
        blocks.append(Point(x,y).buffer(.084))
        for z0,z1,col,r in ((.078,.161,'#898783',.116),(.16,.514,'#cecdc8',.065),
               (.514,.689,'#993834',.064),(.689,.849,'#deded9',.065),(.849,.967,'#af483d',.064)):
            g.rod(col,(x,y,z0),(x,y,z1),r,n=10,cap=True)

# Two curved roof sections can be resolved across the crossing. Their use
# and doors are unknown. Keep them inside the tree belt, without any text.
def corner(g,blocks,trees):
    core=Point(27.81,-33.91).buffer(4.23,quad_segs=16)
    side=Point(25.381,-34.11).buffer(5.748,quad_segs=20).difference(core.buffer(.03))
    for b,z in ((core,3.94),(side,3.366)):
        blocks.append(b)
        slab(g,'#354359','#d6ccbb',b,.001,z)
        slab(g,'#c4c1b4','#c4c1b4',b.difference(b.buffer(-.122)),z,z+.148)
    for j in range(-4,5):
        d=(4.12**2-(j*.944)**2)**.5
        g.line('#515865',(27.81+j*.944,-33.91-d),(27.81+j*.944,-33.91+d),.048,.018,3.945)
        for i in range(-4,5):
            if hypot(i,j)<4:g.box('#a3a494',(27.81+j*.944,-33.91+i*.944,3.975),(.113,.113,.069))
    for i,(x,y) in enumerate([(22.52,-27.47),(26.03,-27.58),(19.256,-32.126),
       (19.187,-37.416),(25.68,-42.45),(28.47,-45.26),(25.23,-51.571),
       (24.41,-55.39),(32.881,-40.076),(35.36,-34.63),(35.68,-30.59),
       (30.54,-25.966),(40.422,-36.1),(31.49,-44.27),(39.55,-40.81)]):
        trees.append(('camphor',x,y,.002,.933+.164*cos(i*2)))
    # Cluster north-west of the hub, kept off both the building and the road.
    for i,(x,y) in enumerate([(-34.14,3.27),(-38.15,3.23),(-29.71,3.58),(-30.56,9.07),(-25.81,14.61)]):
        trees.append(('camphor',x,y,.005,.946+.117*cos(i)))
    for i,(x,y) in enumerate([(29.54,15.48),(34.44,15.862),(48.36,15.473),
          (36.97,-15.16),(47.32,-14.32),(53.041,-14.984)]):
        trees.append(('camphor',x,y,.013,1.108+.133*sin(i)))

@lru_cache(None)
def plan():
    objects={};blocks=[];trees=[]
    for k,fn in [(ISLAND,circular),(SQ,student_square),(STAGE,small_stage)]:
        objects[k]=g=Kit()
        fn(g,blocks,trees)
    return objects,blocks,trees

def build_extra(data,mesh):
    for k,g in plan()[0].items():
        for m,v,faces in g.parts():mesh(k,m,[F.p(*pt) for pt in v],faces)
def obstacles():
    _,blocks,trees=plan()
    fixtures=[ring(p) for p in blocks if not p.is_empty]
    indices=S.STRtree(blocks)
    for species,x,y,z,size in trees:
        point=Point(x,y)
        if species!='shrub' and not indices.query(point,predicate='intersects').size:
            fixtures.append(ring(point.buffer(.215*size,quad_segs=3)))
    return fixtures
def floors():
    return [[z,ring(q),[]] for z,p in [(PAVE,PLAZA),(.112,box(28.71,-13.32,53.91,11.88)),(.101,APRON),(.058,box(39.1,11.86,43.54,20.28)),(ROAD,DRIVE)] for q in S.get_parts(p)]
def in_area(x,y,*_):
    a,b=local(x,y)
    if not -81<a<58 or not -68.36<b<33:return False
    return S.contains_xy(CLEAR,a,b)
CLEAR=S.union_all([PLAZA.buffer(1.75),RING.buffer(.38),DECK.buffer(1.11),box(-71,-68.3,11.53,-64.07),box(-58,-13.4,-26,1.1),box(20,-25.74,53,-8.7)])
S.prepare(CLEAR)
def adjust(poses):
    for k,v in poses.items():
        if k.startswith(('tree_','lamp','shrub','bench','notice','sign','fallen','planter')):
            v[:]=[p for p in v if not in_area(*p)]
    for j,(sp,x,y,z,sc) in enumerate(plan()[2]):
        name='shrub' if sp=='shrub' else 'tree_'+sp+'_near'
        poses.setdefault(name,[]).append((*F.p(x,y,z),j*2.397%tau,sc))

def connect(nodes,edges,nid,solids):
    """Walk-only links from existing roads to photographed entries."""
    import south13
    from math import dist
    def link(way,route,name):
        road={k for i,j,f,b,r in edges if r==way and (f|b)&1 for k in (i,j)}
        start=min(road,key=lambda k:dist(nodes[k],route[0]))
        for q in route:
            if dist(nodes[start],q)<.01:continue
            if solids.query(LineString([nodes[start],q]),predicate='intersects').size:
                raise ValueError(name,nodes[start],q)
            dest=nid(q)
            edges.append([start,dest,1,1,name+'-estimate'])
            start=dest
    link('w130799729',[wp(-10,y) for y in (-28.9,-35,-41,-47)],'east-square')
    link('w130799875',[wp(-5,-10.64)],'east-circle')
    link('w130799902',[wp(40.47,y) for y in (17,11,5.61)]+[wp(41.3,-1.13)],'east-stage')
    # Enter through the western break in the track fence and the north
    # break in the basketball fence. Keep the entire apron pedestrian only.
    link('w130799919',[list(south13.T.p(x,-33.24)[:2]) for x in (-51.92,-46)],'south-track')
    from courts10 import basis
    court=basis(17)
    link('w279490027',[wp(11.3,-63.32),wp(6.41,-65.22),wp(2.55,-65.78),
         wp(-2.33,-65.51),wp(-8.23,-65.48),wp(-12.58,-66.7),
         list(court.p(22.943,24.13)[:2])],'east-basketball')
    link('w279491459',[list(south13.G.p(3.6,-4)[:2]),list(south13.FRONT)],'south-hall')

def view(k,place,title,group,eye,target,lens):
    x,y=wp(*eye);u,v=wp(*target[:2])
    pose=(x,y,atan2(u-x,v-y),atan2(target[2]-1.75,hypot(u-x,v-y)),lens)
    return ('detail_'+k,place,title,'东转'+group,tuple(round(t,6) for t in pose))
VIEWS13=[
 view('eastSq',SQ,'东转小广场·树池石座','座椅',(-3.21,-35.86),(-6.35,-53.61,2.313),.428),
 view('eastCurve',SQ,'东转小广场·曲线铺装','扇形石砖',(-10.74,-48.743),(-4.82,-53.01,1.1),.855),
 view('eastDisplay',SQ,'东转小广场·展架','展板球场',(-6.62,-58.29),(-19.71,-64.26,1.49),.896),
 view('eastBed',SQ,'东转小广场·花坛','三角区',(-36.01,-43.8),(-25.03,-40.01,1.06),.844),
 view('eastWalk',SQ,'东转小广场·西口','林荫',(-56.09,-18.69),(-37.41,-29.25,.92),.898),
 view('eastIsland',ISLAND,'东区大转盘·花坛','绿岛',(-10.29,-10.327),(-2.97,1.137,1.36),.843),
 view('eastRoad',ISLAND,'东区大转盘·思源南路','环岛',(25.8,-16.53),(-3.71,-9.31,1.49),.689),
 view('eastStage',STAGE,'东转小舞台·方格广场','二餐西侧',(38,-9),(42,4,1.26),.852),
 view('eastHoops','w157184431','东转球场·篮球','篮球场',(-29.2,-71.69),(-45.18,-83.309,1.989),.937),
 view('eastVolleys','w157184431','东转球场·排球','排球场',(-39.22,-116.67),(-23.62,-109.01,1.68),.852)]
FLOORS13={v[0]:{SQ:PAVE,ISLAND:ROAD,STAGE:.112}.get(v[1],0.) for v in VIEWS13}
