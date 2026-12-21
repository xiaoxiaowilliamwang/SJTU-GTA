"""Administrative complex. Campus coordinates in metres. Sources in ADMIN9.md."""
from math import pi,cos,sin,tau,sqrt
from buildings import Frame
from stone_lions import lion
from hall8 import sector
A='w279496276';B='w279496275';O=(621.456,499.877);T=.36
BR='wall:#9e503f'; BR2='wall:#954333'; W='#e7e2d9'; C='#d2c9bb'; E='#f0eee5'; D='#413d3d'
G='glass:#435662'; M='glass:#546875'; R='#aa4e3a'; R2='#963e32'
def rot(f,x,y,q=0):return Frame(f.b,f.p(x,y),f.a+q)
def face(f,m,*v):
    f.b.put(m,[f.p(*p) for p in v],[tuple(range(len(v)))])
def win(f,x,y,z,w,h,n=3,r=2,m=G):
    f.panel(m,x,y-.027,z,w,h)
    f.box(C,x,y-.093,z-.09,w+.28,.24,.11)
    for i in range(n+1):
        b=.097 if i in (0,n) else .052
        f.box(W,x+(i/n-.5)*w,y-.054,z-.015,b,.116,h+.07)
    for j in range(r+1):
        f.panel(E,x,y-.114,z+(h-.055)*j/r,w+.1,.071)
def arch(f,x,y,z,w,h=.73):
    # Round-headed glazing set under a contrasting voussoir band.
    def p(a,r,s,off):return x+r*cos(a),y-off,z+s*sin(a)
    for j in range(16):
        a=j*pi/16;t=(j+1)*pi/16;r=w/2
        face(f,G,(x,y-.015,z),p(a,r,h,.015),p(t,r,h,.015))
        face(f,W,p(a,r-.04,h-.04,.13),p(a,r+.116,h+.125,.13),p(t,r+.116,h+.125,.13),p(t,r-.04,h-.04,.13))
    for k in (-1,1):f.panel(E,x+k*w/6,y-.153,z,.069,h*.94)
    f.box(W,x,y-.14,z+h-.09,.242,.2,.33)
def roof(f,x,y,z,w,d,h,m=R):
    # Hipped cover, with a point apex on the clock tower.
    f.box(W,x,y,z-.26,w+.25,d+.25,.28)
    f.box(C,x,y,z-.44,w+.1,d+.1,.182)
    for s in (-1,1):
        g=rot(f,x,y,0 if s>0 else pi)
        l=max(0,w-d)/2;u=max(0,d-w)/2
        for i in (0,1):
            if i:g=rot(g,0,0,pi/2)
            a,b,dx,dy=(w/2,d/2,l,u) if i==0 else (d/2,w/2,u,l)
            v=[(-a,-b,z),(a,-b,z),(dx,-dy,z+h)]
            if dx>0:v.append((-dx,-dy,z+h))
            face(g,m if i==0 else R2,*v)
def sill(f,x,y,z,w):
    f.box(W,x,y-.073,z,w,.35,.223)
    f.box(C,x,y-.091,z-.121,w,.28,.14)
def fascia(f,x,y,z,w,d):
    f.box(W,x,y,z,w+.36,d+.34,.31)
    f.box(C,x,y,z-.17,w+.19,d+.16,.21)
def canopy(f,x,y,w,d,z):
    f.box('#bfb7aa',x,y-d/2,.04,w+2,d+.5,.51)
    for i in range(4):
        f.box('#bfb8ae',x,y-d-.456+.151*i,.04+.13*i,w+1.85-.21*i,1.12-.31*i,.131)
    for s in (-1,1):
        for j in (-.524,.524):
            a=x+s*(w/2-1.04)+j
            f.box(W,a,y-d+.48,.512,.69,1.07,z-.49)
            for j in range(1,int((z-.6)/.59)):f.box(C,a,y-d+.48,.61+.59*j,.724,1.09,.031)
            for h in (.53,z-.38):f.box(E,a,y-d+.48,h,.91,1.26,.38)
        f.box(C,x+s*(w/2-.36),y-d/2,z+.34,.72,d,.74)
        f.box(W,x+s*(w/2-.36),y-d/2,z+1.08,.86,d,.105)
    f.box('#c6b9ab',x,y-d/2,z,w,d,.35)
    f.box(E,x,y-d+.083,z-.114,w+.11,.39,.62)
    f.box(C,x,y-d+.092,z+.49,w+.29,.454,.217)
    for j in range(12):
        f.box(W,x-w*.424+w*.848*j/11,y-d*.5,z+.352,.106,d-.72,.13)
    f.box('glass:#97a3a3',x,y-d*.48,z+.369,w-.94,d-1.06,.045)
    f.box('#3b3a36',x,y+.173,.52,w-3.01,.408,z-.52)
    win(f,x,y-.062,.55,w-4.8,z-1.18,6,2,'glass:#273944')
    for t in (-1.5,-.5,.5,1.5):f.box('#b49d7c',x+t*.39,y-.29,1.48,.062,.085,1.04)
def admin_a(f):
    # Left and right end pavilions project ahead of the five-arched galleries.
    f.box(W,0,1.4,-.063,70.38,18.28,6.32)
    f.box(BR,0,.26,6.21,70.35,20.66,9.38)
    f.box(BR,0,3.3,15.33,67.72,14.32,4.54)
    fascia(f,0,.28,6.04,70.65,21.03)
    fascia(f,0,.28,15.23,70.53,21.17)
    roof(f,0,3.2,19.94,68.94,15.49,2.37)
    roof(f,0,-7.1,15.75,69,7.02,.93)
    f.box('#87817e',0,2.92,21.61,60.8,5.82,.54)
    for j in range(25):
        u=(j-12)*2.28
        if abs(u)<6.55:continue
        f.box('#a9adad',u,2.42,22.13,1.72,2.81,.42)
        for k in (-.65,.65):f.post('#61686a',u,2.43+k,22.541,.06,.5)
    for side in (-1,1):
        x=side*29.17
        f.box(W,x,-9,-.052,12.19,9.91,6.17)
        f.box(BR,x,-8.65,6.11,12.23,10.65,13.83)
        fascia(f,x,-8.67,6.03,12.49,10.85)
        fascia(f,x,-8.67,15.01,12.46,10.78)
        roof(f,x,-6.83,20.06,12.83,15.32,2.16)
        for o in (-2.5,2.5):
            win(f,x+o,-14.049,1.09,2.58,3.73,3,2)
            for h in (7.18,11.38):
                win(f,x+o,-14.059,h,3.57,2.82,3,2)
                arch(f,x+o,-14.054,h+2.8,3.57,.4)
        win(f,x,-14.056,15.69,8.62,2.61,6,2)
        arch(f,x,-14.056,18.3,8.62,.86)
        # Sides
        g=rot(f,35.302*side,-1.61,side*pi/2)
        for h in (1.25,7.18,11.38,16.06):
            for k in (-9.4,-4.77,.1,4.8,9.54):
                win(g,k,-.042,h,2.19,2.83,2,2)
        for j in range(5):
            x=side*(7.71+3.417*j)
            win(f,x,-10.12,6.92,1.98,3.14)
            win(f,x,-10.12,11.35,1.98,2.29)
            arch(f,x,-10.12,13.64,1.98,.85)
            f.box(C,x,-10.131,10.09,2.01,.14,1.21)
            for k in range(6):f.panel('#b8a996',x+(k-2.5)*.29,-10.221,10.24,.16,.9)
            f.panel(W,x+side*1.708,-10.236,14.03,.48,.43)
            win(f,x,-3.907,16.54,1.72,2.43,2,2)
            win(f,x,-7.8,1.13,2.69,3.85)
        for j in range(6):
            x=side*(5.988+3.417*j)
            f.box(W,x,-9,.01,1.074,2.61,6.03)
            for h in (.01,5.53):f.box(C,x,-9.2,h,1.232,2.5,.48)
    # Front pediment and clerestory.
    f.box(BR,0,.4,-.034,11.92,24.9,20.56)
    for d in (0,1):
        g=rot(f,0,-12.08 if not d else 12.88,d*pi)
        face(g,BR,(-5.96,0,20.46),(5.96,0,20.46),(0,0,24.2))
        for k in (-1,1):
            face(g,E,(0,-.14,23.91),(6.56*k,-.14,19.93),(6.56*k,-.14,20.56),(0,-.14,24.62))
            g.box(W,k*5.21,-.16,20.04,2.16,.57,.38)
            for z in (6.41,10.8,15.07):win(g,k*3.96,-.06,z,1.03,3.45,2,2)
        for z,h in ((6.39,3.46),(10.8,3.22),(15.03,3.61)):win(g,0,-.069,z,4.04,h,4,2)
        arch(g,0,-.069,18.64,4.04,1.99)
    for side in (-1,1):
        face(f,R,(0,-12.21,24.63),(0,13.09,24.63),(side*6.56,13.1,20.56),(side*6.56,-12.21,20.56))
    canopy(f,0,-12.18,13.53,8.06,5.82)
    g=rot(f,0,10.611,pi)
    for i in range(-8,9):
        if abs(i)<2:continue
        for h in (1.16,7.38,11.6,16.53):
            if h>16 and abs(i)>7:continue
            win(g,i*4.04,-.065,h,2.19,2.64,3,2)
    # Projecting polygonal rear bay.
    for k in range(6):
        t=(k+.5)*pi/6
        h=rot(f,6.17*cos(t),10.58+6.17*sin(t),t+pi/2)
        h.box(BR,0,.88,.004,3.37,1.86,18.13)
        for z in (1.13,6.53,10.74,14.85):win(h,0,-.06,z,2.4,2.8)
        sill(h,0,0,18.15,3.47)
    f.post('#77777c',0,10.64,18.147,.2,6.23,12)
def clock(f):
    # Four clock faces. No timestamp overlay.
    f.box(BR2,0,0,-.06,8.25,8.25,39.06)
    f.box(W,0,0,-.064,8.35,8.35,10.1)
    fascia(f,0,0,10.03,8.49,8.49)
    for j in range(15):f.box(C,0,0,.519+j*.626,8.39,8.39,.024)
    fascia(f,0,0,35.1,8.76,8.76)
    fascia(f,0,0,38.6,9.17,9.17)
    roof(f,0,0,39.15,9.47,9.47,4.25)
    for j in range(4):
        h=rot(f,0,0,pi*j/2)
        win(h,0,-4.14,35.71,6.41,1.07,8,2)
        arch(h,0,-4.14,36.78,6.41,1.43)
        def pos(a,r,y=-4.16,k=0):
            return (r*sin(a)+k*cos(a),y,31.3+r*cos(a)-k*sin(a))
        for i in range(60):
            a=tau*i/60;t=tau*(i+1)/60
            face(h,D,pos(0,0),pos(t,2.56),pos(a,2.56))
            face(h,'#eee9d7',pos(0,0,-4.2),pos(t,2.45,-4.2),pos(a,2.45,-4.2))
            r=1.76 if i%5==0 else 2.28
            w=.063 if i%5==0 else .026
            face(h,D,pos(a,r,-4.24,-w),pos(a,r,-4.24,w),pos(a,2.42,-4.24,w),pos(a,2.42,-4.24,-w))
        for a,l in ((-1.1,1.38),(1.04,2.09)):
            face(h,D,pos(a,-.22,-4.27,-.091),pos(a,-.22,-4.27,.091),pos(a,l,-4.27,.055),pos(a,l,-4.27,-.055))
def admin_b(f):
    h=rot(f,-74.75,-58.72)
    h.box(BR,0,10.87,-.059,69.57,21.62,29.35)
    h.box(W,0,11.97,-.062,69.72,21.22,8.47)
    fascia(h,0,10.91,8.28,69.8,21.99)
    for side in (-1,1):
        g=rot(h,0,0 if side==1 else 21.79,0 if side==1 else pi)
        g.box(W,0,.93,.02,69.54,1.93,8.14)
        for i in range(14):
            x=(i-6.5)*4.89
            if side==1 and i in (2,3):continue
            for j in range(5):win(g,x,-.093,9.62+3.89*j,3.22,1.86,3,2)
            win(g,x,-.085,.68,3.51,6.54,4,3)
            g.box(W,x-2.4,-.46,.06,1.09,.92,8.1)
        g.box('#625a55',0,.39,28.02,69,.9,2.47)
        for i in range(8):g.box(W,-34.14+9.74*i,-.08,27.9,.91,.93,2.68)
    fascia(h,0,10.92,27.96,69.82,21.85)
    roof(h,0,10.9,30.81,70.54,22.59,2.04)
    h.box('#7d7b75',0,11.23,32.45,56.76,7.71,.42)
    for i in range(13):
        x=2.48*i-10
        h.box('#b5b6b5',x,11.14,32.87,2.13,4.51,1.51)
        for k in (-1,0,1):h.post('#686a6e',x,11.14+1.45*k,34.38,.045,.607)
    h.box(BR2,-19.54,.88,.01,10.68,6.23,31.6)
    win(h,-19.54,-2.27,7.28,8.57,20.64,5,10)
    win(h,-19.54,-2.27,28.59,8.82,2.1,7,2)
    roof(h,-19.54,2.53,31.78,11.29,10.39,2.44)
    canopy(h,-19.54,-2.27,10.52,4.9,6.78)
    for s in (-1,1):
        g=rot(h,34.825*s,10.8,pi/2*s)
        for i in (-1,1):
            for j in range(5):win(g,i*1.92,-.079,9.59+j*3.89,2.41,2.16,2,2)
    a=rot(h,34.94,10.51,pi/2)
    a.box(W,0,1.52,-.04,21.49,3.11,8.51)
    canopy(a,0,-.094,9.27,4.08,8.25)
    clock(rot(f,-42.68,-40.85))
    # West annex and glazed roof light
    f.box(BR,-108.36,-27.86,-.055,30.0,18.42,14.54)
    f.box(W,-108.36,-27.86,-.056,30.19,18.59,4.37)
    roof(f,-108.36,-27.86,14.65,30.6,19.03,2.61)
    f.box('glass:#8aa9b4',-108.36,-27.86,16.38,16.55,7.44,.96)
    for k in range(10):f.box(W,-115.91+k*1.676,-27.86,17.33,.07,7.44,.065)
    for s in (-1,1):
        g=rot(f,-108.36,-37.19 if s>0 else -18.53,0 if s>0 else pi)
        for k in range(7):
            for j in range(3):win(g,(k-3)*4.12,-.039,1.13+j*4.33,2.9,2.32)
    # Covered link. The east arm joins A at grade.
    for x,y,w,r in [(-46.73,-19.88,34.2,pi/2),(-40.99,-3.49,15.61,0)]:
        g=rot(f,x,y,r)
        roof(g,0,0,4.64,w,4.67,1.07)
        n=round(w/4)
        for k in range(n+1):
            for s in (-1,1):g.box(W,(k/n-.5)*(w-.85),s*1.68,.028,.36,.36,4.35)
def garden(f):
    # Apricot plaza paving and transverse grey bands.
    for x,y,w,d,z in [(0,-48.2,77.62,76.04,.075),(-73.72,-67.67,70.23,17.87,.073),(1.48,-95.42,19.21,19.9,.074),(-89.43,-87.71,18.59,33.48,.077)]:
        f.box('road:#d7b88e',x,y,-.039,w,d,z+.039)
        count=round(w/5.2)
        for i in range(count):f.box('road:#a09f94',x+w*((i+.5)/count-.5),y,z,.45,d,.006)
    # Central lawn and cross-shaped planting beds.
    f=rot(f,1.3,-49.33)
    f.box('road:#ada799',0,0,.078,30.4,42.82,.126)
    f.box('grass:#638345',0,0,.17,29.75,42.23,.084)
    for i in range(4):
        g=rot(f,0,0,pi*i/2)
        l=14.84 if i%2==0 else 21.08
        g.box('road:#998e72',l/2,0,.254,l,1.12,.071)
        for j in range(int(l/.61)):
            g.box('road:#c7b598',.32+j*.61,0,.325,.501,.67,.02)
        for side in (-1,1):
            for k,col in enumerate(('leaf:#627b29','leaf:#4e632e','leaf:#563656')):
                g.box(col,(l+4.04)/2,side*(.81+k*.403),.258,l-4.05,.416,.504-k*.123)
                g.box(col,4.02+.41*k,side*2.58,.256,.445,3.46+.964*k,.49-k*.123)
                g.box(col,2.61,side*(4.05+.403*k),.255,3.29,.413,.512-k*.123)
            for j in range(int((l-4)/.29)):
                x=4.19+j*.29
                for t in (-1,1):
                    v=side*(1.23+.097*t+.034*sin(j*1.45))
                    z=.615+.088*cos(3.128*j+t)
                    face(g,'leaf:#52722c',(x-.117,v,z-.082),(x+.066,v+.11,z-.083),(x-.08,v,z+.092))
                    u=x+.049*sin(1.918*j)
                    face(g,'leaf:#bd2431',(u-.054,v,z),(u+.049,v,z),(u+.064,v-.05,z+.164),(u-.059,v-.042,z+.172))
                    face(g,'leaf:#9f2836',(u,v-.05,z),(u,v+.041,z),(u+.045,v+.061,z+.169),(u+.037,v-.059,z+.16))
    for s in (-1,1):
        for t in (-1,1):
            a=0 if s<0 and t<0 else pi if s>0 and t>0 else pi/2 if t<0 else -pi/2
            sector(f,'leaf:#4e333d',s*14.61,t*21.03,2.15,4.77,a,a+pi/2,.234,.631,18)
            f.box('#9f806d',s*14.83,t*11.93,.23,.69,9.88,.354)
        # Trained winter trees flanking the lawn, with tripod braces.
        from environment import Kit
        a=Kit()
        for j in range(5):
            x,y=20.06*s,7.41*(j-2)
            f.box('grass:#5e7e41',x,y,.089,4.7,4.6,.092)
            f.post('#9d7956',x,y,.179,.052,1.26,12)
            a.rod('#75655b',f.p(x,y,.191),f.p(x+.16,y,4.81),.134,.071,8)
            for i in range(4):
                t=i*pi/2+j
                a.rod('#393733',f.p(x+1.23*cos(t),y+1.23*sin(t),.19),f.p(x+.08,y,2.34),.045,n=5)
            for i in range(14):
                t=i*2.4+j;z=2.55+i*.148;h=1.84+.23*sin(i)
                p=f.p(x+.087,y,z);q=f.p(x+h*cos(t),y+h*sin(t),z+1.91)
                a.rod('#62564f',p,q,.046,.013,5)
                for k in (-1,1):
                    a.rod('#62564f',tuple((u+v)/2 for u,v in zip(p,q)),f.p(x+1.72*cos(t+k*.56),y+1.72*sin(t+k*.56),z+1.78),.025,.007,4)
        for m,v,fa in a.parts():f.b.put(m,v,fa)
def build(b,d):
    f=Frame(b,O,T)
    if d['id']==A:admin_a(f);garden(f);flanks(f)
    elif d['id']==B:admin_b(f)
def adjust(poses):
    def keep(x,y,*args):
        u,v=x-O[0],y-O[1]
        u,v=u*cos(T)+v*sin(T),v*cos(T)-u*sin(T)
        return not (-40<u<39 and -83<v<-10 or -111<u<-38 and -76<v<-56 or -100<u<-79 and -103<v<-76 or -8<u<11 and -104<v<-82 or -52<u<-35 and -39<v<1)
    for k,l in poses.items():
        if k.startswith(('tree','shrub','bike','ebike','roadbike','lamp','bench','bin','sign','stop','notice','fallen')):
            l[:]=[p for p in l if keep(*p)]
def oval(f,m,x,y,z,w,d,h,n=10):
    pts=[];faces=[]
    for j in range(6):
        a=(j/5-.5)*3.02
        for k in range(n):
            t=tau*k/n
            pts.append(f.p(x+w*cos(a)*cos(t),y+d*cos(a)*sin(t),z+h*sin(a)))
            if j>0:
                i=(j-1)*n+k;r=(j-1)*n+(k+1)%n
                faces.append((i,r,r+n,i+n))
    f.b.put(m,pts,faces)
def flanks(f):
    # Pair of worn light stone lions, stone pots and the rail over the porch.
    for i in range(20):f.box(D,-4.39+.462*i,-20.17,6.47,.043,.05,.71)
    f.box(D,0,-20.171,7.18,8.94,.075,.084)
    for s in (-1,1):
        lion(f,s*5.45,-21.05,scale=.56,base=.078)
        a=rot(f,s*7.52,-20.41)
        for z,r,h in ((.081,.71,.14),(.214,.54,.12),(.33,.79,.346),(.65,.86,.113)):a.post(W,0,0,z,h,r,20)
        a.post('#6d5349',0,0,.737,1.08,.087,7)
        for j in range(4):oval(a,'leaf:#46552a',.289*cos(j*1.773),.269*sin(j*1.773),1.33+.278*j,.52,.55,.45)
        for j in range(10):oval(a,'leaf:#973824',.558*cos(j*.628),.558*sin(j*.628),.79,.17,.16,.129,6)
        for j in range(5):
            x=s*(11.98+j*3.69)
            oval(f,'leaf:#4d612e',x,-15.57,.37,1.76,1.18,.71+(j%2)*.19)
        for j in range(2):
            a=rot(f,1.3+16.4*s,-32.88-31.84*j)
            a.post(D,0,0,.069,3.25,.064,10)
            a.post(D,0,0,.088,.52,.134,10)
            a.box(D,0,0,2.78,1.24,.078,.08)
            for k in (-1,0,1):
                z=2.83 if k else 3.24
                a.post(D,.511*k,0,z,.083,.164,5)
                a.post('glass:#adac92',.511*k,0,z+.082,.345,.138,5)
                a.post(D,.511*k,0,z+.416,.109,.184,5)
                a.post(D,.511*k,0,z+.502,.139,.049,6)
    # Slightly varied clipped leaves above the planted cross.
    from random import Random
    rng=Random(915)
    f=rot(f,1.3,-49.33)
    for i in range(4):
        g=rot(f,0,0,pi*i/2)
        l=14.84 if i%2==0 else 21.08
        for s in (-1,1):
            for j in range(int((l-4)*16)):
                x=rng.uniform(4.04,l)
                y=s*rng.uniform(.53,1.02)
                z=.743+rng.uniform(0,.084)
                w=rng.uniform(.045,.107)
                col=rng.choice(['leaf:#617329','leaf:#7a853b','leaf:#b1b95c','leaf:#869844'])
                face(g,col,(x-w,y-w,z-.083),(x+w,y-w,z),(x+w,y+w,z-.081),(x-w,y+w,z+.023))
