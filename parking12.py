"""Surface parking reconstructed from SJTU map aerials and local OSM outlines.

All distances are ENU metres. A row is indexed from its first boundary along
the strip, not along the main road. Empty bays and entrances are authored.
This deliberately never fills an unknown area at a random occupancy rate.
"""
from dataclasses import dataclass
from functools import lru_cache
from math import cos, sin, pi, tau
from pathlib import Path
from random import Random
import json
import shapely as S
from shapely import LineString, Polygon, Point, STRtree

import cars12
from environment import Kit, shape

ROOT = Path(__file__).resolve().parent
GATE = ('w154261917', 'w154262236', 'w154262275')
GATE_XY = (-360.988,-571.699)
GATE_ANGLE = .355
GATE_Z = .136
PAVING = -.007
WHITE = '#dedbd1'
YELLOW = '#dac388'


@dataclass(frozen=True)
class Row:
    # Origin at the centre-depth point on the first transverse line.
    x: float
    y: float
    angle: float
    pitch: float
    depth: float
    side: int
    bays: tuple
    # A double bank uses the centre line as the back of both rows.
    through: bool = False
    sweep: float = 0

    def bearing(self,u):
        return self.angle+u*self.sweep/(len(self.bays)*self.pitch)

    def xy(self,u,v=0):
        if self.sweep:
            t=self.bearing(u)
            R=len(self.bays)*self.pitch/self.sweep
            return (self.x+R*(sin(t)-sin(self.angle))-v*sin(t),
                    self.y-R*(cos(t)-cos(self.angle))+v*cos(t))
        a=self.angle
        return self.x+u*cos(a)-v*sin(a),self.y+u*sin(a)+v*cos(a)

    def paint(self,ink):
        # '-' is an unpainted break, '.' a painted empty bay. The through
        # strips have a line up the centre between their two banks of cars.
        a=self.depth*.5
        for i,b in enumerate(self.bays):
            if b=='-':continue
            u=i*self.pitch
            v=0 if self.through else -self.side*a
            lo=0 if self.through and b.startswith('-') else -a
            hi=0 if self.through and b.endswith('-') else a
            for t in (u,u+self.pitch):
                ink.line(*self.xy(t,lo),*self.xy(t,hi))
            ink.line(*self.xy(u,v),*self.xy(u+self.pitch,v))

    def surface(self,i=0,j=None):
        if j is None:j=len(self.bays)
        a=self.depth*.5
        return Polygon([self.xy(k*self.pitch,-a) for k in range(i,j+1)]+
                       [self.xy(k*self.pitch,a) for k in range(j,i-1,-1)])

    def vehicles(self,rng):
        # A single letter denotes one bay. A two-letter token describes
        # two short vehicles in tandem, or two cars across a double bank.
        # Uppercase reverses the heading. No generated or guessed plates.
        for i,token in enumerate(self.bays):
            for lane,code in enumerate(token):
                if code in '.-':continue
                direction=self.side
                if self.through:direction=-1 if lane==0 else 1
                if code.isupper():direction*=-1
                nick=code.lower()
                asset=cars12.name(nick)
                p=cars12.profile(asset)
                half=self.depth*.5/len(token)
                limit=min(1.008,(half-.077)/(p.L+.024))
                if limit<(.882 if p.L<1.5 else .908):continue
                # Mild offsets only, always confined to the painted space.
                sc=min(limit,rng.uniform(.978,1.004))
                gap=max(0,min(.132,half-(p.L+.024)*sc-.038))
                u=self.pitch*(i+.5)+rng.uniform(-.059,.059)
                v=self.depth*((lane+.5)/len(token)-.5)+rng.uniform(-gap,gap)
                heading=self.bearing(u)+direction*pi/2+rng.uniform(-.010,.010)
                yield asset,*self.xy(u,v),heading,sc


def row(x,y,a,pitch,depth,side,codes,through=False,sweep=0):
    entries=tuple(codes.split() if ' ' in codes else codes)
    return Row(x,y,a,pitch,depth,side,entries,through,sweep)


# Court-local Y points from the bridge to Nanyang South Road. The western
# and eastern side banks have different starts, lengths and vacancy patterns.
# The short bank on the east side of the bridge is visible in the aerial
# although it is absent from the three OSM parking ways.
COURT = (
    (GATE[0],row(-24.425,38.10,pi/2,41.60/15,5.25,-1,'g.bwewuWwbdg.Sw')),
    (GATE[1],row(27.475,35.94,pi/2,42.70/16,5.13,1,'dbGwu.rW--gd--Dg')),
    (GATE[2],row(-27.015,21.46,0,2.397,5.30,1,'gU..b..')),
    ('siyuan-east',row(11.08,21.46,0,2.674,5.30,1,'sWgdWUg')),
)


class _Ink:
    """Unite tape joints into a single flat surface to avoid flicker."""
    def __init__(self):
        self.regions={}

    def line(self,x,y,X,Y,width=.087,colour=WHITE):
        path=LineString([(x,y),(X,Y)])
        if path.length<.001:return
        self.regions.setdefault(colour,[]).append(
            path.buffer(width*.5,cap_style='flat',join_style='mitre'))

    def rectangle(self,x,y,X,Y,colour=WHITE,cross=False):
        for a,b in (((x,y),(X,y)),((X,y),(X,Y)),((X,Y),(x,Y)),((x,Y),(x,y))):
            self.line(*a,*b,.104,colour)
        if cross:
            self.line(x,y,X,Y,.098,colour)
            self.line(x,Y,X,y,.098,colour)

    def arrow(self,x,y,direction,turn=0):
        # Direction of traffic is longitudinal. Turn arrows have an elbow
        # where the short exit lanes meet Nanyang South Road.
        def q(a,b):
            return x+a,y+direction*b
        if turn:
            self.line(*q(0,-1.8),*q(0,.66),.132)
            self.line(*q(0,.62),*q(turn*.65,1.37),.132)
            head=[q(turn*a,b) for a,b in ((.91,1.65),(.69,.84),(.19,1.31))]
        else:
            self.line(*q(0,-1.88),*q(0,.97),.125)
            head=[q(0,1.96),q(.292,.652),q(-.292,.652)]
        self.regions.setdefault(WHITE,[]).append(Polygon(head))

    def bicycle(self,x,y):
        def q(a,b):return x+.87*a,y+1.03*b
        for u in (-.503,.503):
            pts=[q(u+.351*cos(t*pi/7),-.113+.351*sin(t*pi/7)) for t in range(15)]
            for a,b in zip(pts,pts[1:]):self.line(*a,*b,.057)
        for a,b in [((-.503,-.113),(-.192,.337)),((-.192,.337),(.311,.337)),
                    ((.311,.337),(0,-.113)),((0,-.113),(-.503,-.113)),
                    ((0,-.113),(-.252,.487)),((-.374,.487),(-.166,.487)),
                    ((.503,-.113),(.229,.548)),((.229,.548),(.425,.548))]:
            self.line(*q(*a),*q(*b),.06)

    def flush(self,g,frame,z,clip=None):
        from shapely.affinity import affine_transform
        x,y,a=frame
        transform=[cos(a),-sin(a),sin(a),cos(a),x,y]
        for i,(m,regions) in enumerate(self.regions.items()):
            p=affine_transform(S.union_all(regions,grid_size=.0001),transform)
            if clip is not None:p=p.intersection(clip)
            if not p.is_empty:g.fill(m,p,z+.001*i)


def court_lines(g,f):
    # Do not turn the central cycle lanes and bus loading area into two
    # additional ranks of motor parking. The six small characters in the
    # long white bay are indistinct; keep its outline without guessing text.
    ink=_Ink()
    for _,r in COURT:r.paint(ink)
    ink.rectangle(24.925,67.97,30.03,73.30,YELLOW,True)
    ink.rectangle(15.14,35.99,19.54,46.11,YELLOW,True)
    ink.rectangle(15.14,46.91,19.54,62.49)
    ink.rectangle(15.14,63.34,19.54,73.16,YELLOW,True)
    for x in (-1.57,-1.31):ink.line(x,24.62,x,81.46,.083,YELLOW)
    for x in (-10.77,-7.56,4.76,8.14):ink.line(x,28.32,x,81.46,.092)
    for x in (-4.57,1.74):
        for i in range(5):ink.line(x,32.36+6.18*i,x,35.13+6.18*i,.101)
        ink.line(x,64.06,x,81.46,.101)
    ink.line(-1.13,81.40,10.96,81.40,.388)
    for x,sign in ((-6.065,-1),(-3.057,-1),(.217,1),(3.238,1)):
        ink.arrow(x,49.51,sign)
    ink.arrow(-4.57,73.12,-1)
    ink.arrow(.217,73.12,1,-1)
    ink.arrow(3.238,73.12,1,1)
    for x in (-9.14,6.45):
        for y in (31.31,71.76):ink.bicycle(x,y)
    ink.flush(g,(f.o[0],f.o[1],f.a),.149)


def outline(name,pose):
    x,y,_,a,sc=pose
    c,s=cos(a)*sc,sin(a)*sc
    return [[round(x+c*u-s*v,4),round(y+s*u+c*v,4)] for u,v in cars12.footprint(name)]


def obstacles():
    """Read the same transform list that generated the current scene."""
    poses=json.loads((ROOT/'build/instances.json').read_text())
    return [outline(k,p) for k,v in poses.items() if k.startswith(cars12.PREFIX) for p in v]


def _keepouts(data,poses):
    import cameras,site9,site10,viewpoints10
    shapes=[shape(b).buffer(.66) for b in data['buildings']]
    shapes.extend(Point(b['entry']).buffer(3.42) for b in data['buildings'] if b.get('entry'))
    shapes.extend(shape(q).buffer(.30) for q in data['areas']
                  if q['kind'] in ('water','pitch','track','bike_parking'))
    shapes.extend(LineString(q['points']).buffer(.32+q['width']*.5)
                  for q in data['roads'] if len(q['points'])>1)
    shapes.extend(Polygon(p).buffer(.31) for p in site9.obstacles()+site10.obstacles())
    shapes.extend(Point(v[:2]).buffer(2.42) for v in viewpoints10.CURATED.values())
    for _,pos,target,_ in cameras.shots:
        if pos[2]>5.1:continue
        eye=Point(pos[:2]);shapes.append(eye.buffer(2.42))
        view=LineString([pos[:2],target[:2]])
        if view.length>.1:
            path=LineString([pos[:2],view.interpolate(min(7,view.length))])
            shapes.append(path.buffer(1.31))
    for kind,locations in poses.items():
        if kind.startswith(cars12.PREFIX) or kind in ('fallen','reeds'):continue
        r=(3.94 if kind in ('shelter','shuttle') else 1.55 if kind=='stop'
           else 1.17 if kind.startswith(('bike','ebike','scooter','roadbike','bench','notice'))
           else .73 if kind.startswith(('tree','shrub')) else .59)
        shapes.extend(Point(p[:2]).buffer(r*p[4],quad_segs=4) for p in locations)
    return STRtree(shapes)


# Each site has its own basis. Angles are measured from ENU east. Painted
# spaces face along the adjacent access road, never the nearest building.
LIB_EAST = 'w539381150'
LIB_WEST = 'w539852500'
LIB_NW = 'w539852502'
LIB_NE = 'w539852503'
GYM = 'w539787366'
GYM_SOUTH = 'w130800134'
ELECTRONICS_SOUTH = 'w579860205'
ZHIYUAN = 'w1383480457'
EAST = 'w539852474'
LAW = 'w541662120'
ELECTRONICS = 'w579860204'
MED = 'w764402075'
ADMIN = 'w130800183'
ADMIN_A = 'w539852463'
TANK = 'w539393585'
SCIENCE = 'w1207394295'
TURBINES = 'w539852473'
MULAN = 'mulan-west'
MULAN_REAR = 'mulan-east'
MECHANICAL = 'mechanical-portal'
CLINIC = 'w539787387'
CONTROL = 'w539787356'
MATERIALS = 'w539787357'

@lru_cache(maxsize=1)
def _plots():
    # Campus map inspection notes and dates in PARKING12.md. The colours
    # denote broad tonal groups, not identified real-world vehicles.
    return {
        # Main library. Short vehicles are paired in a few double-depth
        # spaces on the two north strips, with regular cars on the flanks.
        LIB_EAST:((354.485,412.748,1.925481),[
            row(-30.24,.144,0,2.431,4.89,1,
                '. . w . c . . y . . . W . . . . . . . . my vn nC yM .')]),
        LIB_WEST:((118.802,318.147,1.939100),[
            row(-31.4,.08,0,2.514,5.55,-1,
                'w . . D . y s . . . . . . . . vn ym n C . g . . . .')]),
        LIB_NW:((136.135,379.387,.370522),[
            row(-23.44,.026,0,2.32,5.032,-1,
                '. m. vc . y m V . yc . . Cn v. . Mc yM . n. c .')]),
        LIB_NE:((304.056,440.906,.348865),[
            row(-21.86,-.032,0,2.301,4.65,-1,
                '. y c. v. . m . . y. Cv . m c. . Y M y. c .')]),
        # Yifu and the fourth dining hall. The fourth dining hall row lies
        # across the road from the facade. Preserve the rest of the aisle.
        'w539381146':((73.264,347.167,.400802),[
            row(-10.37,.819,0,2.59,5.11,-1,'r.-W.s..')]),
        'w539787324':((-679.595,191.705,.374580),[
            row(-20.44,2.96,0,2.57,5.22,-1,'..w..S..-g......')]),
        # The fan-shaped lot north-east of Fok Ying Tung Sports Centre.
        # Two gently curving pairs of banks and a broken perimeter, leaving
        # both access throats and the wider turning strip on the east clear.
        GYM:((-896.975,492.354,.369770),[
            row(-30.54,30.93,0,2.529,5.10,-1,'..s....W.....gd..'),
            row(-19.86,21.65,-.744,2.63,10.12,1,
                '.- .. .. .. .. .. .. .. .. .. .. .d wr g. .. .w .u -g',True,-.448),
            row(2.70,20.16,-.791,2.642,10.12,1,
                '.- .- .- .- .- .- .- .- .- d- s- .d .g .w uD gw',True,-.457),
            row(26.10,24.47,-1.147,2.672,5.06,-1,'sg...'),
            row(33.92,8.04,-1.372,2.61,5.10,-1,'w.s.W'),
            row(-33.61,16.36,-.777,2.59,5.08,1,'Wg..hu..........w',False,-.394),
            row(36.17,-25.98,pi/2,2.612,5.19,1,'Rr')]),
        # Segmented coach spaces on the west, two short curving ranks
        # in the centre and the outer verge. Keep the OSM service lane
        # unobstructed even where that shifts a patch of paint inwards.
        GYM_SOUTH:((-994.157,333.454,-.321762),[
            row(-45.0,2.01,1.16,3.30,10.90,-1,'.......'),
            row(-21.40,-2.16,-.229,2.627,10.08,1,
                '.. .. .. .. .. .. .. .. .. .. .. .. .. .. .. .. .w ..',True,.412),
            row(-15.18,12.96,-.253,2.516,5.02,-1,'................',False,.451),
            # The raised approach to the arena covers part of the old
            # eastern boundary. Keep the remaining stalls off the ramp.
            row(35.68,-4.23,1.96,2.52,4.90,1,'...')]),
        # Keep the old map outline as a no-parking apron. Suppress the
        # generic lot stripes as well as fitted bays and parked cars.
        EAST:((317.005,-175.319,.35380342),[]),
        # Red surfacing, empty in the reference. The central drive stays
        # bare. Do not fill it with another line of cars.
        LAW:((347.247,69.660,.351763),[
            row(-8.38,7.26,0,2.39,4.86,-1,'.......'),
            row(-8.38,-7.26,0,2.39,4.86,1,'.......')]),
        # A short strip west of the law school entrance, at East Middle.
        'w541662121':((321.196,21.996,.390729),[
            row(-7.64,4.21,0,2.538,5.16,-1,'..g...')]),
        # Parallel rather than head-in spaces along Zhiyuan's western edge.
        ZHIYUAN:((-43.033,15.716,1.923038),[
            row(-39.13,4.69,0,6.29,2.36,-1,'...-...-.....')]),
        # A curved strip follows the electronics buildings, inside the loop.
        ELECTRONICS:((596.533,182.468,2.254469),[
            row(-46.00,-2.51,.236,2.502,4.55,1,
                '.....................h.h.............',False,-.460)]),
        ELECTRONICS_SOUTH:((669.065,121.114,-.483516),[
            row(-28.12,.048,-.104,2.557,5.13,-1,
                '......W.......s..wu..',False,.212)]),
        # The second dining hall's irregular yard is bounded by a diagonal
        # road. The three rows turn with the kerb, not the bounding box.
        'w1213372090':((202.033,-45.319,.36),[
            row(3.68,2.04,pi/2,2.506,5.14,-1,'wUd..'),
            row(3.10,-9.66,1.109,2.51,4.99,1,'--......W..'),
            row(-25.04,-3.41,-.674,2.502,4.77,1,'......'),
            row(-11.62,-14.52,.199,2.451,4.84,1,'.....')]),
        # Medical research complex. The islands every few spaces are not
        # stalls. The west opening is the mapped access drive.
        MED:((551.951,620.724,1.933385),[
            row(-51.97,-5.61,0,2.567,5.03,1,
                '...-...-...-...-...-w..-...-...-...-...-'),
            row(-51.97,5.60,0,2.567,5.03,-1,
                '...-...-...-...-...-..----.-...-...-...-')]),
        # Parallel access lanes in the landscaped lot behind Administration B.
        ADMIN:((507.030,488.700,.364066),[
            row(-20.53,16.15,0,2.60,4.97,-1,'...............'),
            row(-20.53,2.05,0,2.60,4.99,1,'...............'),
            row(-20.53,-7.55,0,2.60,4.99,-1,'..............'),
            row(-20.53,-19.11,0,2.60,5.02,1,'.............')]),
        # Administration A, the two one-way arms of the narrow loop.
        # The outer banks in the aerial sit beyond the OSM paving.
        ADMIN_A:((678.241,548.734,1.935463),[
            row(-34.98,-11.704,-.011,2.598,5.08,1,'...........w..............'),
            row(-30.80,-2.258,-.010,2.575,3.42,-1,'.......................'),
            row(-30.80,2.838,-.010,2.575,3.42,1,'.......................'),
            row(-34.98,11.952,-.011,2.598,5.08,-1,'......................G...')]),
        # West end of the towing tank, facing the narrow access between
        # the river and Wenzhi Avenue. Keep the wall recess unoccupied.
        TANK:((813.696,911.050,1.905990),[
            row(-1.92,-.21,0,2.536,5.16,-1,'...w....'),
            row(5.34,-13.487,0,2.531,5.15,1,'.sb...')]),
        # The only two clearly visible red-edged strips sit in the two
        # recesses behind blocks 5 and 6. The blue/white roofs are not stalls.
        SCIENCE:((-914.571,245.306,.356721),[
            row(-36.38,-6.27,0,2.53,5.14,1,'.....'),
            row(32.83,-6.27,0,2.53,5.14,1,'.....b.d.s.')]),
        # Herringbone tile aisle with red borders and square corner blocks.
        # Nine visible cars, all on the dark permeable pavers either side.
        TURBINES:((1226.243,377.784,.329129),[
            row(-26.41,5.143,0,2.64,5.08,-1,'.....G....e..b.gudr'),
            row(-26.41,-5.143,0,2.64,5.08,1,'...W.g.............')]),
        # Signal and Control F and the porous bays by the circular stair.
        # Both can be registered against the same corner of the F block.
        CONTROL:((-661.283,-30.991,.394806),[
            row(19.44,13.33,pi/2,2.48,5.01,1,'.dw')]),
        MATERIALS:((-661.283,-30.991,.394806),[
            row(-6.27,-2.455,0,2.49,4.895,1,'..w..')]),
    }



# Interactive vehicles use selected empty, painted bays. Indices are
# (row, bay, bank), using the same geometry as the static parking markings.
PLAYABLE_BAYS = {
    GATE[0]:((0,1,0),(0,12,0)),
    LIB_EAST:((0,5,0),(0,13,0)),
    LIB_WEST:((0,8,0),(0,22,0)),
    GYM:((0,3,0),(0,12,0)),
    GYM_SOUTH:((0,1,0),(1,7,0)),
    'w1213372090':((0,4,0),(2,4,0)),
    'w539787324':((0,1,0),(0,12,0)),
    LAW:((0,1,0),(1,5,0)),
    ELECTRONICS_SOUTH:((0,9,0),(0,19,0)),
    ADMIN:((0,3,0),(3,9,0)),
}


def interactive_bays(data):
    """Return fixed world poses for the additional drivable cars."""
    areas={item['id']:shape(item) for item in data['areas'] if item['kind']=='parking'}
    plots={**_plots(),**{key:((*GATE_XY,GATE_ANGLE),[r]) for key,r in COURT}}
    result=[]
    for key,bays in PLAYABLE_BAYS.items():
        (x,y,angle),rows=plots[key]
        c,s=cos(angle),sin(angle)
        for row_id,bay,bank in bays:
            r=rows[row_id]
            token=r.bays[bay]
            assert token[bank]=='.' and r.depth/len(token)>=4.74 and r.pitch>=2.16,(key,row_id,bay,bank)
            u=r.pitch*(bay+.5)
            v=r.depth*((bank+.5)/len(token)-.5)
            local_x,local_y=r.xy(u,v)
            world_x=x+c*local_x-s*local_y
            world_y=y+s*local_x+c*local_y
            direction=(-1 if bank==0 else 1) if r.through else r.side
            heading=angle+r.bearing(u)+direction*pi/2
            footprint=outline(cars12.name('w'),(world_x,world_y,0,heading,1))
            assert areas[key].covers(Polygon(footprint)),(key,row_id,bay,bank)
            yaw=(pi/2-heading+pi)%tau-pi
            result.append(dict(lot=key,x=round(world_x,5),y=round(world_y,5),yaw=round(yaw,6)))
    return result


def replaces(area_id):
    return area_id in GATE or area_id==CLINIC or area_id in _plots()


def assets():
    for code in cars12.FLEET:
        yield cars12.name(code),cars12.model(code),cars12.model(code,True)


def _machine_pavers(g,frame,surface,ink,rows):
    """The two shaded rows and patterned centre aisle by the turbine labs."""
    from shapely.affinity import affine_transform
    x,y,a=frame
    matrix=[cos(a),-sin(a),sin(a),cos(a),x,y]
    for rank in rows:
        surface('road:#66665a',rank.surface(),0.)
        # Shallow grass joints break up the porous blocks. The long
        # straight joints run parallel to the course of each parking row.
        for n in range(1,16):
            v=rank.y-2.54+n*.3175
            ink.line(-26.405,v,23.737,v,.018,'#53594a')
    start=-26.73
    lane=S.box(start,-2.60,27.19,2.60)
    surface('road:#ad7362',lane,.001)
    facing=[]
    for i in range(9):
        u=start+i*5.98
        facing.append(S.box(u+.228,-2.23,u+5.752,2.23))
        for v in [-2.397,2.397]:
            surface('#d5c3a4',S.box(u-.162,v-.159,u+.162,v+.159),.003)
    surface('road:#d5c4a9',S.union_all(facing),.003)
    # Diagonal courses in the nine sandstone panels. Clip each joint at
    # the terracotta border instead of drawing a grid over both materials.
    seams=_Ink()
    for n in range(120):
        u=start-4.1+n*.532
        for side in (-1,1):seams.line(u,-2.25,u+side*4.50,2.25,.016,'#ad9f89')
    seams.flush(g,frame,.005,affine_transform(S.union_all(facing),matrix))
    for u in (start+8.95,start+37.45):
        surface('metal:#706d68',Point(u,0).buffer(.292,quad_segs=6),.007)
        surface('metal:#575a56',Point(u,0).buffer(.249,quad_segs=6),.008)


def _mulan(mesh,plots,populate):
    """The west forecourt has unmarked parking on stone, not an extra lot."""
    from shapely.affinity import affine_transform
    import engineering10,mulan12
    def local(f,p):
        c,s=cos(f.a),sin(f.a)
        return affine_transform(p,[c,-s,s,c,*f.o[:2]])
    f=mulan12.entrance()
    plots[MULAN]=local(f,S.box(-16.40,-45.43,16.40,-6.40))
    # The line of small cars follows the north wing. A pair on the other
    # side sits lengthwise beside the sculpture. Omit the rest of the
    # southern group because of the existing road and the ground camera.
    west=[
        row(-13.990,-37.21,pi/2-.016,2.42,3.747,-1,'kk'),
        row(-13.888,-32.37,pi/2-.016,2.42,3.967,-1,'rhj'),
        row(7.659,-23.38,0,2.473,5.03,1,'ge'),
    ]
    populate(MULAN,(*f.o[:2],f.a),.061,west)
    # The east court meets the blue-edged green cover. There are white
    # open-ended spaces facing the shed. Leave them clear beneath the trees.
    f=engineering10.ship()
    frame=(*f.o[:2],f.a)
    paving=local(f,S.box(21.14,-20.70,65.58,12.564))
    plots[MULAN_REAR]=paving
    g=Kit()
    g.fill('road:#656666',paving,-.002)
    ink=_Ink()
    row(33.47,1.01,0,2.536,5.08,1,'......').paint(ink)
    # east_add10 supplies a second apron at +9 mm under the low shed.
    ink.flush(g,frame,.018,paving)
    g.flush('mulan-east-bays',mesh)


def _mechanical(mesh,plots,poses):
    """Grid of 12 pale blocks between the two red courses at ME's entrance.

    Coordinates in engineering10.mechplane. The west kerb meets the outer
    road of the adjacent roundabout at y=-20.8. The four rows are unpainted.
    """
    from shapely.affinity import affine_transform
    import engineering10
    f=engineering10.mechplane()
    x,y=f.o[:2];a=f.a
    transform=[cos(a),-sin(a),sin(a),cos(a),x,y]
    court=Polygon([(-24.46,-15.87),(-16.78,-18.48),(-8.28,-20.80),
                   (8.14,-20.80),(21.83,-17.27),(26.85,-15.82),
                   (28.19,-14.92),(29.16,-13.58),(29.82,-11.41),
                   (30.01,-8.76),(31.14,9.85),(19.32,9.44),(7.167,9.26),
                   (7.167,13.219),(-4.739,13.109),(-4.739,10.783),
                   (-15.71,11.06),(-19.67,1.52),(-20.01,-3.03),(-24.52,-3.35)])
    area=affine_transform(court,transform)
    plots[MECHANICAL]=area
    # One procedural ginkgo from the generic roadside pass falls in the
    # red courses, where the aerial shows an uninterrupted paved surface.
    for name,locations in poses.items():
        if name.startswith('tree') or name=='shrub':
            poses[name]=[p for p in locations if not area.covers(Point(p[:2]))]
    g=Kit()
    z=.062
    def patch(col,p,h):
        if court.intersects(p):g.fill(col,affine_transform(court.intersection(p),transform),h)
    g.fill('road:#c4ae91',area,z)
    # The tile pitch and band widths are from the close crossing views.
    # Draw long shared joints, not thousands of little boxes.
    colors=('#c6b59b','#c7ae92','#c9b49d','#c4b098')
    rng=Random(9243)
    step=.255;pitch=14*step
    u0=-25.12;v0=-20.806
    for i in range(16):
        u=u0+i*pitch
        for j in range(10):
            v=v0+j*pitch
            patch('road:'+rng.choice(colors),S.box(u,v,u+pitch,v+pitch),z+.001)
            patch('#e8d7b9',S.box(u,v,u+step*2,v+step*2),z+.005)
        patch('road:#b67e6b',S.box(u,v0,u+step*2,13.30),z+.003)
    for j in range(10):
        v=v0+j*pitch
        patch('road:#b67e6b',S.box(u0,v,31.2,v+step*2),z+.004)
    for i in range(222):
        u=u0+step*i
        patch('#867467',S.box(u-.005,-20.87,u+.005,13.26),z+.008)
    for j in range(134):
        v=v0+step*j
        patch('#87796e',S.box(-25.2,v-.005,31.20,v+.005),z+.009)
    # Two short inset drainage grates on the road side.
    for u in (-5.52,5.12):
        patch('metal:#747471',S.box(u,-20.79,u+.84,-20.53),z+.011)
        for i in range(15):
            t=u+.039+i*.053
            patch('#3a3b3a',S.box(t,-20.766,t+.027,-20.551),z+.013)
    g.flush('mech-portal-tile',mesh)
    banks=[
        row(-18.443,-16.633,1.37,2.472,5.06,-1,'dwsdGdwg'),
        row(8.591,-15.931,.146,2.482,5.03,-1,'wRdgwd'),
        row(9.903,-10.534,.179,2.451,5.02,1,'bW.sgdwS'),
        row(8.231,3.493,.132,2.438,5.02,-1,'gsdgwdSwg'),
    ]
    return (x,y,a),z,banks


def _tree_banks(data,mesh,poses):
    """Banks seen in plan behind the parked cars. Keep the paths open.

    Aerial crowns give the extent and street pictures distinguish broad
    evergreen and deciduous foliage. Individual species remain approximate.
    """
    import engineering10,mulan12
    from shapely.affinity import affine_transform
    me=engineering10.mechplane()
    banks=[
        (mulan12.entrance(),
         [(-26.28,-39.04),(-14.72,-39.04),(-13.38,-39.97),(-13.95,-46.98),(-25.09,-46.99)],
         [(-16.42,-42.71,.362,1.144),(-22.583,-43.37,4.74,1.101)],
         'tree_camphor_near'),
        (me,
         [(-24.46,-15.87),(-21.89,-15.39),(-19.79,-6.54),(-19.7,-3.56),(-24.48,-3.48)],
         [(-23.12,-13.90,2.15,.886),(-22.47,-7.416,4.11,.833)],
         'tree_plane_near'),
        (me,
         [(10.4,7.1),(20.2,8.25),(28.91,9.41),(31.1,10.94),
          (30.9,14.73),(20.88,12.87),(10.51,9.63)],
         [(13.382,8.86,4.218,.752),(20.827,10.621,1.18,.971),
          (27.817,11.644,5.436,.873)],
         'tree_plane_near')]
    off_limits=STRtree([shape(q) for q in data['buildings']]+
                       [shape(q) for q in data['areas'] if q['kind']=='water']+
                       [LineString(q['points']).buffer(q['width']*.5)
                        for q in data['roads'] if len(q['points'])>1])
    g=Kit()
    for f,border,trunks,asset in banks:
        c,s=cos(f.a),sin(f.a)
        world=affine_transform(Polygon(border),[c,-s,s,c,*f.o[:2]])
        verge=world.buffer(-.285,quad_segs=3).buffer(.285,quad_segs=3)
        g.fill('road:#bbb4a4',verge,.164)
        g.fill('grass:#5d7048',verge.buffer(-.132),.168)
        edge=list(verge.exterior.coords)
        for p,q in zip(edge,edge[1:]):
            g.add('#9b988b',[(*p,-.06),(*q,-.06),(*q,.164),(*p,.164)],[(0,3,2,1)])
        for x,y,a,scale in trunks:
            point=f.p(x,y,.164)
            if off_limits.query(Point(point[:2]),predicate='dwithin',distance=.35).size:
                continue
            poses.setdefault(asset,[]).append([*point,a,scale])
    g.flush('parking-shade-banks',mesh)


def _clinic(mesh):
    """Three short open ends on the south. Leave the entrance box empty."""
    import civic10
    f=civic10.F(2)
    ink=_Ink()
    for j in range(4):
        u=-16.99+2.51*j
        ink.line(u,-6.46,u,-3.339,.086)
        ink.line(u-.258,-3.343,u+.258,-3.343,.089)
    ink.rectangle(-13.55,-1.877,-8.76,2.586,YELLOW,True)
    g=Kit()
    ink.flush(g,(*f.o[:2],f.a),.069)
    g.flush('clinic-entrance-lining',mesh)


def build(data,mesh,poses):
    """Append explicit row placements, checking every final-world footprint."""
    from shapely.affinity import affine_transform
    plots={q['id']:shape(q) for q in data['areas'] if q['kind']=='parking'}
    x,y=GATE_XY;a=GATE_ANGLE
    plots['siyuan-east']=affine_transform(S.box(11,18.72,29.97,24.2),
        [cos(a),-sin(a),sin(a),cos(a),x,y])
    # The bridge apron is fractionally narrower than the OSM west strip.
    # Require the full wheel and body outline to rest on the raised paving.
    apron=affine_transform(S.box(-27.15,15.09,30.15,82.07),
        [cos(a),-sin(a),sin(a),cos(a),x,y])
    for key in GATE:
        if key in plots:plots[key]=plots[key].intersection(apron)
    import wucourt12
    wucourt12.build(mesh,poses)
    plots[wucourt12.ZONE]=wucourt12.world(wucourt12.LANE)
    mechanical=_mechanical(mesh,plots,poses)
    _tree_banks(data,mesh,poses)
    if CLINIC in plots:_clinic(mesh)
    blocked=_keepouts(data,poses)
    accepted=[]
    counts={}
    def populate(key,frame,z,rows):
        x,y,a=frame
        c,s=cos(a),sin(a)
        area=plots[key]
        rng=Random('sjtu:'+key)
        before=len(accepted)
        for r in rows:
            for model,u,v,theta,sc in r.vehicles(rng):
                pose=[round(v,5) for v in (x+c*u-s*v,y+s*u+c*v,z,a+theta,sc)]
                car=Polygon(outline(model,pose))
                if not area.covers(car):continue
                if blocked.query(car,predicate='intersects').size:continue
                if any(S.dwithin(car,p,.122) for p in accepted):continue
                accepted.append(car)
                poses.setdefault(model,[]).append(pose)
        counts[key]=len(accepted)-before
    for key,r in COURT:
        if key in plots:populate(key,(*GATE_XY,GATE_ANGLE),GATE_Z,[r])
    # The aerial resolves six bays against the west-end stair. In the
    # street-level view a seventh car is transverse at the end of the aisle.
    # Offset it towards the south verge so the service route remains open.
    wu_rows=[
        row(-42.37,28.516,0,2.397,4.984,-1,'uSwsgu'),
        row(-42.705,18.702,0,2.566,5.131,1,'e')]
    g=Kit();ink=_Ink()
    wu_rows[0].paint(ink)
    ink.rectangle(*wucourt12.BIKES)
    ink.flush(g,wucourt12.FRAME,wucourt12.ASPHALT+.008,plots[wucourt12.ZONE])
    g.flush('wu-west-lining',mesh)
    populate(wucourt12.ZONE,wucourt12.FRAME,wucourt12.ASPHALT,wu_rows)
    _mulan(mesh,plots,populate)
    # Two stationary vehicles along the southern kerb of the hall forecourt.
    # The imagery does not establish painted bays on this part of the drive.
    from south13 import G
    plots['south-hall']=Polygon([G.p(x,y)[:2] for x,y in [(5.9,-40),(8.61,-40),(8.61,-19),(5.9,-19)]])
    populate('south-hall',(*G.o[:2],G.a),.051,[row(6.066,y,0,2.379,5.121,1,c) for y,c in [(-25.12,'d'),(-32.51,'w')]])
    populate(MECHANICAL,*mechanical)
    for key,(frame,rows) in _plots().items():
        if key not in plots:continue
        g=Kit();ink=_Ink()
        z=PAVING
        x,y,a=frame
        transform=[cos(a),-sin(a),sin(a),cos(a),x,y]
        def surface(m,p,h):
            region=affine_transform(p,transform).intersection(plots[key])
            if not region.is_empty:g.fill(m,region,h)
        if key==ADMIN_A:
            apron=affine_transform(S.box(-35.07,-15.07,32.67,14.638),transform)
            plots[key]=plots[key].union(apron)
            g.fill('road:#76787a',apron,-.003)
            z=.000
            for r in rows:surface('road:#ab5960',r.surface(),z)
            median=LineString([(-30.84,.282),(27.88,-.277)]).buffer(.729,quad_segs=4)
            surface('#a8998c',median,.030)
            surface('grass:#6b824a',median.buffer(-.12),.048)
            for j in range(12):
                u=-30.05+5.197*j;v=-u*.0095
                poses.setdefault('shrub',[]).append([x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,
                                                   .046,a+j*1.77,.81+.064*cos(1.27*j)])
        if key==TANK:
            apron=affine_transform(S.box(4.73,-16.66,20.81,1.99),transform)
            plots[key]=plots[key].union(apron)
            g.fill('road:#78787b',apron,-.005)
            z=0.
            for r in rows:surface('road:#77797b',r.surface(),z)
        if key==SCIENCE:
            z=0.
            for r in rows:surface('road:#a34c54',r.surface(),z)
        if key==TURBINES:
            z=0.
            _machine_pavers(g,frame,surface,ink,rows)
        if key==CONTROL:
            # The mapped wedge only includes the eastern kerb. The photo
            # continues west to a cross-hatched keep-clear box by the steps.
            apron=Polygon([(8.91,10.05),(16.72,10.05),(20.67,12.01),(22.16,14.18),
                           (23.94,20.76),(23.92,22.96),(8.91,22.96)])
            apron=affine_transform(apron,transform)
            plots[key]=plots[key].union(apron)
            z=.001
            g.fill('road:#888787',apron,z)
            ink.rectangle(10.44,10.28,16.82,20.77,YELLOW,True)
        if key==MATERIALS:
            # No paint visible here. Alternate the grey and red paving
            # modules, leaving the crossing between the two rows unpainted.
            z=.001
            g.fill('road:#737568',plots[key],z)
            for side in (-1,1):
                for j in range(5):
                    u=-6.25+2.46*j
                    v=side*2.57
                    surface('road:#686b60',S.box(u,v-2.26,u+2.28,v+2.26),z+.001)
                surface('road:#895c54',S.box(-6.28,v-.183,5.82,v+.183),z+.003)
            for j in range(37):
                v=-4.73+.266*j
                ink.line(-6.29,v,5.87,v,.019,'#575a49')
        if key==EAST:
            z=.052
            g.fill('road:#87898b',plots[key],z)
            ink.rectangle(-9.05,1.34,8.45,8.46,YELLOW,True)
        if key==LAW:
            for r in rows:surface('road:#a54c52',r.surface(),-.002)
        if key==ELECTRONICS:
            r=rows[0]
            surface('road:#a94e52',r.surface(0,15),-.002)
            surface('road:#596775',r.surface(15,26),-.002)
            surface('road:#a94e52',r.surface(26),-.002)
        if key==ELECTRONICS_SOUTH:
            r=rows[0]
            surface('road:#a94e52',r.surface(0,9),-.002)
            surface('road:#596775',r.surface(9),-.002)
        if key==ZHIYUAN:
            ink.rectangle(-42.71,-3.13,-39.58,5.78)
            for v in (-.86,1.34,3.58):ink.line(-42.71,v,-39.58,v)
        if key==ADMIN:
            surface('grass:#637949',S.box(-20.52,-4.55,17.18,-.99).buffer(.25),.009)
        if key==MED:
            for r in rows:
                for i,token in enumerate(r.bays):
                    if token!='-' or 21<=i<=24:continue
                    island=r.surface(i,i+1).buffer(-.23).buffer(.139,quad_segs=2)
                    surface('#aba99d',island,.010)
                    surface('grass:#5b7545',island.buffer(-.13,quad_segs=2),.016)
        if key!=MATERIALS:
            for r in rows:r.paint(ink)
        ink.flush(g,frame,z+.011,plots[key])
        g.flush('east-upper-approach' if key==EAST else 'bays12_'+key,mesh)
        populate(key,frame,z,rows)
    return counts
