"""Pao Yue-Kong forecourt and the northern water steps, local ENU metres.

The map of the pool, entrance and shoreline has three different tolerances.
See NORTH7.md. The campus vector file is kept intact.
"""
from math import hypot,pi,cos,sin
import shapely as S
from buildings import Frame

BASIN=(-418.3,-178.9)
DOOR=(-439.8645,-142.248)
AXIS=.10652922
TREE=(-424.2,-174.5)

def ease(line):
    # Round corners without reprojecting the rest of the lake footprint.
    q=list(line.coords)
    for cap in (2.1,1.05,.54):
        def toward(a,b):
            s=min(.24,cap/hypot(b[0]-a[0],b[1]-a[1]))
            return (a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s)
        p=[q[0]]
        for a,b,c in zip(q,q[1:],q[2:]):p.extend((toward(b,a),toward(b,c)))
        q=p+[q[-1]]
    return S.LineString(q)

def apron(g,w,d,mesh,north,walls):
    from lakeside import willows
    f=Frame(None,DOOR,AXIS)
    amenities(g,f)
    def xy(x,y):return f.p(x,y)[:2]
    def poly(q):return S.Polygon([xy(*v) for v in q])
    # Limits run alongside the service drive and around the western grove.
    bounds=poly([(-51,-63),(-47,-54),(-39,-49),(-27,-48),(-24,-21),(-36,-14),
                 (-32,-1),(-8,-1),(23,-1),(26,-14),(27.4,-50),(22,-60),
                 (-16,-68),(-37,-68)])
    bank=ease(north)
    land=bounds.union(bank.buffer(6.1)).difference(w).difference(walls)
    g.fill('road:#d7d0bf',land,.052)
    # Red tile bands run parallel to the south facade. The lower field turns
    # back at the round tree planter, leaving the memorial paving pale.
    tile=poly([(-21.4,-9),(-9.2,-9),(-9.2,-13.86),(9.2,-13.86),(9.2,-9),
               (23,-9),(26.6,-17),(27.08,-32.5),(23,-32.4),(18,-31.1),(13,-30.9),
               (10,-31.8),(7.5,-33.6),(5.76,-36.5),(5.53,-38.13),(1.5,-38.9),
               (-3.2,-39.31),(-5.13,-40.15),(-9.18,-44.54),(-12,-48),
               (-19.7,-47.73),(-19.42,-26.47),(-21.4,-19.4)])
    tile=tile.buffer(1.45,quad_segs=5).buffer(-1.45,quad_segs=5).intersection(land)
    tree=S.Point(*TREE)
    tile=tile.difference(tree.buffer(3.37))
    # A continuous mortar bed below the tile cuts prevents seams to grass.
    g.fill('road:#a55b4c',tile,.061)
    def seams(ground,step,chord,color,z):
        lo,bot,hi,top=ground.bounds
        corners=[((X-DOOR[0])*f.c+(Y-DOOR[1])*f.s,(Y-DOOR[1])*f.c-(X-DOOR[0])*f.s)
                 for X,Y in [(lo,bot),(lo,top),(hi,bot),(hi,top)]]
        for axis in [0,1]:
            k=1-axis
            start=int(min(v[axis] for v in corners)/step)-1
            end=int(max(v[axis] for v in corners)/step)+2
            for index in range(start,end):
                line=[xy(*(v,index*step) if axis else (index*step,v)) for v in (-90,90)]
                for piece in S.get_parts(S.LineString(line).intersection(ground)):
                    if piece.length<.06:continue
                    a,c=piece.coords[0],piece.coords[-1]
                    dx=c[0]-a[0];dy=c[1]-a[1];r=chord/(2*hypot(dx,dy))
                    g.add(color,[(x-s*dy*r,y+s*dx*r,z) for x,y,s in [(*a,-1),(*c,-1),(*c,1),(*a,1)]],[(0,1,2,3)])
    seams(tile,.34,.012,'#bf8975',.064)
    pale=land.difference(tile).difference(bank.buffer(11.82))
    seams(pale,1.16,.011,'#b7ad9e',.055)
    # Narrow arc in the light pavement on the east side, visible in the
    # reopening photograph of the pool.
    basin=S.Point(*BASIN)
    g.fill('#a89c89',basin.buffer(7.82,48).difference(basin.buffer(7.71,48)).intersection(pale),.059)
    for r,h,col in [(1.51,.236,'#92877a'),(1.46,.248,'#bcb7ae'),(1.405,.252,'grass:#707841')]:
        g.rod(col,(*TREE,.052),(*TREE,h),r,n=44,cap=True)
    # Four returns at the west side of the split library stair.
    # The handrail is absent in the visible steps, so only stone is modelled.
    side=S.LineString([xy(u,v) for u,v in [(-12.64,-14.1),(-19.2,-20.5),(-19.18,-42.81),(-21.78,-46.05)]])
    for j in range(4):
        a=side.offset_curve(-.45*j,join_style='mitre')
        c=side.offset_curve(-.45*(j+1),join_style='mitre')
        level=.148+.112*j
        slab=S.Polygon([*a.coords,*list(c.coords)[::-1]]).buffer(0)
        g.fill('road:#c8c4bb',slab,level)
        for line,z in [(a,level),(c,level-.005)]:
            for v,u in zip(line.coords,list(line.coords)[1:]):
                g.add('#a7a297',[(*v,.052),(*u,.052),(*u,z),(*v,z)],[(0,1,2,3)])
        for k in [0,-1]:g.line('#c6c4b9',a.coords[k],c.coords[k],.042,level-.052,(level+.052)/2)
    for u,v,U,V,dep,height in [(-21,-45.82,-38,-45.82,.39,.44),(-21.46,-45.82,-21.46,-21.71,.435,.48),(-21.46,-21.71,-13.14,-13.12,.4,.48)]:
        g.line('wall:#a95742',xy(u,v),xy(U,V),dep,height,.05+.5*height)
        g.line('#bb735b',xy(u,v),xy(U,V),dep+.047,.045,.05+height)
    # Raised beds join the stair return, with the open lawn on the west.
    margin=poly([(-21.17,-45.72),(-21.17,-21.35),(-13.2,-13.62),(-13.4,-7.98),
                 (-27,-8.12),(-29.4,-21),(-38,-45.72)])
    g.fill('grass:#687648',margin,.48)
    for a,c in zip(margin.exterior.coords,list(margin.exterior.coords)[1:]):
        g.add('wall:#ab5d45',[(*a,.025),(*c,.025),(*c,.48),(*a,.48)],[(0,1,2,3)])
    # Gently curved top platform, six continuous granite treads and darker
    # front risers. Heights follow the V6 walk surface.
    def shell(r):return bank.buffer(r,quad_segs=9).difference(w).difference(walls)
    def slope(start,end,z0,z1):
        region=shell(end).difference(bank.buffer(start,quad_segs=9))
        for tri in S.get_parts(S.constrained_delaunay_triangles(region)):
            if tri.area<.00001:continue
            def vertex(x,y):
                t=min(1,max(0,(bank.distance(S.Point(x,y))-start)/(end-start)))
                return x,y,z0+(z1-z0)*t
            g.add('road:#d2cabb',[vertex(x,y) for x,y in list(tri.exterior.coords)[:3]],[(0,1,2) if tri.exterior.is_ccw else (0,2,1)])
    for i in range(6):
        z=.12+i*.118;r=.55*i
        prior=bank.buffer(r,quad_segs=9) if r else w
        slab=shell(r+.55).difference(prior)
        g.fill('road:#cdcac4',slab,z)
        front=north if i==0 else prior.boundary.difference(w)
        for line in S.get_parts(front):
            if line.geom_type!='LineString':continue
            for a,c in zip(line.coords,list(line.coords)[1:]):
                g.add('#817d78',[(*a,z-.124),(*c,z-.124),(*c,z),(*a,z)],[(0,3,2,1) if i==0 else (0,1,2,3)])
                g.line('#e4e0d7',a,c,.045,.045,z-.019)
    slope(3.3,6.1,.71,.71)
    slope(6.1,11.8,.71,.044)
    # Tree wells follow the same grove as the instanced willow trunks.
    for x,y,h in willows:
        p=S.Point(x,y)
        if w.distance(p)<.48:continue
        for z,r,m in [(.784,.848,'#998f84'),(.807,.812,'#b7ae9d'),(.812,.726,'#6f5d44')]:
            g.rod(m,(x,y,.485),(x,y,z),r,n=26,cap=True)

# Pool-side tree and the leafy edge behind the west return. The entrance and
# steps remain clear. Positions approximate the panorama rather than a census.
def trunks():
    f=Frame(None,DOOR,AXIS)
    yield (*TREE,.244,1.22,.82)
    for x,y,z,a,h in [(-16.94,-11.12,.48,1.47,.88),(-23.02,-16.33,.48,2.17,.95),
                      (-25.52,-31.04,.48,.46,1.08),(-26.8,-39.76,.48,.87,1.01)]:
        yield (*f.p(x,y,z),a,h)
def plant(poses):
    from random import Random
    f=Frame(None,DOOR,AXIS)
    for pos in trunks():
        if not any(hypot(v[0]-pos[0],v[1]-pos[1])<.5 for k,vs in poses.items() if k.startswith('tree_') for v in vs):
            poses.setdefault('tree_camphor_0',[]).append(pos)
    rng=Random(271)
    for x,y,n in [(-10.5,-15.89,22),(-13.65,-17.92,21),(-16.85,-21.47,13)]:
        for j in range(n):
            if rng.random()<.18:continue
            kind=rng.choice(('roadbike','roadbike','roadbike','scooter_gray','scooter_ink','scooter_ivory'))
            p=f.p(x+rng.uniform(-.145,.145),y-.912*j+(.121 if j==0 else 0.)+rng.uniform(-.031,.031),.062)
            a=AXIS+rng.uniform(-.103,.103)+rng.choice((0,pi))
            poses.setdefault(kind,[]).append((*p,a,rng.uniform(.91,1.04)))

def amenities(g,f):
    # The upper part of the pole carries three box lights.
    x,y=-24.25,-24.27
    g.rod('#b8bdba',f.p(x,y,.47),f.p(x,y,10.7),.132,.065,n=12,cap=True)
    g.rod('#a8ada9',f.p(x-.99,y,10.53),f.p(x+.99,y,10.53),.06,n=8,cap=True)
    for u in (-.73,0,.73):
        a=AXIS+.24*u
        g.rod('#848f94',f.p(x+u,y,10.51),f.p(x+u,y,10.83),.056,n=8)
        g.box('#b8bdba',f.p(x+u,y,10.95),(.558,.296,.411),a)
        g.box('#bdc0ba',f.p(x+u,y-.158,10.95),(.458,.035,.331),a)
    for x,y,z,angle,scale in trunks():
        g.rod('#d2c9ba',(x,y,z),(x,y,z+1.03*scale),.244*scale,.221*scale,n=12,cap=True)
    # Thin lines mark bays on the brick surface in the exterior tour.
    for x in (-18.21,-15.29,-12.13,-9.02):
        g.line('#d7c5a0',f.p(x,-21),f.p(x,-34.85),.047,.004,.069)
    for y in (-20.98,-34.86):
        g.line('#d7c5a0',f.p(-18.2,y),f.p(-9.02,y),.057,.004,.069)
    for x in (-3,2.6):
        g.box('#55463f',f.p(x,-16.36,.07),(.62,.37,.008),AXIS)
        for k in range(-4,5):
            g.box('#8d8173',f.p(x+.067*k,-16.36,.076),(.025,.36,.006),AXIS)
