"""Individual sport venues for the SJTU scene. See COURTS10.md for source photos.
Local x runs toward the east edge of a court and y toward its north edge."""
from math import sin,cos,pi,tau,atan2,hypot,ceil,acos
from buildings import Frame,Batch,tess
from hall8 import frame
from food8 import face,blade
from shapely import Polygon,Point

# Original ordinal is for documentation. Match by the stable OSM ID at runtime.
LOC={
 3:('w130800146',-172.9430,507.2645,0.3569177),
 4:('w130800150',-4.6735,775.6020,0.3653618),
 6:('w130800156',111.0740,826.4814,0.3514543),
 7:('w130800164',-81.3945,541.6318,0.3612702),
 8:('w130800170',7.7440,743.4634,0.3687375),
 10:('w154260410',-97.3628,-282.7132,0.2172426),
 14:('w154262304',-220.3573,151.3741,0.3731984),
 15:('w157184429',-356.5171,380.1425,0.3321147),
 16:('w157184430',-170.1523,-31.5573,0.3212387),
 17:('w157184431',45.9405,-140.8600,0.3528717),
 18:('w157184432',-439.0676,598.1050,0.3566039),
 33:('w279309912',-612.3952,-309.5687,0.3622839),
 72:('w283744499',88.5300,-262.7557,0.3713114),
 84:('w295064667',-670.9866,-334.1065,0.3869264),
 107:('w351345830',-97.3628,-282.7132,0.2172426),
 109:('w375966622',-96.9965,-283.2558,0.2209576),
 187:('w1415879416',-339.9066,386.7487,0.3320698),
 188:('w1415879417',-329.1540,358.2093,0.3320698),
 189:('w1415879418',-346.0532,351.8346,0.3320698),
 190:('w1415879419',-336.3250,323.5515,0.3320698),
 191:('w1415879420',-318.6519,329.1585,0.3321147),
 192:('w1415879421',-215.1783,88.4225,0.3657621),
 193:('w1415879422',-134.0338,-231.8828,0.2258410),
 194:('w1415879423',-82.8369,-220.2808,0.2259858),
 195:('w1415879424',-98.9150,-350.9195,0.2294878),
 196:('w1415879425',-66.9695,-343.4825,0.2297086),
 197:('w1465832692',-108.4494,-226.1272,0.2257702),
 198:('w1554242876',-672.9538,-272.6181,0.3557196),
}
NEAR={
 0:'w154422416', # 哈乐餐厅
 7:'w279301641', # 第三餐饮大楼
 19:'w279306690', # 铁生馆
 31:'w279313871', # 蓁蓁楼
 92:'w283748270', # 东8
 109:'w286443033', # 基建处
 157:'w295062872', # 致远游泳健身馆
 170:'w295066793', # 西43
 179:'w295069282', # 东30
 51:'w279495027', # 西8
 24:'w279309910', # 程及美术馆
}
INDEX={v[0]:k for k,v in LOC.items()}
AREA_IDS=set(INDEX)
def basis(i,b=None):
    _,x,y,t=LOC[i]
    return Frame(b,(x,y),t)
def corners(x,y,w,d):
    return [(x+w*u/2,y+d*v/2) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
def world(f,poly):
    return [f.p(x,y)[:2] for x,y in poly]
def panel(f,m,x,y,w,d,z=.038):
    face(f,m,*[(u,v,z) for u,v in corners(x,y,w,d)])
def pave(f,m,xy,z):
    for tri in tess(Polygon(xy)):
        face(f,m,*[(x,y,z) for x,y in tri])
def line(f,m,x,y,u,v,w=.088,z=.038):
    l=hypot(v-y,u-x)
    s=.5*w*(u-x)/l;t=.5*w*(v-y)/l
    face(f,m,(x+t,y-s,z),(u+t,v-s,z),(u-t,v+s,z),(x-t,y+s,z))
def ring(f,m,x,y,r,t=0,u=tau,w=.086,z=.038,n=32):
    p=lambda R,a:(x+R*cos(a),y+R*sin(a),z)
    for j in range(n):
        a=t+(u-t)*j/n;b=t+(u-t)*(j+1)/n
        face(f,m,p(r-w/2,a),p(r+w/2,a),p(r+w/2,b),p(r-w/2,b))
def disk(f,m,x,y,r,z=.03,n=24,t=0,u=tau):
    def p(i):
        a=t+(u-t)*i/n
        return x+r*cos(a),y+r*sin(a),z
    for i in range(n):face(f,m,(x,y,z),p(i),p(i+1))
def rectangle(f,m,x,y,w,d,width=.078,z=.038):
    for s in (-1,1):
        panel(f,m,x,y+s*d/2,w+width,width,z)
        panel(f,m,x+s*w/2,y,width,d-width,z)
W='#f0efe1'
F='#244d43'
STEEL='#57686a'
WHITE='#ddddcf'
CABLE='#677274'
RED='road:#b65743'
SEA='road:#2c8eae'
GRN='road:#29857f'
BLUE='road:#1f88bd'
def flood(f,x,y,a=0,h=8):
    g=frame(f,x,y,a)
    g.post('#e6e5db',0,0,-.03,h,.079,6)
    g.box('#717e7c',0,0,h-.18,1.093,.09,.084)
    for s in (-1,1):
        g.box('#495154',s*.32,-.1,h-.095,.495,.232,.353)
        blade(g,'#e5e5d9',s*.32,.45,-.198,h-.093,-.328,h+.224,.056)
def gate_line(x0,y0,x1,y1,h,gaps=()):
    # Opening coordinates measured along x for horizontal runs, y otherwise.
    hrun=(y0==y1)
    p=(lambda u:(u,y0)) if hrun else (lambda v:(x0,v))
    a,b=(x0,x1) if hrun else (y0,y1)
    for c,w in sorted(gaps):
        left=max(a,min(b,c-w*.5))
        if left>a+.1:yield (*p(a),*p(left),h)
        a=max(a,c+w*.5)
    if b>a+.1:yield (*p(a),*p(b),h)
def perimeter(x,y,w,d,h,s=(),n=(),e=(),west=()):
    a,b=x-w/2,x+w/2;c,k=y-d/2,y+d/2
    for U,T in [(c,s),(k,n)]:yield from gate_line(a,U,b,U,h,T)
    for U,T in [(a,west),(b,e)]:yield from gate_line(U,c,U,k,h,T)
def fence(f,x,y,u,v,h):
    g=frame(f,x,y,atan2(v-y,u-x));w=hypot(u-x,v-y)
    posts=ceil(w/4.33)
    for k in range(posts+1):
        g.box(F,w*k/posts,0,-.044,.094,.094,h+.12)
    for z in (.085,h*.5,h):
        g.box(F,w/2,0,z,w,.061,.057)
    # Sparse strands keep the view through the mesh open from the walkway.
    for k in range(1,ceil(h/.26)):
        g.panel(F,w/2,.004,h*k/ceil(h/.26),w,.012)
    for j in range(1,ceil(w/.26)):
        g.panel(F,w*j/ceil(w/.26),-.004,.065,.012,h-.045)
def net(f,x,y,w,top,dip,height,m='#314349'):
    def p(u,v,off=0):return (x+w*u,y+off,top-dip*(1-4*u*u)-v)
    cols=ceil(w/.152)
    for i in range(cols+1):
        t=i/cols-.5
        face(f,m,p(t-.0006,height),p(t+.0006,height),p(t+.0006,0),p(t-.0006,0))
    for j in range(10):
        v=j*height/9
        for k in range(6):
            a=k/6-.5;b=a+1/6
            H=.068 if j==0 else .029 if j==9 else .014
            face(f,W if j in (0,9) else m,p(a,v+H,-.012),p(b,v+H,-.012),p(b,v,-.012),p(a,v,-.012))
def racquet(f):
    rectangle(f,W,0,0,10.97,23.77)
    for s in (-1,1):
        panel(f,W,4.115*s,0,.068,23.75)
        panel(f,W,0,6.4*s,8.22,.075)
        panel(f,W,0,11.81*s,.072,.148)
        f.post(F,6.4*s,0,.009,1.09,.055,7)
        f.post(WHITE,6.4*s,0,1.09,.05,.052,7)
    panel(f,W,0,0,.061,12.83)
    f.box('#e7ded1',0,0,.018,.071,.044,.955)
    net(f,0,0,12.8,1.081,.156,.864)
def east_tennis(f,i):
    n=2 if i==3 else 6
    w=34.5 if i==3 else 121
    d=35.8 if i==3 else 38.5
    panel(f,'road:#75a47b',0,0,w,d,.011)
    for j in range(n):
        x=w*((j+.5)/n-.5)
        panel(f,'road:#347eaa',x,0,11.03,23.86,.023)
        racquet(frame(f,x,0,0))
        for s in (-1,1):
            flood(f,x-w/(2*n)+.28,s*(d/2-.38),0 if s==1 else pi)
    for s in (-1,1):flood(f,w/2-.33,s*(d/2-.38),0 if s==1 else pi)
def hoop(g,east=False,shared=False):
    # Hoop facing local +y, with lower green pads and pale cantilever.
    if not shared:
        g.box('#235695' if east else '#286352',0,-.97,.025,.28,.287,1.93)
        if east:
            for h in (.148,.784,1.847):g.box('#2f5887',0,-.97,h,.303,.307,.045)
        g.box('#abd0bc',0,-.97,1.945,.178,.174,1.15)
    blade(g,'#b5d4be',0,.161,-1.048,2.96,1.11,3.147,.149)
    blade(g,'#a6c7b4',0,.106,-.959,2.18,.19,3.049,.097)
    for s in (-1,1):
        blade(g,'#afcabb',s*.048,.068,.01,3.067,1.109,3.806,.079)
    # Clear board, narrow front square. Open frame keeps attached rims legible.
    g.panel('glass:#87a7a9',0,1.105,2.917,1.763,1.026)
    for s in (-1,1):
        g.box('#e1e2d9',0,1.137,3.421+s*.523,1.816,.056,.047)
        g.box('#e1e2d9',s*.883,1.137,2.9,.048,.056,1.078)
        g.panel(W,s*.278,1.174,3.055,.047,.442)
        g.panel(W,0,1.176,3.252+s*.207,.578,.043)
    g.box('#ba4630',0,1.247,3.019,.141,.233,.072)
    ring(g,'#d94a2b',0,1.53,.233,w=.044,z=3.078,n=14)
    def p(t,r,z):return r*cos(t),1.53+r*sin(t),z
    for k in range(14):
        a=tau*k/14;b=tau*(k+1)/14
        face(g,'#d04a30',p(a,.25,3.025),p(b,.25,3.025),p(b,.25,3.078),p(a,.25,3.078))
        face(g,W,p(a,.15,2.68),p(a+.111,.15,2.68),p(a+.111,.22,3.04),p(a,.22,3.04))
        face(g,W,p(a,.15,2.68),p(b,.15,2.68),p(b,.16,2.703),p(a,.16,2.703))
def basketball(f,court,paint,side=False,east=False,column=0):
    panel(f,court,0,0,15,28,.024)
    rectangle(f,W,0,0,15,28)
    disk(f,paint,0,0,1.796)
    ring(f,W,0,0,1.8,n=24)
    panel(f,W,0,0,15,.077)
    for s in (-1,1):
        g=frame(f,0,14*s,pi if s==1 else 0)
        panel(g,paint,0,2.9,4.9,5.8,.031)
        rectangle(g,W,0,2.9,4.9,5.8)
        ring(g,W,0,5.8,1.8,0,pi,n=15)
        ring(g,W,0,1.53,1.25,0,pi,n=12)
        a=acos(6.60/6.75)
        ring(g,W,0,1.53,6.75,a,pi-a,n=26)
        for j in (-1,1):panel(g,W,j*6.60,1.47,.08,2.94)
        hoop(g,east)
        if side:
            for y in (-6.2,6.2):hoop(frame(f,s*7.5,y,s*pi/2),east,east and s==-1 and column>0)
def volleyball(g):
    rectangle(g,'#e1ded5',0,0,9,18)
    for y in (-3,0,3):panel(g,'#e4e3d4',0,y,9,.071)
    for s in (-1,1):
        g.post('#939e9a',s*5.078,0,.033,2.58,.043,6)
        g.post(W,s*4.5,0,1.55,1.56,.015,5)
    net(g,0,0,10.13,2.446,.033,.988)
def goal(f,w=5,h=2,d=1.42,striped=False):
    # Field on local +y. Back net inclines slightly toward the pitch.
    g='#e9e9db'
    for s in (-1,1):
        x=w*.5*s
        f.box(W,x,0,.036,.096,.105,h+.015)
        f.box(g,x,-d/2,.037,.067,d,.06)
        f.box(g,x,-d*.355,h-.049,.064,d*.71,.063)
        blade(f,g,x,.052,-d,.049,-d*.71,h,.054)
        side=frame(f,x,0,-pi/2)
        for k in range(1,ceil(h/.212)):
            a=k/ceil(h/.212)
            side.panel(W,.5*d*(1-.29*a),0,a*h,d*(1-.29*a),.014)
        for j in range(1,6):
            a=d*j/6
            face(side,g,(a,0,.06),(a+.016,0,.06),(.71*a+.016,0,h),(.71*a,0,h))
        if striped:
            for j in range(5):f.box('#ad312d',x,0,.201+j*.4,.102,.112,.18)
    f.box(W,0,0,h-.03,w+.103,.121,.108)
    f.box(g,0,-d*.71,h-.041,w,.074,.068)
    f.box(g,0,-d,.041,w,.069,.061)
    for j in range(1,ceil(w/.188)):
        x=w*(j/ceil(w/.188)-.5)
        face(f,g,(x,-d,.05),(x+.015,-d,.05),(x+.015,-d*.71,h),(x,-d*.71,h))
        panel(f,g,x,-d*.355,.015,d*.71,h-.01)
    for k in range(1,ceil(h/.202)):
        a=k/ceil(h/.202)
        f.panel(g,0,-d*(1-.29*a),a*h,w,.015)
    for k in range(1,4):panel(f,g,0,-d*k*.18,w,.014,h+.004)
    if striped:
        for j in range(-3,4):f.box('#a93732',j*.414,0,h-.031,.21,.126,.115)
def handball(f):
    panel(f,RED,0,.112,45.734,22.23,.015)
    g=frame(f,0,0,-pi/2)
    panel(g,BLUE,0,0,20,40,.024)
    rectangle(g,W,0,0,20,40)
    panel(g,W,0,0,20,.085)
    for s in (-1,1):
        h=frame(g,0,20*s,pi if s==1 else 0)
        goal(h,3,2,1.12,True)
        panel(h,'road:#cb7365',0,3,3,6,.029)
        panel(h,W,0,6,3,.078)
        panel(h,W,0,7,1.04,.085)
        panel(h,W,0,4,.18,.07)
        for j in range(10):panel(h,W,j*.3-1.5,9,.148,.075)
        for k in (-1,1):
            t=pi/2 if k<0 else 0
            disk(h,'road:#cb7365',1.5*k,0,6,.03,16,t,t+pi/2)
            ring(h,W,1.5*k,0,6,t,t+pi/2,n=16)
            for j in range(43):
                a=t+j*pi/86
                if abs(1.5*k+9*cos(a))<9.92:ring(h,W,1.5*k,0,9,a,a+.02,n=1)
        for j in (-1,1):flood(f,s*13.2,j*11.52,pi if j<0 else 0,7.73)
def ball_sports(f,i):
    if i==17:
        # Court lines remain on the surveyed axes. See EAST13.md for the two colours.
        coral='road:#b96858'
        panel(f,coral,0,10.418,85,31.979,.014)
        panel(f,'road:#778771',0,-16,85,20.814,.014)
        for j in range(5):
            basketball(frame(f,16.94*(j-2),10.479,0),'road:#344b71',coral,True,True,j)
        # A blue 2 is legible on the north fence in the campus photo.
        # Only model that confirmed plate. Its exact mounting post is estimated.
        tag=frame(f,16.94,26.488,pi)
        tag.box('#2e4682',0,0,1.734,.542,.059,.493)
        tag.label('#f8f7ed','2',0,-.036,1.821,.341)
        for j in range(7):
            h=frame(f,(j-3)*12.127,-15.99,0)
            panel(h,'road:#536779',0,0,9,18,.023)
            volleyball(h)
        for s in (-1,1):
            for y in (-24,-1,23):flood(f,42.41*s,y,-s*pi/2)
        # Narrow continuous pale blue roof on the East-13 side.
        f.box('road:#a69f92',44.37,-.35,-.035,3.5,51.84,.051)
        for j in range(13):
            y=-25.2+j*4.15
            for x in (43.4,45.61):f.box(STEEL,x,y,0,.089,.088,2.46)
        for j in range(8):
            x=43.01+j*.368;y=x+.368
            a,b=2.49+.314*sin(pi*j/8),2.49+.314*sin(pi*(j+1)/8)
            face(f,'#619abb',(x,-25.64,a),(y,-25.64,b),(y,25.36,b),(x,25.36,a))
    elif i==84:
        panel(f,RED,-.556,0,69.72,19.2,.014)
        for s in (-1,1):
            basketball(frame(f,-.55+16.89*s,0,pi/2),BLUE,RED,True)
            for x in (-28.3,-9.43,9.43,28.3):flood(f,x,9.72*s,pi if s<0 else 0,7.48)
    elif i==14:
        lane(f)
        panel(f,BLUE,-.04,.18,19.02,91.46,.012)
        for j in range(3):
            g=frame(f,.045,(j-1)*30.441+.18,0)
            basketball(g,GRN,BLUE)
            for y in (-6.35,6.35):hoop(frame(g,7.5,y,pi/2))
    elif i in (15,187,188,189,190,191):
        if i==15:
            panel(f,'road:#729989',9.444,-30.18,36.301,91.748,.012)
            for y in (-71,-45,-17,11):flood(f,-8.69,y,-pi/2,7.85)
        panel(f,'road:#236fa4',0,0,17.1,29.721,.017)
        basketball(f,BLUE,'road:#298574')
    elif i==4:
        panel(f,'road:#38649e',0,0,36.4,31.49,.015)
        for s in (-1,1):
            basketball(frame(f,s*9.066,0,0),'road:#50846f','road:#ae4740')
    elif i==6:
        panel(f,'road:#56816e',0,0,46.43,61.88,.014)
        for x,y in [(-13.1,15.53),(-13.1,-14.93),(3.35,-14.93)]:
            basketball(frame(f,x,y,0),'road:#4b8067','road:#ac4b41')
        # Only the northern half of the eastern court remains visible.
        panel(f,'road:#99574c',11.1,26.76,4.9,5.8,.025)
        hoop(frame(f,11.1,29.66,pi))
        for x,y,w in [(12.64,13.23,12.3),(6.5,-27.44,22.52)]:
            f.box('#3c556e',x,y,2.33,w,4.46,.113)
            for j in range(9):f.box('#8094a2',x+(j-4)*w/9,y,2.443,.045,4.46,.047)
            for u in (-.47,.47):
                for v in (-1,1):f.box('#6c7475',x+u*w,y+v*1.84,.015,.116,.119,2.34)
def covered(f):
    # Two adjoining bright fabric barrel canopies, directly south of court 4.
    panel(f,'road:#567d86',0,0,36.16,36.51,.012)
    for s in (-1,1):
        g=frame(f,9*s,0,0)
        panel(g,'road:#3d8082',0,0,11,23.8,.023)
        racquet(g)
        for j in range(13):
            y=-18.146+3.026*j
            for x in (-8.94,8.94):
                if s>0 and x<0:continue
                g.box('#9a9b94',x,y,.016,.125,.146,4.45)
            if j==12:continue
            def p(k,v):return (k*.99,v,4.42+4.21*cos(pi*k/18))
            for k in range(-9,9):
                face(g,'#e9e9e1' if j%2 else '#f0efe9',p(k,y),p(k+1,y),p(k+1,y+3.026),p(k,y+3.026))
                face(g,'#acb4b5',p(k,y-.01),p(k+1,y-.01),(k*.99+.99,y-.01,p(k+1,y)[2]-.168),(k*.99,y-.01,p(k,y)[2]-.168))
def striped(f,w,d,n,colours=('grass:#347044','grass:#709638')):
    for j in range(n):panel(f,colours[j%2],0,d*((j+.5)/n-.5),w,d/n,.024)
def football(g,w,d,kind='seven',colour=W,z=.046,large=True):
    ellipse=kind=='cage'
    if kind=='full':goalw,h,depth,penw,pend,nearw,neard,spot,r,rd=7.32,2.44,1.78,40.32,16.5,18.32,5.5,11,9.15,9.15
    elif kind=='seven':goalw,h,depth,penw,pend,nearw,neard,spot,r,rd=5,2,1.44,23,8,10,3,6,5.26,5.8
    else:goalw,h,depth,penw,pend,nearw,neard,spot,r,rd=3.44,2,1.18,12,4,5.5,1.7,4,3.15,5.63
    rectangle(g,colour,0,0,w,d,.099,z)
    panel(g,colour,0,0,w,.098,z)
    ring(g,colour,0,0,r,w=.099,z=z,n=44)
    disk(g,colour,0,0,.137,z+.001,10)
    for s in (-1,1):
        h1=frame(g,0,d*s/2,pi if s==1 else 0)
        if large:goal(h1,goalw,h,depth)
        if ellipse:
            ring(h1,colour,0,0,rd,0,pi,w=.094,z=z,n=20)
        else:
            for W1,D1 in [(penw,pend),(nearw,neard)]:
                panel(h1,colour,0,D1,W1,.098,z)
                for j in (-1,1):panel(h1,colour,j*W1/2,D1/2,.098,D1,z)
            t=acos((pend-spot)/rd)
            ring(h1,colour,0,spot,rd,pi/2-t,pi/2+t,.101,z,19)
        disk(h1,colour,0,spot,.112,z+.002,9)
        for j in (-1,1):
            a=pi/2 if j>0 else 0
            ring(h1,colour,j*w/2,0,.94 if kind=='full' else .411,a,a+pi/2,w=.078,z=z,n=7)
def nanyang(f):
    extra_huts(f)
    striped(f,45.12,65.17,12,('grass:#346c3d','grass:#689238'))
    football(f,39.76,59.85)
    for s in (-1,1):
        goal(frame(f,s*19.83,23.156,s*pi/2),3.12,1.97,1.14)
        for y in (-31.716,-.25,31.324):flood(f,22.45*s,y,-s*pi/2,10)
    # Dark opaque fabric on the south net and the blue dugouts by the pool.
    f.panel('#234c40',0,-32.555,.051,44.99,5.11)
    for y,w in [(-8.61,6.3),(.35,2.23),(8.481,6.3)]:
        g=frame(f,-21.658,y,pi/2)
        g.box('#255c87',0,0,.25,w,.45,.2)
        g.box('#2b70ab',0,.244,.394,w,.105,.46)
        g.box('#2d6682',0,.058,1.901,w,1.196,.127)
        for j in range(int(w/.52)):
            g.box('#638bb1',j*.52-w*.5,0,.418,.052,.434,.051)
        for j in (-1,1):
            g.box('#ced6da',j*(w/2-.081),.34,.011,.076,.061,1.94)
            g.box('#ced6da',j*(w/2-.172),0,.014,.158,.38,.302)
    g=frame(f,8.804,35.412,0)
    g.box('#47605f',0,0,-.038,10.64,3.619,2.863)
    g.box('#687479',0,0,2.824,11.35,4.01,.209)
    for j in range(6):
        g.panel('glass:#43545b',(j-2.5)*1.731,-1.83,.142,1.692,2.56)
        g.box('#9fa9a1',(j-3)*1.731,-1.86,.091,.078,.07,2.78)
def northern(f):
    river_edge(f)
    g=frame(f,0,0,-pi/2)
    striped(g,27.08,46.67,13,('grass:#234c33','grass:#759d38'))
    rectangle(g,W,0,0,24.25,42.61)
    panel(g,W,0,0,.086,42.59)
    for j in (-1,1):
        y=j*10.247
        for x in (-12.12,12.12):
            p=frame(g,x,y,pi/2 if x>0 else -pi/2)
            goal(p,3.08,1.91,.983)
            ring(p,W,0,0,3.44,0,pi,n=15)
        panel(g,W,0,2.623*j,24.25,.094)
        goal(frame(g,0,j*21.22,pi if j==1 else 0),4.5,1.98,1.31)
    football(g,17.48,36.38,'cage','#f1d678',.042,False)
def tiesheng(f):
    # The old tennis footprint spans both fields AND the parking aisle.
    panel(f,'road:#8a8a86',0,16.8,72.54,29.373,.011)
    panel(f,'road:#bcb5a8',0,-14.04,72.96,33.92,.009)
    for j in range(19):
        x=-33.32+j*2.514
        panel(f,'#dedfd5',x,6.836,.085,5.317,.025)
    panel(f,'#dedfd5',-10.67,4.2,45.29,.08,.025)
    g=frame(f,-13.141,-10.17,-pi/2)
    striped(g,25.904,45.827,12,('grass:#57924b','grass:#9ebc4c'))
    football(g,22.163,41.317,'cage')
    for u in (-1,1):
        for v in (-1,1):flood(g,12.784*u,18.54*v,-u*pi*.5,7.809)
    panel(f,'road:#ad6654',-13.141,-24.314,45.824,1.964,.019)
    panel(f,'road:#327dba',23.194,-14.414,26.101,34.206,.015)
    panel(f,'road:#49988a',23.194,-14.414,11,23.82,.024)
    racquet(frame(f,23.194,-14.414,0))
    for y in (-28.6,-1.16):flood(f,35.653,y,-pi/2)
def south(f):
    import south13
    south13.track(f)
def main_pitch(f):
    import south13
    south13.pitch(basis(10,f.b))
def pits(f,i):
    import south13
    south13.pits(basis(10,f.b),i)

# Baseball bowl. Interpolate the surveyed outfield wall rather than copying the old pitch.
OUTFIELD=[(-56.13,-8.2),(-55.6,-33.45),(-51.829,-48.294),(-42.495,-56.641),(-30.58,-59.44),(10.57,-59.48),(31.845,-57.632),(48.495,-45.71),(59.954,-25.495),(62.121,7.922),(57.88,24.27),(47.169,42.871),(31.349,55.841),(12.494,63.833),(-7.298,62.397),(-34.416,59.214),(-47.254,48.917),(-53.877,32.164),(-55.886,11.86)]
def boundary():
    n=len(OUTFIELD)
    for j in range(n):
        a,b,c,d=(OUTFIELD[(j+q)%n] for q in [-1,0,1,2])
        for k in range(4):
            t=k/4
            def mix(A,B,C,D):
                return B+.5*t*((C-A)+t*(2*A-5*B+4*C-D+t*(3*(B-C)+D-A)))
            yield tuple(mix(*u) for u in zip(a,b,c,d))
def outfield_segments():
    outer=list(boundary())
    for j,(p,q) in enumerate(zip(outer,outer[1:]+outer[:1])):
        if j in (21,36,62):continue
        yield (*p,*q,j)
def baseball(f):
    outer=list(boundary())
    q=Polygon(outer)
    pave(f,'road:#905c47',outer,.01)
    pave(f,'grass:#788b44',q.buffer(-4.524).exterior.coords[:-1],.017)
    clay=q.intersection(Point(-25.191,-30.124).buffer(31.989,quad_segs=16))
    pave(f,'road:#a85e41',clay.exterior.coords[:-1],.024)
    for u,v in [(-41.85,-46.61),(-14.43,-46.61),(-14.43,-19.19),(-41.85,-19.19)]:
        f.box('#e0ccab',u,v,.025,.401,.401,.098)
    disk(f,'road:#b3734f',-28.808,-33.569,1.963,.031,19)
    panel(frame(f,-28.808,-33.569,pi/4),W,0,0,.728,.164,.039)
    for x,y,u,v,j in outfield_segments():
        g=frame(f,x,y,atan2(v-y,u-x));L=hypot(u-x,v-y)
        if 27<=j<=65:
            g.box('#327eaf',L/2,0,.012,L+.059,.172,2.083)
            g.box('#d4dddc',L/2,0,2.095,L+.07,.202,.088)
        else:
            fence(f,x,y,u,v,6.95 if j<15 else 4.61)
    # Entrance on the south path, exposed stepped metal benches and small end booth.
    panel(f,'road:#aca69d',-4.29,-62.675,59.784,5.866,.009)
    for j in range(6):
        y=-60.494-j*.713
        f.box('#959797',-4.09,y,.018,31.894,.732,.221+.254*j)
        f.box('#c6c2b8',-4.09,y+.177,.236+.254*j,31.841,.336,.081)
        for x in (-14,-4,6):f.box('#aba89e',x,y-.226,.236+.254*j,.82,.366,.137)
    f.box('#d9d6cb',20.638,-62.761,.01,9.44,3.51,2.842)
    f.box('#7d6d62',20.638,-62.761,2.852,9.591,3.674,.114)
    for x in (16.648,19.727,23.525):
        g=frame(f,x,-60.966,pi)
        g.panel('glass:#556770',0,0,.914,1.39,1.309)
    g=frame(f,-24.778,-61.679,pi)
    for x in (-3.71,0,3.71):
        g.box('#65554b',x,.89,.011,.113,.108,2.689)
        g.box('#65554b',x,-.976,.011,.113,.108,2.834)
    blade(g,'#b59572',0,8.48,-1.492,2.841,1.376,2.644,.09)
    g.box('#ac8c67',0,.61,.17,7.466,.482,.253)
    flood(f,-.972,-65.58,pi,13.6)
# Air-supported hall. 142.0 x 38.3 m, rise 15.5 m (SJTU Structural Research Center).
HALL=[(-19.15,-67.55),(-16.88,-67.55),(-16.88,-69.56),(-5.62,-69.56),(-5.62,-77.69),(6.85,-77.69),(6.85,-78.31),(17.414,-78.31),(17.414,-67.55),(19.15,-67.55),(19.15,74.45),(-19.15,74.45)]
RECORDS=[dict(id=LOC[18][0],name='气膜体育中心',points=world(basis(18),HALL),levels=1,height=15.5,note='校空间结构研究中心公布长142米、跨度38.3米、矢高15.5米。按航拍和南端实景复原交叉索网、膜面、采光带与机房。')]
def skin(i,j,raise_=0):
    # Parameters approximate arc length. Each seam belongs to a diagonal of the
    # triangulation so that the cables stay on the skin, including at both ends.
    a=pi*i/56
    b=max(0,abs(j)-51)*pi/60
    c=sin(a);d=sin(b)
    ca,cb=cos(a),cos(b)
    s=-1 if j<0 else 1
    x=19.15*c*(1-.026*d**6)
    y=s*(min(abs(j),51)+20*d-.479*d**6*c**6)
    z=.465+14.917*ca*cb
    puff=.117*abs(sin(pi*(i-j)/6)*sin(pi*(i+j)/6))
    rise=(raise_+puff)*min(1,20*min(ca,cb))
    return (x+c*rise,y+3.45+s*d*rise,z+rise*ca*cb)
def membrane(f):
    def cable(i,j,d):
        u=i+1;v=j+d
        def p(a,b,t):return skin(a+t*d,b-t,.036)
        face(f,'#7d8589',p(i,j,.018),p(u,v,.018),p(u,v,-.018),p(i,j,-.018))
    for j in range(-81,81):
        for i in range(-28,28):
            a=skin(i,j);b=skin(i+1,j);c=skin(i+1,j+1);d=skin(i,j+1)
            mat='#f1f3f3' if -2<=i<2 and abs(j)<64 else '#e1e5e8'
            if abs(i)>=25 or abs(j)>=78:mat='#d8dbdc'
            # Both diagonal families have an even six-unit repeat, making their
            # crossings coincide at vertices rather than crossing inside a cell.
            if (i-j)%6==0:
                face(f,mat,a,b,c,d)
                cable(i,j,1)
            elif (i+j+1)%6==0:
                face(f,mat,b,c,d,a)
                cable(i,j+1,-1)
            elif (i+j)%2:
                face(f,mat,b,c,d,a)
            else:face(f,mat,a,b,c,d)
            if (i+j)%6==0 and (i-j)%6==0 and (abs(i)>17 or abs(j)>68):
                face(f,'#606669',*[skin(i+u,j+v,.056) for u,v in [(-.09,-.07),(.09,-.07),(.09,.07),(-.09,.07)]])
def industrial_door(f,x,y,w=1.215,m='#30506a'):
    f.box('#575953',x,y,.096,w+.118,.136,2.361)
    f.box(m,x,y-.042,.115,w,.113,2.297)
    if w>1.55:f.panel('#4b5556',x,y-.115,.103,.024,2.274)
    f.box('#a7a99e',x-.384*w if w<1.55 else x+.09,y-.154,1.063,.042,.07,.264)
    f.box('#d5c9a9',x,y-.481,2.819,w+.67,1.24,.248)
def dome(f):
    membrane(f)
    f.box('#827d76',0,3.45,-.05,38.315,142.02,.506)
    f.box('#bdbab0',0,3.45,.393,38.414,142.135,.16)
    f.box('#555b5a',0,3.45,.55,38.378,142.12,.063)
    for s in (-1,1):
        g=frame(f,0,3.45,s*pi/2)
        for j in range(-34,35):
            g.box('#767a77',j*2,-19.137,.537,.114,.226,.158)
        for k in (-45,-9,39):
            u=k*s
            g.box('#50606a',u,-19.384,.04,2.081,1.464,2.832)
            g.panel('#323f43',u,-20.129,.066,1.686,2.41)
            for x in (-.815,0,.815):g.box('#b9bfc1',u+x,-20.157,.051,.056,.043,2.423)
            for x in (-.39,.39):g.panel('glass:#445f65',u+x,-20.171,.281,.687,2.045)
            for j in range(9):
                a=pi*j/9;b=a+pi/9
                def p(t,v):return u+1.18*cos(t),v,2.665+.52*sin(t)
                face(g,'#dce1e3',p(b,-20.543),p(a,-20.543),p(a,-18.568),p(b,-18.568))
                face(g,'#d6dbdf',(u,-20.543,2.62),p(a,-20.543),p(b,-20.543))
    # South-east plant room: pale walls, louvres, blue doors and roller shutter.
    cream='#d8cbaa'
    for x,w,y,h in [(.615,12.47,-77.69,4.993),(12.132,10.564,-78.31,4.669)]:
        f.box(cream,x,(y-65.8)*.5,-.055,w,-65.8-y,h+.055)
        f.box('#9c9080',x,(y-65.8)*.5,-.07,w+.094,-65.8-y+.123,.655)
        panel(f,'#70716d',x,(y-65.8)*.5,w-.52,-66.396-y,h+.014)
    industrial_door(f,.458,-77.741)
    industrial_door(f,15.681,-78.368)
    industrial_door(frame(f,-5.66,-74.444,-pi/2),0,0,1.86,'#71797a')
    for g in (frame(f,-3.52,-77.741,0),frame(f,-5.676,-71.333,-pi/2)):
        g.box('#676663',0,0,.61,1.224,.139,1.71)
        for j in range(13):g.box('#a9ada9',0,-.08,.69+.122*j,1.092,.064,.087)
    f.box('#777777',10.82,-78.356,.076,3.564,.105,3.127)
    for j in range(7):f.box('#b3b2aa',10.82,-78.433,.095+j*.426,3.323,.087,.406)
    for x in (6.428,6.664):f.post('#b1a47d',x,-77.89,.122,4.11,.061,7)
    f.box('#d7d8d5',4.212,-77.723,.893,1.086,.158,1.752)
    f.panel('glass:#40505a',4.212,-77.819,1.824,.902,.69)
    blade(f,'glass:#395064',4.212,.914,-78.061,1.049,-77.808,1.738,.079)
    # South-west glazed entrance and service paving visible from the canal.
    f.box('#494f51',-11.237,-67.85,.011,11.256,3.42,3.21)
    for j in range(8):
        x=-16.927+(j+.5)*1.412
        f.panel('glass:#516872',x,-69.604,.164,1.332,2.749)
        f.box('#afaead',x-.687,-69.651,.094,.077,.11,3.008)
    f.box('#d3d3cf',-11.237,-68.548,3.205,11.496,4.34,.216)
    for i in range(3):f.box('#9d9b96',-11.347,-70.89+i*.319,.001,11.347,1.753-i*.639,.077+i*.067)
    panel(f,'road:#c2b6a5',-7.188,-76.722,45.123,15.479,.014)
    panel(f,'road:#c3bcb0',16.2,-78.485,14.391,9.744,.013)
    panel(f,'road:#749aac',20.462,3.231,2.46,141.903,.013)
    panel(f,'road:#a2a4a5',-24.579,3.066,10.92,142.61,.011)
    for j in range(51):
        y=-64.108+j*2.654
        if any(abs(y-a)<2.851 for a in (-42,-6,42)):continue
        panel(f,'#e6e6df',-25.564,y,5.014,.073,.023)
    for y in (-42,-6,42):panel(f,'road:#b86d5f',-24.496,y,10.707,2.6,.018)
# Eastern tree screen and paved approaches between West 25/28/31 and the cages.
# Visible in the school orthophoto and marker 227. The points are crown proxies,
# checked against the adjacent road surfaces, canal and old plot boundaries.
SHEDS=[(-17.39,39.91,7.41),(-18.289,5.22,7.84),(-17.662,-31.756,6.77)]
def screen_points():
    f=basis(14)
    for row,(lo,n,step,x) in enumerate([(-73.309,19,6.31,14.268),(-76.158,17,7.446,20.641)]):
        for j in range(n):
            y=lo+j*step+.55*sin(j*2.654+row)
            u=x+.64*sin(j*1.898+row)+.042*min(y+32,0)
            kind='redwood' if row==0 and y>-47 else 'camphor'
            scale=.931+.097*cos(j*7.21+row)
            yield f.p(u,y,-.038),kind,scale
def forest(poses):
    f=basis(14)
    def close(q):return abs(q[0]-f.o[0])<90 and abs(q[1]-f.o[1])<100
    existing=[q for k,l in poses.items() if k.startswith(('tree','lamp','shelter','bench')) for q in l if close(q)]
    for j,(p,species,h) in enumerate(screen_points()):
        if any(hypot(p[0]-q[0],p[1]-q[1])<4.34 for q in existing):continue
        existing.append(p)
        item=tuple(round(t,4) for t in (*p,(j*2.419)%tau,h))
        poses.setdefault('tree_'+species+'_'+str(j%2),[]).append(item)
def paths():
    from shapely import LineString
    main=[(-13.526,43.671),(-13.662,-35.984),(-14.207,-39.174),
          (-16.678,-41.707),(-20.574,-43.984),(-31.42,-44.051),
          (-42.985,-37.295),(-61.618,-37.295)]
    return LineString(main).buffer(1.85,quad_segs=4)
def lane(f):
    p=paths()
    pave(f,'road:#9a7769',list(p.buffer(.62).exterior.coords)[:-1],.018)
    pave(f,'road:#686b6e',list(p.exterior.coords)[:-1],.024)
    for y in (-18.311,17.154):
        panel(f,'road:#b9b4a9',-10.626,y,2.805,3.154,.025)
    for j in range(5):panel(f,'#dedabd',-59.253+.708*j,-37.308,.287,4.662,.036)
    # Three small, pale blue barrel canopies on the residence side.
    for x,y,L in SHEDS:
        g=frame(f,x,y,pi/2)
        panel(g,'road:#a59d91',0,0,L+.374,3.343,.023)
        for k in range(4):
            t=L*(k/3-.5)
            for a in [-1,1]:
                g.box(STEEL,t,a*1.192,.017,.071,.081,2.014)
                g.box('#8e9390',t,a*1.192,.017,.21,.21,.216)
            g.box(STEEL,t,0,2.006,.07,2.719,.076)
        for j in range(8):
            a=j*pi/8;b=a+pi/8
            blade(g,'#4497ac',0,L+.451,-1.442*cos(a),2.071+.641*sin(a),-1.442*cos(b),2.071+.641*sin(b),.057)
            for q in (-1.5,-.5,.5,1.5):
                blade(g,'#ababaa',q*L/3,.058,-1.442*cos(a),2.101+.641*sin(a),-1.442*cos(b),2.101+.641*sin(b),.056)
def river_edge(g):
    # Narrow curved path, stepping stones and distinct planting shapes to the canal.
    from shapely import LineString
    p=LineString([(-41.322,-13.363),(-33.75,-13.935),(-24.538,-14.626),(-10.142,-14.739),(4.198,-14.815),(12.731,-14.79),(16.38,-15.075),(18.619,-16.425),(12.816,-20.873),(2.566,-25.187),(-1.249,-27.458)]).buffer(.606,quad_segs=4)
    pave(g,'road:#bcb5a4',list(p.exterior.coords)[:-1],.017)
    for j in range(22):
        g.box('#d8cdb7',-41.171+j*.674,-13.402-.049*j,.015,.411,.894,.033)
    for x,y,rx,ry,t in [(.387,-17.131,5.62,1.167,.011),(-7.215,-24.664,9.008,1.21,.051),(-13.626,-25.917,3.373,.816,-.612)]:
        b=frame(g,x,y,t)
        for j in range(19):
            u=tau*j/19
            v=tau*(j+1)/19
            a=(rx*cos(u),ry*sin(u),.431);d=(rx*cos(v),ry*sin(v),.436)
            face(b,'leaf:#54723a',(a[0],a[1],.016),(d[0],d[1],.016),d,a)
            face(b,'leaf:#517236',a,d,(0,0,.634))

def fences(i):
    if i in (3,7):
        n=2 if i==3 else 6
        w=34.5 if i==3 else 121
        d=35.8 if i==3 else 38.5
        gates=[(w*((j+.5)/n-.5),2.76) for j in range(n)]
        yield from perimeter(0,0,w,d,3.873,s=gates,n=gates)
        for j in range(1,n):
            u=w*(j/n-.5)
            yield from gate_line(u,-d/2,u,d/2,3.833,[(-15.47,2.546),(15.47,2.546)])
    elif i==14:
        yield from perimeter(-.04,.18,19.02,91.46,3.87,west=[(-18.31,3),(17.154,3)])
    elif i==15:
        yield from perimeter(9.444,-30.18,36.301,91.748,3.92,west=[(-51.2,3.31),(-5.31,3.11)])
    elif i==16:
        yield from perimeter(-13.141,-10.17,45.827,25.901,4.83,n=[(-29,2.739)],west=[(-18.113,2.678)])
        x=10.144
        yield from gate_line(x,-31.517,36.244,-31.517,4.34,[(13.74,2.711)])
        yield from gate_line(x,2.689,36.244,2.689,4.34,[(15.414,2.888)])
        yield from gate_line(36.244,-31.517,36.244,2.689,4.34)
        yield from gate_line(x,-31.517,x,-23.18,4.34)
    elif i==17:
        yield from perimeter(0,0,85,52.82,4.359,n=[(-33.1,3.3),(22.943,3.12)],e=[(-15.88,2.742),(8,3.37)])
        yield from gate_line(-42.5,-5.62,42.5,-5.62,4.366,[(-39.8,2.559),(38.348,2.472)])
    elif i==33:
        yield from perimeter(0,.112,45.734,22.23,4.171,west=[(-7.169,2.45),(6.935,2.45)])
    elif i==84:
        yield from perimeter(-.556,0,69.72,19.2,4.086,e=[(-6.713,2.32),(6.635,2.41)],west=[(6.541,2.31)])
    elif i==192:
        yield from perimeter(0,0,46.67,27.08,5.87,n=[(-7.823,2.448)],s=[(-18.62,2.339)])
    elif i==198:
        yield from perimeter(0,0,45.12,65.17,6.102,west=[(-14.982,2.64),(16.248,2.753)],n=[(1.586,2.79)])
def barriers(i):
    # Additional low solids. No rectangle spans a doorway or a whole pitch.
    if i==18:
        yield HALL
        for x in [-19.61,19.61]:
            for y in [-41.55,-5.55,42.45]:yield corners(x,y,1.144,2.102)
    elif i==14:
        for x,y,L in SHEDS:
            for j in (-1,1):yield corners(x+j*1.184,y,.116,L+.084)
    # South podium walls, steps and equipment share the south13 layout.
    elif i==72:
        yield corners(-4.092,-62.23,32,4.302)
        yield corners(20.638,-62.761,9.461,3.513)
        yield corners(-24.778,-62.319,7.601,.56)
    elif i==198:
        yield corners(8.804,35.412,10.64,3.619)
        yield corners(.9,39.106,2.423,5.916)
        for y,w in [(-8.61,6.3),(.35,2.23),(8.481,6.3)]:yield corners(-21.658,y,.819,w)
    elif i in (3,7):
        n=2 if i==3 else 6
        w=34.5 if i==3 else 121
        for j in range(n):yield corners(w*((j+.5)/n-.5),0,12.93,.113)
    elif i==8:
        for x in (-9,9):yield corners(x,0,12.93,.113)
    elif i==17:
        for x in range(-3,4):yield corners(x*12.127,-15.99,10.22,.095)
        for i in range(-2,3):
            for s in (-1,1):
                yield corners(i*16.94,10.479+s*14.97,.29,.30)
                if s==1 or i==-2:
                    for y in (-6.2,6.2):yield corners(i*16.94+s*8.47,10.479+y,.31,.31)
        for s in (-1,1):
            for y in (-24,-1,23):yield corners(42.41*s,y,.26,.26)
        for j in range(13):
            for x in (43.4,45.61):yield corners(x,-25.2+j*4.15,.098,.103)
    elif i==16:yield corners(23.194,-14.414,12.93,.113)
def obstacles():
    out=[]
    for i in LOC:
        f=basis(i)
        out.extend(world(f,p) for p in barriers(i))
        segments=list(fences(i))
        if i==72:segments.extend(outfield_segments())
        for x,y,u,v,_ in segments:
            a=atan2(v-y,u-x)
            g=frame(f,(x+u)/2,(y+v)/2,a)
            out.append(world(g,corners(0,0,hypot(v-y,u-x)+.076,.168)))
    out.extend(r['points'] for r in RECORDS[1:])
    out.append(world(_extra_frame(1),corners(15.939,0,7.172,16.721)))
    out.append(world(_extra_frame(2),corners(-2.834,13.25,32.73,2.181)))
    return out
def adjust(poses):
    from shapely import union_all,contains_xy,prepare
    p=union_all([Polygon(world(basis(i),corners(*q))) for i,q in [
        (18,(0,1.7,42.843,154.2)),(18,(-5,-76.722,46.114,15.477)),(18,(-24.579,3.066,10.92,142.61)),
        (72,(-4.29,-62.675,59.784,5.866)),(10,(50.54,.485,6.6,125.19)),
        (198,(8.804,35.412,11.723,4.113)),(17,(44.37,-.35,3.5,51.84))]])
    p=p.union(Polygon(world(basis(14),paths().buffer(.67).exterior.coords)))
    for x,y,length in SHEDS:p=p.union(Polygon(world(basis(14),corners(x,y,3.1,length+.68))))
    p=p.union(union_all([Polygon(world(_extra_frame(i),corners(*q))) for i,q in [
        (0,(0,-.796,23.366,22.537)),(1,(.387,0,41.183,21.357)),
        (1,(-17.751,.318,12.394,22.317)),(1,(-17.688,19.149,6.427,19.139)),
        (2,(.487,10.141,50.437,41.277)),(2,(9.331,-11.532,53.665,14.374)),
        (2,(27.913,10.136,5.397,30.762))]]))
    p=p.union(Polygon(world(basis(198),corners(.966,39.109,2.874,6.426))))
    prepare(p)
    for name,arr in poses.items():
        if name.startswith(('tree','lamp','shrub','bench','vending','sign','notice','planter','bike','stone','shelter')):
            arr[:]=[u for u in arr if not contains_xy(p,u[0],u[1])]
    forest(poses)
def build_area(q,mesh):
    i=INDEX[q['id']]
    if i==107:return # second mapped outline of South Stadium
    b=Batch(q['id'],mesh)
    f=basis(i,b)
    if i in (3,7):east_tennis(f,i)
    elif i in (4,6,14,15,17,84,187,188,189,190,191):ball_sports(f,i)
    elif i in (193,194,195,196,197):pits(f,i)
    else:{8:covered,10:south,16:tiesheng,18:dome,33:handball,72:baseball,109:main_pitch,192:northern,198:nanyang}[i](f)
    for a in fences(i):fence(f,*a)
    b.flush()

def view(i,near,title,eye,aim,lens,key=None):
    f=basis(i)
    return (key or 'court'+str(i),LOC[i][0] if i in (10,17) else NEAR[near] if near else LOC[18][0],title,f.p(*eye),f.p(*aim),lens)
VIEWS=[
 view(18,None,'气膜体育中心 · 南端',(-22.82,-89.143,1.7),(2.81,-64.12,6.45),21,LOC[18][0]),
 view(18,None,'气膜体育中心 · 索网',(-29.367,-59.02,1.7),(-13.039,-35.19,5.082),21,'court18side'),
 view(10,51,'南区体育场 · 弯道',(-25.522,-74.721,1.7),(-40.132,-47.048,.55),20),
 view(10,51,'南区体育场 · 球门',(5.76,44.61,1.7),(-1.2,52,1.42),23,'court10goal'),
 view(72,92,'棒球场 · 内野',(-32.237,-30.82,1.7),(-22.963,-57.334,1.294),19),
 view(17,31,'东区大转盘 · 篮排球场',(39.631,20.04,1.7),(14.338,9.08,2.042),21),
 view(7,7,'三餐北侧 · 东区网球场',(-58.749,-15.728,1.7),(-48.557,2.424,1.094),19),
 view(16,19,'铁生馆北侧 · 笼式足球场',(-29.24,-21.26,1.7),(-6.971,-9.928,1.498),21),
 view(14,109,'基建处南侧 · 篮球场',(-7.921,-42.017,1.7),(3.472,-24.448,1.919),22),
 view(192,109,'子衿街北侧 · 足球场',(-20.312,-10.7,1.7),(2.816,-.358,1.8),21),
 view(15,170,'武装部北侧 · 篮球场',(-6.891,12.33,1.7),(6.241,-5.71,1.543),22),
 view(198,157,'南洋足球公园 · 场边',(18.708,-28.82,1.7),(-3.977,2.242,2.068),22),
 view(84,157,'致远游泳馆南侧 · 篮球场',(29.173,-8.273,1.7),(10.693,4.375,2.345),22),
 view(33,24,'樱花园西侧 · 手球场',(-18.767,-8.653,1.7),(0,1.835,1.362),21)]

# i denotes the original zero-based land-cover ordinal. The sports catalogue
# combines the nested track and the separate basketball court polygons.
COURT_NAMES={
    3:('三餐北侧网球场（西两片）','校图和方块交大显示文俊路西侧两片，和东侧六片隔路相望。按工会报道绘蓝色内场和绿色外场。'),
    4:('北部篮球场（西）','校图航拍可见两块平行绿底球场，红色禁区和中圈之间隔一条蓝色通道。'),
    6:('北部篮球场（东）','按航拍保留绿底、红色禁区和东侧两段顶棚。局部被临时设施遮挡，已简化。'),
    7:('东区网球场（东六片）','校图显示文俊路东侧六片并列，与西侧两片合计八片。按工会报道采用蓝色内场、绿色外场。'),
    8:('北部双跨篷场','校图和方块交大可见白色双跨顶棚，网球线依旧底图估算，棚内现状未核实。'),
    10:('南区体育场','按2025校方航拍重排八道跑道、西侧短跑直道、东侧主席台、独立单杠和肋木、北侧沙坑和南侧两块草区。'),
    14:('基建处南侧篮球场','航拍和校图227号照片可见沿高速林带排列的三片篮球场。主场绿底，禁区及边线外为蓝色。'),
    15:('武装部北侧篮球场','按校图228号航拍和方块交大核对两列三排，蓝色主场中间留有通道。'),
    16:('铁生馆北侧笼式足球场与网球场','按校图124号近照与三维航拍拆分旧地块。西侧为横向笼式足球场，东侧为蓝底网球场。'),
    17:('东区大转盘篮排球场','校图226与方块交大核对北排五片篮球场、南排七片排球场及东侧长篷。卫星图用于修正蓝红分区与排球场外围的灰绿色地面。'),
    33:('胡法光体育场北侧手球场','按校图233号照片将旧图的篮球标注校正为手球。保留红白条纹门架、弧形门区和虚线。'),
    72:('棒球场','按校图230号照片和三维航拍复原红土内场、草地外场、弧形蓝墙、南边看台和本垒后的高网。'),
    84:('胡法光体育场北侧篮球场','按校图225号航拍复原两片并列的蓝色主场、橘色禁区和两侧练习架。'),
    109:('南区体育场足球场','以2025翻新航拍的双色草皮与十一人制白线为准，按比赛照片补球网和活动球门。'),
    187:('武装部北侧篮球场东北片','按校图航拍保留蓝地绿圈，与同组其余五片共用围网。'),
    188:('武装部北侧篮球场中东片','按校图航拍保留蓝地绿圈，与同组其余五片共用围网。'),
    189:('武装部北侧篮球场中西片','按校图航拍保留蓝地绿圈，与同组其余五片共用围网。'),
    190:('武装部北侧篮球场西南片','按校图航拍保留蓝地绿圈，与同组其余五片共用围网。'),
    191:('武装部北侧篮球场东南片','按校图航拍保留蓝地绿圈，与同组其余五片共用围网。'),
    192:('子衿街北侧足球场','按校图227号航拍绘制深浅绿条带、两套方向不同的黄白场线和六座球门。'),
    193:('南区体育场西沙坑','依校图定位，校方航拍核对北端双沙坑、边框与双道起跳板。'),
    194:('南区体育场东沙坑','依校图定位，校方航拍核对北端双沙坑、边框与双道起跳板。'),
    195:('南区体育场西南草区','校图航拍南端西侧的楔形草地。'),
    196:('南区体育场东南草区','校图航拍南端东侧的楔形草地。'),
    197:('南区体育场跳远助跑道','按校方航拍还原北端东西向双道助跑区和起跳板。'),
    198:('南洋足球公园','按校图235号航拍核对致远游泳馆东侧七人制场地、蓝色休息席、北侧小屋和南端深色围网。')
}
COURT_GROUPS={i:(i,) for i in COURT_NAMES if i not in (109,187,188,189,190,191,193,194,195,196,197)}
COURT_GROUPS[10]=(10,109,193,194,195,196,197)
COURT_GROUPS[15]=(15,187,188,189,190,191)
EVIDENCE={LOC[i][0]:ids for i,ids in {
    7:[125],10:[120],14:[227],15:[228],16:[124],17:[226],18:[231],
    33:[233],72:[230,226],84:[225],109:[120],192:[227],198:[235,225],
    **{j:[228] for j in range(187,192)}
}.items()}
# Low outbuildings absent from the vector base. Locate in the local campus
# coordinate system to keep them stable when source geometry is regenerated.
# Their actual names are unverified. These labels describe locations only.
def low_west(f):
    # North of the Nanyang pitch. A low white front, two shadowed windows,
    # an inset brown door and an exposed platform on the photographic south face.
    from humanities10 import block,windows,turn,step,rail
    cream='#e9e7df';metal='#8f928f';sill='#d0ccc1'
    block(f,0,0,16.328,16.812,4.622,cream,'#4b4b51',trim=sill)
    f.box('#a6a39e',0,0,-.026,16.504,16.988,.334)
    f.box('#d7d6d1',0,-8.467,4.196,16.534,.296,.382)
    for x in (-5.721,-2.799):
        windows(f,x,-8.462,1.318,2.043,1.771,3,2,'#83837d','glass:#59646a')
        f.box(sill,x,-8.573,1.26,2.173,.296,.104)
    f.box('#918679',1.091,-8.496,.258,2.274,.157,2.934)
    f.box('#523d35',1.091,-8.576,.317,1.964,.08,2.766)
    f.box('#715240',1.091,-8.664,.316,.052,.073,2.656)
    for x in (.623,1.578):
        f.panel('glass:#394147',x,-8.673,1.467,.686,1.089)
        f.box('#b2ae9d',x+(.284 if x<1 else -.284),-8.704,1.233,.044,.072,.426)
    f.box('#ab9b85',1.091,-8.854,.007,2.824,.945,.327)
    step(f,1.091,-9.327,2.833,2)
    f.box('#b7a998',1.091,-8.831,3.276,2.595,1.049,.159)
    for s in [-1,1]:
        g=frame(f,0,0,s*pi/2)
        for j in (-1,1):
            g.box('#dddcd4',j*5.684,-8.179,.329,.113,.156,4.256)
    g=turn(f,pi)
    for j in (-1,1):
        windows(g,j*4.16,-8.437,1.352,2.371,1.819,3,2,'#928e82','glass:#676e70')
    # Rooftop dark strips, setback and low canopy on the western edge.
    f.box('#888987',.355,-5.44,4.661,14.891,4.717,.069)
    for j in range(6):
        x=-5.15+j*2.302
        f.box('#34343b',x,2.443,4.712,2.174,10.376,.114)
        for k in range(4):f.box('#4c4b50',x,-1.417+k*2.552,4.818,2.096,2.462,.058)
    f.box('#3d3b42',2.541,-4.67,4.762,9.731,2.323,.36)
    for j in range(6):
        x=-1.46+j*1.587
        f.box('#575658',x,-4.729,5.118,1.526,2.179,.04)
    rail(f,-.258,-8.176,4.841,15.542)
    for x in (-6.55,-3.97):
        f.box('#c5c3bc',x,-5.192,4.729,1.662,1.298,.901)
        f.box('#984f49',x,-5.197,5.628,1.602,1.215,.088)
        f.panel('#6b6e6b',x,-5.859,4.905,1.539,.549)
        for k in range(6):f.panel('#919797',x,-5.892,4.91+.097*k,1.506,.035)
    for x in (-10.534,-8.266):
        for y in (2.673,6.843):f.box('#695850',x,y,.011,.137,.119,2.614)
    blade(f,'#659bbb',-9.404,2.853,2.342,2.644,7.482,2.451,.128)
    f.box('road:#bcb4a8',-.172,-.462,-.051,22.609,21.593,.075)
    f.box('road:#beb6aa',8.519,-10.127,-.052,12.724,3.608,.079)

def low_east(f):
    # Two levels of high windows in the white panel wall and the separate
    # eastern equipment slab. The wall facing the pitch is supported by photo 235.
    from humanities10 import block,windows,step,glass
    cream='#ebece8';metal='#a0a6a5'
    block(f,0,0,24.718,18.624,8.367,cream,'#c6c5b8',trim='#deded8')
    f.box('#a7ab9f',0,0,-.033,24.884,18.736,.399)
    for side in range(4):
        g=frame(f,0,0,side*pi/2)
        w=24.711 if side%2==0 else 18.618
        y=-9.34 if side%2==0 else -12.385
        n=14 if side%2==0 else 10
        for j in range(n+1):
            g.panel('#cbcdc9',w*(j/n-.5),y,.36,.038,7.903)
        for z in (.551,4.441,7.925):
            g.box('#c7cbc9',0,y,z,w+.116,.071,.064)
        if side==0:
            for i,x in enumerate([-10.611,-6.864,-3.249,.718,4.623,8.419,10.657]):
                h=2.264 if i!=2 else 1.61
                windows(g,x,y-.053,6.968-h,1.672,h,2,2,'#b7bdbc','glass:#505b61',.073)
                if i not in (1,2,6):windows(g,x,y-.047,1.37,1.627,1.611,2,2,'#b8bdbb','glass:#666e70')
        elif side==3:
            g.box('#a2a7a3',1.232,y-.055,.224,3.834,.165,4.063)
            glass(g,1.232,y-.171,.32,3.571,3.255,3,2,True)
            g.box('#a9a99d',1.232,y-.884,3.805,4.182,1.878,.147)
            g.box('#c1beb5',1.232,y-.616,-.042,4.097,1.271,.396)
            step(g,1.232,y-1.285,4.101,3)
        elif side==2:
            for x in [-8.146,-3.428,3.428,8.146]:
                windows(g,x,y-.062,5.372,1.669,1.728,2,2,'#b4bab7','glass:#57696c')
    for j in range(8):
        f.box('#b2b4ae',-10.296+2.944*j,0,8.426,.044,18.269,.024)
    for x in (-7.11,-3.31,.49,4.291,8.09):
        f.box('#9b9e9a',x,.663,8.417,.323,.425,.128)
    f.box('road:#95938c',15.917,.283,-.048,7.395,17.637,.071)
    for y in (-5.81,-1.836,3.249,5.737):
        f.box('#c3c3bd',14.527,y,.018,3.424,2.077,2.813)
        f.box('#888a86',14.527,y,2.831,3.446,2.054,.146)
        for x in (13.74,15.219):
            f.post('#bcbeba',x,y,2.974,.098,.673,13)
            f.post('#737876',x,y,3.076,.062,.577,13)
            for j in range(3):
                p=frame(f,x,y,j*pi/3)
                p.box('#a7aba7',0,0,3.141,1.086,.072,.033)
    for x in (16.356,16.895):
        f.box('#bfc2bf',x,.223,.012,.292,16.837,.611)
        for y in (-6.311,-2.213,2.696,6.124):
            f.box('#a1a4a3',x,y,.603,.222,.218,3.064)
            f.box('#b7b7ad',x-1.59,y,3.612,3.316,.21,.234)
    # Walk from the narrow lane through the gap between the two buildings.
    f.box('road:#c6bfb5',-17.912,.152,-.053,11.689,20.897,.075)
    a=Frame(f.b,(-691.328,-175.054),.401)
    pave(a,'road:#bfbab0',[(-14.477,-27.168),(-7.645,-27.511),(-7.428,-14.149),
        (-9.254,-11.875),(-9.254,10.391),(-11.423,10.391),(-11.423,-12.028),
        (-14.318,-14.026)],.025)
    for j in range(13):panel(a,'road:#9c978d',-10.339,-10.097+j*1.524,2.154,.024,.029)
    f.box('road:#b5b2a9',.083,-10.072,-.053,25.026,1.679,.073)

def redwing(f):
    # L-shaped, red hip roof with two opposed rows of projecting gables.
    from humanities10 import windows,step,unit
    cream='#d6c6b3';gable='#ede4d5';cap='#9d4c40'
    def hip(g,w,d,h,r):
        w=w*.5;d=d*.5
        for s in (-1,1):
            face(g,'#ac4739',(s*w,-d,h),(s*w,d,h),(s*(w-d),0,h+r))
            face(g,'#b95542',(-w,s*d,h),(w,s*d,h),(w-d,0,h+r),(-w+d,0,h+r))
            for side in (-1,1):
                # End hips have raised cappings along the rakes.
                a=frame(g,s*(w-d),0,0)
                X=s*d;Y=side*d;t=atan2(Y,X)
                q=frame(a,0,0,t-pi/2)
                blade(q,cap,0,.125,0,h+r+.018,hypot(X,Y),h+.043,.082)
            g.box('#8d493c',0,s*d,h-.102,2*w+.117,.131,.173)
            g.box('#8e493f',s*w,0,h-.11,.158,2*d+.113,.18)
        g.box(cap,0,0,h+r-.041,2*(w-d)+.143,.169,.134)
    f.box(cream,.025,0,-.028,30.567,8.904,7.559)
    f.box('#c8b9a6',-11.703,-6.79,-.026,7.212,4.793,7.518)
    f.box('#947a68',.025,0,-.027,30.709,9.012,.511)
    f.box('#907664',-11.703,-6.79,-.017,7.301,4.874,.531)
    hip(frame(f,3.584,0,0),24.582,9.724,7.544,2.884)
    hip(frame(f,-11.683,-2.313,pi/2),14.63,8.356,7.587,2.486)
    for side in (-1,1):
        g=frame(f,0,0,0 if side==-1 else pi)
        for x in (-4.323,3.682,11.567):
            u=-side*x
            face(g,gable,(u-2.491,-4.846,7.483),(u+2.491,-4.846,7.483),(u,-4.846,8.873))
            for s in (-1,1):
                blade(frame(g,u,-3.611,pi/2),'#c15b49',0,2.912,-2.672*s,7.508,0,8.924,.128)
                blade(frame(g,u,-5.089,pi/2),cap,0,.155,-2.73*s,7.513,0,8.973,.131)
            g.panel('#b8ad9a',u,-4.862,7.768,.531,.418)
            for j in range(4):g.panel('#776054',u,-4.883,7.798+j*.086,.392,.037)
        for x in (-6.35,-2.441,1.788,5.736,9.685,13.494):
            for z in (1.086,4.543):
                windows(g,-side*x,-4.522,z,1.586,1.837,2,2,'#907c67','glass:#465361')
                g.box(gable,-side*x,-4.565,z-.084,1.761,.273,.128)
        g.box(gable,-side*3.571,-4.547,3.682,23.612,.133,.123)
        g.box('#ece2cd',-side*3.571,-4.538,7.129,23.612,.211,.263)
        for x in (-7.209,.091,7.585,14.786):g.box('#e2d6c4',-side*x,-4.535,.465,.213,.174,6.964)
    for side in (-1,1):
        g=frame(f,0,0,side*pi/2)
        for x in ((-2.213,1.956) if side==1 else (-3.157,.528,3.687,7.363)):
            for z in (1.31,4.806):windows(g,x,-15.366,z,1.377,1.573,2,2,'#927f71','glass:#4a595d')
    for x in (-13.58,-10.074):
        windows(f,x,-9.254,4.731,1.379,1.774,2,2,'#846c62','glass:#626461')
        windows(frame(f,0,0,pi),-x,-4.486,4.619,1.388,1.762,2,2,'#a18e7f','glass:#536266')
    g=frame(f,-11.659,-9.241,0)
    g.box('#785948',0,0,.225,2.092,.19,2.865)
    for s in (-1,1):
        g.panel('glass:#475358',s*.481,-.118,.523,.874,2.359)
        g.box('#ece2d4',s*1.27,-.49,.103,.132,.166,3.086)
    g.box('#ddd2c2',0,-.534,3.114,3.075,1.309,.207)
    g.box('#ada89b',0,-.619,.013,3.017,1.237,.342)
    step(g,0,-1.26,3.018,3)
    for x in (-6.343,3.656,11.654):unit(f,x,-4.869,3.012,.831)
    lot(f)
def lot(f):
    # The paved loop is inset from the eastbound road and the river. It joins
    # Yuanpei Road via a single short spur east of the southern wing.
    asphalt='road:#85888f';paint='#e9e5d9'
    panel(f,asphalt,-.499,17.966,48.557,25.158,.015)
    panel(f,asphalt,22.177,3.121,9.216,28.917,.021)
    panel(f,asphalt,2.245,-9.469,39.589,6.868,.017)
    panel(f,asphalt,34.275,-7.39,21.622,5.97,.023)
    panel(f,'road:#989897',-1.43,.287,31.884,13.527,.012)
    panel(f,'road:#998e93',-.285,-15.571,33.106,5.337,.018)
    panel(f,'road:#d4ccc0',-11.718,-11.263,7.652,3.727,.024)
    # Repeat only the painted bays that fit within the aerial parking strip.
    for g,x,y,n,s,d,m in [(f,-1.227,27.957,18,2.545,4.988,'road:#527572'),
                         (f,-3.31,17.227,15,2.527,5.113,'road:#a09998'),
                         (f,3.759,-15.373,10,2.504,5.247,'road:#907d82'),
                         (frame(f,0,0,pi/2),10.018,-27.897,11,2.627,5.026,'road:#96868d')]:
        panel(g,m,x,y,n*s,d,.03)
        for j in range(n+1):panel(g,paint,x+(j-n*.5)*s,y,.084,d,.04)
        panel(g,paint,x,y+d*.5,n*s,.106,.044)
        for j in range(n):
            X=x+((j+.5)-n*.5)*s
            panel(g,'#595756',X,y+1.617,1.328,.121,.054)
    # A narrow planted island separates the two aisles. Keep the roughly
    # clipped canopies on the island, away from both painted parking lanes.
    f.box('#b7b4af',-2.834,13.25,.028,32.73,2.181,.159)
    f.box('leaf:#62463d',-2.834,13.25,.187,32.441,1.972,.232)
    for j in range(7):
        X=-17.622+j*4.928
        g=frame(f,X,13.25,j*1.379)
        g.post('#765842',0,0,.291,1.359,.113,7)
        for k in range(9):
            for n in range(5):
                def crown(i,a):
                    # Three-quarter ellipsoid, sheared gently along the island.
                    t=tau*(i+.13*sin(a*.88+j))/9
                    b=[.493,.893,1.062,.942,.601,0][a]*(1+.078*sin(i*5.668+a+j))
                    return b*cos(t),b*sin(t),1.071+.355*a+.076*cos(j*.916)+(.121*sin(i*1.27+j) if a<5 else 0)
                poly=[crown(k,n),crown((k+1)%9,n),crown((k+1)%9,n+1)]
                if n<4:poly.append(crown(k,n+1))
                face(g,('leaf:#486331','leaf:#435829','leaf:#566d37','leaf:#526c36')[(3*k+j+2*n)%4],*poly)
        for l in range(22):
            a=1.374*l
            p=frame(g,.843*cos(a),.842*sin(a),a)
            z=1.421+.912*abs(sin(.871*l+j))
            face(p,'leaf:#698343',(-.152,0,z-.234),(.212,-.053,z+.053),(.195,.037,z+.132),(-.213,.105,z))
    for x,y,count in [(-19.724,22.41,10),(-16.443,9.296,8)]:
        for j in range(count):panel(f,paint,x+j*3.571,y,1.533,.097,.048)
    for x in (-14.68,8.543):
        panel(f,paint,x,22.49,1.57,.143,.052)
        face(f,paint,(x+.494,22.017,.052),(x+1.312,22.49,.052),(x+.494,22.963,.052))

def extra_huts(f):
    # Small turquoise cabin identifiable in both the map image and 235.
    g=frame(f,.9,39.106,0)
    g.box('#55a38b',0,0,.017,2.423,5.916,2.708)
    g.box('#e9e9e0',0,0,2.726,2.539,6.073,.094)
    for j in range(7):g.box('#caccc2',(j-3)*.333,0,2.816,.058,5.991,.042)
    for s in (-1,1):g.box('#d0d0c2',1.153*s,-2.971,.029,.086,.092,2.711)
    g.panel('#416b64',.383,-2.998,.146,.846,2.172)
    g.panel('glass:#3b5e5a',-.596,-3.011,1.052,.681,1.032)
    panel(f,'road:#bfb6a7',1.611,34.348,1.326,3.579,.019)
    panel(f,'road:#957269',10.541,33.224,20.427,1.281,.022)
    # Low hedge between the dark-roofed shelter and the two white buildings.
    for x,w in [(-8.071,11.246),(8.735,11.566)]:
        for j in range(17):
            X=x+w*(j-8)/17
            g=frame(f,X,44.391+.119*sin(j*1.591),.138*sin(j*.831))
            g.box('leaf:#495f36' if j%3 else 'leaf:#536b3b',0,0,.007,w/15.1,1.069,1.283+.112*cos(j*1.026))
            for k in range(6):
                p=frame(g,.219*sin(k*2.122),.346*cos(k*2.122),k*1.821)
                z=1.353+.138*cos(j*1.373+k*.546)
                face(p,'leaf:#6a753b',(-.231,0,1.17),(.189,0,1.166),(.219,.292,z),(-.047,.397,z+.152))

_AUX=[
 ('west10-football-west','南洋足球公园北侧西楼',(-704.485,-208.678,.351),corners(0,0,16.328,16.812),1,5.83,
  '校图 235 号照片和方块交大均可见北侧灰顶低楼。按南墙的两片窗、偏东入口和屋顶成排深色板建模。暂以方位标记，未核实楼名。',low_west),
 ('west10-football-east','南洋足球公园北侧东楼',(-671.121,-206.472,.351),corners(0,0,24.718,18.624),2,8.59,
  '校图 235 号照片右上角可见白色板墙、高窗和浅色屋面，三维校图及方块交大显示东侧平台。暂以方位标记，未核实楼名。',low_east),
 ('west10-south2','南二门西侧红顶楼',(410.267,-284.713,.357),[(-15.309,-9.187),(-8.097,-9.187),(-8.097,-4.452),(15.309,-4.452),(15.309,4.452),(-15.309,4.452)],2,10.521,
  '校图实景和方块交大均有红瓦折角楼，西端短翼与主楼垂直，北面有沿河车位。二维校图未标楼名，按方位暂称，现状可能受施工影响。',redwing)
]
def _extra_frame(i,b=None):
    x,y,t=_AUX[i][2]
    return Frame(b,(x,y),t)
for i,(key,title,origin,p,level,height,note,func) in enumerate(_AUX):
    door=[(1.059,-10.437),(-14.996,-1.207),(-11.682,-12.131)][i]
    RECORDS.append(dict(id=key,name=title,group='低层配楼',position=[*origin[:2],0],points=world(_extra_frame(i),p),levels=level,height=height,note=note,walkDoor=_extra_frame(i).p(*door)[:2]))
    if i<2:EVIDENCE[key]=[235]

def build_extra(data,mesh):
    for i,(key,*_) in enumerate(_AUX):
        b=Batch(key,mesh)
        _AUX[i][-1](_extra_frame(i,b))
        b.flush()

def _late_views():
    from humanities10 import pair
    g=_extra_frame(2);k=_AUX[2][0]
    return [
        pair(36,(10,-12,1.7),(1,-2,2.318),21,'日上江村 · 临水平台'),
        pair(45,(-29,27,1.7),(-9,9,8.383),16,'中意绿色能源楼 · 陶板遮阳'),
        (k,k,'南二门西侧 · 红顶小楼',g.p(17,-19,1.7),g.p(2,-5,4.875),20)]
MORE_VIEWS=_late_views()
