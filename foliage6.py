"""Local tree replacements: preserve the mapped centres, species and scales.

The crowns are templates inferred from visible branch habit, not a botanical
inventory. The matching coarse mesh uses the same scaffold and bud centres.
"""
from math import cos,sin,pi,tau,hypot,sqrt
from random import Random
from environment import Kit

TYPES=('camphor','plane')

def upgrade(poses):
    """Change only the template id. Existing painted trunk sleeves stay put."""
    from third import local
    for kind in TYPES:
        dest='tree_'+kind+'_near'
        for n in range(2):
            arr=poses.get('tree_'+kind+'_'+str(n),[])
            kept=[]
            for p in arr:
                x,y=p[:2];u,v=local(p)
                if (hypot(x+742,y-240)<108 or hypot(x+477.727,y+554.423)<83 or
                    -21<u<75 and -58<v<87 or hypot(x-295,y-317)<73 or
                    hypot(x+361,y+571)<48 or (-544<x<-365 and -352<y<-156)):
                    poses.setdefault(dest,[]).append(p)
                else:
                    kept.append(p)
            arr[:]=kept

def mix(p,q,t):
    return tuple(a+(b-a)*t for a,b in zip(p,q))

def offset(p,a,l,z):
    return (p[0]+l*cos(a),p[1]+l*sin(a),p[2]+z)

def crown(kind,coarse=False):
    plane=kind=='plane'
    pruned=kind=='mart'
    square=kind=='square'
    H,R=(13.,5.1) if plane else (10.,4.25)
    if pruned:H,R=10.65,3.68
    seed=2925 if plane else 1588
    rng=Random(seed); u=rng.uniform
    twig=Random(seed+36); v=twig.uniform
    leaves=Random(seed+87); w=leaves.uniform
    g=Kit()
    pal=(['#303d24','#3e502b','#526134','#667842','#778651','#869255','#9ca766','#b2b372'] if plane
         else ['#213327','#293e2b','#365235','#45603a','#587044','#6a8051','#84995f','#a1af6b'])
    pal=['leaf:'+c for c in pal]
    bark='#877763' if plane else '#655446'
    umber='#685846' if plane else '#4c3f35'
    def branch(a,b,x,y,n=5):
        g.rod(bark if x>.06 else umber,a,b,x,y,n=4 if coarse else n)
    # A segmented leader with narrow irregular longitudinal bark seams.
    tr=.24 if plane else .205
    spine=[(0,0,-.065),(0,0,1.325),(-.026,.05,H*.226),(.093,.081,H*.31),
           (.017,.26,H*.418),(.188,.1,H*.517),(.045,.04,H*.629),
           (-.241,-.015,H*.73),(-.294,.07,H*.862)]
    if square:
        tr=.156
        spine[:5]=[(0,0,-.065),(-.046,.012,1.06),(-.131,.044,1.943),
                   (-.327,.137,2.827),(-.315,.208,3.878)]
        bark='#625648';umber='#463e34'
    radii=[tr*f for f in [1.16,1,.96,.84,.705,.575,.448,.31,.082]]
    for i,(p,q) in enumerate(zip(spine,spine[1:])):
        branch(p,q,radii[i],radii[i+1],11)
        if coarse:continue
        for j in range(19):
            a=tau*j/19+v(-.09,.09);l=v(.006,.016)
            r=offset(p,a,radii[i]*.981,0);s=offset(q,a,radii[i+1]*.986,0)
            g.rod(twig.choice((umber,'#746251' if not plane else '#a79a83')),mix(r,s,v(.01,.31)),mix(r,s,v(.4,.99)),l,.004,n=3)
    # Leaf blades are held in loose sprays rather than a single crown shell.
    def spray(pt,heading,luma):
        # The first few invisible anchors stay close to the stem. Outermost
        # blades tilt up or droop under their own weight.
        count=6 if coarse else 66
        for j in range(count):
            a=heading+j*2.399963+w(-.4,.4)
            polar=w(-1,1)
            radius=(w(.14,1.)**.49)*R*.19
            horizontal=radius*sqrt(1-polar*polar)
            x,y,z=offset(pt,a,horizontal,.77*radius*polar)
            b=a+w(-1.28,1.28);c,s=cos(b),sin(b)
            dz=w(-1.03,.69)+.29*polar
            length=(w(.098,.186) if not coarse else w(.34,.61))*(1.13 if plane else 1.)
            width=length*(w(.45,.71) if plane else w(.326,.524))
            px,py,pz=length*c*cos(dz),length*s*cos(dz),length*sin(dz)
            wx,wy,wz=-width*s,width*c,width*w(-.81,.81)
            i=max(0,min(7,int(luma+polar*.95+w(-1.52,1.56))))
            g.add(pal[i],[(x-px,y-py,z-pz),(x-wx,y-wy,z-wz),
                        (x+px,y+py,z+pz),(x+wx,y+wy,z+wz+width*.27)],[(0,1,2),(0,2,3)])
    for i in range(14):
        t=i/13
        a=i*2.399963+u(-.33,.33)
        # Most of the first fork sits below the lower edge of the crown.
        p=spine[2+int(t*5)] if not pruned else spine[3+int(t*4)]
        reach=R*((.63+.16*sin(pi*t))*(1-.8*t**5))*u(.86,1.08)
        z=(.365+.54*t+u(-.028,.035))*H
        if pruned:z=(.627+.26*t+u(-.019,.028))*H
        tip=(reach*cos(a),reach*sin(a),z)
        root=offset(mix(p,tip,.39),a+pi*.5,u(-.19,.19),u(-.03,.02)*H)
        elbow=offset(mix(p,tip,.74),a+pi*.5,u(-.22,.22),u(-.024,.014)*H)
        q=tr*(.505-.275*t)
        branch(p,root,q,q*.73,8)
        branch(root,elbow,q*.78,q*.48,7)
        branch(elbow,tip,q*.54,q*.21,6)
        for j in range(4):
            src=(root,elbow,elbow,tip)[j]
            a1=a+(1 if j%2 else -1)*u(.37,1.32)
            d=R*u(.18,.306)
            end=offset(src,a1,d*.78,H*u(.016,.08))
            mid=offset(mix(src,end,.552),a1+pi/2,u(-.134,.136),u(-.161,.049))
            branch(src,mid,q*.42,q*.243)
            branch(mid,end,q*.26,.011)
            for k in range(4):
                start=mid if k<2 else end
                a2=a1+(-1 if k%2 else 1)*u(.216,1.64)
                l=u(.095,.176)*R
                bud=offset(start,a2,l,H*u(-.03,.078))
                # Maintain the original bounds even on very wide side shoots.
                rad=hypot(bud[0],bud[1]);f=min(1,R*.861/max(rad,.01))
                bud=(bud[0]*f,bud[1]*f,min(bud[2],.952*H))
                if pruned:bud=(bud[0],bud[1],max(5.61,bud[2]))
                if not coarse:
                    branch(start,bud,.018,.005,4)
                    # Short bifurcating branchlets set within the foliage.
                    p2=offset(bud,a2+v(-1.7,1.7),v(.13,.34),v(-.172,.312))
                    branch(mix(start,bud,.642),p2,.009,.003,3)
                lum=1.7+2.31*t+1.75*(rad/R)+u(-1.04,.91)
                spray(bud,a2,lum)
    return g.parts()

def assets():
    yield 'tree_square_near',crown('square'),crown('square',True)
    yield 'tree_mart10',crown('mart'),crown('mart',True)
    for kind in TYPES:
        yield 'tree_'+kind+'_near', crown(kind), crown(kind,True)
