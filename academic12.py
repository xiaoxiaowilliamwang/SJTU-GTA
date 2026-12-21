"""Identifiable name walls and entrance details, see INSCRIPTIONS.md."""
from math import sin,cos,tau,pi
from random import Random
import shapely as sh
from buildings import Frame,tess
from campusletter12 import place

RED='enamel:#a22128'
DARK='metal:#252125'
WHITE='metal:#e2e0d7'

def chemistry(g):
    # SCCE and the six Chinese characters form two separate blocks.
    place(g,'scce-logo',-2.394,-3.399,4.734,.724,.813,RED,'#6d1c21',.054)
    place(g,'scce-id',-2.394,-3.399,4.443,.687,.205,RED,'#651e1f',.041)
    place(g,'scce',.506,-3.399,4.717,4.719,.771,RED,'#741f22',.066)
    place(g,'scce-en',.506,-3.399,4.416,4.716,.205,DARK,'#302a2b',.039)

def media(f):
    # One brushed steel band at each occupied height of the glazed facade.
    for tag,z,size in [('media',7.419,8.493),('marx',15.339,4.595)]:
        place(f,tag,7.571,-24.159,z,4.708,.457,'metal:#684e4c','#382e2d',.063)
        place(f,tag+'-en',10.403+size*.5,-24.159,z+.022,size,.265,
              'metal:#644948','#3f3636',.059)
    # The diagonal stair is visible from outside, behind the curtain wall.
    # Represent its projected silhouette on the inner blue reflecting band.
    # Restrict the glass inserts to individual panes so the mullions stay solid.
    stringer=sh.Polygon([(15.651,.601),(16.842,.601),(21.809,4.192),(20.579,4.192)])
    for j in range(7,11):
        x=-4.824+j*2.54
        for z,Z in ((.267,2.156),(2.237,3.721),(4.091,5.89)):
            q=stringer.intersection(sh.box(x+.064,z,x+2.472,Z))
            if not q.area:continue
            points=[f.p(u,-23.835,v) for u,v in q.exterior.coords[:-1]]
            f.b.put('glass:#778583',points,[(0,k,k+1) for k in range(1,len(points)-1)])

def institute(f):
    from gateletters12 import school,seal
    # White metal and university masthead to the right of the trussed canopy.
    y=-.391
    seal(f,6.654,y,3.21,.445,WHITE,'#6c5144',.018)
    school(f,7.917,y,3.014,1.934,.405,WHITE,'#654f41',.033)
    place(f,'sysbio',7.579,y,2.049,6.582,.617,WHITE,'#775244',.046)

def pharmacy(f):
    # A masonry return, no windows behind the name. Right-hand column starts
    # one stride above the left column. The flanking slit has horizontal blades.
    f.box('wall:#a7553c',-.036,-.066,.004,14.799,.142,15.216)
    f.box('glass:#41505a',-4.952,-.193,.413,4.399,.104,13.651)
    for k in range(24):f.box('metal:#898b89',-4.952,-.352,.778+.552*k,4.489,.321,.097)
    for k in range(3):f.box('metal:#6c7072',-7.082+2.131*k,-.307,.493,.084,.122,13.618)
    place(f,'cheng',5.301,-.143,8.91,.844,4.561,'metal:#999c9c','#3a3332',.081)
    place(f,'pharma',4.054,-.143,9.061,.828,3.29,'metal:#a1a3a1','#423736',.079)

def mineral(a):
    # The front face is cut flat only inside the irregular rounded edge.
    rng=Random(180946)
    profile=[(-4.99,.374),(-4.926,.963),(-4.719,1.319),(-4.231,1.597),
             (-3.664,1.829),(-2.932,1.928),(-1.561,2.246),(-.478,2.312),(.672,2.279),
             (1.246,2.353),(2.449,2.238),(3.553,2.187),(4.617,2.24),
             (5.612,2.185),(6.319,1.626),(6.642,1.289),(6.82,.919),(6.88,.374)]
    front=-36.846
    def edge(x,z,r=0):return (1+(x-1)*r,z-.203*(z-.373)*(1-r))
    for i,(x,z) in enumerate(profile):
        if i==0:continue
        for y0,y1,u,v,clr in [(front,-36.631,.961,1.,'#bcb9b3'),
                               (-36.631,-36.231,1.,.993,'#b2b1ae'),
                               (-36.231,-35.655,.993,.919,'#999995')]:
            p,q=profile[i-1:i+1]
            vs=[a.p(x0,y,z0) for y,r,pt in [(y0,u,p),(y0,u,q),(y1,v,q),(y1,v,p)]
                for x0,z0 in [edge(*pt,r)]]
            a.b.put(clr,vs,[(0,1,2),(2,3,0)])
    for y,u in ((front,.961),(-35.655,.919)):
        for tri in tess(sh.Polygon([edge(*v,u) for v in profile])):
            a.b.put('#aaa9a5',[a.p(x,y,z) for x,z in tri],[(0,1,2) if y==front else (0,2,1)])
    # Little broken, slightly tilted veinlets, concentrated towards the edges.
    for i in range(1076):
        x=rng.uniform(-4.483,6.366);z=rng.uniform(.461,2.137)
        w=rng.uniform(.05,.447)
        if z>1.302 and x<-3.615 or z>1.626 and x<-2.971 or z>1.873 and x<-1.961:continue
        if x+w>6.398 or z>1.478 and x+w>5.655:continue
        slope=.042+.037*cos(2.97*x)+rng.uniform(-.12,.091)
        h=rng.uniform(.006,.018)
        A=rng.choice(['#bcbab7','#b6b6b5','#999995','#c0bfbd','#a2a29e'])
        t=front-.002-.001*(i%3)
        a.b.put(A,[a.p(x,t,z),a.p(x+w*.62,t,z+w*slope*.54+h),
                   a.p(x+w,t,z+w*slope),a.p(x+w*.31,t,z-h)],[(0,1,3),(1,2,3)])
    place(a,'sese',.972,front-.006,1.209,7.066,.659,'#1c1c20','#777677',.024)
    place(a,'sese-en',.962,front-.006,.917,7.001,.192,'#242424','#595653',.012)
    for j in range(55):
        col=rng.choice(['#9f8978','#b6a391','#9b826b','#998878','#b4a393'])
        a.box(col,-5.793+j*.251,-37.545,.053,.243,.036,.168)
    # Low irises and small magenta blooms in the narrow border.
    for j in range(139):
        x=-5.506+j*.094+rng.uniform(-.047,.047);y=rng.uniform(-37.393,-36.996)
        r=rng.uniform(.052,.089)
        for k in range(4):
            d=rng.uniform(-.112,.112)
            a.b.put(rng.choice(['leaf:#414e27','leaf:#66843a','leaf:#789a49']),
                    [a.p(x-.028,y,.382),a.p(x+.027,y,.383),a.p(x+d,y+d,.567+rng.random()*.32)],[(0,1,2)])
        if j%7 in (0,1):continue
        for c in range(2):
            z=rng.uniform(.451,.593)
            a.b.put(rng.choice(['#9f3461','#b04177','#87204f','#ca5d86']),
                    [a.p(x+r*cos(i*tau/7),y+r*sin(i*tau/7),z+.059*sin(i*4.19)) for i in range(7)]
                    +[a.p(x,y,z+.03)],[(i,(i+1)%7,7) for i in range(7)])

def aprons(a):
    # Yellow boundary and white short stop line in the public walk view.
    a.box('road:#787572',5.113,-36.791,-.024,29.145,7.014,.069)
    a.box('#e5c461',3.166,-38.276,.046,25.064,.085,.008)
    a.box('#dfd7c8',.723,-38.514,.047,14.146,.083,.007)
    for x in (-5.654,7.832):
        a.box('#dcc674',x,-36.417,.047,.084,3.718,.009)
    # Navy portable stands and a light linked chain along the front. Only
    # the short section within the photographed flower border is modelled.
    cones=(-6.01,-3.349,-2.693,.818,1.449,5.758,6.423,8.046)
    for x in cones:
        y=-37.846
        a.post('#2a2b2e',x,y,.048,.056,.209,12)
        for k in range(7):
            z=.108+k*.098
            lo=.149-k*.014;hi=lo-.014
            mat='#272840' if k in (0,2,4,6) else '#e4dfd3'
            v=[a.p(x+r*cos(i*tau/12),y+r*sin(i*tau/12),h) for r,h in ((lo,z),(hi,z+.098)) for i in range(12)]
            a.b.put(mat,v,[(i,(i+1)%12,(i+1)%12+12,i+12) for i in range(12)])
        a.post('#232447',x,y,.792,.036,.061,9)
    from environment import Kit
    m=Kit()
    for j,(u,v) in enumerate(zip(cones,cones[1:])):
        if v-u<1:continue
        n=round((v-u)*11)
        def point(t):return a.p(u+(v-u)*t,-37.846,.767-4*t*(1-t)*min(.222,(v-u)*.064))
        for i in range(n):
            m.rod('#3f3931' if (i//4+j)%2 else '#dfb345',point(i/n),point((i+1)/n),.014,n=4)
    for colour,v,faces in m.parts():a.b.put(colour,v,faces)
