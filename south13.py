"""SJTU South Gymnasium and track. Source frames and estimates in SOUTH13.md.
Local X on the west front runs towards the track. Local Y points into the hall.
"""
from math import pi,tau,cos,sin,atan2,hypot
import shapely as S
from buildings import Frame,Batch,tess
from hall8 import frame,volume,windows
from food8 import face,blade
import courts10 as C
import campusletter12 as letters

ID='south13-gym'
TRACK=C.LOC[10][0]
def gym(b=None):
    return frame(C.basis(10,b),-5.8,120.4,-pi/2+.195)
G=gym()
T=C.basis(10)
# The west hall projects farther south than the east hall. Tie the platforms
# to the apron rather than closing the approach with a single bounding box.
PLAN=[(-18.32,0),(18.32,0),(18.32,18.61),(16.34,18.61),(16.34,21.87),
      (19.52,21.87),(19.52,39.42),(15.1,39.42),(15.1,43.04),(-19.23,43.04),
      (-19.23,18.61),(-18.32,18.61)]
FRONT=G.p(0,-1.51)[:2]
RECORDS=[dict(id=ID,name='南区体育馆',kind='building',group='体育场馆',
              aliases=['南体','南体馆','老体育馆','南区体育馆西门','南体乒乓球馆'],
              points=C.world(G,PLAN),levels=4,height=17.962,position=G.p(0,19),
              entry=G.p(0,0)[:2],walkDoor=FRONT,
              note='西门依据校图119的白色竖肋、体育馆金字、三组门和西侧回车岛。校图鸟瞰和方块交大核对并列屋顶、南侧连接和高窗。屋面曲率及后墙为估计。')]
EVIDENCE={ID:[119]}
LINKS={TRACK:'https://news.sjtu.edu.cn/zlzt_fcxl/20250919/214471.html'}
def attach(d):
    for item in d['areas']:
        if item['id']==TRACK:
            item['aliases']=list(dict.fromkeys(item.get('aliases',[])+['南体','南体操场','南体田径场','南体足球场','南体主席台','南体单杠','南区田径场','南区操场']))
W='#e6e4dd';IV='#f3f1e9';SH='#bcbcb5';EDGE='#a9aaa5';GL='glass:#394955';M='metal:#788181'
def gold(f):
    # Strokes traced in three 32 px-high boxes from marker 119. The shadows
    # (particularly behind 体 and 育) are not counted as ink.
    groups=[
    (0,[
    [(10,6),(11.9,6.7),(13.1,8.1),(12.5,10.2),(8.9,15.1),(8.4,17.3),(6.7,18),(5.4,16.6),(5.7,15.2),(8.1,11.8),(10.1,8.3)],
    [(8,15),(9.6,14.6),(11.4,17.4),(10.9,24.1),(11,27.7),(9.3,27.4),(8.35,24.5)],
    [(12.8,17),(16.23,14.8),(19.5,11.1),(23.5,8.6),(25.7,9.9),(25.14,11.2),(20.3,13.8),(15.3,18.5),(13.1,18.2)],
    [(18.7,5.1),(20.8,4.6),(22.9,6.6),(22.1,11.1),(20.6,19.3),(21.73,28.4),(20.54,30.69),(18.9,29.01),(17.31,25.24),(17.17,23.94),(19.06,25.36),(18.5,20),(20.39,8.74)],
    [(18.57,14.96),(20.03,13.79),(19.21,17.64),(16.37,23.75),(14.34,25.43),(14.1,23.49)],
    [(14.51,23.01),(16.94,21.49),(18.86,21.68),(20.57,22.8),(21.18,24.48),(17.71,23.42),(15.4,23.81)],
    [(20.9,22.7),(24.6,20.12),(26.51,20.22),(28.63,23.06),(28.34,24.7),(26.11,25.67),(24.83,24.51),(25.84,22.51),(24.32,22.37),(21.11,24.16)]]),
    (60,[
    [(15.1,2),(17.4,2.3),(20.2,5.3),(20.1,7.2),(17.7,6.4)],
    [(5,7.8),(10,8.1),(19,6.3),(26.2,7.3),(28.2,9.1),(27.5,10.2),(22.3,8.5),(14,9),(7.2,10.9)],
    [(14,7.5),(17.2,8.1),(14.3,11.8),(19.4,10.9),(21.9,11.4),(23,13.9),(20.8,14.1),(18.8,12.7),(11.3,14.8),(10,12.9)],
    [(12.2,16.7),(13.3,15.8),(14.4,17.5),(14.1,27.3),(12.8,29.4),(11.7,26.8)],
    [(13.5,16.8),(18.5,14.7),(21.1,14.5),(22.1,15.4),(21.8,26.9),(20.2,30.7),(18.2,29.4),(16,25.1),(19.3,26.4),(19,17),(15,18.2)],
    [(13.4,20.4),(16.6,18.4),(17.3,19.7),(13.3,22.3)],
    [(13.4,22.2),(17,21.6),(18,22.8),(14.1,24.3)]]),
    (117,[
    [(11.7,4.4),(13.5,5.4),(14.4,7.4),(10.2,14.8),(6.6,22.6),(5.1,22.9),(6.6,18.9)],
    [(10.6,11.3),(14.1,9.4),(16.4,10.9),(15,14.2),(12.2,16),(13.6,12.3),(10.4,13.8)],
    [(11.5,15.1),(13.6,15.5),(14.4,22.2),(16.3,17.5),(16.2,23.8),(14.6,27.2),(12.5,25.6),(11.7,23.4)],
    [(21.1,3.8),(23.8,4.8),(24.5,7),(22,7.5)],[(17.3,7.5),(19.3,9.5),(18.7,14.3),(16.8,15.2)],
    [(18.4,9.7),(23.4,7.3),(27.6,6.9),(30.2,8.8),(27.3,11.4),(26.6,9.6),(19.3,11.2)],
    [(20.4,12),(22.8,12.7),(22,25),(20.7,27.9),(19.6,24.4)],
    [(21.7,12.4),(25.6,11.5),(27.3,12.3),(26.2,17.1),(21,18.3),(21,16.3),(24.1,15.8),(24.8,13.7),(21.7,14.3)],
    [(21.4,20.5),(25.4,18.7),(27.8,19.8),(27.4,24.6),(29.4,25.7),(20.6,25.9),(21,24.5),(25.5,23.8),(25.4,21.1),(21.4,22.2)]])]
    p=S.union_all([S.Polygon([(x+offset,32-z) for x,z in row]).buffer(0) for offset,rows in groups for row in rows])
    p=p.buffer(.22,quad_segs=2).buffer(-.17,quad_segs=2)
    p=S.affinity.affine_transform(p,[.0451,0,0,.0451,-3.43,0])
    letters.relief(f,S.orient_polygons(p),'metal:#edc451','metal:#986c1f',0,-1.56,15.653,.092)

def roof(f,start,end,left,right,h,rise):
    # Broad, shallow barrel over the hall. Standing seams and tonal changes
    # run in the direction of fall, with one upstand along each outside edge.
    def profile(t):return h+rise*(1-(2*t-1)**2)
    for j in range(14):
        x=left+(right-left)*j/14;u=left+(right-left)*(j+1)/14
        for k in range(10):
            y=start+(end-start)*k/10;v=start+(end-start)*(k+1)/10
            z=profile(k/10);r=profile((k+1)/10)
            shade=('#88898d','#919195','#8f8e92','#939497')[(j*7+j//3+k//4)%4]
            face(f,shade,(x,y,z),(u,y,z),(u,v,r),(x,v,r))
            blade(f,'#a6a5a7',x,.058,y,z+.026,v,r+.026,.061)
    for sign,x in [(-1,left),(1,right)]:
        for k in range(10):
            y=start+(end-start)*k/10;v=start+(end-start)*(k+1)/10
            z=profile(k/10);r=profile((k+1)/10)
            q=[(x,y,h-.15),(x,v,h-.15),(x,v,r),(x,y,z)]
            face(f,W,*(q if sign>0 else q[::-1]))
            blade(f,'#5f6369',x,.21,y,z+.05,v,r+.05,.192)
    for y in (start,end):f.box('#55585e',(left+right)/2,y,h-.089,right-left,.149,.254)

def facade(f):
    # A genuine recessed entrance, with a continuous lintel bridging it.
    f.box(W,0,9.305,3.624,36.64,18.61,13.886)
    f.box(W,0,10.064,-.04,36.64,17.092,3.664)
    for side in (-1,1):
        f.box(W,11.534*side,.759,-.04,13.572,1.518,3.664)
        f.box('#8c887e',4.731*side,.756,.337,.052,1.535,3.26)
    f.box(W,-2.065,30.825,-.035,34.27,24.43,14.97)
    f.box('#a9acaa',0,-.021,.027,36.68,.101,.391)
    for h,d in [(4.12,2.37),(7.07,2.28),(11.68,2.14)]:
        f.box(SH,0,-.034,h,36.61,.111,d)
    # 17 bays. The lower windows, three horizontal ties and small white
    # eyebrows behind the fins are distinct from the fins' projecting noses.
    for i in range(-8,9):
        x=i*1.984
        for z,h in ((4.045,2.955),(7.284,4.01),(11.612,3.117)):
            # Darken the inner returns, especially under the concrete lintel.
            f.panel('#92918a',x,-.097,z,1.67,h)
            f.panel('#635f55',x,-.115,z+h-.419,1.57,.421)
        for z,h,rows in [(4.17,1.343,1),(7.255,2.36,2),(11.66,2.01,2)]:
            windows(f,x,-.138,z,1.54,h,2,rows,bar=.054)
        for z in (6.147,10.23,13.73):
            f.box('#aba696',x,-.437,z,1.74,.87,.114)
            f.box(IV,x,-.889,z,1.74,.081,.106)
            f.box('#77746b',x,-.134,z-.194,1.392,.113,.192)
        for j in range(6):
            f.box('#8c8d89',x,-.166,11.895+.28*j,1.52,.112,.062)
    for i in range(-9,9):
        x=(i+.5)*1.984
        f.box('#aaa797',x,-.455,3.648,.623,1.039,11.184)
        # The projecting rib is splayed towards the window behind it.
        # Light outer nose, warm shadow in the reveal and a narrow edge.
        for s in (-1,1):
            a=x+s*.493
            b=x+s*.673
            q=[(a,-1.364,3.651),(b,-.271,3.651),(b,-.271,14.82),(a,-1.364,14.82)]
            face(f,'#9b9689' if s==1 else '#b5afa0',*(q if s==1 else q[::-1]))
            f.box('#dedbce',a,-1.362,3.65,.048,.133,11.182)
        f.box('#fcfaed',x,-1.339,3.641,.969,.272,11.24)
    for z,h in [(3.592,.511),(6.934,.36),(11.273,.382)]:
        f.box('#f2f1e6',0,-.745,z,36.71,1.632,h)
        f.box('#a6aaa9',0,-1.484,z-.063,36.61,.117,.064)
    f.box('#a9a28e',0,-.76,14.671,36.704,1.522,.172)
    f.box('#f7f6f1',0,-.769,14.731,36.72,1.567,2.866)
    f.box('#c6c7c6',0,-.774,17.597,36.77,1.593,.112)
    gold(f)
    # Inset three groups of doors, silver band and pull bars.
    for q in (-1,1):
        windows(f,q*9.681,-.124,1.966,4.639,.792,4,1,bar=.055)
        f.box(SH,q*9.681,-.166,1.906,4.857,.413,.09)
    f.box('#645b53',0,.522,.032,9.482,2.076,.313)
    f.box('#393634',0,1.397,.342,9.428,.154,3.271)
    f.box('#807f75',0,.612,3.465,9.469,1.741,.157)
    for k in range(-1,2):
        x=k*3.159
        f.box('#33332d',x,1.285,.349,2.849,.136,2.984)
        for side in (-1,1):
            f.panel('#171b1b',x+side*.569,1.193,.419,1.079,2.166)
            f.panel('#232626',x+side*1.246,1.192,.43,.218,2.163)
            f.box('#6a675e',x+side*1.122,1.16,.359,.054,.058,2.279)
            f.box('#645b52',x+side*1.405,1.186,.338,.059,.073,2.879)
            f.panel('#262624',x+side*.686,1.164,2.686,1.337,.411)
            f.box('#82796a',x+side*.686,1.157,.392,1.331,.061,.042)
        f.box('#756a58',x,1.16,.373,.053,.053,2.805)
        for z in (2.631,3.152):f.box('#7b7165',x,1.133,z,2.853,.087,.07)
        for s in (-1,1):
            f.box('metal:#bdb9ac',x+s*.137,1.058,1.031,.044,.066,.709)
    for j in range(-2,2):
        x=(j+.5)*3.159
        f.box('#aba596',x,.262,.316,.316,2.126,3.286)
        f.box(IV,x,-.764,.319,.348,.194,3.284)
        if j==0:
            f.box('#827569',x,-.869,1.97,.14,.026,.189)
            f.box('#c4c7b9',x,-.892,2.06,.131,.021,.076)
    f.box('#aea99d',0,-1.794,3.436,14.53,3.741,.365)
    for x in (-4.729,-1.579,1.579,4.729):
        f.box('#b5ab98',x,-1.537,3.222,.303,3.885,.232)
    f.box(W,0,-3.636,3.385,14.74,.138,.599)
    for j in range(7):
        f.box('#797975',2.085*(j-3),-2.346,3.411,.293,.325,.025)
    roof(f,.15,18.51,-18.31,18.31,17.523,.298)
    roof(f,18.781,42.946,-19.23,15.11,14.976,.792)
    for y in (22.823,25.74):
        for x in (-10.146,-5.06,-3.821,1.144,2.389,7.422):
            h=14.976+.792*(1-(2*(y-18.781)/24.165-1)**2)
            f.box('#646973',x,y,h-.082,1.08,.97,.269)
            f.box('#dfded5',x,y,h+.174,1.119,1.029,.152)
            f.box('#c3c1c0',x,y,h+.325,.78,.725,.041)
    for side in (-1,1):
        end=frame(f,18.326*side,0,side*pi/2)
        windows(end,9.21*side,-.089,4.706,5.376,8.445,5,6,bar=.109)
        for j in range(3):
            end.box(IV,9.21*side,-.246,4.65+2.815*j,5.854,.54,.194)
        for j in range(4):
            end.box(IV,9.21*side,-.212,5.617+1.74*j,5.562,.438,.088)
        for y in (5.307,8.173,11.039,13.905,16.771):
            windows(end,y*side,-.094,2.285,1.417,.906,2,1,bar=.068)
        for y in (3.554,12.229,18.419):
            end.box(W,y*side,-.093,.04,.281,.221,17.527)
        other=frame(f,15.084 if side==1 else -19.23,0,side*pi/2)
        windows(other,29.68*side,-.155,6.467,12.609,6.129,12,4,bar=.086)
        for j in range(7):
            other.box(IV,(23.384+j*2.102)*side,-.294,5.473,.254,.711,8.848)
        other.box(IV,29.68*side,-.38,12.745,13.111,.897,.259)
        other.box(SH,29.68*side,-.364,5.391,13.112,.745,.409)
    f.box(W,17.329,30.645,-.02,4.436,17.58,4.379)
    f.box('#525358',17.32,30.645,4.349,4.426,17.607,.112)
    f.box(W,19.493,30.645,4.433,.157,17.68,.194)
    for v in (22.911,37.043):
        f.box(SH,18.167,v,4.412,1.853,2.417,.803)
        f.box(IV,18.167,v,5.202,1.946,2.536,.131)
        for i in range(7):f.box('#787d7b',19.093,v,4.485+.087*i,.084,1.953,.042)
    rear=frame(f,-2.06,43.04,pi)
    for i in range(-4,5):
        windows(rear,i*3.48,-.076,5.994,2.735,6.521,3,4,bar=.097)
        rear.box(IV,i*3.48,-.164,12.476,2.92,.611,.197)
    for v in (-10,10):windows(rear,v,-.111,.362,3.112,2.914,3,2,bar=.085)

ISLANDS=[(-.31,-41.715),(-.332,-33.227),(-.356,-24.739)]
def median(x,y):
    return S.box(x-.893,y-2.652,x+.893,y+2.652).buffer(.783,quad_segs=5)
def border(f,points,mat,z,h,w):
    pts=list(points)
    for (x,y),(u,v) in zip(pts,pts[1:]):
        length=hypot(u-x,v-y)
        if length<.002:continue
        frame(f,(x+u)*.5,(y+v)*.5,atan2(v-y,u-x)).box(mat,0,0,z,length+.003,w,h)
def apron(f):
    # Matching two traffic directions and their three islands. The three
    # north-west corners leave the mapped junction of the two roads open.
    p=[(-7.968,-49.44),(8.856,-51.88),(8.856,-14.6),(12.21,-9.46),
       (12.21,-3.29),(17.78,-3.29),(17.78,.78),(-17.78,.78),(-17.78,-3.29),
       (-11.878,-3.29),(-11.878,-11.431),(-7.968,-17.92)]
    C.pave(f,'road:#636565',p,.051)
    border(f,p[1:6],SH,.048,.138,.212)
    border(f,p[7:10],SH,.048,.138,.212)
    for j in range(3):
        f.box('#b2b3b1',0,-1.548+.127*j,.051+.094*j,15.838,3.712-.254*j,.094)
        f.box('#d2d1cb',0,-3.404+.254*j,.125+.094*j,15.87,.143,.023)
    for s in (-1,1):
        g=frame(f,0,0,0)
        x0=7.91*s;x1=15.93*s
        q=[(x0,-2.04,.337),(x1,-2.04,.051),(x1,-.312,.051),(x0,-.312,.337)]
        face(g,'road:#bfc1be',*(q if s>0 else q[::-1]))
        face(g,'#939697',(x0,-2.04,.337),(x1,-2.04,.051),(x0,-2.04,.051))
        for k in range(6):
            x=x0+1.57*s*k
            g.post('metal:#8c8c88',x,-2.018,.337-k*.056,.892,.031,8)
        a=frame(f,x0,-2.018,-pi/2*s)
        for z in (.796,1.224):blade(a,M,0,.052,-.052,z,8.143,z-.284,.047)
        # White swan-neck columns beside the south and north curbs.
        a=frame(f,s*9.013,-14.36,pi/2*s)
        a.post(IV,0,0,.031,6.7,.071)
        a.post(SH,0,0,.034,.4,.135)
        blade(a,IV,0,.078,0,6.63,1.42,7.232,.067)
        blade(a,IV,0,.053,0,6.17,.697,6.939,.048)
        blade(a,'#12643d',0,.243,1.23,7.145,2.26,7.35,.106)
        blade(a,'#c5cebc',0,.154,1.26,7.096,2.24,7.282,.036)
    for j,(x,y) in enumerate(ISLANDS):
        area=median(x,y)
        from random import Random
        rng=Random(373+j*13)
        # Plinth, narrow drip groove and separate overhanging coping.
        volume(f,list(area.exterior.coords)[:-1],.309,.04,'#acada8','#7f817c')
        border(f,area.buffer(-.012).exterior.coords,'#646662',.306,.032,.068)
        top=area.buffer(.034,quad_segs=4)
        volume(f,list(top.exterior.coords)[:-1],.428,.338,'#d9d8d0','#e0dfda')
        for s in (-1,1):
            for k in range(7):
                f.box('#9e9d98',x+s*1.714,y+(k-3)*.841,.342,.012,.012,.087)
                f.box('#bbb9b2',x+s*1.617,y+(k-3)*.841,.425,.179,.014,.006)
        C.pave(f,'grass:#86903e',list(area.buffer(-.157).exterior.coords)[:-1],.431)
        for i in range(243):
            u=x+rng.uniform(-1.469,1.469)
            v=y+rng.uniform(-3.098,3.098)
            if abs(v-y)>2.838 and abs(u-x)>1.216:continue
            if i%4==1:
                C.line(f,('#887034','#bdaf56','#989a46')[i%3],u,v,u+.048,v+.012,.028,.436)
            for k in range(3):
                a=1.65*k+2.32*i
                h=rng.uniform(.035,.144)
                q=(.014*cos(a),.014*sin(a))
                face(f,('leaf:#818c34','leaf:#777932','leaf:#a4a147')[i%3],
                     (u-q[0],v-q[1],.431),(u+q[0],v+q[1],.431),(u-.43*h*sin(a),v+.43*h*cos(a),.431+h))

def build_extra(data,mesh):
    b=Batch(ID,mesh);f=gym(b)
    facade(f);apron(f)
    b.flush()

def adjust(poses):
    # Clear inferred foliage on the building, driveway and relaid track.
    def local(f,x,y):
        u=x-f.o[0];v=y-f.o[1]
        return u*f.c+v*f.s,v*f.c-u*f.s
    def keep(p):
        x,y=local(G,*p[:2])
        if -23<x<22.2 and -4.7<y<45.3:return False
        if -10.6<x<10.25 and -48.3<y<0:return False
        if -14<x<13 and -16<y<0:return False
        x,y=local(T,*p[:2])
        if abs(x)<53.3 and abs(y)<65.2:return False
        return hypot(x,max(0,abs(y)-42.195))>48.5
    for k,v in poses.items():
        if k.startswith(('tree_','lamp','shrub','bench','vending','sign','notice','planter','stone','shelter','fallen')):
            v[:]=[p for p in v if keep(p)]
    def add(f,x,y,key,sc,a,z=.018):
        poses.setdefault(key,[]).append((*f.p(x,y,z),a,sc))
    for i in range(9):
        add(G,-11.63,-17.41-3.581*i,'tree_redwood_'+str(i%2),.88+.096*sin(i),i*.75)
    for j,(x,y) in enumerate(ISLANDS):
        for sign in (-1,1):
            a=j*1.237+sign*1.81
            v=y+1.442*sign
            if j==2 or (j==1 and sign<0):
                add(G,x+.093*sign,v,'tree_camphor_near',.331+.031*cos(a),a,.429)
            else:
                add(G,x-.126*sign,v,'tree_osmanthus_'+str(j%2),.605+.063*sin(a),a,.429)
            if not (j==2 and sign<0):
                add(G,x+.221*sign,v+.333,'shrub',1.324+.07*sin(a),a,.429)
        if j!=2:add(G,x-.423,y-.122,'shrub',1.12+j*.28,j+1.37,.429)
    for i,(x,y,sc) in enumerate([(13.122,-7.424,1.396),(16.348,-12.734,1.004),(16.317,-16.594,1.137),(-16.22,-9.16,1.177)]):
        add(G,x,y,'tree_camphor_near',sc,i*.617)
    add(G,11.793,-11.655,'shrub',1.071,1.44)
    for i in range(6):
        add(G,-12.538+.13*cos(i),-9.04-4.121*i,'tree_redwood_'+str(i%2),1.142+.077*cos(4.1*i),i*.947)
    # Low white containers and long redwoods are visible along the west
    # and south returns. The central line north of the track stays open.
    for i in range(18):
        add(T,-50.497+.22*cos(4*i),-59.6+i*6.91,'tree_redwood_'+str(i%2),.947+.115*cos(i),i*.991)
    for i in range(22):
        for x in (57.596,63.413):
            u=x+.63*cos(i*1.81);v=-69.106+6.331*i+2.32*sin(x)
            sc=.911+.113*cos(i*2.231)
            kind='tree_camphor_'+str(i%2)
            if x<60:
                kind='tree_camphor_near'
                # Keep the full and reduced crowns behind the white wall.
                if abs(v-PLINTH_Y)<HALF+4.65:
                    u=max(u,PLINTH_X+DEPTH+.395+4.56*sc)
            add(T,u,v,kind,sc,i*.966)
    for i in range(13):
        a=.205+2.658*(i+.2)/13
        for s in (-1,1):
            if abs(cos(a))<.078 and s==1:continue
            add(T,50.412*cos(a),s*(42.16+50.412*sin(a)),'tree_camphor_'+str(i%2),.953+.122*cos(4*i+s),i*.475)
def obstacles():
    return [C.world(G,median(x,y).exterior.coords[:-1]) for x,y in ISLANDS]+list(track_obstacles())
def view(k,place,title,group,f,eye,target,lens):
    a,b=f.p(*eye)[:2];u,v,z=f.p(*target)
    pose=(a,b,atan2(u-a,v-b),atan2(z-1.66,hypot(u-a,v-b)),lens)
    return ('detail_'+k,place,title,group,tuple(round(t,6) for t in pose))
VIEWS13=[
 view('southHall',ID,'南区体育馆·西门','南体门头体育馆',G,(4.043,-37.097),(0,-1.403,8.368),.842),
 view('southTitle',ID,'南区体育馆·金字','南体题字体育馆',G,(1.737,-16.554),(0,-1.02,15.75),.428),
 view('southPlaza',ID,'南区体育馆·树岛','南体停车',G,(-4.57,-44.753),(.78,-18.822,4.036),.763)]
FLOORS13={v[0]:.051 for v in VIEWS13}

# All seven area records keep their own IDs for picking and diagrams. Their
# local zeroes differ by up to a metre. Build on the same tangent pair.
PAINT='#fbf9ee'
DAWN='road:#bb5957'
D=42.195; R=36.50; L=1.22
def pipe(f,m,a,b,r=.039,n=8):
    # Horizontal tubing including the tops of the goals and the pull-up bars.
    x,y,z=a;u,v,w=b
    g=frame(f,x,y,atan2(v-y,u-x))
    l=hypot(u-x,v-y);t=atan2(w-z,l)
    p=[g.p(x+sin(t)*r*sin(k*tau/n),r*cos(k*tau/n),z-cos(t)*r*sin(k*tau/n))
       for x,z in ((0,z),(l,w)) for k in range(n)]
    g.b.put(m,p,[(k,n+k,n+(k+1)%n,(k+1)%n) for k in range(n)])
def goals(f):
    for s in (-1,1):
        yield frame(f,0,51.905*s,pi if s==1 else 0),7.32,2.44,1.75
        # Small frames, parked along the western touchline.
        yield frame(f,-32.99,25.71*s,-pi/2),5.,2.,1.41
    # The December 2026 video places the spare frame at the east sideline.
    yield frame(f,32.99,25.71,pi/2),5.,2.,1.41
def goal(g,w,h,d):
    r=.055 if w>6 else .043
    w*=.5
    h+=.033
    for s in (-1,1):
        x=s*w
        g.post(PAINT,x,0,.026,h+r-.026,r,12)
        pipe(g,IV,(x,0,.061),(x,-d,.061),r*.787)
        pipe(g,W,(x,-d,.061),(x,-.86*d,h-.143),r*.636)
        pipe(g,W,(x,0,h),(x,-.86*d,h-.143),r*.641)
        g.post(SH,x,-d,.026,.112,.069)
    pipe(g,PAINT,(-w,0,h),(w,0,h),r,12)
    pipe(g,W,(-w,-d,.061),(w,-d,.061),r*.686)
    # Net modelled as thin crossed ribbons with separately sagging roof,
    # back and flanks. The three nets share the same boundary curves.
    def knot(t,a,b):
        slack=sin(a*pi)*sin(t*pi)
        crown=sin(b*pi)
        return (w*(2*t-1),-d*a*(1-.14*b)-.15*a*sin(pi*b)*sin(pi*t),
                .062+b*(h-.062-.143*a-.127*slack-.05*sin(pi*t)*a)-.034*slack*crown)
    for side in (0,1):
        def point(u,v):
            if side==0:return knot(u,1,v)
            return knot(u,v,1)
        nx=round(w*2/.159)
        ny=round((d if side else h)/.158)
        for i in range(nx+1):
            for j in range(3):
                a=i/nx;b=j/3;k=.0055/w
                face(g,'#dad7c7',point(a-k,b),point(a+k,b),point(a+k,b+1/3),point(a-k,b+1/3))
        for j in range(1,ny+1):
            for i in range(8):
                a=i/8;b=j/ny;k=.003
                face(g,'#d4d1c0',point(a,b-k),point(a+.125,b-k),point(a+.125,b+k),point(a,b+k))
    for side in (0,1):
        for i in range(1,round(d/.154)):
            a=i/round(d/.154)
            face(g,W,knot(side,a-.004,0),knot(side,a+.004,0),knot(side,a+.004,1),knot(side,a-.004,1))
        for j in range(1,round(h/.16)):
            b=j/round(h/.16)
            face(g,W,knot(side,0,b-.003),knot(side,1,b-.003),knot(side,1,b+.003),knot(side,0,b+.003))
def pitch(f):
    # Count the contrasting four metre strips in the September 2025 aerial.
    # No second set of bold seven-a-side markings after resurfacing.
    turf=('grass:#7fb43c','grass:#1c5837')
    C.striped(f,69.46,104.,26,turf)
    for i,v in enumerate((-1,1)):C.panel(f,turf[i],0,52.966*v,69.46,1.932,.024)
    C.football(f,65.894,103.81,'full',PAINT,.039,False)
    for g,w,h,d in goals(f):goal(g,w,h,d)

def pits(f,i):
    if i==197:
        C.panel(f,'road:#b85754',1.37,57.65,45.66,3.028,.019)
        for v in (-1.22,0,1.22):C.panel(f,PAINT,1.37,57.65+v,45.66,.054,.028)
        for s in (-1,1):
            for u in (17.425,21.12):
                C.panel(f,'#714d41',1.37+s*u,57.65+s*.61,.329,1.22,.032)
                C.panel(f,PAINT,1.37+s*(u-.039),57.65+s*.61,.202,1.22,.036)
    elif i in (193,194):
        sign=-1 if i==193 else 1
        g=frame(f,1.37+sign*26.22,57.65,0)
        C.panel(g,'#795c50',0,0,6.91,4.681,.021)
        C.rectangle(g,'#dac6ad',0,0,6.77,4.541,.129,.025)
        C.panel(g,'road:#e2c89b',0,0,6.651,4.426,.026)
        from random import Random
        rng=Random(i)
        for k in range(93):
            x=rng.uniform(-3.16,3.16);y=rng.uniform(-2.097,2.097)
            C.line(g,('#d3b98f','#edd7ab','#cead84')[k%3],x,y,x+rng.uniform(.037,.166),y+rng.uniform(-.083,.079),rng.uniform(.021,.069),.028)
    else:
        s=1 if i==196 else -1
        raw=[(s*x,y)for x,y in [(8.947,-60.81),(25.541,-60.81),(26.04,-63.1),(20.07,-69.03),(12.873,-74.067),(9.794,-66.119)]]
        p=S.Polygon(raw).buffer(-1.12).buffer(1.12,quad_segs=6)
        C.pave(f,'road:#924446',list(p.buffer(.079).exterior.coords)[:-1],.017)
        C.pave(f,'grass:#879449',list(p.exterior.coords)[:-1],.022)

# Photo registration: axis along the eastern straight, y=0 on midfield.
# Podium-local x increases south, local y goes from the track to the hedge.
# Use the 2025 aerial for the uncovered deck, not the older white cover.
PLINTH_X=50.776
PLINTH_Y=-1.831
HALF=7.91
DEPTH=2.956
DECK=.934
START=.012
TREAD=.356
STEPS=6
def podium_frame(f):return frame(f,PLINTH_X,PLINTH_Y,-pi/2)
def steps():
    for side in (-1,1):
        for j in range(STEPS):
            x=side*(HALF+(STEPS-j-.5)*TREAD)
            yield x,START+(DECK-START)*(j+1)/STEPS
def floor_surfaces():
    t=podium_frame(T)
    yield [DECK,C.world(t,C.corners(0,0,2*HALF,DEPTH*2)),[]]
    for x,z in steps():
        yield [z,C.world(t,C.corners(x,.011,TREAD+.0002,3.173)),[]]

def podium(f):
    g=podium_frame(f)
    cap='#d8d5c8';mortar='#746460'
    # Darker tiled facing under the light stone edge. The exposed returns
    # leave a flight on each side. The back wall has no invented inscription.
    def facing(q,w,z0,z1):
        n=round(w/.083); nw=w/n
        q.box(mortar,0,0,z0,w,.101,z1-z0)
        for j in range(n):
            x=(j-(n-1)/2)*nw
            q.box(('#94756c','#997b70','#957970','#997d73','#a3867a')[(j*7+j//3)%5],
                  x,-.058,z0+.01,nw-.007,.019,z1-z0-.016)
        for j in range(1,round((z1-z0)/.12)):
            q.box(mortar,0,-.071,z0+j*(z1-z0)/round((z1-z0)/.12),w,.012,.005)
    g.box('#90776f',0,0,.005,2*HALF,2*DEPTH,DECK-.073)
    facing(frame(g,0,-DEPTH,0),2*HALF,.032,DECK-.061)
    g.box('#766462',0,-DEPTH-.058,.014,2*HALF,.069,.075)
    g.box('#b3aea3',0,0,DECK-.074,2*HALF,2*DEPTH,.062)
    # Exposed platform with an uninterrupted flat upper surface.
    for j in range(20):
        for i in range(8):
            g.box(('road:#d0cdc3','road:#cfcbc0','road:#cccac0')[(j*53+i*i)%3],
                  (j-9.5)*HALF/10,(i-3.5)*DEPTH/4,DECK-.016,HALF/10-.004,DEPTH/4-.004,.016)
        g.box(cap,(j-9.5)*HALF/10,-DEPTH-.012,DECK-.079,HALF/10-.006,.251,.087)
    z=DECK+3.653
    g.box('#eeeee7',0,DEPTH-.087,.013,HALF*2,.298,z-.013)
    g.box('#d2d2c9',0,DEPTH-.267,DECK+.003,HALF*2,.072,.156)
    g.box('#deded7',0,DEPTH-.086,z-.056,HALF*2+.065,.391,.124)
    for s in (-1,1):
        side=frame(g,HALF*s,.011,s*pi/2)
        for j in (-1,1):
            facing(frame(side,2.263*j,0,0),1.366,.024,DECK-.054)
            side.box(cap,2.263*j,-.023,DECK-.076,1.382,.215,.084)
        # Narrow tiled cheek under a pale sloping cap, visible from the
        # blue wall bars. Keep the centre of the stair unobstructed.
        u=s*(HALF-.092)
        g.box('#96766f',u,2.177,DECK,.198,1.179,.212)
        for i in range(14):
            h=.156+i*.041
            g.box('#987b70',u,1.63+i*.085,DECK,.211,.083,h)
        blade(g,'#ded8ca',u,.23,1.587,DECK+.213,2.797,DECK+.761,.072)
        g.box('#d1c5b4',s*(HALF+STEPS*TREAD+.958),.011,.013,1.916,3.173,.026)
    for x,z in steps():
        g.box('#b4aea4',x,.011,START,TREAD,3.173,z-START-.041)
        g.box('#dad5c9',x,.011,z-.042,TREAD-.002,3.183,.042)
        g.box('#858682',x+(.12 if x>0 else -.12),.011,z,TREAD*.083,3.147,.003)

# Ten pairs visible on the northern half of the strip. The slight offset
# follows the turf seam. Bar heights are read from the association photos.
BARS=((50.75,14.43,2.526),(50.63,18.74,2.512),(50.495,22.98,2.438),
      (50.333,27.23,2.424),(50.192,31.53,2.384),(50.067,35.75,2.361),
      (49.898,39.928,2.276),(49.776,44.12,2.222),(49.618,48.106,2.135),
      (49.483,51.981,2.108))
SPAN=1.957
LADDERS=((50.814,10.586),(50.938,-17.305))
def pullups(f):
    for j,(x,y,h) in enumerate(BARS):
        g=frame(f,x,y,pi/2+.0331)
        for sign in (-1,1):
            u=sign*.5*SPAN
            g.post('#265496',u,0,START,1.097,.063,12)
            g.post('#315559',u,0,1.107,h-.849,.062,12)
            g.post('#46605e',u,0,h+.248,.043,.064,12)
            g.post('#dcdfd3',u,0,h+.29,.039,.057,12)
            g.post('#2c383b',u,0,.012,.033,.083,12)
            g.post('#49594f',u,0,h-.024,.048,.069,12)
        for l,r,m in ((-.952,-.47,'#d3ae36'),(-.47,-.26,'metal:#9b9782'),
                      (-.26,.29,'metal:#c0bbad'),(.29,.53,'metal:#99927a'),(.53,.952,'#d6af37')):
            pipe(g,m,(l,0,h),(r,0,h),.019,10)
    # Three posts and the two bays of wall bars next to the podium.
    for x,y in LADDERS:
        g=frame(f,x,y,pi/2)
        for u in (-1.074,0,1.074):
            g.post('#24529b',u,0,START,2.412,.071,12)
            g.post('#1c4383',u,0,2.384,.06,.08,12)
            g.post('#426db1',u,0,2.439,.027,.063,12)
        for k in range(8):
            h=.237+.285*k
            pipe(g,'#2a62b6',(-1.073,0,h),(1.073,0,h),.023,8)
        for u in (-1.074,1.074):
            g.post('#214585',u,0,2.423,.173,.023,8)
        pipe(g,'#2653a7',(-1.074,0,2.595),(1.074,0,2.595),.027,10)

LAMPS=[(s*47.614,y) for s in (-1,1) for y in (-45.05,-16.87,11.95,40.304)]
FENCES=[(-48.38,-57.581,-48.38,-35.225),(-48.38,-31.339,-48.38,44.19),
        (-48.38,49.382,-48.38,59.064)]
NOTICES=(-4.08,6.04,10.014,31.813)
def boundary(f):
    # Film shows a continuous hedge, not a black iron fence next to the bars.
    from random import Random
    rng=Random(15988)
    f.box('leaf:#2c4827',54.904,.263,.003,1.03,121.45,1.722)
    for n in range(160):
        y=-59.79+n*.755
        z=rng.uniform(1.877,2.587)
        for j in range(4):
            x=54.59+rng.uniform(-.233,.28)
            v=y+rng.uniform(-.35,.35)
            h=z-j*.454
            m=rng.choice(('leaf:#344d2a','leaf:#3c592d','leaf:#45602e','leaf:#475e34','leaf:#35542b'))
            p=[(x+.454*cos(k*pi/4),v+.54*sin(k*pi/4),h+rng.uniform(-.088,.088)) for k in range(8)]
            for a,b in zip(p,p[1:]+p[:1]):
                face(f,m,a,b,(x+.062,v,h+.511))
                face(f,m,b,a,(x,v,h-.557))
    for y in NOTICES:
        g=frame(f,-48.184,y,pi/2)
        g.post('#626a67',0,0,.003,1.269,.032)
        g.box('#255883',0,0,.891,1.136,.046,.682)
        g.box('#5384a8',0,-.027,1.486,1.11,.008,.042)
    # A narrow drainage channel with dark slots follows the inside lane.
    for s in (-1,1):
        g=frame(f,0,0,pi if s<0 else 0)
        for j in range(168):
            C.panel(g,'#514947',R-.079,-D+(j+.5)*2*D/168,.075,.167,.027)
        for j in range(226):
            a=(j+.5)*pi/226
            C.ring(g,'#514947',0,D,R-.079,a-.0022,a+.0022,.073,.028,1)

def track(f):
    outer=R+8*L
    C.panel(f,DAWN,0,0,(outer+.83)*2,D*2,.011)
    C.panel(f,'grass:#75975c',48.621,.485,3.061,125.19,START)
    C.panel(f,'grass:#4d7544',52.316,.485,4.33,125.19,START)
    for j in range(-14,15):
        C.panel(f,'grass:#587c4b',52.316,4.29*j,4.325,.029,START+.002)
    # The west hundred-metre straight comes out beyond both tangencies.
    # Only the oval continues along the podium on the eastern side.
    for s in (-1,1):
        g=frame(f,0,0,0 if s==1 else pi)
        C.disk(g,DAWN,0,D,outer+.83,.011,108,0,pi)
        C.panel(f,DAWN,-41.786,s*(D+9.891),10.608,19.782,.012)
        for j in range(9):
            a=R+j*L
            C.panel(g,PAINT,a,0,.061,D*2,.022)
            C.panel(f,PAINT,-a,s*(D+9.751),.057,19.502,.026)
            C.ring(g,PAINT,0,D,a,0,pi,.059,.023,107)
        C.ring(g,'#ddc4b7',0,D,R-.073,0,pi,.161,.021,107)
        C.panel(g,'#ddc4b7',R-.073,0,.161,D*2,.021)
        C.panel(f,PAINT,-41.38,s*D,L*8,.077,.029)
        for j in range(8):
            a=R+(j+.5)*L
            # 400 m starts on the south bend. The next turn has a single
            # bend stagger for the 200 m. Measure from the inside edge.
            rr=R+j*L+(.2 if j else .3)
            t=(rr-R-.3)*(pi if s>0 else tau)/rr
            C.line(g,PAINT,(a-.61)*cos(t),D+(a-.61)*sin(t),(a+.61)*cos(t),D+(a+.61)*sin(t),.075,.029)
            for sign in (-1,1):
                C.panel(g,'#f7e6ad',a+sign*.518,15.228,.178,.081,.029)
    C.panel(f,PAINT,-41.38,100-D,L*8,.084,.03)
    from buildings import glyph
    for j in range(8):
        t=list(glyph(str(j+1)))
        if not t:continue
        lo=min(x for tri in t for x,y in tri);hi=max(x for tri in t for x,y in tri)
        for tri in t:
            pts=[(-R-(j+.5)*L-1.017*(x-(lo+hi)/2),100.054-D+1.33*(1-y),.032)for x,y in tri]
            face(f,PAINT,*pts)
    podium(f);pullups(f);boundary(f)
    for x,y in LAMPS:
        g=frame(f,x,y,pi/2 if x>0 else -pi/2)
        g.post('#999c97',0,0,.015,.416,.146)
        g.post('#d2d3cc',0,0,.317,7.626,.062)
        pipe(g,'#cdd0cb',(0,0,7.864),(0,-.97,8.23),.042)
        blade(g,'#285843',0,.342,-.85,8.183,-1.34,8.233,.139)
        blade(g,IV,0,.275,-.872,8.099,-1.313,8.138,.059)
    for x,y,u,v in FENCES:
        l=v-y;n=round(l/2.786)
        for i in range(n+1):
            f.post('#314b40',x,y+i*l/n,.004,2.119,.042,6)
            if i==n:continue
            for j in range(1,11):
                f.box('#45574d',x,y+(i+j/11)*l/n,.153,.021,.023,1.857)
        for z in (.168,1.68,2.019):f.box('#2e473d',x,(y+v)*.5,z,.058,l,.057)
    # Light service cabin set back behind the turn, from the ICCI photographs.
    g=frame(f,-42.76,68.45,.87)
    g.box('#e3e0d4',0,0,.019,5.358,2.674,2.754)
    g.box('#3f5364',0,0,2.772,5.659,2.977,.139)
    g.box('#415963',0,-1.344,.032,1.066,.078,2.246)
    for x in (-2.612,-.649,.641,2.612):g.box('#395363',x,-1.382,.024,.126,.107,2.774)
    for y in (-.86,-.46,-.06):
        for z in (1.409,1.833,2.257):g.box('#46606d',2.683,y,z,.049,.281,.248)

def track_obstacles():
    for g,w,h,d in goals(T):
        yield C.world(g,C.corners(0,-d,w+.081,.127))
        for s in (-1,1):yield C.world(g,C.corners(w*.5*s,-d*.5,.108,d+.083))
    for x,y,h in BARS:
        for s in (-1,1):yield C.world(T,C.corners(x-.033*s,y+s*SPAN/2,.145,.145))
    for x,y in LADDERS:yield C.world(T,C.corners(x,y,.162,2.273))
    g=podium_frame(T)
    yield C.world(g,C.corners(0,DEPTH-.087,HALF*2,.343))
    yield C.world(g,C.corners(0,-DEPTH,HALF*2,.17))
    for s in (-1,1):
        for j in (-1,1):yield C.world(g,C.corners(s*HALF,.011+j*2.263,.133,1.375))
    yield C.world(T,C.corners(54.899,.263,1.041,121.45))
    for y in NOTICES:yield C.world(T,C.corners(-48.184,y,.089,1.142))
    for x,y in LAMPS:yield C.world(T,C.corners(x,y,.22,.22))
    for x,y,u,v in FENCES:yield C.world(T,C.corners(x,(y+v)*.5,.102,v-y))
    yield C.world(frame(T,-42.76,68.45,.87),C.corners(0,0,5.361,2.695))

FIELDVIEWS=[
 view('southLap',TRACK,'南区体育场·百米起点','南体跑道',T,(-41.297,64.247),(-40.56,48.741,.22),.954),
 view('southNet',TRACK,'南区体育场·球网','南体足球场',T,(5.436,-54.872),(-1.526,-50.318,1.351),.943),
 view('southStand',TRACK,'南区体育场·主席台','南体主席台东侧看台',T,(36.76,8.8),(50.42,-.41,1.847),.746),
 view('southBars',TRACK,'南区体育场·单杠','南体单杠',T,(47.785,15.75),(50.955,22.485,1.41),.903),
 view('southPit',TRACK,'南区体育场·跳远','南体沙坑',T,(-29.976,61.373),(-18.546,55.454,.16),.891)]
VIEWS13.extend(FIELDVIEWS)
FLOORS13.update({v[0]:0 for v in FIELDVIEWS})
