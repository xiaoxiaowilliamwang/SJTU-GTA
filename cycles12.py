"""Bicycle, step-through e-bike and the campus shared cycle.

The wheel centres and cranks share one metric rig for both levels of detail.
See the blue rack in map marker 64 and the mixed fleet near the Bao library.
The basket is open. Neither the bikes nor the electric two-wheelers carry a
readable plate, an individual ID or a rider.
"""
from math import sin, cos, tau, pi
from environment import Kit

RUBBER='#212629'
GRIP='#2c3132'
WIRE='metal:#989fa0'
RIM='metal:#c5c8c1'
CRANK='#313738'

def vehicle(kind,far=False):
    shared=kind=='roadbike'
    electric=kind=='ebike'
    assert kind in ('bike','ebike','roadbike')
    paint={'bike':'paint:#354752','roadbike':'paint:#379fcc','ebike':'paint:#cfc8b5'}[kind]
    g=Kit()
    def rod(m,a,b,r,rb=None,n=6,cap=False):
        g.rod(m,a,b,r,rb,4 if far and n<8 else n,cap)
    def axle(m,x,y,z,r,l,n=12):
        rod(m,(x,y-l,z),(x,y+l,z),r,None,n,True)
    def ring(m,x,y,z,rr,w,b,lo=0,hi=tau,n=24):
        # A closed ring with shoulders rounded across the wheel width.
        cross=4 if far else 8
        pts=[];faces=[]
        for j in range(n+1):
            t=lo+(hi-lo)*j/n
            for i in range(cross):
                r=rr+b*cos(i*tau/cross)
                pts.append((x+r*cos(t),y+w*sin(i*tau/cross),z+r*sin(t)))
                if j==n:continue
                a=j*cross+i;c=j*cross+(i+1)%cross
                faces.append((a,c,c+cross,a+cross))
        g.add(m,pts,faces)
    def shell(m,rings,n=10):
        pts=[];faces=[]
        for i,(x,z,a,b) in enumerate(rings):
            for j in range(n):
                t=tau*j/n
                pts.append((x+a*cos(t),b*sin(t),z))
                if i:
                    lo=(i-1)*n+j;hi=(i-1)*n+(j+1)%n
                    faces.append((lo,hi,hi+n,lo+n))
        k=len(pts)-n
        for j in range(1,n-1):faces.extend([(0,j+1,j),(k,k+j,k+j+1)])
        g.add(m,pts,faces)
    r=.235 if electric else .321
    front=.534;rear=-.543
    for x in (rear,front):
        b=.04 if electric else .022
        ring(RUBBER,x,0,r,r-b,b*1.03,b,n=12 if far else 28)
        if electric or far:
            if electric:
                axle('#444747',x,0,r,r-b*1.85,.026,12)
                axle('#8e9797',x,0,r,.113,.032,10)
            else:
                for j in range(3):
                    t=j*pi/3
                    rod('#837f77',(x+(r-b)*cos(t),0,r+(r-b)*sin(t)),(x-(r-b)*cos(t),0,r-(r-b)*sin(t)),.009)
        if not far:
            ring(paint if shared else RIM,x,0,r,r-b*2-.01,b*.764,.013)
            axle(CRANK,x,0,r,.064 if shared and x==rear else .042,.051,10)
            axle(WIRE,x,0,r,.022,.084)
            n=7 if electric else 16
            for j in range(n):
                t=tau*j/n;ang=t+(.325 if j%2 else -.325)
                u=.058 if electric else .035;v=r-2*b-.017
                rod(WIRE,(x+u*cos(ang),.025*(-1)**j,r+u*sin(ang)),
                    (x+v*cos(t),.002,r+v*sin(t)),.0108 if electric else .0026,n=3)
            if x==rear:
                ring(paint if shared or electric else '#636968',x,0,r,r+.034,b*1.57,.008,.16,pi-.42,14)
            else:ring(paint,x,0,r,r+.033,b*1.57,.007,1.03,2.96,11)
    crank=(-.035,0,.298)
    seat=(-.207,0,.617 if electric else .726)
    top=(.378,0,.823)
    # Keep the complete tyre sweep clear of the deck and the down tube.
    # The head tube sits above the arc, even in the coarse model.
    neck=(.396,0,.614) if electric else (.412,0,.714)
    frame='paint:#f1e8d5' if shared else paint
    rod(frame,crank,seat,.051 if electric else .036,.038 if electric else .025)
    rod(frame,neck,top,.033,.026)
    if not electric:
        rod(frame,neck,(.424,0,.679),.025,.022)
        rod(frame,(.424,-.054,.679),(.424,.054,.679),.019,cap=True)
    if electric:
        shell(paint,[(-.139,.286,.122,.108),(-.156,.369,.124,.104),
                     (-.199,.496,.15,.094),(-.234,.623,.098,.083)],7 if far else 10)
        g.box('#373735',(.018,0,.235),(.446,.283,.064))
        rod(paint,(.149,0,.241),neck,.051,.073)
        g.box('#454843',(-.394,0,.548),(.41,.251,.069))
        g.box('#333537',(-.533,0,.639),(.344,.242,.116))
    else:
        if not shared:
            rod(frame,crank,(.183,0,.585),.028,.024)
            rod(frame,(.183,0,.585),neck,.024,.022)
            rod(frame,seat,top,.022)
        else:
            # Three contiguous colour sections on a low, curved frame.
            bend=(.171,0,.626)
            split=(.044,0,.424)
            rod(frame,crank,split,.051,.051,n=9)
            rod(paint,split,bend,.051,.044,n=9,cap=True)
            rod(frame,bend,neck,.044,.037,n=9,cap=True)
            if not far:
                for s in (-1,1):
                    rod('#c5ebed',(.066,s*.049,.46),(.147,s*.043,.59),.006)
                rod(paint,(-.12,0,.505),(.171,0,.626),.018)
    for s in (-1,1):
        spread=.076 if electric else .064
        rod(paint,(front,spread*s,r),(.424,(.07 if electric else .053)*s,.637 if electric else .679),.018,.021)
        rod(paint,(rear,spread*s,r),(-.044,(.061 if electric else .049)*s,.286),.016)
        rod(paint,(rear,spread*s,r),(-.171,(.059 if electric else .031)*s,seat[2]-.033),.014)
        if not far:
            rod(WIRE,(front,spread*s,r),(.505,(.068 if electric else .056)*s,.508),.023,.018)
            rod(WIRE,(-.226,.048*s,seat[2]-.061),(-.627,.116*s,r+.357),.012)
            rod('#666965',(-.627,.116*s,r+.357),(-.54,.08*s,r+.02),.009)
    rod(WIRE,seat,(-.236,0,.794 if electric else .868),.022)
    z=.789 if electric else .861
    if far:g.box(RUBBER,(-.196,0,z),(.268,.177,.059))
    else:
        if shared:
            shell(paint,[(-.216,z-.025,.099,.082),(-.201,z+.019,.134,.104)])
            shell(GRIP,[(-.201,z+.019,.134,.104),(-.216,z+.053,.119,.091),(-.228,z+.063,.084,.051)])
        else:
            shell(GRIP,[(-.216,z-.025,.099,.082),(-.201,z+.019,.134,.104),(-.216,z+.053,.119,.091),(-.228,z+.063,.084,.051)])
        rod(GRIP,(-.157,0,z+.031),(-.061,0,z+.025),.038,.023)
        axle(CRANK,*crank,.075,.033)
        axle(WIRE,*crank,.023,.104)
        ring('#5f6562',crank[0],-.076,crank[2],.07,.009,.009,n=12)
        for s in (-1,1):
            u=crank[0]+s*.097;v=crank[2]-.117*s
            rod(WIRE,(-.035,s*.098,.298),(u,s*.098,v),.013)
            g.box(GRIP,(u,s*.137,v),(.074,.097,.032))
            g.box('#b16d23',(u+.037,s*.137,v),(.005,.065,.015))
            rod(CRANK,(rear,-.071,r+s*.037),(crank[0],-.077,.299+s*.071),.008)
        # Rear tail light and stand. Final contact is set after leaning.
        g.box('#9d3c30',(-.753,0,r+.302),(.029,.072,.032))
        rod(GRIP,(-.325,-.055,r),(-.47,-.203,.015),.011)
        g.box(GRIP,(-.47,-.203,.015),(.049,.064,.022))
    # Swept bar and controls, including the forward loop of the brake cable.
    rod(GRIP,top,(.339,0,.976),.027,.022)
    for s in (-1,1):
        rod(GRIP,(.339,0,.978),(.319,s*.192,1.035),.017)
        rod(GRIP,(.319,s*.192,1.035),(.229,s*.312,1.059),.023)
        if not far:
            rod(WIRE,(.351,s*.174,1.024),(.324,s*.288,1.02),.008)
            rod(CRANK,(.298,s*.194,1.04),(.374,s*.171,1.009),.013)
            points=[(.347,.168*s,1.018),(.431,.192*s,.966),(.463,.215*s,.871),(.408,.166*s,.734),(.42,.02*s,.711)]
            for p,q in zip(points,points[1:]):rod(GRIP,p,q,.004,n=3)
    if shared or electric:
        # Open rectangular basket with inward-tapered base. No solid black box.
        z=.645 if electric else .711
        def corner(i,k):
            return (.599+(-1 if i%4 in (0,3) else 1)*(.14+.026*k),(-1 if i%4<2 else 1)*(.154+.052*k),z+.207*k)
        g.box(CRANK,(.6,0,z),(.282,.307,.018))
        for i in range(4):
            for t in ((1,) if far else (.03,.34,.67,1)):
                rod(GRIP,corner(i,t),corner(i+1,t),.013 if t==1 else .007,n=4)
            for j in range(1 if far else 4):
                def at(k):return tuple(a+(b-a)*j/4 for a,b in zip(corner(i,k),corner(i+1,k)))
                rod(GRIP,at(0),at(1),.009 if j==0 else .005,n=4)
        if not far:
            # Support the basket under the floor, leaving its interior clear.
            rod(CRANK,(.395,0,z-.048),(.629,0,z-.028),.019)
            rod(CRANK,(.434,0,z-.041),(.436,0,z+.073),.014)
            g.box(CRANK,(.448,0,z+.103),(.018,.255,.19))
            g.box('#394855',(.768,0,z+.174),(.012,.262,.053))
        if electric:
            rod(paint,(.321,0,.939),(.431,0,.939),.083,n=10)
            rod('#dbd8c6',(.43,0,.939),(.456,0,.939),.061,n=10,cap=True)
    else:
        for i in (-1,1):rod(CRANK,(-.719,.095*i,.714),(-.368,.079*i,.715),.011)
        for j in (-.68,-.58,-.46,-.392):rod(CRANK,(j,.095,.715),(j,-.095,.715),.012)
    # Slight lean onto the stand. Preserve wheel contact in both meshes.
    t=.064 if not electric else .05
    batches=g.parts()
    lowest=min(y*sin(t)+z*cos(t) for _,vs,_ in batches for x,y,z in vs)
    return [(m,[(x,y*cos(t)-z*sin(t),z*cos(t)+y*sin(t)-lowest) for x,y,z in v],faces)
            for m,v,faces in batches]
