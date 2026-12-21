"""S4 crossings, north to south. X runs along the campus road towards the east.
Axes from the survey, portals and sections estimated from the five reference photos.
The same cross-sections define the pavement, walking surfaces and pier footprints.
"""
from math import cos, sin, pi, ceil, dist
from random import Random
from shapely import Polygon, Point, union_all
from buildings import Frame, Batch, BOX
from environment import Kit
from gateletters12 import row, relief

# Origin, heading, half span along the road, clear half width, approach, headroom.
SECTIONS = [
    ((-298.098,495.551), .358311, 29.6, 6.8, 66, 4.75),
    ((-205.585,269.047), .366910, 15.5, 4.0, 48, 3.65),
    ((-138.924,87.535),  .379200, 14.5, 9.3, 35, 4.36),
    ((-74.781,-89.527),  .324447, 15.6, 8.3, 33, 4.70),
    ((24.592,-356.859),  .275584, 16.6, 5.1, 25, 5.03),
]
NAMES = ['南洋北路通道','思源北路通道','宣怀大道通道','思源南路通道','南洋南路通道']
NEARBY = [[], ['学生中心北侧'], ['子衿街', '学生中心', '子衿街通道'], ['铁生馆南侧'], []]
CONCRETE='#abb2b3'
LIP='#d3d6d2'
DARK='#4c5961'
LIGHT='light:#ffefc8'
WHITE='#f4f2df'
YELLOW='#eebb48'
RED='#ce4036'
METAL='#8798a0'
ASPHALT='road:#55595d'
SIDES=(-1,1)


class Crossing(Frame):
    def __init__(self,number,mesh=None):
        self.n=number
        self.key='s4-'+str(number)
        self.name=NAMES[number-1]
        origin,a,self.h,self.w,self.end,self.clear=SECTIONS[number-1]
        super().__init__(Batch(self.key,mesh),origin,a)
        self.g=Kit()
        # Grade never dips below the surrounding game's zero-height terrain.
        self.profile=[(0,.126),(self.h,.126)]
        if number in (1,2):
            self.profile.append((self.end-15,1.18 if number==1 else .98))
        self.profile.append((self.end,.052))
        self.solids=[]
        self.floor=[]
        self.random=Random(440+number)

    def z(self,x):
        for (u,a),(v,b) in zip(self.profile,self.profile[1:]):
            if abs(x)<=v:
                return a+(b-a)*(abs(x)-u)/(v-u)
        return .052

    def rect(self,x,X,y,Y):
        return [list(self.p(u,v)[:2]) for u,v in [(x,y),(X,y),(X,Y),(x,Y)]]

    def strip(self,m,x,X,y,Y,offset=0,depth=.008,walk=False):
        """Solid strip following all grade breaks. Also used for road paint."""
        lo,hi=sorted((x,X))
        y,Y=sorted((y,Y))
        breaks=sorted({lo,hi,*(s*u for u,_ in self.profile for s in SIDES if lo<s*u<hi)})
        for a,b in zip(breaks,breaks[1:]):
            v=[self.p(u,t,self.z(u)+dz) for dz in (offset-depth,offset)
               for u,t in ((a,y),(b,y),(b,Y),(a,Y))]
            self.b.put(m,v,BOX)
            if walk:
                self.floor.append([self.rect(a,b,y,Y),self.z(a)+offset,self.z(b)+offset])

    def rod(self,m,a,b,r,n=7):
        self.g.rod(m,self.p(*a),self.p(*b),r,n=n,cap=True)

    def barrier(self,x,X,y,width,top,material=CONCRETE):
        self.box(material,(x+X)/2,y,-.05,X-x,width,top+.05)
        self.solids.append(self.rect(x,X,y-width/2,y+width/2))

    def rail(self,x,X,y,high=False):
        foot=.26 if high else .11
        height=1.22 if high else .78
        self.strip('#aeb2b2',x,X,y-.12,y+.12,foot,.32)
        count=ceil((X-x)/(1.8 if high else 2.05))
        for k in range(count+1):
            u=x+(X-x)*k/count
            z=self.z(u)+foot
            self.box(DARK,u,y,z,.095,.115,height-foot+.055)
            if not high:
                self.box(DARK,u,y,z,.26,.25,.14)
                for j in (0,1):
                    self.box(YELLOW,u,y,z+.25+j*.16,.104,.12,.055)
        for h in ([.43,.59,.75,.91,1.07,1.22] if high else [.41,.76]):
            self.strip(METAL if high else LIP,x,X,y-.039,y+.039,h,.062)
        self.solids.append(self.rect(x,X,y-.103,y+.103))

    def bollard(self,x,y):
        z=self.z(x)
        self.post('#42494b',x,y,z,.035,.113,10)
        for j in range(5):
            self.post(RED if j%2==0 else WHITE,x,y,z+.035+j*.161,.161,.065,10)
        self.solids.append(self.rect(x-.06,x+.06,y-.06,y+.06))

    def facade(self,s):
        # Faces look outwards, perpendicular to the corresponding approach.
        a=Frame(self.b,self.p(s*self.h,0),self.a+s*pi/2)
        w=self.w
        outer=w+(.7 if self.n==2 else 4.3)
        z=self.clear
        a.box(CONCRETE,0,0,z,2*w+1.8,.76,6.26-z)
        a.box('#79888f',0,-.395,z+.18,2*w+1.66,.08,.082)
        a.box(LIP,0,-.36,6.08,2*w+1.9,.23,.155)
        # Ribbed acoustic barrier with a translucent glazed belt, double
        # transoms at the split cycle crossing and a lower screen at No. 4.
        height=[5.04,2.78,5.38,3.55,4.73][self.n-1]
        start=6.24
        top=start+height
        glass=start+height*.23
        size=height*(.32 if self.n==1 else .47)
        bays=ceil(2*outer/2.08)
        span=2*outer/bays
        # Use a continuous sill and cap to support the wings of the screen.
        a.box('#8b9ba3',0,0,start,2*outer,.21,height)
        a.box(CONCRETE,0,.25,5.68,2*outer+.08,.92,.58)
        for i in range(bays+1):
            x=-outer+span*i
            a.box('#a6b6bd',x,-.145,start,.115,.19,height)
            a.box('#71818c',x,-.07,start,.183,.31,.235)
            if i==bays:continue
            x+=span/2
            a.panel('glass:#93acb7',x,-.127,glass,span-.125,size)
            if self.n==3:
                # Diagonal bracing behind the two bands of glass.
                dx=(span*.5-.14)*(1 if i%2 else -1)
                self.g.rod('#6e7f85',a.p(x-dx,-.137,glass),a.p(x+dx,-.137,glass+size),.038,n=6)
            if self.n in (3,4):
                a.box(METAL,x,-.152,glass+size*.52,span,.072,.071)
            for level,depth in [(start,glass-start),(glass+size,top-glass-size)]:
                rows=ceil(depth/.36)
                for j in range(rows):
                    a.box('#b5c3c9',x,-.121,level+j*depth/rows,span-.093,.069,depth/rows-.017)
        a.box('#718491',0,0,top,2*outer+.26,.44,.18)
        a.box(LIP,0,0,top+.18,2*outer+.31,.42,.06)
        # Pier caps, pipework and cast joints across the deck.
        for side in SIDES:
            x=side*(w+.25)
            a.box('#b9c1c2',x,-.155,0,.63,.67,z)
            a.box(LIP,x,-.227,z-.45,1.04,.73,.45)
            a.box(METAL,x,-.57,.125,.115,.115,5.91)
            for j in range(1,6):a.box(DARK,x,-.596,j,.152,.132,.037)
            for i in range(1,4):a.panel('#848f93',side*w*i*.25,-.389,z+.28,.018,5.78-z)
        if self.n==3:
            a.box('#8f999c',0,-.51,5.74,2*w+.57,.127,.12)
            for side in SIDES:
                x=side*(w-.47)
                a.box('#c9d3cf',x,-.55,5.74,.102,.119,4.38)
                a.box('#c9d3cf',x*.81,-.55,5.74,w*.365,.139,.108)
        # The raised lettering is only needed for mesh exports, not routing.
        if self.b.out:
            self.inscription(a)

    def inscription(self,a):
        # The six individually mounted letters span about 40% of the
        # Siyuan South portal. Compress spacing on the narrower crossings.
        width=2*self.w+.12
        pitch=1.13 if self.n==1 else min(1.32,(width-1.6)/5)  # clear the arched lamps
        z=5.58
        a.box('#748091',0,-.50,z-.43,width,.25,.90)
        for dz in (-.44,.44):
            a.box('#475464',0,-.63,z+dz,width,.06,.062)
        a.box('#9eabb8',0,-.626,z+.13,width,.008,.045)
        for i in range(-int(self.w/pitch),int(self.w/pitch)+1):
            a.panel('#5c6979',pitch*i,-.632,z-.4,.014,.81)
        # Ink bounds vary slightly around the centre line with the brushwork.
        sizes={'思':(.48,.48),'源':(.49,.56),'南':(.46,.56),'路':(.51,.53),
               '通':(.53,.55),'道':(.51,.54),'洋':(.49,.56),'北':(.51,.51),
               '宣':(.51,.54),'怀':(.50,.52),'大':(.53,.50)}
        boxes=[]
        for i,ch in enumerate(self.name):
            w,h=sizes[ch]
            boxes.append(((i-2.5)*pitch,z-h/2,w,h))
        ink=row(['通道'+ch for ch in self.name],boxes)
        relief(a,ink,-.625,'metal:#ffd176','metal:#744324',.057)

    def shell(self):
        h,w,z=self.h,self.w,self.clear
        self.box('#717c82',0,0,z+.12,2*h,2*w+.9,6.24-z-.12)
        for side in SIDES:
            y=side*(w+.26)
            self.barrier(-h,h,y,.52,z+.21,'#889194')
            self.box('#717e85',0,side*(w-.05),.08,2*h,.11,.34)
            self.box('#b0b6b5',0,side*(w-.06),z-.31,2*h,.17,.28)
            for j in range(1,ceil(2*h/2.4)):
                x=-h+j*2.4
                self.box('#58696e',x,side*(w-.012),.41,.022,.026,z-.74)
            self.facade(side)
        for j in range(ceil(2*w/1.3)):
            dy=2*w/ceil(2*w/1.3)
            self.box('#a8b0ae',0,-w+dy*(j+.5),z,2*h,dy-.058,.22)
        for side in SIDES:
            y=side*w*.62
            self.box('#535e64',0,y,z-.082,2*h,.23,.09)
            for j in range(-3,4):
                self.box(LIGHT,j*4.1,y,z-.124,2.15,.16,.055)

    def approach(self,side,end):
        h,w=self.h,self.w
        length=self.end-h
        y=side*(w+.26)
        if self.n==5:
            # Free-standing banks of overlapping steel louvres.
            self.barrier(*sorted((end*h,end*self.end)),y,.36,1.05)
            for j in range(12):
                self.box('#708088',end*(h+length*.5),y,1+j*.16,length,.27,.145)
                self.box('#afbec2',end*(h+length*.5),y-side*.135,1.12+j*.16,length,.11,.035)
            for j in range(5):
                x=end*(h+j*length/4)
                self.box(DARK,x,y,0,.15,.47,3.08)
                for k in range(4):self.box('#e4b737',x,y-side*.245,.17+.21*k,.16,.045,.105)
            return
        # Tapered retaining walls and wing walls against planted earth.
        reach=length if self.n<=2 else (12 if self.n==3 else 4.5)
        a,b=sorted([end*h,end*(h+reach)])
        self.solids.append(self.rect(a,b,y-.24,y+.24))
        def wall_top(t):
            return (1-t)*(self.clear if self.n>=3 else 3.03)+t*(self.z(h+reach)+.31)
        for offset,depth,color in [(0,0,CONCRETE),(.026,.13,LIP)]:
            verts=[]
            for t in (0,1):
                x=end*(h+t*reach)
                z=wall_top(t)
                verts.extend(self.p(x,y+v,H) for v,H in [
                    (-.25-offset,z if depth else -.05),(.25+offset,z if depth else -.05),
                    (.25+offset,z+depth),(-.25-offset,z+depth)])
            self.b.put(color,verts,BOX if end>0 else [face[::-1] for face in BOX])
        # Sloping soil bank, terminating in the two cast wings.
        outer=w+(3.7 if self.n==4 else 2.42)
        quads=[(h,w+.5,wall_top(0)),(h,outer,5.99),
               (h+reach+2,outer+1.1,.02),(h+reach,w+.5,.03)]
        pts=[self.p(end*x,side*v,z) for x,v,z in quads]
        # Close the bank at the back too, so it is solid from the flyover.
        top=pts[::-1] if side*end>0 else pts
        self.b.put('grass:#63734a',[(x,y,-.06) for x,y,z in top]+top,BOX)
        self.solids.append([p[:2] for p in top])
        if self.n in (1,2):
            for i in range(int(reach/.59)):
                t=(i+.5)*.59/reach
                x=end*(h+reach*t)
                R=self.random.uniform(.36,.66)
                self.g.rod(self.random.choice(['leaf:#516437','leaf:#6b7e49','leaf:#394f31']),
                           self.p(x,y+side*.53,wall_top(t)-.49),self.p(x,y+side*.5,wall_top(t)+R),
                           .71,.32,7,True)

    def nanyang(self):
        # Broad dual access, protected side paths and curved-neck lamps.
        self.strip(YELLOW,-65,65,-.063,.063,.014)
        for s in SIDES:
            self.strip('road:#716d65',-66,66,s*3.22,s*6.8,.09,.154,True)
            self.rail(-52,52,s*3.2,True)
            for end in SIDES:
                for distance in (32,43,54):
                    x=distance*end
                    z=self.z(x)
                    y=3.38*s
                    self.post('#c8d1cd',x,y,z,5.1,.08)
                    for k in range(6):
                        def arc(i):
                            t=pi*i/12
                            return (x,y-s*1.22*(1-cos(t)),z+5.1+sin(t))
                        self.rod(LIP,arc(k),arc(k+1),.057)
                    self.box(LIP,x,y-1.45*s,z+6.04,.24,.83,.095)
                    self.box(LIGHT,x,y-1.45*s,z+6.02,.21,.66,.03)
                for i in range(4):
                    u=end*(57+.59*i)
                    self.strip('#e1d6ae',u,u+.19,-2.98,2.98,.011)


    def north_cycle(self):
        self.strip(YELLOW,-45,45,-.07,.07,.012)
        for s in SIDES:
            self.strip('road:#a45049',-46,46,s*2.58,s*3.94,.011)
            self.strip(WHITE,-46,46,s*2.47,s*2.59,.016)
            self.bollard(-25,s*2.52)
            self.bollard(23,s*2.52)
        for u in range(-37,24,3):self.bollard(u,0)
        for x in (-29,19):
            z=self.z(x)
            self.post('#535457',x,-.94,z,.021,.38,32)
            self.post('#858383',x,-.94,z+.02,.009,.33,32)

    def zijin(self):
        h=self.h
        self.barrier(-h,h,0,2.15,4.47,'#8b9da5')
        self.box(CONCRETE,0,0,3.49,h*2+.29,2.62,.94)
        for s in SIDES:
            self.strip('road:#946961',-34,34,s*6.85,s*9.3,.05,.066,True)
            self.rail(-31,31,s*6.8)
            self.strip(WHITE,-33,33,s*6.45,s*6.55,.013)
            self.strip(YELLOW,-21,21,s*1.52,s*1.63,.014)
            # The rail follows the pier, with a planted island at either nose.
            self.rail(-h,h,s*1.26,True)
            self.bollard(s*29,0)
            for j in (-1,1):self.bollard(s*29,5.35*j)
            for t in range(6):
                u=s*(22+t*.8)
                span=1.41-.21*t
                self.strip(YELLOW,u,u+.16,-span,span,.02)
            self.box(LIP,s*(h+3.13),0,.113,6.26,2.54,.17)
            self.box('grass:#596237',s*(h+3),0,.276,6.19,2.31,.059)
            self.solids.append(self.rect(*sorted((s*h,s*(h+6.26))),-1.27,1.27))
            for _ in range(24):
                x=s*(h+self.random.uniform(.2,5.95))
                y=self.random.uniform(-.94,.94)
                self.g.rod('leaf:#81914a',self.p(x,y,.29),self.p(x,y,self.random.uniform(.5,.78)),.37,.18,6,True)

    def tiesheng(self):
        self.strip(YELLOW,-32.96,32.96,-.066,.066,.014)
        for s in SIDES:
            self.barrier(-self.h,self.h,s*3.92,.58,self.clear+.02)
            self.strip('road:#488687',-32.9,32.9,s*4.21,s*7.03,.02,.08,True)
            self.strip('road:#985b54',-32.9,32.9,s*7.03,s*8.31,.02,.08,True)
            self.strip(WHITE,-32.9,32.9,s*6.96,s*7.06,.034)
            self.strip(LIP,-29,29,s*3.63,s*4.24,.18,.205)
            for end in SIDES:
                for j in range(3):
                    x=end*(17.2+.73*j)
                    self.box('#465249',x,3.93*s,.29,.66,.5,.35)
                    self.box('leaf:#596939',x,3.93*s,.64,.71,.55,.37)
                self.bollard(end*29,6.97*s)
            for y in range(-3,4):
                self.strip(WHITE,27*s,29.45*s,y-.227,y+.227,.015)
            # Forward arrow and stop line, oriented for right-hand traffic.
            u,v=s*22.5,s*1.8
            self.strip(WHITE,26*s,26.31*s,0,3.55*s,.015)
            self.strip(WHITE,u,u+s*1.7,v-.118,v+.118,.015)
            self.b.put(WHITE,[self.p(u,v-.435,.141),self.p(u,v+.435,.141),self.p(u-1.04*s,v,.141)],
                       [(0,1,2) if s==1 else (0,2,1)])

    def south(self):
        for s in SIDES:
            self.strip(WHITE,-24.8,24.8,s*3.3,s*3.39,.016)
            self.strip('road:#858786',-24.8,24.8,s*3.39,s*5.1,.017,.06,True)
            for end in SIDES:
                # Taper from the kerbs of Nanyang South Road to the wider deck.
                x=end*self.end
                edge=[(x,s*3.04,.052),(x+end*5,s*3.04,.027),(x,s*5.1,.069)]
                self.b.put('road:#858786',[self.p(*p) for p in edge],
                           [(0,1,2) if s*end>0 else (0,2,1)])
        for j in range(-3,4):
            self.box('#727c81',j*4.5,0,self.clear-.08,.42,2*self.w,.28)

    def build(self):
        self.strip(ASPHALT,-self.end,self.end,-self.w,self.w,0,1.25,True)
        self.shell()
        for s in SIDES:
            for end in SIDES:self.approach(s,end)
        (self.nanyang,self.north_cycle,self.zijin,self.tiesheng,self.south)[self.n-1]()
        if self.b.out:
            self.g.flush(self.key,self.b.out)
            self.b.flush()
        return self


CROSSINGS=[Crossing(i) for i in range(1,6)]
# Keep generated highway columns, generic kerbs and randomly placed scenery
# outside the underpass footprint. No change to the seeded layout elsewhere.
CLEAR=union_all([Polygon(c.rect(-c.end,c.end,-c.w-.65,c.w+.65)) for c in CROSSINGS])


def clear(poses):
    crowns=CLEAR.buffer(3.6)
    for key,items in poses.items():
        limit=crowns if 'tree_' in key or key=='course_camphor' else CLEAR
        items[:]=[row for row in items if not limit.contains(Point(*row[:2]))]


def plant(poses):
    # Small groups beyond the retaining walls. Keep crowns clear of lights.
    for c in CROSSINGS:
        for end in SIDES:
            for s in SIDES:
                for j in range(2 if c.n in (2,5) else 1):
                    x=end*(c.h+4.2+6.8*j)
                    y=s*(c.w+4.24+1.36*j)
                    X,Y=c.p(x,y)[:2]
                    if any(key.startswith('tree_') and any(dist(p[:2],(X,Y))<4.5 for p in rows)
                           for key,rows in poses.items()):continue
                    poses['tree_camphor_near'].append((round(X,4),round(Y,4),-.035,1.27*s+j,.91+.115*j))


def generate(mesh):
    for i in range(1,6):
        Crossing(i,mesh).build()


def attach(data):
    """Add exact walk footprints and split slow-traffic routes around medians."""
    data['underpassFloors']=[]
    roads={r['id']:r for r in data['roads']}
    # The old No. 3 and both approaches were closed in the original survey.
    for key in ('w1383480456','w415101555','w1383480455'):
        roads[key]['tags']['access']='yes'
    for i in range(1,len(NAMES)+1):
        c=Crossing(i).build()
        data['site10Solids'].extend(c.solids)
        data['underpassFloors'].extend(c.floor)
        def point(x,y=0):
            return [round(p,3) for p in c.p(x,y)[:2]]
        if i in (2,3):
            if i==2:
                road=roads['w539787372']
                west,east=road['points']
                offset=1.28
                run=39
                stop=24
            else:
                # Shift the fork onto the approaches so no leg goes through
                # the centre pier, the noses of the island or the bollards.
                road=roads['w1383480469']
                west=roads['w1383480468']['points'][0]=point(-35)
                east=roads['w1383480467']['points'][-1]=point(35)
                offset=3.84
                run=stop=28
            road['width']=2.49 if i==2 else 5.1
            for side in SIDES:
                route=[west,point(-run,side*offset),point(0,side*offset),point(stop,side*offset),east]
                if side==-1:road['points']=route
                else:data['roads'].append(dict(road,id=c.key+'-north',points=route))
        aliases=[f'S4 {i} 号通道',f'{i}号桥洞',f'{"一二三四五"[i-1]}号通道',
                 f'{"一二三四五"[i-1]}号桥洞','桥洞','下穿','沪金高速',*NEARBY[i-1]]
        x,y=[(-55,-.29),(-36,-.68),(-38,-2.62),(-37,-.25),(-35,-.23)][i-1]
        data['pois'].append(dict(id=c.key,name=c.name,aliases=aliases,kind='underpass',
                                 positionEstimated=True,points=[point(0)],walkDoor=point(x,y)))
        data['views10'][c.key]=dict(place=c.key,title=c.name,group='桥洞',
                                    pose=[*point(x,y),pi/2-c.a-(.066 if i==3 else 0),[.071,.052,.129,.111,.139][i-1],[.72,.65,.75,.77,.81][i-1]])
    for road in data['roads']:
        if road['id'] in ('w1383480467','w1383480468','w1383480469','w539787372','s4-2-north','s4-3-north'):
            road['length']=round(sum(dist(a,b) for a,b in zip(road['points'],road['points'][1:])),3)
