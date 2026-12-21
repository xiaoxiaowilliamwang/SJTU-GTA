"""Fourth dining hall. See FOUR8.md for source ages and estimated details."""
from math import pi,cos,sin,atan2
from buildings import Frame,shell
from shopletters12 import dining
from food8 import glass,edge,IV,BAND,DARK,WHITE,BLUE,face
from shapely import Polygon
from shapely.geometry.polygon import orient
A=.35743
O=(-685.414,204.366)
def adjust(poses):
    for tag in ('bike','roadbike','ebike','tree_plane_0','shrub','shelter','tree_sakura_0'):
        def keep(x,y,*_):
            u=cos(A)*(x-O[0])+sin(A)*(y-O[1])
            v=-sin(A)*(x-O[0])+cos(A)*(y-O[1])
            if tag=='tree_sakura_0' and (x+733.7)**2+(y-227.1)**2<1:return False
            return not (-14<u<15 and -13<v<1 or tag=='shelter' and -32<u<-23 and 3<v<74)
        poses[tag][:]=[p for p in poses[tag] if keep(*p)]
def ramp(f,m,x0,x1,y,z0,z1,h):
    face(f,m,(x0,y,z0),(x1,y,z1),(x1,y,z1+h),(x0,y,z0+h))
def front(f):
    for j in range(3):
        x=(j-1)*5.82
        glass(f,x,-.12,5.04,5.37,2.89,5,3)
        f.box('#dad9d5',x,-.208,4.94,5.68,.17,.109)
    f.box('#e3ded4',0,-.1,7.99,17.65,.41,1.37)
    dining(f,'第四餐饮大楼','#912e34',0,-.411,8.233,.918,1.225,.117)
    for i in [-1,1]:
        f.box(IV,2.91*i,-.12,.344,.49,.55,7.66)
        glass(f,5.875*i,-.213,.433,5.315,3.94,5,2)
    glass(f,-5.94,-.345,.434,4.35,2.765,4,1,True)
    f.box('#dddcd6',0,-.082,.41,5.4,.3,4.22)
    for j in range(3):f.box('#d1d0c9',-2.47+1.75*j,-.26,.442,1.69,.059,3.05)
    ramp(f,'#908a80',.52,6.43,-.521,3.68,.42,1.15)
    ramp(f,'#c2bdb6', .52,6.43,-.537,3.802,.542,.92)
    ramp(f,'glass:#719484',1.80,6.43,-.523,4.116,1.565,.68)
    ramp(f,'#252c2f',1.80,6.43,-.541,4.789,2.238,.062)
    for j in range(2,7):f.box('#888e8e',j+.12,-.54,5.042-.551*j,.038,.056,.711)
    for j in range(3):
        f.box('road:#817f7c',0,-.671+.18*j,.127*j,17.62,1.392-.36*j,.127)
        f.box(BAND,0,-1.367+.36*j,.127*j+.106,17.61,.046,.027)
    for j in range(18):
        x=(j-8.5)*1.042
        f.box('#40494d',x,-1.33,4.353,.082,2.825,.166)
        f.box('#afafaa',x,-.16,4.482,.142,.42,.207)
        if j<17:f.box('glass:#7f959c',x+.521,-1.327,4.457,.991,2.776,.063)
    for y in (-2.72,-1.56,-.5):f.box('#4b5454',0,y,4.371,17.81,.08,.09)
    f.box('road:#686a6c',0,-4.412,-.049,21.55,8.86,.067)
def build(b,d):
    p=d['points']
    poly=orient(Polygon(p),1)
    shell(b,poly,'#e4e0d7',9.34,roof='#646267')
    for i,a in enumerate(p):
        f,L=edge(b,a,p[(i+1)%len(p)])
        if i==0:
            # West entrance facing the Lee Library. Exposed ramp on right.
            h=Frame(b,f.p(2.03,-.34),f.a)
            h.box(IV,0,.2,0,17.53,.36,9.36)
            front(h)
            apron(h)
            for sign in (-1,1):
                for j in range(12):
                    x=2.03+sign*(10.67+j*2.11)
                    if abs(x)>36.74:continue
                    for z in (.87,5.03):
                        f.box(IV,x,-.257,z,1.72,.58,2.9)
                        glass(f,x,-.563,z+.08,1.525,2.69,2,2)
                        f.box(WHITE,x,-.346,z+2.965,1.925,.86,.125)
                f.box('road:#656868',sign*20,-3.13,-.065,22.74,6.32,.073)
            for x in (-10.8,10.8):
                h.box('#e4daa9',x,-4.3,.026,.087,7.83,.011)
            continue
        if i==3:
            for j in (-1,0,1):
                glass(f,5.72*j,-.058,4.87,5.18,3.11,5,3)
                glass(f,5.72*j,-.058,.58,5.18,3.38,5,2)
            glass(f,0,-.198,.365,4.1,2.67,4,1,True)
            for j in range(3):
                f.box('road:#7a7c7b',0,-.68+.18*j,.127*j,8.88,1.366-.36*j,.127)
            f.box('#9fa4a4',0,-.97,3.68,9.07,2.21,.083)
            f.box(IV,0,-.074,8.84,L,.294,.53)
            continue
        f.box(WHITE,0,-.06,9.1,L+.07,.265,.432)
        f.box(BAND,0,-.115,9.51,L+.05,.24,.11)
        f.box('#84827c',0,-.067,0,L,.156,.45)
        n=max(1,round(L/6.42))
        for j in range(n):
            x=(j+.5-n/2)*L/n
            for z,h in ((.67,3.24),(5.03,2.97)):
                glass(f,x,-.064,z,L/n-.69,h,5,3 if z>4 else 2)
                f.box(BAND,x,-.131,z-.079,L/n-.52,.23,.103)
        if i in (0,6,7):
            f.box(IV,0,1.32,9.54,L,2.89,.249)
            f.box('#dad8d4',0,-.093,4.247,L,.28,.615)
        if i==1:
            glass(f,.75,-.21,.137,4.25,2.62,4,1,True)
            f.box('#666866',0,-.322,3.27,L,.69,1.09)
            # The tour establishes a silver fascia, round red mark and white wording.
            from shopletters12 import sign
            sign(f,'中行标','enamel:#ac1b34','metal:#6f2531',-3.542,-.81,3.435,.751,.751,.152)
            sign(f,'中国银行','enamel:#f2ede6','metal:#45454a',-1.59,-.798,3.476,2.497,.649,.146)
            sign(f,'BANK OF CHINA','enamel:#f2ede6','metal:#494a4a',1.902,-.773,3.596,3.817,.393,.118)
    g=Frame(b,O,A)
    g.box('road:#77797a',0,-1.18,-.061,46.12,11.93,.07)
    g.box('road:#b9b9b4',-18.42,2.34,-.028,10.39,3.68,.181)
    g.box('road:#b9b9b4',18.42,2.34,-.028,10.39,3.68,.181)
    g.box(IV,0,49.13,9.341,45.62,55.01,3.73)
    g.box('#6d6a6a',0,49.13,13.067,45.77,55.21,.13)
    for side in (-1,1):
        h=Frame(b,g.p(22.85*side,49.16),A+side*pi/2)
        for j in range(9):
            glass(h,(j-4)*6,-.02,10.08,5.13,2.21,5,2)
    for i in range(5):
        g.box('#a9abae',-14+6.85*i,57.14,13.19,2.89,3.68,1.49)
        g.box('#8b8781',-14+6.85*i,52.18,13.19,1.14,6.37,1.01)

# Nanyang West Road in the Fourth Canteen walk. Coordinates along the
# west facade, positive u towards the south. Do not extend to the next block.
X0,Y0,TH=-723.05555,232.8206,-1.200368
# The cycle track (w585865889) runs at a small angle to the entrance.
# Keep both outer rows and their markings parallel to its centre line.
BAY_ANGLE=-.0279
TREE_WELLS=[(-7.49,-10.82),(-16.3,-11.15),(-25.44,-10.99),(12,-12.07),(20.76,-11.78)]
def street(poses):
    f=Frame(None,(X0,Y0),TH)
    def local(x,y):
        return ((x-X0)*f.c+(y-Y0)*f.s,(y-Y0)*f.c-(x-X0)*f.s)
    for j in (0,1):
        a=poses['tree_sakura_'+str(j)]
        for p in list(a):
            u,v=local(*p[:2])
            if -80<u<39 and -29<v<-8:
                a.remove(p)
                # Open apron on the museum side. Green crowns on the cafeteria side.
                if v>-15:poses['tree_camphor_'+str(j)].append((*p[:4],min(p[4]+.12,1.11)))
    for i,(lo,n,y) in enumerate([(-33,17,-1.63),(11.81,24,-1.7),(-32,26,-10.31),(11.24,26,-10.31),(-21,14,-8.46),(11.86,20,-8.46)]):
        for j in range(n):
            if (j*7+i*5)%17 in (1,3,4):continue
            x=lo+j*.804+.063*sin(j*4.3)
            skew=BAY_ANGLE if i>=2 else 0.
            v=y+skew*x+.103*sin(j*7.52)
            if y < -10 and (any(abs(x-u)<1.17 for u,w in TREE_WELLS) or abs(x-29.5)<.94):continue
            t=TH+skew+(-pi/2 if i%3 else pi/2)+.126*sin(j*8.2)
            tag=('roadbike','ebike','bike','roadbike','ebike')[(i*3+j)%5]
            poses[tag].append((*f.p(x,v,.045),t,.92+.089*cos(j*3.2)))
def apron(f):
    # Kerb, painted cycle bays and pedestrian gaps at the steps.
    f.box('road:#646665',-2,-6.47,-.047,74.56,13.33,.091)
    for x,w in ((-21.63,24.05),(21.71,22.77)):
        for v in (-.49,-2.78):
            f.box('road:#e4dfcc',x,v,.045,w,.091,.005)
        row=Frame(f.b,f.p(x,x*BAY_ANGLE),f.a+BAY_ANGLE)
        for v in (-7.52,-9.39,-11.25):
            row.box('road:#e4dfcc',0,v,.045,w,.091,.005)
        for side in (-1,1):
            f.box('road:#dfdacb',x+side*w/2,-1.62,.045,.107,2.38,.006)
            row.box('road:#dfdacb',side*w/2,-9.39,.045,.107,3.79,.006)
    for s in (-1,1):
        f.box('road:#d7c493',s*8.5,-5.21,.046,.1,7.01,.006)
    for y in (-1.75,-8.68):f.box('road:#d7c493',0,y,.046,17,.109,.007)
    for x in (-26,-14,19,27):
        f.box('#979491',x,-12.31,.033,5.73,.94,.13)
        f.box('leaf:#495b36',x,-12.31,.163,5.6,.83,.45)
    for u,v in TREE_WELLS:
        f.post('#dddcd5',u,v,.044,1.21,.284,14)
        f.box('road:#807566',u,v,.047,1.22,1.25,.011)
    for j in range(7):
        y=-11.75+j*1.75
        for k in range(4):f.post('#b44645' if k%2 else '#e4e3d8',34.51,y,.044+k*.202,.205,.06,8)
    # Passenger shelter opposite the canteen. The stop sign remains at the GIS anchor.
    f.box('road:#bfb7ab',-21.95,-21.18,-.04,50.98,2.26,.114)
    f.box('#bd8740',-21.95,-20.07,.05,50.98,.135,.095)
    a=Frame(f.b,f.p(-3.52,-21.46),f.a)
    for k in (-1,1):
        for y in (-.63,.62):a.post('#808581',k*3.85,y,.044,2.62,.055)
        a.box('#828483',k*3.22,-.68,.51,1.27,.109,1.68)
        a.panel('glass:#708789',k*3.22,-.745,.59,1.14,1.53)
        for j in range(4):a.box('#ded9c6',k*3.22,-.762,.79+j*.306,.91,.018,.075)
    for j in (-2.2,0,2.2):a.post('#767b7a',j,-.35,.06,.41,.05)
    a.box('#8e908b',0,-.35,.45,4.65,.42,.086)
    a.box('#6d7372',0,0,2.55,8.57,1.83,.098)
    a.box('#b1b3ac',0,0,2.65,8.71,1.91,.053)
