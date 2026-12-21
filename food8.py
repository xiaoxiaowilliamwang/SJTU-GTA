"""Campus dining halls. Photographic estimates and controls in FOOD8.md."""
from math import pi,hypot,atan2,sin,cos
from random import Random
from buildings import Frame,local_bar,shell,tess
from shopletters12 import dining
from shapely import Polygon
from shapely.geometry.polygon import orient

IV='#e9e5da'
WHITE='#f3f2ea'
BAND='#c9c8c4'
RIM='#a39d91'
BLUE='glass:#455a64'
DARK='glass:#293a42'
SLATE='#426465'
INK='#9f2823'
def face(f,m,*pts):
    f.b.put(m,[f.p(*p) for p in pts],[tuple(range(len(pts)))])
def edge(b,a,c):
    return Frame(b,((a[0]+c[0])*.5,(a[1]+c[1])*.5),atan2(c[1]-a[1],c[0]-a[0])),hypot(c[0]-a[0],c[1]-a[1])
def blade(f,m,x,w,y,z,u,v,d):
    t=atan2(v-z,u-y)
    pts=[(x+i,y0-j*sin(t),z0+j*cos(t)) for j in (-d*.5,d*.5)
         for i,y0,z0 in ((-w*.5,y,z),(w*.5,y,z),(w*.5,u,v),(-w*.5,u,v))]
    from buildings import BOX
    f.b.put(m,[f.p(*p) for p in pts],BOX)
def glass(f,x,y,z,w,h,count,levels,base=False):
    f.panel(DARK,x,y,z,w,h)
    for j in range(count):
        a=x+w*((j+.5)/count-.5)
        for k in range(levels):
            f.panel([BLUE,'glass:#4e6065','glass:#364b55','glass:#51626a'][(j//3+2*k)%4],a,y-.014,z+k*h/levels+.02,w/count-.032,h/levels-.038)
        if base:
            f.box('#b7b4aa',a,y-.06,z+1.1,w/count,.04,.075)
            f.box('#bcbabe',a+(.3 if j%2==0 else -.3),y-.115,z+.85,.037,.075,.68)
    for j in range(count+1):f.box('#c6cbca',x+w*(j/count-.5),y-.057,z,.056,.094,h)
    for j in range(levels+1):f.box('#bfc2bd',x,y-.05,z+j*h/levels-.027,w,.068,.054)
def outline(f,x,w,length):
    for side in (-1,1):
        f.box('road:#e5e5dc',x+side*w/2,-length/2-4.9,.018,.076,length,.007)
        for j in range(2):f.box('road:#e5e5dc',x,-4.9-length*j,.017,w,.074,.008)
def pots(f):
    rng=Random(2023)
    for j in range(-2,3):
        x=1.485*j
        f.box('#825243',x,-2.31,.125,.56,.56,.55)
        f.box('#533a2a',x,-2.31,.672,.58,.58,.031)
        f.post('#423e29',x,-2.31,.7,.37,.063)
        for n in range(28):
            angle=2.4*n
            depth=rng.uniform(.26,.6)
            height=rng.uniform(.18,.78)
            def p(scale,h,off=0):
                return x+depth*scale*cos(angle)+off*sin(angle),-2.31+depth*scale*sin(angle)-off*cos(angle),.91+h*height
            for k in range(2):
                side=(1 if k else -1)*.08
                m=rng.choice(['leaf:#46562a','leaf:#697337','leaf:#879040'])
                face(f,m,p(0,0),p(.6,.82,side),p(.62,1))
                face(f,m,p(.62,1),p(.6,.82,side),p(1,.61))

def second(f):
    pots(f)
    # Gable over the bifurcated approach. Vertical rib spacing estimated from 2023 view.
    f.box(IV,0,.93,4.86,30.54,4.38,5.72)
    f.box('#999892',0,.94,4.81,30.53,4.37,.05)
    f.box('#e7e2d4',0,.97,10.54,30.7,4.71,.31)
    f.box('#393e40',0,.97,10.85,30.6,4.68,.08)
    f.box(IV,0,.71,10.88,12.35,4.43,.71)
    f.box('#2a2a2d',0,-.06,1.86,6.26,.22,3.25)
    f.panel('#17191c',0,-.18,1.95,6.05,3.03)
    for i in range(-3,4):
        f.box(WHITE,i*1.4,-1.34,.13,.162,.17,1.1)
    for u in (.58,1.1):f.box(WHITE,0,-1.34,u,8.55,.16,.13)
    f.box('road:#8e8981',0,-1.94,-.03,15,4.02,.16)
    blade(f,SLATE,0,11.61,-3.44,5.46,-1.09,11.78,.28)
    for j in range(66):
        blade(f,'#597979',(j-32.5)*.175,.049,-3.604,5.492,-1.254,11.812,.068)
    for j in range(1,29):
        u=j/29
        f.box('#345657',0,-3.589+u*2.35,5.5+6.32*u,11.59,.037,.024)
    # Follow the inclined tile face, including the sides of each channel letter.
    dining(f,'第二餐饮大楼','#ac343a',0,-3.731+.75*2.35/6.32,6.21,1.01,1.28,.154,2.35/6.32)
    for sign in (-1,1):
        x=6.03*sign
        blade(f,WHITE,x,.48,-5.165,.01,-.95,12.35,.64)
        f.box('#aa9589',x,-4.99,.016,.56,1.03,.9)
        f.box(IV,x,-.63,10.48,.47,3.7,1.98)
        for j in range(3):f.box(WHITE,x,-2.57-.125*j,10.6+j*.28,.5,.28+j*.21,.24)
        f.box(WHITE,x,-.65,12.39,.51,4.99,.18)
        glass(f,6.89*sign,-1.289,5.84,1.02,3.59,2,3)
        f.box(WHITE,sign*11.36,-1.397,4.93,7.61,.37,5.67)
        f.box(BAND,sign*11.36,-1.61,6.005,7.62,.08,.063)
        for k in range(5):
            u=(8.46+1.46*k)*sign
            f.panel('#767877',u,-1.599,6.31,.774,3.05)
            glass(f,u,-1.605,6.37,.682,2.934,1,4)
            if (k+sign)%4:
                blade(f,WHITE,u,.723,-2.04,7.439,-1.687,7.85,.064)
                blade(f,BLUE,u,.579,-2.047,7.487,-1.734,7.86,.03)
            f.box(IV,u,-1.68,6.243,.84,.18,.084)
        for k in [7.22,14.93]:f.box(WHITE,k*sign,-1,.03,.44,.48,4.82)
        for i in range(3):
            u=(8.5+i*2.58)*sign
            f.post('#474342',u,-.68,4.26,.54,.019)
            f.box('#2d3331',u,-.68,4.16,.18,.18,.25)
        e=sign*11.32
        glass(f,e,-.031,.33,6.65,4.45,6,1)
        glass(f,e,-.162,.37,4.03,2.68,4,1,True)
        for j in range(3):
            f.box('road:#adaca4',e,-1.3+.18*j,.12*j,5.7,2.62-.36*j,.12)
        for u in (-2.82,2.82):
            for j in range(3):f.box('#d7d4c9',e+u,-2.51+j,0,.17,.19,1+.12*j)
            blade(f,WHITE,e+u,.088,-2.51,.91,-.51,1.16,.098)
        f.box('road:#bcad9e',e,-7.46,.019,4.61,9.62,.018)
        for x in [3.22,7.15,15.69]:outline(f,sign*x,2.24,6.3 if sign==1 else 8.15)
    f.box('road:#62646a',0,-6.95,-.024,35.27,13.94,.04)
def first(f,L):
    # Full-height glazing, six upper nameplate characters centred over new white canopy.
    glass(f,0,-.041,.105,L-.54,10.387,26,6)
    for u in range(1,26,4):f.box('#aeb8bb',(u/26-.5)*(L-.54),-.185,.09,.103,.14,10.38)
    for s in (-1,1):
        f.box(IV,s*(L*.5-.105),-.18,.01,.27,.42,10.51)
        f.box(WHITE,s*3.22,-.195,.02,.48,.71,7.4)
        f.box(BAND,s*3.22,-.51,4.34,.49,.15,3.03)
        f.box('#aaaba5',s*3.22,-.204,.02,.485,.74,.36)
        glass(f,s*5.25,-.17,.05,3.29,3.07,4,1,True)
        f.box(BAND,s*3.73,-1.17,.04,.24,2.38,3.7)
        f.box('road:#acaaa5',s*5.25,-1.49,-.024,3.64,3.18,.162)
        outline(f,s*2.94,2.08,10.81)
    f.box('#c3bdb3',0,-.174,10.51,L+.26,.62,1.84)
    for j in range(19):
        f.box('#f4f1e9',(j-9)*L/19,-.454,10.53,L/19-.025,.23,1.128)
    f.box(BAND,0,-.49,11.69,L+.22,.29,.115)
    f.box(WHITE,0,-.43,11.82,L+.26,.39,.56)
    dining(f,'第一餐饮大楼','#842938',0,-.663,10.612,.968,1.95,.109)
    f.box('#a19c97',0,-1.19,3.724,8.94,2.71,.13)
    f.box('#eeece8',0,-1.18,3.868,8.97,2.72,.39)
    f.box('#c9b9a0',0,-1.09,.015,7.34,2.24,3.76)
    f.panel('#dfdad0',0,-2.236,.465,6.68,2.84)
    f.box('#8a837a',0,-2.3,.05,7.48,.43,.25)
    f.box('road:#64666a',0,-7.98,-.041,22.46,15.99,.057)
def adjust(poses):
    for typ in ('shelter','bike','roadbike','ebike'):
        poses[typ][:]=[p for p in poses[typ] if not (118<p[0]<166 and -49<p[1]<-35 or -297<p[0]<-268 and -141<p[1]<-131)]
    rng=Random(805)
    for pos,a,rows in [((147.24,-34.0745),-.381,(-7.15,-3.22,3.22,7.15)),((-277.6905,-121.6705),-.536,(-2.94,2.94))]:
        f=Frame(None,pos,a)
        for u in rows:
            for j in range(7 if pos[0]>0 else 12):
                if rng.random()<.29:continue
                x,y,_=f.p(u+rng.uniform(-.12,.12),-5.37-.79*j)
                poses[rng.choice(('bike','ebike','roadbike'))].append((x,y,.018,a+rng.uniform(-.13,.13),.99))
def roof(f,pts,m,z,rise,axis=0):
    # Folded roof, ridges parallel to the long edges of each wing.
    from shapely.geometry import box
    s=orient(Polygon(pts),1)
    low=s.bounds[axis];high=s.bounds[axis+2];mid=(low+high)*.5
    def alt(x,y):return z+rise*(1-abs((x,y)[axis]-mid)/(mid-low))
    cut=box(-200,-200,mid if not axis else 200,mid if axis else 200)
    for p in (s.intersection(cut),s.difference(cut)):
        for tri in tess(p):
            face(f,m,*[(x,y,alt(x,y)) for x,y in tri])
        for (x,y),(u,v) in zip(p.exterior.coords,list(p.exterior.coords)[1:]):
            if (x,y)[axis]==mid and (u,v)[axis]==mid:continue
            face(f,IV,(x,y,z-.22),(u,v,z-.22),(u,v,alt(u,v)),(x,y,alt(x,y)))
    if axis==0:f.box(m,mid,(s.bounds[1]+s.bounds[3])/2,z+rise,.16,s.bounds[3]-s.bounds[1],.104)

def build(b,d):
    one=d['id']=='w154427164'
    q=d['points'];p=orient(Polygon(q,d['holes']),1)
    top=10.14 if one else 10.52
    shell(b,p,'#e4dbcb' if one else IV,top,roof='#575756')
    for i,a in enumerate(q):
        f,L=edge(b,a,q[(i+1)%len(q)])
        if i==5:
            if one:first(f,L)
            else:second(f)
            continue
        if not one and i in [4,6]:continue
        f.box('#9e9d96',0,-.048,.005,L,.115,.415)
        f.box(WHITE,0,-.073,top-.23,L,.23,.37)
        f.box(BAND,0,-.116,top+.14,L+.06,.296,.14)
        if one and i in (3,7):
            glass(f,0,-.026,.39,L-1.15,8.56,14,5)
            glass(f,0,-.145,.05,4.12,3.04,4,1,True)
            f.box('#b2b2ae',0,-1.11,3.15,5.95,2.24,.15)
            f.box('#edece6',0,-1.13,3.3,6.02,2.38,.35)
            f.box('road:#b5ada1',0,-1.84,-.047,7.93,3.8,.142)
            continue
        if one and i in (4,6):
            f.box('#e8ddca',0,-.043,.38,L,.1,9.42)
            for j in range(5):f.box('#c6bdae',0,-.096,1.89*j+.52,L,.02,.015)
            continue
        if L<4:continue
        bands=(.87,5.98) if one else (.72,4.94,8.13)
        count=max(2,round(L/(3.87 if one else 3.28)))
        for k,z in enumerate(bands):
            h=(3.23 if k==0 else 2.75) if one else (3.29,2.04,1.56)[k]
            f.box(WHITE,0,-.059,z-.243,L,.142,.213)
            for n in range(count):
                x=L*((n+.5)/count-.5)
                w=L/count*(.91 if (one or k!=1) else .62)
                if not one and k==0 and i in (0,1,9,13,14) and n in ([0] if i==0 else [count-1]):
                    glass(f,x,-.047,.11,w,3.95,2,1,True)
                else:glass(f,x,-.034,z,w,h,3 if one or k==0 else 2,2)
                if not one and k==2:
                    f.box(IV,x,-.37,z+h,w+.2,.76,.14)
                    f.box(WHITE,x-w*.5,-.33,z+.67,.115,.69,1.01)
        if not one and i==14:
            for j in range(6):
                x=(j-2.5)*L/6
                f.box('#353739',x,-.157,3.32,L/6-.08,.29,.79)
                blade(f,'#dbcec2',x,L/6-.11,-1.51,2.69,-.19,3.42,.05)
                f.box('#a14e47',x,-1.531,2.49,L/6-.085,.085,.225)
    f=Frame(b,d['position'][:2],-.567 if one else .35)
    if one:
        red='#be5b4b'
        roof(f,[(-12.88,-28.86),(12.66,-28.04),(12.66,-9),(-12.88,-9)],red,top+.18,2.17,1)
        for side in (-1,1):
            for k in range(3):
                z=top+.22+(.72+k*2.66)*2.17/9.4
                y=-18.8+side*(8.74-k*2.66)
                blade(f,'#a3adb1',0,18.62,y-.89*side,z+.216,y+.89*side,z-.189,.071)
            A=[(side*x,y) for x,y in [(12.89,-28.14),(22.5,-35.65),(34.1,-25.86),(34.02,-7.02),(13.03,-7.02)]]
            roof(f,A,red,top+.18,1.92)
            wing=[(side*x,y) for x,y in [(36.96,-4.35),(53.22,-4.31),(62.64,3.91),(55.46,16.56),(37.86,16.53)]]
            roof(f,wing,red,top+.18,1.97,1)
        roof(f,[(-30.9,14.31),(34.36,14.31),(34.36,26.62),(-30.9,26.62)],'#a1afb8',top+.18,1.17,1)
        for j in range(6):f.box('#aab7bb',-27+10*j,14.71,3.52,9.75,2.28,.21)
        for x in [-27,-15,-6,8,16,26]:
            f.box('#a4a3a2',x,1,top,5.78,5.11,1.29)
            f.box('#686a69',x,1,top+1.29,5.81,5.12,.18)
            f.box('#b2bbc1',x,5.65,top+.05,1.36,6.55,1.066)
            f.box('#83909a',x,-4.28,top+.05,1.15,5.94,1.04)
            f.box('#c4cbd0',x,-6.84,top,1.16,1.025,1.56)
        f.box('#b1bbc4',0,9.57,top,56,1.793,1.35)
    else:
        green='#578082'
        roof(f,[(-50,-4.3),(-11.93,-4.3),(-11.93,28.89),(-50,28.89)],green,top+.22,1.66,1)
        roof(f,[(-11.42,-39.12),(22.97,-39.12),(22.97,-13.45),(-11.42,-13.45)],green,top+.22,1.22,1)
        f.box('#665f5b',5.57,-18.62,11.59,21.2,6.91,.21)
        for j in range(6):
            u=-2.57+3.3*j
            f.post('#e4e4d8',u,-18.47,11.77,1.26,1.16,16)
            f.post('#6a7270',u,-18.47,13.03,.08,.89,16)
            f.post(BAND,u,-18.47,13.11,.11,.29,10)
        f.box('#aaaba7',5.8,-14.56,11.69,32.21,1.51,1.02)
        for j in range(4):
            f.box('#ada8a3',1.95+j*5.11,9.66,top,3.61,7.56,1.69)
            f.box('#797774',1.95+j*5.11,9.66,top+1.69,3.77,7.72,.15)
        for j in range(2):
            f.box(BAND,-10.84+j*1.54,11.29,top,.955,27.76,1.06)
            f.box(BAND,2.9,15.65+j*1.54,top,32.18,.937,1.13)
            f.box(WHITE,32+j*5.14,1.99,top,3.5,4.22,1.76)
            f.box('#929290',34+j*9.35,10.52,top,6.79,6.53,1.15)
        for j in range(9):
            for k in range(3):
                x=25.8+j*2.76;y=-12.35+k*2.61
                blade(f,'#2e414d',x,2.58,y,10.93,y+2.42,11.35,.12)
        for j in range(3):
            for k in range(2):
                f.box(IV,-7.1+j*4.24,-6.72+k*4.03,top,2.35,2.78,1.41)
