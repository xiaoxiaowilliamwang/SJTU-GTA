"""Unbranded, procedural vehicles for the Minhang surface lots.

The origin is on the ground, midway between the bumpers. Local +X points
forward, Y to the driver's left, Z up. Body and window profiles are shared
between the interactive high and low meshes. No registration or owner data.
"""
from dataclasses import dataclass
from functools import lru_cache
from math import cos, pi, sin, sqrt, tau

from environment import Kit

# Glass uses a dedicated tint to keep the campus window light shader off.
GLASS = 'autoglass:#2e404b'
RUBBER = '#1b2024'
SEAL = '#171c20'
TREAD = '#282b2f'
ALLOY = 'metal:#b8c0c1'
CHROME = 'metal:#d4d8d7'
VENT = '#31383c'
WELL = '#101418'
RED = '#8d1b22'
LENS = '#b5cad0'
PLATE = '#21568b'
GREEN = '#73c69b'

@dataclass(frozen=True)
class Profile:
    # Half-length, half-width, height and rolling radius in metres.
    L: float
    W: float
    H: float
    R: float
    rear: float
    front: float
    # X of the glass at belt level and at the roof, back to front.
    base: tuple
    top: tuple
    # Z of the back and front beltline, rear deck and front lip.
    deck: tuple
    rails: bool = False
    flat_nose: bool = False

PROFILES = {
    'sedan': Profile(2.337,.906,1.454,.320, -1.364,1.363,
                     (-1.869,1.256),(-1.057,.429),(.949,.853,.882,.681)),
    'utility': Profile(2.245,.918,1.664,.348, -1.305,1.360,
                       (-2.121,1.269),(-1.826,.530),(1.030,.937,.992,.787),True),
    'compact': Profile(2.064,.878,1.504,.307, -1.287,1.245,
                       (-1.938,1.232),(-1.511,.422),(.975,.893,.924,.718)),
    # Short hatchbacks at the edge of Mulan's forecourt. They fit between
    # the north wing wall and the retained service lane without narrowing it.
    'city': Profile(1.854,.837,1.507,.288, -1.148,1.168,
                    (-1.734,1.163),(-1.347,.408),(.989,.883,.939,.714)),
    'saloon': Profile(2.388,.926,1.482,.331, -1.404,1.416,
                      (-2.104,1.393),(-1.051,.344),(1.002,.874,.915,.688),False,True),
    # Short two-seat cars in the library's double-depth parking bays.
    'mini': Profile(1.197,.783,1.538,.269, -.774,.749,
                    (-1.072,.976),(-.967,.446),(.941,.876,.904,.767),False,True),
}

PAINTS = {
    'white':'#e8e9e6', 'pearl':'#d9dedc', 'silver':'#a3abb1',
    'slate':'#565f69','ink':'#282e37','blue':'#274e93','red':'#883039',
    'lemon':'#dec539','sky':'#559fc2','sand':'#cd9565',
}

# Each code is explicitly attached to a painted space in parking12.py.
FLEET = {
    'w':('sedan','white'), 'd':('sedan','ink'), 's':('sedan','silver'),
    'b':('sedan','blue'), 'u':('utility','pearl'), 'g':('utility','slate'),
    'h':('compact','silver'), 'r':('compact','red'),
    'e':('saloon','white'), 'k':('city','ink'), 'j':('city','white'),
    'y':('mini','lemon'), 'c':('mini','sky'), 'm':('mini','sand'),
    'v':('mini','red'), 'n':('mini','slate'),
}
PREFIX = 'park12_'


def name(code):
    return PREFIX + '_'.join(FLEET[code])


def profile(instance):
    return PROFILES[instance.removeprefix(PREFIX).split('_')[0]]


def _lerp(a,b,u):
    return a + (b-a)*u


def _shade(col,value):
    return '#' + ''.join('%02x'%min(255,round(int(col[i:i+2],16)*value)) for i in (1,3,5))


def _patch(g,mat,pts,reverse=False):
    """One convex patch. Reverse winding on the reflected half."""
    g.add(mat,pts,[tuple(range(len(pts)-1,-1,-1) if reverse else range(len(pts)))])


def _grid(g,us,vs,xyz,colour,reverse=False):
    """A sampled, indexed rectangular surface with outward-facing normals."""
    nu=len(us)
    points=[xyz(u,v) for v in vs for u in us]
    parts={}
    for j in range(len(vs)-1):
        for i in range(nu-1):
            k=j*nu+i
            m=colour((us[i]+us[i+1])*.5,(vs[j]+vs[j+1])*.5)
            face=(k,k+1,k+1+nu,k+nu)
            parts.setdefault(m,[]).append(face[::-1] if reverse else face)
    for m,fs in parts.items():
        g.add(m,points,fs)


def _wheel(g,p,x,s,low):
    # Radial sections around a hub. The tyre shoulder and sidewall slope
    # inward at the contact patch; a separate recessed brake disc is visible
    # between the alloy spokes.
    n=10 if low else 20 if p.R<.31 else 24
    R=p.R
    edge=p.W-(.024 if p.R>.29 else .037)
    breadth=R*.616
    hub=R*(.614 if p.rails else .637)
    def q(i,r,y):
        a=tau*i/n
        return x+r*sin(a),s*y,R+r*cos(a)
    def ring(mat,r1,y1,r2,y2):
        pts=[q(i,r,y) for r,y in ((r1,y1),(r2,y2)) for i in range(n)]
        fs=[]
        for i in range(n):
            j=(i+1)%n
            f=(i,j,j+n,i+n)
            fs.append(f if s>0 else f[::-1])
        g.add(mat,pts,fs)
    def disc(mat,r,y,outside=True):
        pts=[q(i,r,y) for i in range(n)]+[(x,s*y,R)]
        fs=[]
        for i in range(n):
            f=(n,i,(i+1)%n)
            fs.append(f if (s>0)==outside else f[::-1])
        g.add(mat,pts,fs)
    disc(WELL,R,edge-breadth,False)
    if low:
        ring(RUBBER,R,edge-breadth,R,edge)
        ring(TREAD,R,edge,hub,edge)
        disc('#899196',hub,edge)
        return
    ring(RUBBER,R,edge-breadth,R,edge-.034)
    ring(TREAD,R,edge-.034,R*.968,edge-.012)
    ring(RUBBER,R*.968,edge-.012,R*.887,edge)
    ring('#222629',R*.887,edge,R*.786,edge+.001)
    ring(RUBBER,R*.786,edge+.001,hub,edge-.006)
    ring(ALLOY,hub,edge-.006,hub-.012,edge+.001)
    ring('#778084',hub-.012,edge+.001,hub-.016,edge-.022)
    disc(VENT,hub-.016,edge-.022)
    ring('#566065',hub*.75,edge-.018,hub*.38,edge-.018)
    arms=5 if p.R<.325 else 6
    for i in range(arms):
        a=n*i/arms
        for side in (-1,1):
            # Paired spoke fans. The thin edge turns away into shadow.
            k=a+side*.43
            A=q(a-.38,hub*.20,edge+.001)
            B=q(a+.38,hub*.20,edge+.001)
            C=q(k+.244,hub-.01,edge+.002)
            D=q(k-.244,hub-.01,edge+.002)
            _patch(g,ALLOY,[A,D,C,B],s<0)
            E=q(k+.244,hub-.01,edge-.021)
            _patch(g,'#68737a',[B,C,E],s<0)
    disc(CHROME,hub*.243,edge+.003)
    disc('#5a6269',hub*.156,edge+.005)


class _Body:
    def __init__(self,g,p,col,low):
        self.g=g
        self.p=p
        self.col=col
        self.low=low
        self.small=p.L<1.5
        self.skirt='#353c40' if p.rails or self.small else _shade(col,.78)
        self.trim='#6b7275' if self.small else _shade(col,.54)
        self.bottom=.191 if p.rails else .157
        self.lip=.193 if self.small else .238

    def w(self,x):
        # Bumpers have rounded plan corners. Position is analytic, so
        # lamps and character lines can follow the same plan curvature.
        p=self.p
        e=max(0,1-(p.L-abs(x))/self.lip)
        return p.W-.026*(x/p.L)**2-self.lip*(1-sqrt(max(0,1-e*e)))

    def z(self,x):
        p=self.p
        rear,front,toe,nose=p.deck
        a,b=p.base
        if x<a:return _lerp(rear,toe,((a-x)/(p.L+a))**2)
        if x>b:return _lerp(front,nose,((x-b)/(p.L-b))**1.65)
        return _lerp(rear,front,(x-a)/(b-a))

    def _sections(self):
        p=self.p
        xs={-p.L,p.L,*p.base}
        for s in (-1,1):
            for f in ((.28,1.) if self.low else (.057,.219,.48,1.)):
                xs.add(s*(p.L-self.lip*f))
        self.rad=p.R+.038
        self.stops=[]
        for xc in (p.rear,p.front):
            n=4 if self.low else 12
            for j in range(n+1):
                xs.add(xc-self.rad*cos(j*pi/n))
            for s in (-1,1):
                u=xc+s*(self.rad+.026)
                if abs(u)<p.L:xs.add(u)
            self.stops.append(xc)
        return sorted(xs)

    def _arch(self,x):
        p=self.p
        dx=min(abs(x-t) for t in self.stops)
        if dx<=self.rad+1e-7:
            return p.R+sqrt(max(0,self.rad**2-dx**2))
        return self.bottom+.049*max(0,1-(p.L-abs(x))/.56)

    def _column(self,s,x):
        w=self.w(x)
        bottom=self._arch(x); shoulder=self.z(x)
        # As each arch rises the rocker rolls into a flared wheel lip.
        k=max(0,min(1,(bottom-self.bottom-.036)/.102))
        belt=shoulder-.078
        if self.low:
            return [(x,s*(w-.03),bottom),(x,s*w,shoulder-.065),
                    (x,s*(w-.064),shoulder+.021),(x,0,shoulder+.058)]
        return [(x,s*(w-.050+.031*k),bottom),
                (x,s*(w-.018+.016*k),bottom+.026),
                (x,s*(w-.011+.014*k),_lerp(bottom+.026,belt,.32)),
                (x,s*w,belt),
                (x,s*(w-.011),shoulder-.025),
                (x,s*(w-.064),shoulder+.021),
                (x,s*(w-.201),shoulder+.040),
                (x,0,shoulder+.058)]

    def body(self):
        p=self.p
        g=self.g
        xs=self._sections()
        for s in (-1,1):
            slices=[self._column(s,x) for x in xs]
            for a,b in zip(slices,slices[1:]):
                # Side and hood share the last three points of each slice.
                for j in range(len(a)-1):
                    mat=self.col if j or self.low else self.skirt
                    _patch(g,mat,[a[j],a[j+1],b[j+1],b[j]],s<0)
                # Dark, inset backing and inner wheel-arch return.
                def inner(v):
                    return v[0],s*(self.w(v[0])-.266),v[2]-.008
                def floor(v):
                    z=self.bottom-.027+.064*max(0.,1-(p.L-abs(v[0]))/.25)
                    return v[0],s*(self.w(v[0])-.266),z
                A=a[0];B=b[0]
                _patch(g,WELL,[A,B,inner(B),inner(A)],s<0)
                _patch(g,WELL,[inner(A),inner(B),floor(B),floor(A)],s<0)
                if self.low:continue
                if max(A[2],B[2])>self.bottom+.064:
                    edge=VENT if p.rails else self.trim
                    g.rod(edge,A,B,.012,n=4)
            for e,F in ((-1,slices[0]),(1,slices[-1])):
                # End cap shares the exact side silhouette. No recessed
                # rectangles behind the corner lamps or overlapping faces.
                x=e*p.L
                centre=(x,0,.416)
                edge=s*(self.w(x)-.266)
                border=[(x,0,F[0][2]),(x,edge,F[0][2]-.008),
                        *F]
                for k,(a,b) in enumerate(zip(border,border[1:])):
                    _patch(g,self.col,[centre,a,b],e*s<0)
            for x in self.stops:_wheel(g,p,x,s,self.low)
        g.box(WELL,(0,0,self.bottom-.035),(2*p.L-.52,2*p.W-.552,.027))
        for e in (-1,1):
            x=e*p.L
            z=self.bottom+.049
            w=self.w(x)-.026
            x2=e*(p.L-.286)
            y=p.W-.253
            z2=self.bottom-.038
            _patch(g,VENT,[(x,-w,z),(x,w,z),(x2,y,z2),(x2,-y,z2)],e>0)

    def _frame(self,u,v):
        """Sample a windscreen pillar or a point between the pillars."""
        p=self.p
        a,b=p.base
        c,d=p.top
        z0=_lerp(p.deck[0],p.deck[1],u)+.021
        rearward=.026 if self.small or p.rails else .066
        x0=_lerp(a,b,u)
        x1=_lerp(c,d,u)
        x=_lerp(x0,x1,v)+_lerp(-rearward,.099,u)*sin(pi*v)
        # A very slight shoulder bevel; the roof is narrower than the sill.
        w0=_lerp(self.w(a),self.w(b),u)-.064
        w1=p.W-(.178 if self.small else .207)+.038*sin(u*pi)
        y=_lerp(w0,w1,v)+.024*sin(pi*v)
        z=_lerp(z0,p.H-.086+.037*sin(pi*u),v)
        return x,y,z

    def _screen(self,q,t,e):
        # q varies from -1..1, t runs from scuttle to roof.
        x,y,z=self._frame((e+1)/2,t)
        dome=1-q*q
        z+=dome*_lerp(.048,.045,t)
        # The bow is greatest at the base of the windscreen.
        bow=.060 if self.small or (self.p.rails and e<0) else .109
        return x+e*dome*_lerp(bow,.043,t),q*y,z

    def cabin(self):
        g,p,low=self.g,self.p,self.low
        # Window above each door. The two-seat body has no B pillar.
        us=[0,.205,.87,1] if low else ([0,.151,.206,.42,.68,.83,.89,1] if self.small
            else [0,.104,.134,.244,.46,.480,.533,.76,.885,.913,1])
        vs=[0,1] if low else [0,.039,.069,.46,.82,.9,.939,1]
        def window(u,v):
            if low:return self.col if (u<.201 or u>.87) else GLASS
            if v<.04:return ALLOY
            pillar=(not self.small and .46<u<.533)
            frac=.151 if self.small else .104
            if u<frac or u>(.89 if self.small else .913) or v>.94:return self.col
            if pillar or v<.069 or v>.9 or u<frac+.025 or u>(.83 if self.small else .885):
                return SEAL
            return GLASS
        for s in (-1,1):
            def side(u,v):
                x,w,z=self._frame(u,v)
                return x,w*s,z
            _grid(g,us,vs,side,window,s>0)
        # A gently cambered roof with side gutters. Its perimeter is sampled
        # directly from the glass frame, including the slight front bow.
        ws=[-1,0,1] if low else [-1,-.953,-.9,-.56,0,.56,.9,.953,1]
        def roof(u,q):
            x,w,z=self._frame(u,1)
            dome=1-q*q
            return x+_lerp(-.043,.043,u)*dome,w*q,z+dome*(.045+.004*sin(pi*u))
        _grid(g,us,ws,roof,lambda u,q:self.col)
        if not low:
            for s in (-1,1):
                points=[roof(u,s*.953) for u in us]
                for A,B in zip(points,points[1:]):g.rod(self.trim,A,B,.006,n=4)
                if p.rails:
                    # Roof rails follow the side curvature and leave daylight
                    # between the rail and the roof, except at the supports.
                    pts=[]
                    for i in range(7):
                        x,y,z=roof(.04+.92*i/6,s*.864)
                        pts.append((x,y,z+(.06 if 0<i<6 else .036)))
                        if i in (0,3,6):
                            g.rod(VENT,(x,y,z-.012),pts[-1],.032,.017,n=6)
                    for A,B in zip(pts,pts[1:]):g.rod(ALLOY,A,B,.015,n=6)
        for e in (-1,1):
            def screen(q,t):
                return self._screen(q,t,e)
            def shade(q,t):
                if low:return GLASS
                if abs(q)>.953:return self.col
                return SEAL if abs(q)>.9 or t<.069 or t>.94 else GLASS
            _grid(g,ws,vs,screen,shade,e<0)
            # Seal the swept base of the glass to the curved bonnet/boot.
            for a,b in zip(ws,ws[1:]):
                A,B=screen(a,0),screen(b,0)
                # A small overlap under the sheet metal is intentional.
                _patch(g,self.col,[(A[0],A[1],A[2]-.070),(B[0],B[1],B[2]-.070),B,A],e<0)
            if low:continue
            if e>0 or self.small or p.rails:
                blades=[(-.78,-.061),(-.146,.72)] if e>0 else [(-.396,.37)]
                for a,b in blades:
                    path=[]
                    for j in range(5):
                        q=_lerp(a,b,j/4)
                        x,y,z=screen(q,.076+.038*j/4)
                        path.append((x+.012*e,y,z+.013))
                    for A,B in zip(path,path[1:]):g.rod(VENT,A,B,.009,n=4)

    def _edge(self,x,z,s):
        # Evaluate the side skin at a selected height for the door shut lines.
        profile=self._column(1,x)
        for a,b in zip(profile,profile[1:]):
            if a[2]<=z<=b[2]:
                return x,s*(_lerp(a[1],b[1],(z-a[2])/(b[2]-a[2]))+.0037),z
        return x,s*(profile[0 if z<profile[0][2] else -2][1]+.0015),z

    def details(self):
        if self.low:return
        p=self.p
        g=self.g
        a,b=p.base
        for s in (-1,1):
            # Small mirror with a narrow pivot at the bottom of the A pillar.
            x,_,z=self._frame(.89,.125)
            W=p.W
            g.rod(VENT,(x+.061,s*(W-.121),z-.056),(x,s*(W+.068),z+.018),.031,.021,n=6)
            pts=[(x+.046,s*(W+.024),z-.014),(x+.079,s*(W+.133),z-.012),
                 (x+.026,s*(W+.169),z+.009),(x-.043,s*(W+.164),z+.013),
                 (x-.052,s*(W+.031),z-.014)]
            upper=[(X-.009,Y,Z+.080) for X,Y,Z in pts]
            for k,j in enumerate([1,2,3,4,0]):
                _patch(g,'#889ea7' if k==3 else self.col,[pts[k],pts[j],upper[j],upper[k]],s<0)
            _patch(g,self.col,upper,s<0)
            _patch(g,SEAL,pts,s>0)
            # Each door is split into a top, shoulder, middle and rocker
            # portion. Its rear cut-out follows the actual wheel arch.
            xc=_lerp(a,b,.49)
            left=p.rear+self.rad+.071
            right=p.front-self.rad-.052
            top= a+(.17 if self.small else (b-a)*.136)
            doors=[(top,left),(b-.174,right)]
            if not self.small:doors.insert(1,(xc,xc-.07))
            for i,(xt,xf) in enumerate(doors):
                ztop=self.z(xt)+.021
                zmid=self.z(xt)-.081
                zbot=self.bottom+.028
                path=[self._edge(xt,ztop,s),self._edge(xt,self.z(xt)-.025,s),
                      self._edge(xt,zmid,s)]
                for j in range(1,7):
                    v=j/6
                    x=_lerp(xt,xf,v**.74)
                    z=_lerp(zmid,zbot,v)
                    if i==0 and z<=p.R+self.rad+.033:
                        dx=sqrt(max(0,(self.rad+.037)**2-max(0,z-p.R)**2))
                        x=max(p.rear+dx,x)
                    if i==len(doors)-1 and z<=p.R+self.rad+.033:
                        dx=sqrt(max(0,(self.rad+.035)**2-max(0,z-p.R)**2))
                        x=min(p.front-dx,x)
                    path.append(self._edge(x,z,s))
                for A,B in zip(path,path[1:]):g.rod(self.trim,A,B,.005,n=4)
                if i+1<len(doors):
                    x=xt+.193
                    z=self.z(x)-.118
                    y=self._edge(x,z,s)[1]
                    g.box(self.trim,(x,y,z-.012),(.17,.018,.028))
                    g.rod(ALLOY,(x-.069,y+s*.017,z),(x+.069,y+s*.017,z),.014,n=6,cap=True)
            # Sill brightwork and a fine shut line on the bonnet.
            g.rod(ALLOY if p.rails else self.trim,
                  (left,s*(p.W-.018),self.bottom+.05),
                  (right,s*(p.W-.018),self.bottom+.05),.009,n=4)
            pts=[]
            for j in range(7):
                x=_lerp(b+.03,p.L-.125,j/6)
                pts.append((x,s*(self.w(x)-.20),self.z(x)+.041))
            for A,B in zip(pts,pts[1:]):g.rod(self.trim,A,B,.004,n=4)

    def fascia(self):
        g,p=self.g,self.p
        def panel(mat,e,y0,y1,z0,z1,xoff=.007):
            x=e*(p.L+xoff)
            _patch(g,mat,[(x,-y0,z0),(x,y0,z0),(x,y1,z1),(x,-y1,z1)],e<0)
        # Integrated grille and intake. EVs have a closed upper nose.
        z0=self.bottom+.104
        e_trim=.025 if self.small else 0
        top=p.deck[-1]
        panel(SEAL,1,.402,.440,z0,z0+.132)
        if not p.flat_nose:panel(VENT,1,.283,.381,top-.214,top-.060)
        if not self.low:
            for j in range(3):
                z=z0+.020+j*.045
                panel(VENT,1,.403,.403,z,z+.012,.010)
            if not p.flat_nose:
                for j in range(2):
                    z=top-.175+j*.063
                    panel('#879396',1,.298+j*.04,.310+j*.04,z,z+.015,.011)
                panel(CHROME,1,.352,.386,top-.070,top-.056,.011)
        # Bumpers are swept metal, not flat rectangular bars. Each light
        # follows the same plan radius as the body, with a dark inset edge.
        for e in (1,-1):
            h=(top-.074 if e>0 else p.deck[2]-.115)
            inner=(.321 if p.flat_nose else .365) if e>0 else .337
            for s in (-1,1):
                corner=self.w(p.L)
                def lamp(f,t):
                    u=max(0.,(f-.43)/.57)
                    a=u*pi*.5
                    radius=self.lip+.008
                    x=p.L-self.lip+radius*cos(a)
                    w=_lerp(inner,corner,min(f/.43,1.))+radius*sin(a)
                    z=h+.057*f+(.067 if e>0 else .083)*(2*t-1)*(1.04-f*.40)
                    return e*x,s*w,z
                def shade(f,t):
                    if self.low:return LENS if e>0 else RED
                    if f<.06 or f>.94 or t<.16 or t>.86:return SEAL if e>0 else '#67151b'
                    if e>0:
                        if f>.86:return '#d29a52'
                        if t>.71:return '#e6efeb'
                        return LENS if f<.70 else '#8f9fa3'
                    if t<.39 and f<.57:return '#d3d3c9'
                    return '#c23a38' if t>.71 else RED
                us=[0,.43,1] if self.low else [0,.06,.43,.59,.72,.86,.94,1]
                vs=[0,1] if self.low else [0,.16,.39,.71,.86,1]
                _grid(g,us,vs,lamp,shade,e*s<0)
                if self.low:continue
                if e<0:
                    for f in (.44,.59,.72):
                        A=lamp(f,0);B=lamp(f+.136,0)
                        g.rod(RED,(A[0],A[1],z0+.033),(B[0],B[1],z0+.046),.014,n=5)
                else:
                    x=p.L+.010
                    # Matte corner inlet below each headlight.
                    y0,y1=.46,corner-.008
                    if y1>y0+.03:
                        _patch(g,VENT,[(x,s*y0,z0),(x,s*y1,z0+.016),
                                       (x,s*y1,z0+.10),(x,s*(y0+.044),z0+.11)],s<0)
            z=(top-.227 if e>0 else p.deck[2]-.292)+e_trim
            panel(VENT,e,.248,.256,z-.094,z+.094,.013)
            panel(CHROME,e,.224,.224,z-.073,z+.073,.016)
            # Blank plates: only a colour field inside the bumper recess.
            panel(GREEN if p.flat_nose else PLATE,e,.216,.216,z-.067,z+.067,.019)
            if e<0 and not self.low:
                panel(self.trim,e,.416,.421,z+.109,z+.123,.006)
                panel(ALLOY,e,.416,.421,z+.115,z+.123,.009)

    def assemble(self):
        upper=self.col
        if self.small:self.col='#922c33' if upper==PAINTS['red'] else '#edf0ed'
        lower=self.col
        self.body()
        self.col='#eef1ee' if self.small and upper==PAINTS['red'] else upper
        self.cabin()
        self.col=lower
        self.details()
        self.fascia()
        return self.g.parts()


def model(code,low=False):
    style,tint=FLEET[code]
    p=PROFILES[style]
    col=PAINTS[tint]
    parts=_Body(Kit(),p,col,low).assemble()
    paint={col,'#922c33','#edf0ed','#eef1ee'}
    return [('paint:'+m if m in paint else m,v,f) for m,v,f in parts]


@lru_cache(maxsize=None)
def footprint(name):
    # Wing mirrors and bumper corners are part of the pedestrian collision
    # profile. The inset middle section matters in the narrower tandem bays.
    p=profile(name)
    body=_Body(None,p,'#ffffff',False)
    front=body._frame(.89,.125)[0]
    side=[(-p.L-.026,body.w(-p.L)+.033)]
    for i in (1,2,3):
        t=i*pi/8
        x=p.L-body.lip*(1-cos(t))
        side.append((-x-.028,body.w(x)+.028))
    side.extend([(-p.L+body.lip,p.W+.034),(-.1,p.W+.034),(front-.083,p.W+.034),
                 (front-.067,p.W+.174),(front+.081,p.W+.174),
                 (front+.087,p.W+.012),(p.L-body.lip,p.W+.012)])
    side.extend([(-x,y) for x,y in reversed(side[:4])])
    return tuple(side+[(x,-y) for x,y in reversed(side)])
