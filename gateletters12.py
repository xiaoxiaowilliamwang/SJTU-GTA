"""Measured outlines for the gates, bridge, lake and pavilion.

Coordinates in a sign Frame run right (+X), into the support (+Y), up (+Z).
See GATELETTERS12.md for the surveys and what had to be reconstructed.
No typeface, texture atlas, browser or external site is required to rebuild.
"""
from functools import lru_cache
from math import cos, sin, pi, tau
from pathlib import Path
import json

import shapely as S
from shapely import affinity as A

@lru_cache(None)
def _data():
    return json.loads(Path(__file__).with_suffix('.json').read_text(encoding='utf-8'))

@lru_cache(None)
def _profile(key):
    def loop(coords):
        return list(zip(coords[0::2], coords[1::2]))
    parts = [S.Polygon(loop(v[0]), [loop(h) for h in v[1:]]) for v in _data()[key]]
    p = S.MultiPolygon(parts)
    if not p.is_valid:
        raise ValueError('Invalid inscription outline ' + key)
    return p

def shape(key, x, z, w, h):
    """Ink in a box given by horizontal centre, baseline, width and height."""
    p = A.affine_transform(_profile(key), [w/10000, 0, 0, h/10000, x-w*.5, z])
    # Higher precision than a millimetre, and above the float32 resolution
    # at either gate. Release the precision model before other boolean cuts.
    return S.set_precision(S.set_precision(p, .00025), 0.)

def row(keys, boxes):
    if len(keys) != len(boxes):
        raise ValueError('A measured box is required per inscription.')
    pieces = [shape(k,*rect) for k,rect in zip(keys,boxes)]
    return S.union_all(pieces)

def _cap(f, p, face, point, y):
    if p.is_empty:
        return
    ts = S.get_parts(S.constrained_delaunay_triangles(p))
    ts = S.orient_polygons(ts[S.area(ts)>1.e-8])
    v = [point(x,y,z) for x,z in S.get_coordinates(ts).reshape(-1,4,2)[:,:3].reshape(-1,2)]
    if v:
        f.b.put(face, v, [(i,i+1,i+2) for i in range(0,len(v),3)])

def _edge(f, p, material, point, y1, y2):
    # y1 faces the eye on raised type and the back of the groove on cuts.
    # Reversing the depth flips the returns into the cut. Hole winding
    # follows the polygon, so the white counters stay open.
    v = []
    for part in S.get_parts(S.orient_polygons(p)):
        for ring in (part.exterior,*part.interiors):
            pts = list(ring.coords)
            for (x,z),(u,w) in zip(pts,pts[1:]):
                if (x-u)**2+(z-w)**2 < 2.e-8:
                    continue
                v.extend((point(x,y1,z),point(x,y2,z),point(u,y2,w),point(u,y1,w)))
    if v:
        f.b.put(material, v, [(i,i+1,i+2,i+3) for i in range(0,len(v),4)])

def relief(f, p, y, face, side, depth, bevel=0., point=None):
    """Raised fronts. The blind ends meet the substrate at y."""
    place = point or f.p
    if point:
        # On column fronts refine the outline before bending the type.
        p = S.segmentize(p, .012)
    front = y-depth
    if not bevel:
        _cap(f,p,face,place,front)
        _edge(f,p,side,place,front,y)
        return
    # Casting chamfer. The negative offset may split a thin brush stroke
    # into several pieces. Keep the mouth intact and tessellate the lip.
    core = p.buffer(-bevel,join_style='mitre',mitre_limit=1.25)
    core = S.set_precision(S.set_precision(core,.00025),0.).intersection(p)
    rim = p.difference(core)
    inside = set(map(tuple,S.get_coordinates(core)))
    lip = front+bevel
    def incline(x,d,z):
        return place(x, front if (x,z) in inside else lip, z)
    _cap(f,core,face,place,front)
    _cap(f,rim,face,incline,lip)
    _edge(f,p,side,place,lip,y)

def engraved(f, board, ink, y, depth, ground, fill, wall):
    """Continuous stone face pierced exactly to the outline of every stroke."""
    if not board.contains(ink):
        raise ValueError('The engraving falls outside its supporting face.')
    _cap(f,board.difference(ink),ground,f.p,y)
    _cap(f,ink,fill,f.p,y+depth)
    _edge(f,ink,wall,f.p,y+depth,y)

# Bounds in the school's six-character master. These proportions are used
# for the complete mark. The individual gate inscriptions have their own
# measured extents below, including their unequal spacing and baselines.
_MASTER = {
    '上':(493.400,402.139,510.469,422.866), '海':(512.987,403.848,531.878,422.955),
    '交':(533.312,403.929,548.668,422.955), '通':(550.925,402.833,564.493,424.007),
    '大':(565.240,403.924,582.582,422.955), '學':(585.856,401.124,600.415,425.834),
}
def school(f,x,y,z,width,height,face,side,depth=.009,text='上海交通大學'):
    keys = text.replace('学','學')
    rect = [_MASTER[k] for k in keys]
    x0 = min(r[0] for r in rect)
    z0 = min(r[1] for r in rect)
    sx = width/(max(r[2] for r in rect)-x0)
    sz = height/(max(r[3] for r in rect)-z0)
    boxes = [(x-width*.5+((a+c)*.5-x0)*sx,z+(b-z0)*sz,(c-a)*sx,(d-b)*sz)
             for a,b,c,d in rect]
    relief(f,row(keys,boxes),y,face,side,depth)

def seal(f,x,y,zc,diameter,face,side,depth=.008):
    """Relief only. The circular backing and its brackets belong to the caller."""
    p = shape('校徽',x,zc-diameter*.5,diameter,diameter)
    relief(f,p,y,face,side,depth)

def east(f):
    # Dark opening in the front view. The tall fourth character almost
    # touches the narrow inner moulding. No pillar text in the gate survey.
    p = row('交通大學', [(-1.211,5.702,.389,.555),(-.441,5.677,.387,.619),
                       (.333,5.708,.487,.524),(1.174,5.595,.512,.783)])
    relief(f,p,-6.4745,'metal:#edc669','metal:#90632d',.023,.0035)

def south(f):
    # A full plane cut through to brown-black inlay. The supporting core
    # stops behind the inlay and does not cover the open strokes.
    p = row('交通大學',[(-1.963,1.374,.525,.803),(-.646,1.365,.493,.889),
                     (.614,1.414,.626,.764),(1.950,1.247,.632,1.067)])
    engraved(f,S.box(-3.0935,.829,3.0935,2.71),p,-.609,.010,
             '#d2c5b3','enamel:#38322d','#6f5e4d')

def bridge(f):
    p = row('交通大學',[(-.497,1.186,.211,.301),(-.182,1.166,.215,.322),
                     (.141,1.185,.245,.291),(.484,1.124,.261,.401)])
    relief(f,p,-2.0455,'metal:#d4a345','metal:#78542b',.016,.002)

def welcome(f):
    # The contemporary photograph has a wider break before the end
    # character and a separate, lower "欢迎您" on the right.
    p = row('上海交通大學',[(-2.020,1.077,.469,.696),(-1.430,1.114,.487,.608),
                       (-.842,1.078,.425,.653),(-.256,1.084,.391,.675),
                       (.386,1.088,.503,.685),(.986,1.061,.439,.777)])
    relief(f,p,-.079,'enamel:#642533','enamel:#401b26',.024,.0025)
    p = row(['迎宾'+k for k in '欢迎您'],[(1.291,.449,.391,.496),
                                        (1.967,.455,.478,.514),(2.625,.445,.491,.532)])
    relief(f,p,-.079,'enamel:#7e2c3c','enamel:#4b2229',.027,.0025)

def lake():
    return row(['湖石'+k for k in '思源湖'],[(.012,1.419,.454,.416),
                                            (-.003,.913,.464,.459),(-.004,.381,.475,.481)])

def memorial(f):
    # The first glyph is 飲, with the full left radical. It is wider than
    # it is tall. Preserve the open counters, fan tails and vertical gaps.
    p = row(['碑'+k for k in '飲水思源'],[(.003,2.058,.251,.181),
                                          (.002,1.770,.263,.171),
                                          (-.004,1.451,.244,.184),
                                          (.000,1.162,.235,.159)])
    engraved(f,S.box(-.3655,1.077,.3655,2.324),p,-.621,.006,
             '#efe9dc','metal:#cba350','metal:#855d2e')

def _button(f,x,y,z,r):
    """Small stepped fixing at the base of a plaque."""
    n = 12
    last = []
    for d,s in ((0,1.),(-.011,1.),(-.017,.76),(-.021,.47),(-.029,.40)):
        pts = [f.p(x+s*r*cos(tau*i/n),y+d,z+s*r*sin(tau*i/n)) for i in range(n)]
        if last:
            f.b.put('metal:#a28557',last+pts,[(i,(i+1)%n,(i+1)%n+n,n+i) for i in range(n)])
        last = pts
    f.b.put('metal:#cdb47c',last,[(0,i,i+1) for i in range(1,n-1)])

def _scroll(f,x,y,sign):
    # Half-round timber follows the outside of the round stone column.
    z0,z1 = .694,2.885
    r,back,half = .196,.145,.787
    def pt(a,r,z):
        return f.p(x+r*sin(a),y-r*cos(a),z)
    woods = ['#653027','#692f20','#703323','#6b3021','#6b3124','#713625']
    for j in range(22):
        a = (j/11.-1)*half
        b = ((j+1)/11.-1)*half
        v = [pt(t,s,z) for z in (z0,z1) for t,s in ((a,r),(b,r),(b,back),(a,back))]
        f.b.put(woods[(j*3+j//3)%6],v,[(0,1,5,4)])
        f.b.put('#512821',v,[(3,2,1,0),(4,5,6,7),(3,7,6,2)])
        if j==0:
            f.b.put('#562920',v,[(0,4,7,3)])
        if j==21:
            f.b.put('#562920',v,[(1,2,6,5)])
    def bend(u,d,z):
        return pt(u/r,r-d,z)
    # Pixel heights differ across the two columns in the oblique map view.
    # Store the interval on each board, rather than forcing a uniform pitch.
    if sign>0:
        text = '卢里同欢影城享誉'
        prefix = '上联'
        spans = [(70,118,.120),(130,176,.133),(193,237,.153),(251,298,.151),
                 (320,364,.145),(382,428,.159),(443,497,.125),(512,561,.146)]
        run = 638
    else:
        text = '燕云翩舞艺林增色'
        prefix = '下联'
        spans = [(76,128,.154),(140,197,.146),(211,256,.151),(274,334,.159),
                 (360,413,.141),(428,482,.151),(501,560,.149),(581,629,.135)]
        run = 706
    ranges = [(0,z1-(z1-z0)*b/run,w,(z1-z0)*(b-a)/run) for a,b,w in spans]
    p = row([prefix+k for k in text],ranges)
    relief(f,p,0,'metal:#ddc786','metal:#866736',.007,point=bend)
    for z in (z0+.028,z1-.015):
        _button(f,x,y-r,z,.031)

def pavilion(f,n):
    # Inscription reads right to left. The signature and the small seal
    # rectangles have different elevations. Unreadable seals are not typeset.
    y = -1.855
    f.box('#57271e',0,y+.061,4.109,1.798,.122,.947)
    f.box('#4b231e',0,y+.105,4.108,1.767,.161,.937)
    for z in (4.114,5.044):
        f.box('#744033',0,y-.002,z,1.782,.009,.008)
    for sign in (-1,1):
        f.box('#713328',sign*.894,y-.002,4.121,.009,.009,.923)
    p = row(['亭额'+k for k in ('落款','亭','云','燕')],
            [(-.751,4.366,.128,.449),(-.392,4.361,.478,.517),
             (.053,4.403,.306,.427),(.504,4.349,.486,.526)])
    relief(f,p,y,'metal:#ceb57c','metal:#856136',.013)
    f.box('enamel:#932d2c',-.753,y-.003,4.278,.079,.008,.078)
    f.box('enamel:#9d3b33',.805,y-.003,4.709,.042,.008,.123)
    for k in (-1,1):
        _button(f,k*.475,y,4.163,.051)
        _scroll(f,k*2.81*sin(pi/n),-2.81*cos(pi/n),k)
