"""Pao Yue-Kong Library and the information wing. Axes and evidence in BAO7.md."""
from math import ceil, hypot
import shapely as S
from shapely.geometry.polygon import orient
from buildings import Frame, tess
from main_library import volume
from landmarks import edge

BRICK='ceramic:#9f5348'
CLAY='ceramic:#a55446'
PIER='ceramic:#aa5848'
ROOF='#655f62'
DARK='#342f31'
RIM='#d2c9ba'
GLAZE=('glass:#485055','glass:#636967','glass:#747776','glass:#414d55','glass:#727676')
def frame(b,d):
    g,w=edge(b,*d['points'][7:9])
    return Frame(b,g.p(w/2,0),g.a)

def _axis(f,a,c):
    return edge(f.b,f.p(*a),f.p(*c))

def _mass(f,poly,lo,hi,m=BRICK,soffit=None,roof=ROOF):
    # Return the underside of each cantilever, including the diagonal connector.
    volume(f,poly,m,hi,lo,roof)
    if soffit:
        for p in S.get_parts(S.set_precision(poly,.001)):
            if not p.is_empty and p.geom_type=='Polygon':
                for t in tess(p):
                    f.b.put(soffit,[f.p(x,y,lo) for x,y in t],[(2,1,0)])

def window(g,x,z,w,h,i=0,n=4,depth=.16):
    # Two panes above four. Thin inner posts stop at the transom.
    if n==1:g=Frame(g.b,g.p(0,.083),g.a)
    g.box(DARK,x,-.043,z,w,.103,h)
    g.panel(GLAZE[i%5],x,-.101,z+.057,w-.104,h-.112)
    if n>1:
        g.box('#343337',x,-.123,z+h*.71,w,.072,.062)
        for j in range(1,n):
            mid=(j*2==n)
            g.box('#353339',x+(j/n-.5)*w,-.126,z,
                  .067 if mid else .032,.063 if mid else .03,h if mid else .714*h)
    g.box('#73645e',x,-depth/2,z-.029,w+.052,depth+.008,.041)
    # Tile returns stand proud of the aluminium. Each bay has its own recess.
    for s in (-1,1):
        g.box(CLAY,x+s*(w/2+.07),-depth/2,z-.001,.145,depth,h+.002)
    g.box(CLAY,x,-depth/2,z+h,w+.145,depth,.091)

def course(f,a,c,count,z,h=2.19,ratio=.89,n=4):
    g,w=_axis(f,a,c)
    pitch=w/count
    for j in range(count):
        window(g,(j+.5)*pitch,z,pitch*ratio,h,j+round(z)+round(a[0]),n)

def _terrace(f,a,c,z,t=.14):
    g,l=_axis(f,a,c)
    g.box(RIM,l/2,.02,z,l+.01,t,.044)
    g.box('#969fa4',l/2,.03,z+.222,l,.032,.034)
    count=ceil(l/3.84)
    for j in range(count):
        g.box('#747d81',j*l/count,.03,z+.044,.028,.027,.18)

def _west_end(f):
    # The three eaves form the stepped profile with pointed notches at the west.
    for i in range(3):
        x=-57.84+7.49*i
        y=16.04
        z=13.34+4.05*i
        f.box(BRICK,x+3.75,y+2.95,z,7.50,5.9,1.71)
        f.box(CLAY,x+.19,y+.17,z-2.14,.24,.25,2.14)
        f.box(BRICK,x+3.78,y+.25,z-3.83,7.56,.50,1.69)
        tri=[(x+1.74,z-2.14),(x+2.87,z-1.07),(x+1.74,z),(x+7.5,z),(x+7.5,z-2.14)]
        for t in tess(S.Polygon(tri)):
            f.b.put(BRICK,[f.p(u,y+.011,v) for u,v in t],[(0,1,2)])
        _terrace(f,(x,y),(x+7.48,y),z+1.71)
        f.box(BRICK,x+5.39,y+3.06,z-2.14,4.22,5.91,2.14)

def shell_bao(b,d):
    f=frame(b,d)
    def local(p):
        x=p[0]-f.o[0];y=p[1]-f.o[1]
        return (f.c*x+f.s*y,f.c*y-f.s*x)
    q=list(map(local,d['points']))
    # Six distinct cross sections. Physical levels are inferred from the
    # lake elevation, separate from the level count in the map attributes.
    levels=[-.02,4.04,8.24,12.52,16.79,20.96,25.80]
    rear=q[10:]+q[:2]
    fronts=[
        [q[4],q[5],(-19,-2.58),(-13,1.1),(-9.10,1.1),(-9.10,3.37),(9.10,3.37),(9.10,.67),(23.3,.67),q[9]],
        [q[4],q[5],(-19,-2.58),(-13,1.1),(-9.1,1.1),(-9.1,3.37),(9.1,3.37),(9.1,-2.58),(26.77,-2.58),q[9]],
        [(-51.68,14.16),(-36.88,-4.04),(-9.1,-4.04),(-9.1,3.37),(9.1,3.37),(9.1,-2.58),(26.77,-2.58),q[9]],
        [(-45.2,8.64),(-33.24,-4.04),(18.18,-4.04),(19.66,-2.58),(26.77,-2.58),q[9]],
        [(-37.5,6.2),(-30.3,-1.54),(-19.12,-1.54),(-19.12,1.29),(12,1.29),(12,-2.58),(26.77,-2.58),q[9]],
        [(-37.5,6.2),(-30.3,-1.54),(-19.12,-1.54),(-19.12,1.98),(9,1.98),(11,.28),(22.4,.28),(25.6,2.52),q[9]]
    ]
    for i,path in enumerate(fronts):
        lo,hi=levels[i:i+2]
        # Preserve the original north outline wherever it remains broad enough.
        west_limit=[-58,-53,-51.68,-45.2,-37.5,-37.5][i]
        back=rear if i>0 else rear+q[2:4]
        poly=orient(S.Polygon(path+back).intersection(S.box(west_limit,-20,80,50)),1)
        assert poly.is_valid
        _mass(f,poly,lo,hi,BRICK,'#7b5550' if i else None)
        # Less documented return walls, with a generic rhythm only at the rear.
        for a,c in zip(poly.exterior.coords,list(poly.exterior.coords)[1:]):
            if min(a[1],c[1])<10.6:continue
            if c[0]>a[0] and min(c[0],a[0])<-36:continue
            w=hypot(c[0]-a[0],c[1]-a[1])
            if w>4.55:
                course(f,a,c,round(w/3.67),lo+1.12,1.89,.78)
    for i,count in enumerate((6,6,6,4)):
        path=fronts[i]
        course(f,*path[:2],count,levels[i]+1.27)
        course(f,*path[1:3],(4,4,7,13)[i],levels[i]+1.27)
        if i<2:
            for j in range(2):
                a,c=path[j+2:j+4]
                g,w=_axis(f,a,c)
                if i:
                    class Inclined(Frame):
                        def p(self,x,y,z=0):
                            return super().p(x,y-.172*max(0,z-5.24),z)
                    g=Inclined(b,g.o,g.a)
                n=2-j
                for k in range(n):window(g,w*(k+.5)/n,levels[i]+1.27,w*.89/n,2.40,k,4)
                if i:
                    g.box(CLAY,w/2,.118,7.70,w+.07,.39,.54)
    f.post(PIER,-10.18,-2.43,.024,8.25,.387,24)
    f.box('#c6c4b9',-12.39,-1.55,8.17,6.57,4.69,.083)
    course(f,(18.18,-4.04),(19.66,-2.58),1,13.79,n=2)
    # Small service windows. The lower rows run past the cantilever.
    front=Frame(b,f.p(0,-2.58),f.a)
    for j,count in enumerate([7,7,3,3]):
        for i in range(count):
            window(front,26.09-i*1.95,levels[j+1]+1.55,.79,1.36,j+i,1)
        if j>=2:
            g,L=_axis(f,(26.77,-2.58),q[9])
            for k in range(3):window(g,L*(k+.5)/3,levels[j+1]+1.55,.78,1.36,k,1)
    for x in [13.99,17.23]:window(front,x,17.65,1.93,2,0,2)
    # The east reading room is open underneath, behind a line of round piers.
    course(f,(9.2,.67),(23.3,.67),4,1.08,2.17,.91)
    for x in [10.73,18.48,25.58]:f.post(PIER,x,-1.53,.033,4.026,.24,20)
    # High west corner with glass wrapping the fold. Only five slit windows
    # on the bevel, none on the blank front of this block.
    a,c,e=fronts[4][:3]
    course(f,a,c,8,17.15,3.25,.965,2)
    course(f,c,(-23.74,-1.54),5,17.15,3.25,.956,2)
    window(Frame(b,f.p(0,-1.54),f.a),-21.37,17.69,2.11,1.42,3,2)
    cap=S.Polygon([a,c,e,(-19.12,10.02),(-37.5,10.02)])
    _mass(f,cap,25.79,26.73,BRICK)
    g,L=_axis(f,a,c)
    for i in range(5):window(g,(i+.5)*L/5,22.59,.73,1.35,2,1)
    for u,v in [(a,c),(c,(-19.53,-1.54))]:
        g,l=_axis(f,u,v)
        g.box('#d2c9ba',l/2,-.46,20.45,l+.02,.96,.126)
    # The western stair is enclosed up to the first notch.
    f.box(BRICK,-54.01,21.47,3.988,7.64,10.71,5.58)
    f.box(BRICK,-46.58,21.50,8.22,7.57,10.79,5.49)
    f.box(BRICK,-39.08,21.52,12.49,7.58,10.77,5.27)
    _west_end(f)
    # Three colonnade piers, a recessed window wall and two projecting ledges.
    course(f,(-19.12,1.29),(12,1.29),8,17.18,2.71,.9)
    f.box(CLAY,-3.55,-.92,16.74,31.15,6.24,.24)
    f.box(CLAY,-7.53,-3.89,16.775,51.42,.30,1.675)
    for x in (-11.88,-4.07,3.73):f.post(PIER,x,-2.31,16.92,4.21,.367,28)
    f.box(BRICK,-3.55,-.38,20.78,31.15,4.4,1.99)
    f.box('#884739',-3.55,-2.09,20.38,31.15,.44,.44)
    _terrace(f,(-33.24,-4.04),(18.18,-4.04),18.45)
    g,w=_axis(f,(18.18,-4.04),(19.66,-2.58))
    g.box(CLAY,w/2,.099,16.78,w+.02,.2,1.67)
    for a,c in [(fronts[3][0],fronts[3][1]),(fronts[2][0],fronts[2][1])]:
        g,l=_axis(f,a,c)
        g.box(CLAY,l/2,.105,16.77 if a[0]>-50 else 12.5,l,.215,1.68)
    # Glazed top storey over a folded parapet.
    p=fronts[5]
    for j,n in enumerate((7,1,3,1)):
        a,c=p[3+j:5+j]
        course(f,a,c,n,21.48,2.68,.933)
        g,w=_axis(f,a,c)
        g.box(BRICK,w/2,-.41,20.96,w+.04,.84,1.81)
        g.box(CLAY,w/2,-.46,24.25,w+.05,.96,.62)
        _terrace(f,(a[0],a[1]-.81),(c[0],c[1]-.81),22.77)
    # Upper service room with chamfers, set back from the southern edge.
    roof=S.Polygon([(6.7,9.2),(13.7,5.43),(17.86,5.43),(23.19,10.12),
                    (23.19,16.75),(17.48,20.33),(12.02,20.33),(6.7,15.35)])
    _mass(f,roof,25.798,29.64,CLAY)
    for j in [0,2]:
        g,L=_axis(f,*list(roof.exterior.coords)[j:j+2])
        for k in range(3):window(g,L*(.31+.16*k),26.66,.72,1.35,0,1)

def wing(b,d):
    # The lower and upper cuts follow the OSM elbows, not an east-west plane.
    q=d['points']
    f=Frame(b,(0,0),0)
    link=orient(S.Polygon(q[5:10]+[q[10],q[4]]),1)
    wing=orient(S.Polygon(q[:5]+q[10:]),1)
    _mass(f,link,4.05,12.64,BRICK,'#b6a299')
    g,w=edge(b,q[7],q[9])
    for i in range(4):
        window(g,w*(i+.5)/4,9.07,2.79,2.15,i,3)
    for i in range(8):
        window(g,w*(i+.5)/8,5.77,.81,1.18,0,1)
    for j in (0,1):
        g.post(PIER,1.29+(w-2.58)*j,1.47,0,4.07,.27,16)
    # First information block is lower by a floor; a flat-topped upper
    # volume follows the chamfer of the road-side corner.
    _mass(f,wing,-.033,16.15)
    high=orient(S.Polygon(q[:4]+[q[11]]+q[12:]),1)
    _mass(f,high,16.142,20.34,CLAY)
    for j in range(5):
        z=1.15+j*4.04
        poly=high if j==4 else wing
        for a,c in zip(poly.exterior.coords,list(poly.exterior.coords)[1:]):
            g,L=edge(b,a,c)
            if L<2.9 or (a[0]==q[4][0] and j in (1,2)):continue
            if min(a[1],c[1])<-145:
                course(f,a,c,max(1,round(L/3.72)),z,2.11,.78,3)
            else:course(f,a,c,max(1,round(L/3.59)),z,2,.73,3)
    # Offset rectangular roof cores seen above the eastern reading rooms.
    g,L=edge(b,q[11],q[12])
    for x,w,h in [(L*.17,4.82,2.06),(L*.77,7.67,4.12)]:
        g.box(CLAY,x,5.47,20.32,w,5.91,h)
        g.box('#9f8173',x,5.47,20.32+h,w+.16,6.08,.158)
        window(Frame(b,g.p(x,2.515),g.a),0,20.45,w*.58,min(h-.27,1.97),3,2)
