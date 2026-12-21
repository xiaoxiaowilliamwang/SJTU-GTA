"""Measured west portal and court of Ruth Mulan Chu Chao Building.
For this facade +X runs south and +Y points into the foyer. The horizontal
inscription belongs above the doors. The six-character signature is on the
north wing's end wall, across four storeys. See INSCRIPTIONS.md.
"""
from math import pi,cos,sin,tau
from random import Random
from buildings import Frame,BOX
from campusletter12 import place

BAYS=6.626
POSTS=[(j-1.5)*BAYS+i*.771 for j in range(4) for i in (-1,1)]
CREAM='#e1d6c1'
SILVER='metal:#9e9c94'
COPING='road:#c2b7a7'
DECK=.557
SKIN='metal:#b7b9b3'

def entrance(b=None):
    from engineering10 import ship
    f=ship(b)
    return Frame(b,f.p(-21.82,-4.587),f.a-pi/2)

def obstacles():
    from engineering10 import mk
    f=entrance()
    return [mk(f,(x,-2.589),.859,1.916) for x in POSTS]+[
        mk(f,(-15.11,-12.428),2.348,14.866),
        mk(f,(0,-21.77),13.934,9.994)]

def west_end(g,y):
    if y>0:
        place(g,'mulan-cn',-8.244,-.022,8.046,2.332,13.952,SKIN,'#545458',.106)
    elif y<-20:
        place(g,'mulan-b',-7.306,-.023,8.799,.947,1.061,'#f0eee2','#726b68',.083)

def doorway(f):
    # Coping and fascia, and two thinner horizontal bands separated by reveals.
    f.box('#dfd4bd',0,-1.709,6.55,33.72,4.369,2.341)
    for i in range(-17,18):
        f.box('#baae9d',i*.974,-3.898,6.661,.011,.008,2.228)
    f.box('#c0ac91',0,-3.927,6.532,33.775,.251,.275)
    f.box('#e3d9ca',0,-4.023,6.798,33.919,.305,.122)
    f.box('#8d806f',0,-3.937,6.902,33.793,.106,.092)
    f.box(CREAM,0,-3.953,6.986,33.924,.251,.272)
    f.box('#a79b82',0,-3.946,7.256,33.72,.13,.048)
    f.box('#e9dfcb',0,-3.917,7.301,33.804,.174,.077)
    place(f,'mulan-en',.032,-3.904,7.679,16.406,.795,
          'enamel:#184373','metal:#182c43',.088)
    f.box('#b3a48d',0,-1.923,6.511,33.55,3.834,.057)
    for k in range(1,5):
        f.box('#837863',0,-.076-.792*k,6.503,33.286,.014,.012)
    for k in range(-16,17):
        f.box('#948672',k*.994,-1.934,6.504,.015,3.815,.008)
    # Four pairs of narrow stone piers and five glazed bays.
    rng=Random(6921)
    for x in POSTS:
        f.box('#978b7c',x,-2.589,.099,.838,1.929,6.541)
        for j in range(13):
            f.box(rng.choice((CREAM,'#d6cbb9','#e1d6c4','#ddd2c0')),x,-2.589,
                  DECK+j*.46,.874,1.957,.45)
        f.box('#b9b0a1',x,-2.589,.539,.885,1.971,.208)
    f.box('#354147',0,-.072,.403,32.935,.114,6.145)
    for i in range(-2,3):
        x=i*BAYS
        left=x-2.704 if i==-2 else x-2.077
        right=x+2.705 if i==2 else x+2.077
        mid=(left+right)*.5
        w=right-left
        n=4
        for j in range(n):
            u=left+(j+.5)*w/n
            f.panel('glass:#283a42',u,-.161,DECK+.024,w/n-.045,2.003)
            f.panel('glass:#3c525d',u,-.161,2.648,w/n-.045,3.799)
            f.box(SILVER,u,-.179,DECK+.007,w/n-.024,.074,.068)
        for j in range(n+1):
            f.box(SILVER,left+j*w/n,-.192,DECK,.049,.073,5.978)
        for z in (2.599,3.338,4.492,5.303,6.116):
            f.box('metal:#bdc0ba',mid,-.189,z,w,.081,.058)
        for x0 in (left+w*.25,left+w*.75):
            for side in (-1,1):
                h=x0+side*.115
                f.post('metal:#d1d1c9',h,-.337,1.213,.877,.024,9)
                for z in (1.287,2.001):f.box(SILVER,h,-.271,z,.038,.129,.036)
                f.panel('enamel:#31506b',h+side*.227,-.224,1.668,.301,.071)
        for z in (.649,2.537):f.box('#736c65',mid,-.211,z,w,.042,.026)
    # Four nosings extend across the central doors. Side landings project to the
    # stair toes. A separate stone strip closes the exposed outside edge.
    for i in range(4):
        end=-6.376+.379*i
        h=.185+.124*i
        f.box(COPING,0,end*.5,h-.124,24.304,-end,.124)
        f.box('#dfd2ba',0,end-.014,h-.032,24.371,.054,.031)
    for sign in (-1,1):
        f.box(COPING,14.36*sign,-3.193,.039,4.405,6.386,DECK-.039)
        f.box('#ac9a84',14.36*sign,-6.382,.075,4.423,.053,.473)
    for i in range(-19,20):
        f.box('#a69783',.848*i,-2.592,DECK,.011,5.179,.004)
    for i in range(1,8):
        f.box('#a49683',0,-.689*i,DECK,32.916,.009,.004)

def sculpture(f):
    """Stepped granite foot, asymmetric hull and three tapering flanges.

    The side silhouette alone is ambiguous. The graduation photograph shows
    how the two ends turn up by different amounts and the ribs interleave.
    The swept profiles below use cubic arcs in x,z with varying cross section.
    """
    y0=-21.77
    def pedestal(x,dx,dy,u,du,dv,a,b,c):
        f.b.put(c,[f.p(xm+sx*w,y0+sy*d,z) for xm,w,d,z in ((x,dx,dy,a),(u,du,dv,b))
                   for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))],BOX)
    pedestal(0,1.447,1.069,0,1.271,.946,.262,1.051,'#24262a')
    pedestal(0,1.286,.973,0,1.258,.958,1.051,1.092,'metal:#454748')
    pedestal(-.042,.945,.872,-.125,.948,.784,1.081,1.583,'#383936')
    # Called in the order left end, central section, right end. A short
    # dark inner ribbon links each bronze rib to the raised spine.
    def band(curve,levels,radii,material,trim):
        v=[];tops=[];side=[]
        for j in range(43):
            t=j/42
            weights=((1-t)**3,3*(1-t)**2*t,3*(1-t)*t*t,t**3)
            def at(values):return sum(w*x for x,w in zip(values,weights))
            x,z,a,b=[at(seq) for seq in (curve,levels,*radii)]
            bevel=min(.048,.245*b)
            for yy,dz in ((-a+bevel,-b),(a-bevel,-b),(a,-b+bevel),(a,b-bevel),
                          (a-bevel,b),(-a+bevel,b),(-a,b-bevel),(-a,-b+bevel)):
                v.append(f.p(x,y0+yy,z+dz))
            if j:
                for i in range(8):
                    u=(j-1)*8+i;k=(j-1)*8+(i+1)%8
                    (tops if i in (3,4,5) else side).append((u,k,k+8,u+8))
        side.extend([(0,j+1,j) for j in range(1,7)])
        side.extend([(336,j+336,j+337) for j in range(1,7)])
        f.b.put(material,v,side);f.b.put(trim,v,tops)
    dark='metal:#493126';bright='metal:#987762'
    # The left tip narrows into one edge. On the right the lips step down.
    for i in range(3):
        x0=-4.363+.089*i;x1=3.786-.402*i
        z=2.989-.533*i
        dl=.862-.157*i;dr=.947-.148*i
        ht=6.734-.193*i
        fin=4.064-.681*i
        thick=.177 if i==0 else .208
        if i:
            band([x0,-3.788,-2.894,-.108],[ht,3.369,z-.241,z+.232],
                 ([.228,.448,.459,.526],[.131,.333,.287,.374]),dark,dark)
            band([-.11,1.431,2.513,x1-.1],[z+.226,z+.261,z+.406,fin+.275],
                 ([.361,.429,.349,.287],[.308,.313,.291,.229]),dark,dark)
        mat=['metal:#80604d','metal:#755643','metal:#694d3c'][i]
        band([x0,-3.881,-2.91,-.094],[ht,3.316,z-.021,z],
             ([.369,dl+.313,dl+.068,dl],[.103,.194,thick,thick]),mat,bright)
        band([-.097,1.567,2.951-.46*i,x1],[z,z,fin-.677,fin],
             ([dl,dl+.193,dr+.103,dr-.183],[thick,thick,.225,.197]),mat,bright)
    pedestal(-.129,1.412,.682,.02,.586,.742,1.562,2.04,'metal:#674935')
    # Narrow overlapping tongue at midships.
    for i in range(3):
        pedestal(.02-.31*i,.469,.824-i*.098,.114-.31*i,.481,.873-i*.098,
                 2.736-.497*i,3.153-.497*i,'metal:#825e48')

def paving(g):
    # Field of small ochre/sand pavers with a blue-grey border and yellow key.
    g.box('road:#bbb09f',0,-22.696,-.023,32.82,45.53,.084)
    g.box('road:#988f84',0,-62.51,-.028,13.073,34.941,.067)
    for j in range(9):
        g.box('road:#e2dacf',(j-4)*1.224,-73.277,.045,.64,5.745,.011)
    rnd=Random(101107)
    def flat(m,x,y,w,d,z):
        g.b.put(m,[g.p(x+a*w,y+b*d,z) for a,b in ((0,0),(1,0),(1,1),(0,1))],[(0,1,2,3)])
    for i in range(135):
        x=-16.2+i*.24
        flat('#837c72',x,-32.021,.009,25.709,.066)
    for j in range(107):
        y=-32.021+.24*j
        flat('#84796c',-16.19,y,32.42,.009,.0666)
    for i in range(135):
        x=-16.2+i*.24
        for j in range(107):
            y=-32.021+.24*j
            if y<-16.7 and y>-26.84 and -7.02<x<6.96:continue
            if rnd.random()<.258:
                flat('road:'+rnd.choice(('#c4a16c','#c19d6c','#ae9e8a','#a49b90','#d1c2ad')),
                     x+.013,y+.013,.226,.227,.0675)
    # Two additional rows turn the corner at the west end. Stop at the
    # hedge instead of running the blue band across the whole stone court.
    for y in [-35.592,-30.041,-15.063]:
        x=-16.406 if y<-20 else -9.988
        w=32.81 if y<-20 else 21.439
        flat('road:#818b9a',x,y,w,2.97,.073)
        flat('#daa960',x,y+.118,w,.149,.082)
        for j in range(1,13):flat('#616b75',x,y+j*.224,w,.012,.074)
        for j in range(1,int(w/.243)):flat('#656972',x+j*.243,y,.012,2.964,.0745)
    for side in (-1,1):
        x=side*12.304-1.133
        flat('road:#8c98a7',x,-41.204,2.266,15.77,.083)
        flat('#867f72',x+.24,-41.204,.057,15.77,.085)
    for i in (-1,1):
        # The narrow brick courses turn through the corners.
        u=i*8.509
        g.box('road:#858b94',u,-25.163,.068,3.011,38.654,.008)
        for j in range(148):
            flat('#636876',u-1.511,-43.67+j*.251,3.024,.014,.078)
        for j in range(13):
            flat('#6b6d70',u-1.498+j*.246,-43.63,.01,36.92,.079)
        g.box('road:#d7a564',i*9.866,-25.163,.081,.138,38.661,.007)
    for x,y,r in [(-10.63,-11.08,.346),(-8.493,-12.68,.313),(-5.792,-7.811,.266)]:
        g.post('#585651',x,y,.083,.009,r,24)
        g.post('metal:#77736a',x,y,.092,.009,r-.028,24)
        for a in range(3):g.box('#444443',x+.112*(a-1),y,.101,.023,r*1.19,.005)
    # A narrow bed with a light stone cap against the north wing.
    g.box('#a79c8d',-15.11,-12.428,.059,2.348,14.866,.37)
    g.box('#d3cabe',-15.11,-12.428,.429,2.411,14.919,.049)
    g.box('grass:#687142',-15.11,-12.428,.478,2.19,14.703,.013)
    from engineering10 import palm
    # Palm trunks start below the soil and rise through the ground cover.
    for j,y in enumerate((-7.221,-10.648,-14.219,-17.661)):
        x=-15.033+.148*cos(4*j);h=5.82+.438*sin(j*3.781)
        palm(g,x,y,h)
        for k in range(18):
            a=k*.471;z=.55+k*.276
            for m in range(8):
                t=m*tau/8;u=t+tau/8
                def q(w,dz):
                    return g.p(x+.301*cos(a+w),y+.301*sin(a+w),z+.274*w/tau+dz)
                g.b.put('#c8ad7f',[q(t,0),q(u,0),q(u,.027),q(t,.027)],[(0,1,2,3)])

def hedge(f):
    f.box('#aca79e',0,-21.77,.077,13.934,9.994,.443)
    f.box('#cec4b3',0,-21.77,.52,13.98,10.023,.062)
    f.box('grass:#617134',0,-21.77,.582,13.745,9.81,.021)
    for i in (-1,1):
        f.box('leaf:#573834',0,-21.77+i*1.936,.602,10.814,1.664,.385)
    f.box('leaf:#643837',0,-19.404,.605,10.324,2.29,.468)
    f.box('leaf:#664737',-3.731,-21.76,.605,3.146,5.137,.419)
    f.box('leaf:#50362e',3.736,-21.76,.605,3.163,5.137,.419)
    f.box('leaf:#53682f',3.34,-25.196,.605,5.385,1.673,.408)
    # Box-clipped two-colour growth kept below the lowest step of the plinth.
    rng=Random(33914)
    for i in (-1,1):
        for n,(x,y,w,d) in enumerate([(0,-21.77+i*4.241,13.57,1.22),
                                      (6.09*i,-21.77,1.354,7.298)]):
            green=i==-1 and n==0 or n==1 and i==1
            f.box('leaf:#768344' if green else 'leaf:#65403b',x,y,.595,w,d,.514)
            shades=['#667433','#8a9844','#74833c'] if green else ['#49332c','#623b33','#714235','#764639']
            for j in range(round(w*d*12.4)):
                u=x+(w-.224)*rng.uniform(-.5,.5);v=y+(d-.217)*rng.uniform(-.5,.5)
                r=rng.uniform(.119,.212)
                a=rng.random()*tau
                f.b.put('leaf:'+rng.choice(shades),[f.p(u+r*cos(a+k*tau/5),v+r*sin(a+k*tau/5),1.08+rng.uniform(-.04,.03)) for k in range(5)]+
                        [f.p(u,v,1.16+rng.uniform(-.012,.087))],[(k,(k+1)%5,5) for k in range(5)])

def build(b):
    f=entrance(b)
    f.box('wall:#ab513e',0,14.43,-.05,33.39,28.89,8.437)
    f.box('#5d5d64',0,14.44,8.385,33.551,28.98,.192)
    paving(f);doorway(f);hedge(f);sculpture(f)
