"""Photo-guided additions for three landmarks, in local ENU metres.
Requires existing buildings.py helpers. All decorative dimensions are estimates.
No image data is bundled. See landmarks.md for limits and visual sources.
"""
import math
from buildings import Batch,Frame
from stone_lions import lion
brick='wall:#a75040'
terra='wall:#b65e4b'
rust='wall:#944638'
tile='wall:#ae5747'
soffit='#c5bbae'
ivory='#eee8d9'
slate='#484345'
metal='#696962'
shade='#342f32'
stone='#beb6a8'
glass=['glass:#344451','glass:#374c5a','glass:#47616a','glass:#455965','glass:#49616b']
def edge(b,a,c):
    x,y=c[0]-a[0],c[1]-a[1]
    return Frame(b,a,math.atan2(y,x)),math.hypot(x,y)

def ribbon(f,x,y,z,width,h,n,split=True):
    # aluminium surrounds, recessed transom and shadow lip
    w=width/n
    f.box(shade,x,y+.04,z,width+.08,.12,h)
    for i in range(n):
        xx=x-width/2+(i+.5)*w
        f.panel(glass[(i*7+int(z*5))%len(glass)],xx,y-.038,z+.07,w-.075,h-.14)
        if split:
            for a in (-1,1):f.panel(metal,xx+a*w*.216,y-.059,z+.09,.043,h-.18)
        f.box(slate,xx-w*.5,y-.052,z,.063,.085,h)
    f.box(metal,x,y-.061,z+h*.72,width,.083,.067)
    f.box('#8b8174',x,y-.07,z-.05,width+.17,.25,.063)

def _trimmed(f,x,y,z,r,h):
    # Uneven clipped hemispheres. Vary the tangent radius without changing
    # the planter centreline.
    import random
    rng=random.Random(round(x*100))
    n=32
    verts=[]
    for j in range(10):
        a=j*math.pi/18.18
        for k in range(n):
            t=math.tau*k/n
            rr=math.cos(a)*r*(.968+rng.random()*.069)
            verts.append(f.p(x+rr*math.cos(t),y+rr*(.49 if x<-11 else .955)*math.sin(t),z+h*math.sin(a)+rng.random()*.067))
    # Individual foliage cards soften the trimmed silhouette up close.
    colors=['leaf:#384b28','leaf:#4f632f','leaf:#69743d']
    for _ in range(436):
        a=math.asin(rng.random());t=math.tau*rng.random()
        rr=math.cos(a)*r*(.99+rng.random()*.07)
        u=x+rr*math.cos(t)
        v=y+rr*(.49 if x<-11 else .955)*math.sin(t)
        h0=z+h*math.sin(a)+rng.random()*.056
        l=.067+rng.random()*.059
        dx,dy=-math.sin(t)*l*.44,math.cos(t)*l*.44
        mx,my=math.cos(t)*l*math.cos(a),math.sin(t)*l*math.cos(a)
        f.b.put(rng.choice(colors),[f.p(u-dx,v-dy,h0),f.p(u+dx,v+dy,h0),
                f.p(u+mx,v+my,h0+.097)],[(0,1,2)])
    for i in range(9):
        for k in range(n):
            u=i*n+k;v=i*n+(k+1)%n
            f.b.put(rng.choice(['leaf:#3c542d','leaf:#485d2e','leaf:#4c5d27']),
                    [verts[u],verts[v],verts[v+n],verts[u+n]],[(0,1,2,3)])

def bao(b,d):
    # Keep the local axes used by ground height, camera and player collision.
    from north import frame, window, CLAY, PIER
    f=frame(b,d)
    # Recessed vestibule. The high curtain wall is separate from the door bank.
    f.box('#392e2f',0,3.34,1.45,18.21,.14,11.07)
    f.box('#b8b5a9',0,.39,-.014,18.18,5.94,1.481)
    iron='#302c2e'
    for j in range(20):
        x=(j-9.5)*.903
        f.panel('glass:#344451' if j%7 else 'glass:#374c5a',x,3.22,1.49,.889,10.86)
    for i in range(21):
        f.box(iron,(i-10)*.903,3.177,1.46,.078 if not i%4 else .121,.163,10.98)
    for h in (4.23,4.91,5.84,6.54,8.26,9.09,10.58,11.01,12.36):
        f.box(iron,0,3.157,h,18.13,.131,.078)
    f.box('#352f30',0,3.065,1.45,8.39,.15,2.93)
    for i in range(8):
        x=(i-3.5)*1.018
        f.panel('glass:#283944',x,2.976,1.51,.978,2.707)
        f.box('#845d49',x-.51,2.938,1.46,.078,.096,2.80)
        f.panel('#81817b',x,2.961,2.58,.932,.047)
        if i not in (0,7):
            u=x+(.362 if i%2 else -.362)
            f.box('#a8ada9',u,2.884,2.12,.032,.041,.899)
            for z in (2.18,2.946):f.box('#747d81',u,2.928,z,.03,.107,.03)
    f.box('#705243',0,2.583,4.26,8.46,1.15,.483)
    f.box('#5e514a',0,2.573,4.224,8.52,1.18,.055)
    # The returns differ. Western side continues the glass into the recess;
    # east side has small windows and the vertical inscription by the opening.
    west=Frame(b,f.p(-9.10,-4.04),f.a+math.pi/2)
    east=Frame(b,f.p(9.10,3.36),f.a-math.pi/2)
    for j in range(2):
        window(west,2.18+j*3.28,9.44,2.99,2.27,j,4)
    f.box(CLAY,-6.45,3.031,8.07,5.38,.49,1.47)
    window(east,2.40,9.33,3.12,2.62,0,3)
    window(east,2.40,6.03,3.10,1.19,2,3)
    # Metal ceiling grid, including the cantilever above the small windows.
    f.box('#c6c4b9',0,-.31,12.42,18.16,7.431,.102)
    f.box('#c6c4b9',13.64,-3.31,12.42,9.09,1.44,.102)
    for j in range(6):
        f.box('#bcb7ae',0,-3.991+j*1.461,12.335,18.17,.079,.093)
    for j in range(21):
        lo=j<14
        f.box('#bcb7ae',-9+j*1.349,-.328 if lo else -3.31,
              12.324,.108,7.36 if lo else 1.43,.111)
    for x in [-4,4]:
        f.post(PIER,x,-2.43,1.46,10.96,.46,32)
        for z in (1.56,4.08,8.26,12.21):
            f.post('#99584b',x,-2.43,z,.023,.465,32)
    # Column cladding strips and stone lions documented by the 3D campus tour.
    for x in [-4,4]:
        for i in range(28):
            t=math.tau*i/28
            f.box('#bd8268',x+.461*math.sin(t),-2.43-.461*math.cos(t),1.52,.012,.012,10.86)
    for s in (-1,1):
        lion(Frame(b,f.p(s*5.97,-1.12),f.a-s*.33),0,0,scale=.664,base=1.468,side=s)
    from campusletter12 import place
    place(f,'baoyu',10.753,-2.581,5.024,1.293,6.557,'metal:#ecbf67','#966235',.093)
    # The vestibule doors have a bronze mullion and a narrow contrast stripe.
    f.box('#845d49',4.078,2.938,1.46,.078,.096,2.8)
    # A continuous polished landing is flush with the uppermost tread.
    f.box('#bcb7ae',0,-3.399,-.02,18.27,1.80,1.485)
    for i in range(10):
        yy=-10.98+i*.563+(1.04 if i>=5 else 0)
        y2=yy+.568+(1.04 if i==4 else 0)
        z=.463+(i+1)*.1
        f.box('#bcb7ae',0,(yy+y2)/2,-.015,18.30,y2-yy,z+.015)
        if i==4:f.box('road:#994e41',0,yy+1.05,z+.002,18.26,1.002,.002)
        f.box('#d2c9ba',0,yy,z-.036,18.34,.076,.041)
        for j in range(-6,7):
            f.box('#776a60',(j+i%2*.5)*1.388,(yy+y2)/2,z,.012,y2-yy,.001)
    for s in (-1,1):
        f.box(CLAY,s*10.35,-5.44,0,2.4,5.2,1.45)
        f.box('#ad6552',s*10.35,-5.44,1.43,2.55,5.34,.14)
        f.box('#51563f',s*10.35,-5.44,1.56,2.32,5.11,.08)
        _trimmed(f,s*10.35,-6.73,1.64,1.25,1.01)
    f.box(CLAY,-17.09,-4.44,.04,10.78,1.34,.75)
    f.box('leaf:#647345',-17.09,-4.44,.79,10.7,1.28,.23)
    for x in (-20.78,-17.77,-14.76):_trimmed(f,x,-4.44,.96,1.32,.94)
    for j in range(4):
        f.box('#bcb7ae',0,-13.85+.53*j,-.03,26.4,.54,.135+j*.127)
        f.box('#d2c9ba',0,-14.10+.53*j,.079+j*.127,26.42,.057,.032)
    f.box('#bcb7ae',0,-11.50,0,18.32,1.26,.485)

def south(b,o):
    g=Frame(b,o,.325)
    f=Frame(b,g.p(-3.78,0),.325)
    for s in (-1,1):
        lion(f,s*7.66,-5.1)
        for x in (5.98,):
            for side in (-1,1):f.box('#625a52',s*x,side*3.093,15.32,.31,.052,3.65)
        for i in range(4):
            f.box('#f0e8d8',s*(5.75-i*.31),0,13.43+.32*i,.51,6.25,.43)
        for i in range(6):
            x=(i-2.5)*1.95
            f.post(metal,x,5.92*s,.015,.021,.135,14)
            f.post('light:#fee5ae',x,5.92*s,.038,.022,.095,14)
    for j in range(9):
        f.box('#b49f88',(j-4)*1.88,-3.89,-.017,.047,6.55,.014)

def generate(data,mesh):
    ids={'w279302450':bao}
    for d in data['buildings']:
        if d['id'] not in ids:continue
        b=Batch(d['id'],mesh)
        ids[d['id']](b,d);b.flush()
    # The entire south gate, including its masonry, is built by gates9.south.
