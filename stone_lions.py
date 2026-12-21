"""Paired entrance lions. Local -Y faces the approach. Carving is interpretive,
with the plinth dimensions and siting inherited from the campus models.
"""
from math import cos, sin, pi, tau, sqrt

STONE = '#d7cfc0'
LIGHT = '#e7e0d1'
MANE = '#c8bfae'
SHADE = '#aea593'
GROOVE = '#8a8276'
DEEP = '#5d574f'
SIDES = (-1, 1)


def cross(a, b):
    x, y, z = a
    i, j, k = b
    return y*k-z*j, z*i-x*k, x*j-y*i


def unit(a):
    r = sqrt(sum(x*x for x in a))
    return tuple(x/r for x in a)


def lion(f, x, y, scale=1, base=0, side=None):
    # The raised paw always faces the centre of the entrance.
    hand = -(side if side is not None else (1 if x > 0 else -1))

    small = scale < .6

    def put(m, points, faces):
        f.b.put(m, [f.p(x+scale*u, y+scale*v, base+scale*z) for u,v,z in points], faces)

    def loft(m, rings, cap=True):
        n = len(rings[0])
        faces = [(a+i, a+(i+1)%n, a+(i+1)%n+n, a+i+n)
                 for a in range(0, (len(rings)-1)*n, n) for i in range(n)]
        if cap:
            a = (len(rings)-1)*n
            faces.extend((0,i+1,i) for i in range(1,n-1))
            faces.extend((a,a+i,a+i+1) for i in range(1,n-1))
        put(m, [p for ring in rings for p in ring], faces)

    def form(m, rows, n=12):
        # A stack of elliptical sections (height, centre, transverse and axial radii).
        loft(m, [[(u+w*cos(i*tau/n), v+d*sin(i*tau/n), z) for i in range(n)]
                 for z,u,v,w,d in rows])

    def oval(m, u, v, z, w, d, h, n=8):
        if small:
            n = max(6,n-2)
        count = n//2
        form(m, [(z+h*sin(a),u,v,w*cos(a),d*cos(a))
                 for a in (2.62*(j/count-.5) for j in range(count+1))], n)

    def cord(m, path, n=6):
        # Parallel transport along a tapered ridge, including tight curls.
        if small:
            n = max(4,n-1)
        rings = []
        for i,(u,v,z,r) in enumerate(path):
            p, q = path[max(0,i-1)], path[min(len(path)-1,i+1)]
            axis = unit([q[j]-p[j] for j in range(3)])
            if not i:
                a = (0,0,1) if abs(axis[2]) < .9 else (1,0,0)
            b = unit(cross(axis, a))
            a = cross(b, axis)
            rings.append([tuple(c+r*(cos(t)*s+sin(t)*k) for c,s,k in zip((u,v,z),a,b))
                          for t in (j*tau/n for j in range(n))])
        loft(m, rings)

    # Chamfered square plinth, a recessed waist, and a reverse ogee below the cap.
    def course(m, rows):
        def ring(z,r):
            d = r+.055
            a,b = r-.055,d-.055
            return [(-a,-d,z),(a,-d,z),(r,-b,z),(r,b,z),
                    (a,d,z),(-a,d,z),(-r,b,z),(-r,-b,z)]
        loft(m, [ring(z,r) for z,r in rows])

    course(MANE, [(0,.715),(.14,.715),(.18,.69),(.21,.64),(.26,.635),(.33,.58)])
    course(SHADE, [(.32,.575),(.38,.608),(1.09,.608),(1.15,.57)])
    course(STONE, [(1.12,.574),(1.16,.624),(1.205,.677),(1.24,.68),(1.264,.65)])
    course(LIGHT, [(1.257,.707),(1.285,.73),(1.364,.73),(1.39,.702)])

    # Raised octagonal panels with a lobed, carved blossom and corner scrolls.
    for quarter in range(4):
        a = quarter*pi/2
        def panel(u,d,z):
            return u*cos(a)+d*sin(a), u*sin(a)-d*cos(a), z
        d = .663 if quarter%2 == 0 else .608
        def edge(w,h):
            return [(-w+.088,-h),(w-.088,-h),(w,-h+.088),(w,h-.088),
                    (w-.088,h),(-w+.088,h),(-w,h-.088),(-w,-h+.088)]
        # Local X cross Z points outwards from each face.
        loft(STONE, [[panel(u,d+depth,.734+v) for u,v in edge(w,h)]
                     for depth,w,h in [(-.016,.543,.331),(.03,.5,.29),(.03,.463,.253),(.009,.44,.23)]],
             cap=False)
        loft(MANE, [[panel(u,d+depth,.734+v) for u,v in edge(w,h)]
                    for depth,w,h in [(.005,.447,.238),(.012,.44,.23)]])
        petals = []
        for depth,r,amp in [(.01,.177,.043),(.052,.129,.035),(.069,.057,0),(.087,.032,0)]:
            petals.append([panel((r+amp*cos(8*t))*cos(t), d+depth, .734+(r+amp*cos(8*t))*sin(t))
                           for t in (tau*i/32 for i in range(32))])
        loft(LIGHT, petals)
        for s in SIDES:
            cord(STONE, [(*panel(u*s,d+.021,.734+v),r) for u,v,r in
                         [(.21,-.112,.007),(.312,-.114,.021),(.386,-.046,.03),(.39,.062,.033),
                          (.339,.114,.036),(.276,.093,.035),(.272,.027,.026),(.31,.015,.012)]],5)

    # The haunches slope into the spine. A curled tail hooks across the back.
    form(STONE, [(1.385,0,.26,.385,.331),(1.48,0,.256,.445,.422),(1.76,0,.218,.486,.461),
                 (2,0,.141,.463,.479),(2.24,0,.032,.432,.483),(2.51,0,-.052,.408,.407),
                 (2.67,0,-.064,.352,.316)],16)
    cord(MANE, [(0,.49,1.55,.093),(.214,.611,1.611,.103),(.312,.54,1.79,.098),
                (.311,.49,1.982,.095),(.157,.58,2.075,.096),(-.046,.644,2.039,.102),
                (-.185,.666,1.934,.129),(-.134,.666,1.788,.113),(.028,.675,1.8,.049)],9)

    for s in SIDES:
        oval(STONE,s*.365,.207,1.771,.235,.369,.378,12)
        oval(MANE,s*.39,.046,1.493,.187,.298,.116)
        raised = s == hand
        h = .335 if raised else 0
        form(STONE, [(1.475+h,.294*s,-.419,.122,.141),(1.604+h,.302*s,-.363,.132,.149),
                     (1.824+h*.6,.333*s,-.263,.148,.165),(2.063+h*.36,.32*s,-.178,.187,.213),
                     (2.255,.286*s,-.159,.186,.225),(2.42,.251*s,-.141,.134,.172)])
        oval(STONE,s*.295,-.453,1.516+h,.19,.207,.127,10)
        for j in (-1,0,1):
            v = -.627+.034*abs(j)
            u = s*.295+j*.106
            oval(LIGHT,u,v,1.475+h,.075,.098,.088)
            cord(MANE, [(u,v-.067,1.494+h,.039),(u,v-.095,1.468+h,.033),
                        (u,v-.108,1.419+h,.006)],5)
        # Sweeping shoulder tufts.
        cord(MANE,[(s*.387,-.18,2.373,.085),(s*.489,-.212,2.23,.074),
                   (s*.514,-.176,2.111,.046),(s*.519,-.043,2.048,.008)])

    if hand == -1:
        # Interlaced ribs around the brocade ball.
        oval(MANE,-.3,-.483,1.564,.191,.191,.191,14)
        for a in (0,pi/3,-pi/3):
            cord(LIGHT,[(-.3+.19*cos(t)*cos(a),-.483+.19*sin(t),1.564+.19*cos(t)*sin(a),.014)
                        for t in (tau*i/16 for i in range(17))],5)
        oval(STONE,-.3,-.674,1.564,.048,.032,.048)
    else:
        # A cub on its back, looking up from under the paw.
        oval(MANE,.281,-.449,1.561,.188,.21,.176)
        oval(STONE,.144,-.59,1.56,.148,.132,.147,10)
        for s in SIDES:
            oval(MANE,.144+s*.114,-.597,1.65,.056,.046,.063,6)
            oval(GROOVE,.144+s*.065,-.71,1.605,.022,.015,.019,6)
            oval(STONE,.354+s*.071,-.601,1.566,.047,.066,.088,6)
        oval(LIGHT,.144,-.712,1.541,.093,.055,.048)
        oval(GROOVE,.144,-.759,1.566,.033,.022,.021,6)

    # Beaded collar with a bell resting against the breast.
    cord(SHADE,[(.478*sin(t),-.063-.427*cos(t),2.238+.1*(1-cos(t)),.052)
                for t in (tau*i/20 for i in range(21))])
    for i in range(-4,5):
        a = i*.302
        oval(LIGHT,.48*sin(a),-.072-.464*cos(a),2.218+.118*(1-cos(a)),.047,.045,.049,6)
    cord(MANE,[(0,-.448,2.24,.044),(0,-.537,2.192,.032),(0,-.533,2.153,.032)])
    oval(MANE,0,-.533,2.068,.125,.107,.132,10)
    cord(GROOVE,[(-.11,-.56,2.04,.009),(0,-.646,2.04,.012),(.11,-.56,2.04,.009)])

    # Broad skull, deep jaw opening, rolled lower lip and paired fangs.
    form(STONE, [(2.454,0,-.144,.262,.28),(2.59,0,-.165,.418,.361),
                 (2.8,0,-.188,.49,.425),(3.027,0,-.173,.513,.473),
                 (3.221,0,-.105,.479,.446),(3.371,0,-.053,.342,.352),
                 (3.442,0,-.033,.16,.196)],18)
    oval(DEEP,0,-.581,2.722,.306,.134,.145,14)
    oval(STONE,0,-.517,2.555,.304,.219,.103,12)
    oval(SHADE,0,-.653,2.633,.185,.087,.046)
    cord(LIGHT, [(u,-.746+1.535*u*u,2.586+1.55*u*u,.041) for u in (i*.07 for i in range(-5,6))],8)
    for s in SIDES:
        for i in range(2):
            oval(LIGHT,s*(.036+.072*i),-.717,2.793,.037,.029,.051,6)
        cord(LIGHT,[(s*.194,-.704,2.829,.05),(s*.19,-.734,2.754,.034),
                    (s*.162,-.74,2.685,.007)],8)
        oval(LIGHT,s*.139,-.643,2.868,.194,.138,.102,12)
        # Lip curls and upswept cheeks.
        cord(LIGHT,[(s*.18,-.73,2.882,.048),(s*.282,-.662,2.838,.061),
                    (s*.337,-.572,2.799,.069),(s*.392,-.496,2.852,.073),
                    (s*.388,-.496,2.933,.044),(s*.34,-.563,2.939,.008)],8)
        oval(SHADE,s*.205,-.589,3.046,.143,.076,.124,10)
        oval(LIGHT,s*.202,-.633,3.042,.098,.074,.086,10)
        oval(GROOVE,s*.194,-.698,3.035,.046,.022,.049)
        cord(LIGHT,[(s*.034,-.656,3.086,.048),(s*.139,-.677,3.137,.063),
                    (s*.235,-.625,3.178,.072),(s*.334,-.535,3.19,.07),
                    (s*.397,-.45,3.163,.055),(s*.417,-.405,3.207,.013)],8)
        oval(MANE,s*.485,-.208,3.256,.143,.117,.17,10)
        oval(SHADE,s*.484,-.307,3.265,.095,.046,.102)
        cord(LIGHT,[(s*.376,-.345,3.217,.024),(s*.428,-.33,3.336,.03),
                    (s*.523,-.29,3.385,.038),(s*.601,-.247,3.304,.041),
                    (s*.572,-.282,3.19,.027)])
        for i in range(2):
            u = s*(.049+.107*i)
            cord(MANE,[(u,-.612,2.56,.056),(u*1.16,-.61,2.456,.057),
                       (u*1.3,-.573,2.386+.034*i,.041),(u*1.044,-.538,2.324+.049*i,.009)])
    oval(STONE,0,-.63,3.013,.099,.093,.151,10)
    oval(MANE,0,-.74,2.974,.166,.09,.081,12)
    for s in SIDES:
        oval(DEEP,s*.092,-.807,2.961,.043,.023,.026)

    # Bosses and spiral ridges follow the changing slope of the mane.
    def curl(u,v,z,az,tilt,r):
        out = sin(az)*cos(tilt),-cos(az)*cos(tilt),sin(tilt)
        right = cos(az),sin(az),0
        up = cross(out,right)
        oval(MANE,u,v,z,r,r,r,7)
        path = []
        steps = 10 if small else 13
        for i in range(steps+1):
            t = i/steps
            a = t*2.6*pi-pi/2
            rho = .964-.9*t
            depth = sqrt(1-rho*rho)
            point = [c+r*(rho*(cos(a)*a1+sin(a)*a2)+depth*a3)
                     for c,a1,a2,a3 in zip((u,v,z),right,up,out)]
            path.append((*point,r*(.254-.144*t)))
        cord(STONE,path,5)

    for j,(z,r,w,d,n) in enumerate([(2.515,.139,.406,.363,8),(2.75,.147,.485,.407,9),
                                    (3.005,.144,.498,.442,9),(3.235,.138,.427,.411,7)]):
        for i in range(n):
            a = pi+(i-(n-1)/2)*.556
            curl(w*sin(a),-.113-d*cos(a),z+.038*cos(3*a),a,(j-1)*.28,r)
    for i in range(9):
        a = tau*i/9
        curl(.329*sin(a),-.105-.356*cos(a),3.347-.051*cos(a),a,.83,.131)
    for i in range(3):
        a = i*tau/3
        curl(.131*sin(a),-.087-.133*cos(a),3.431,a,1.28,.125)
