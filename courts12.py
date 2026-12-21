"""Entrances to the six teaching courts. See COURTS12.md for the measured elevations.

The local wall faces -Y. Coordinates of each outline in courts12.json are
(x, z), positive up, in 1/20000 of the measured bounds, rings outside first.
They carry both the brush and the counters. No font, photograph or network at
build time. The two Academic Centre lines retain their individual tracking.
"""
from functools import lru_cache
from pathlib import Path
from math import hypot, atan2
import json
import shapely as sh
from buildings import Frame
from gateletters12 import relief

W='#e5e5dd'
D='metal:#40434a'
N='metal:#303940'
M='metal:#a7aba9'
R='wall:#ab503c'
GL='glass:#3f5562'
G='glass:#526977'
DL='glass:#2d4046'
SL='metal:#4e555d'
INK='enamel:#292d35'
CN='郑蔡翠菊教学楼'
EN='Cheng Tsoi Tsui Kuk Academic Centre'

@lru_cache(None)
def profiles():
    return json.loads(Path(__file__).with_suffix('.json').read_text(encoding='utf-8'))

def trace(k,x,z,w,h):
    def loop(path):
        return [(x+(a/20000-.5)*w,z+b*h/20000) for a,b in zip(path[::2],path[1::2])]
    shape=sh.MultiPolygon([sh.Polygon(loop(p[0]),[loop(r) for r in p[1:]]) for p in profiles()[k]])
    if not shape.is_valid:
        raise ValueError('Bad court lettering '+k)
    return sh.set_precision(sh.set_precision(shape,.00025),0.)

def script(f,k,x,y,z,w,h,col,edge,thickness):
    relief(f,trace(k,x,z,w,h),y,col,edge,thickness)

def plate(f,x,y,z,w,h,m='#e5dfcf',rim='#a8a398'):
    f.box(rim,x,y-.011,z,w,.035,h)
    f.box(m,x,y-.034,z+.014,w-.028,.024,h-.028)
    return y-.047

def middle(f):
    # Marker in the JJC photo occupies 185 of the 665 pixels of the spandrel.
    y=plate(f,.038,-.194,4.638,1.56,.624,'#f4f2e8','#d3d0c7')
    for k,x,z,w,h in [('東',-.388,4.791,.287,.357),('中',.025,4.731,.154,.396),('院',.459,4.789,.336,.325)]:
        script(f,k,x,y,z,w,h,'metal:#4b4a49','#262932',.013)

def lake_plaque(f,x,y,z,name):
    # The light plaque is a rectangle of 8 x 4 tiles within the red wall.
    w,h=1.344,.607
    f.box('#ad9a7d',x,y-.006,z,w+.015,.023,h+.017)
    for j in range(4):
        for i in range(8):
            f.panel(('#e7d8bc','#e8dabe','#e4d5b9')[(j*11+i*7)%3],
                    x+(i-3.5)*w/8,y-.020,z+j*h/4,w/8-.006,h/4-.005)
    first=name[0]
    u,v={'上':(.317,.273),'中':(.139,.417),'下':(.388,.258)}[first]
    script(f,first,x-.197,y-.020,z+.295-v/2,u,v,'enamel:#382f2a','#372a22',.005)
    script(f,'院',x+.259,y-.020,z+.123,.391,.357,'enamel:#382f2a','#372a22',.005)

def transom(f,x,y,base,w,h,open_=False):
    """Top-hung ventilator, complete with the two edge returns and its sill."""
    lift=.19 if open_ else .018
    def point(u,v):return f.p(x+u,y-lift*(1-v/h),base+v)
    def pane(col,u,v,r,t):
        f.b.put(col,[point(u,v),point(r,v),point(r,t),point(u,t)],[(0,1,2,3)])
    rim=.047
    pane('glass:#728997' if open_ else G,-w/2+rim,rim,w/2-rim,h-rim)
    for d in (-w/2,w/2-rim):pane(M,d,0,d+rim,h)
    for d in (0,h-rim):pane(M,-w/2+rim,d,w/2-rim,d+rim)
    if open_:
        for d in (-w/2,w/2):
            f.b.put(N,[point(d,h),point(d,0),f.p(x+d,y,base)],[(0,1,2) if d<0 else (2,1,0)])
        f.box(SL,x,y-lift,base-.018,w,.058,.042)

def sill(f,x,y,z,w):
    f.box('#aea99f',x,y-.046,z-.069,w+.091,.18,.069)

def step(f,x,y,z,w,n,d=.369):
    for j in range(n):
        run=d*(n-j)
        f.box('road:#c2b6a4',x,y-run*.5,z*j/n,w-.048*j,run,z/n)
        f.box('#827d72',x,y-run-.004,z*(j+1)/n-.033,w-.048*j,.041,.026)

def upper(f):
    """West entrance under four glazed bays. Local zero at the sign column."""
    pitch=4.68
    # Chord of the lower portal and its five cladded supports, including the
    # central sign support. Head flashing and joint lines follow marker 100.
    f.box('road:#bdb8ad',0,-.86,.008,20.01,2.03,.645)
    step(f,0,-1.847,.653,22.17,5,.328)
    for i in range(-2,3):
        x=pitch*i
        f.box('#d6d5cd',x,-.874,.653,.748,1.78,10.586)
        f.panel('#aaafb0',x,-1.766,.653,.715,10.586)
        for v in (-.323,.323):f.box(W,x+v,-1.769,.654,.053,.091,10.566)
        for z,t in zip([.653,2.783,4.918,7.044,9.177],[2.783,4.918,7.044,9.177,11.23]):
            f.panel('#e6e7e3',x,-1.789,z+.011,.569,t-z-.021)
    y=plate(f,0,-1.79,2.82,.577,2.078,'#deded0','#b7b6a7')
    for k,x,z,w,h in [('東',-.004,4.279,.291,.314),('上',-.006,3.729,.287,.244),('院',.001,3.127,.318,.288)]:
        script(f,k,x,y,z,w,h,INK,'#24262d',.018)
    for i in range(4):
        x=(i-1.5)*pitch
        # Dark jambs leave four deep shaded door recesses.
        for s in (-1,1):
            u=x+s*1.478
            f.box(N,x+s*1.012,-.739,.651,.108,1.71,3.251)
            f.box('#afb0a8',x+s*1.04,1.268,.65,.127,2.81,3.31)
            f.panel(DL,u,-1.494,.655,.908,3.181)
            for a in (-.46,.46):f.box(N,u+a,-1.512,.659,.073,.134,3.237)
            f.box(N,u,-1.524,1.794,.895,.084,.071)
        f.box('#504f4a',x,.49,3.789,2.14,4.06,.12)
        f.box('#777671',x,1.19,.575,2.06,3.04,.078)
        f.box('#302e2b',x,2.607,.651,2.12,.099,3.165)
        for u in (x-.48,x+.48):
            f.panel('glass:#213238',u,2.539,.719,.899,2.563)
        f.box('#393b3b',x,-1.508,3.746,2.134,.162,.132)
        f.panel(GL,x,-1.475,3.861,3.94,2.304)
        f.box(W,x,-.811,6.144,3.966,1.656,2.083)
        f.box('#cccfc9',x,-1.647,6.681,3.957,.062,1.031)
        f.box(W,x,-1.688,6.713,3.963,.037,.945)
        f.box('#9a9f9e',x,-1.676,7.689,3.964,.094,.038)
        f.panel(G,x,-1.481,8.218,3.933,2.919)
        for u in (-1.906,-.95,.95,1.906):
            for z,h in ((3.827,2.341),(8.186,2.958)):
                f.box(N,x+u,-1.522,z,.085,.134,h)
        for z in (3.804,5.083,6.06,8.216,9.165,11.016):
            f.box(N,x,-1.524,z,3.877,.131,.079)
        for s in (-1,1):
            u=x+1.428*s
            f.box(N,u,-1.518,10.016,.917,.114,.069)
            transom(f,u,-1.581,9.275,.903,.742,i>0 or s>0)
    # End reveals close the sides of the portal up to the head.
    for s in (-1,1):
        f.box('#deded7',s*9.696,-.717,.658,.074,1.956,10.89)
    f.box('#c5c6c2',0,-.912,11.185,19.55,1.952,1.943)
    f.box(W,0,-1.885,11.286,19.628,.146,.302)
    f.box('#a3a8a5',0,-1.917,11.585,19.695,.128,.076)
    f.box(W,0,-1.879,11.666,19.778,.201,.118)
    f.box(W,0,-1.853,11.784,19.694,.162,1.146)
    f.box('#a5a9aa',0,-1.933,12.931,19.695,.092,.096)
    f.box(W,0,-.919,13.034,19.819,2.176,.304)
    for u in (-5.05,-4.27,0,4.32,5.04):
        f.panel('#bfbfba',u,-1.936,11.795,.018,1.122)
    # The second red frontage ends with a single narrow, uninterrupted
    # stair light to the right. Four clerestories over the entrance.
    f.box('wall:#9b523e',4.15,-.06,11.189,27.15,.61,4.913)
    f.box('wall:#9b523e',13.72,-.06,.023,8.01,.61,11.172)
    f.box(W,4.14,-.196,16.109,27.24,.621,.197)
    f.box(SL,4.14,-.37,16.481,27.112,.052,.043)
    for k in range(13):f.box(SL,-9.38+k*2.25,-.37,16.273,.035,.046,.208)
    for k in range(4):
        x=pitch*(k-1.5)
        f.panel(G,x,-.384,12.965,2.831,1.624)
        for u in (-1.39,-.783,.783,1.39):f.box(N,x+u,-.419,12.954,.064,.108,1.673)
        f.box(N,x,-.429,14.589,2.873,.122,.081)
        for s in (-1,1):f.box(N,x+s*1.102,-.425,14.086,.622,.107,.052)
    x=12.549
    f.panel(GL,x,-.384,1.487,.841,13.07)
    for s in (-1,1):f.box(N,x+.421*s,-.412,1.464,.056,.172,13.176)
    for k in range(14):
        z=1.486+.998*k
        f.box(N,x,-.424,z,.86,.095,.052)
        if k in (2,6,10):f.box('#bdbeb8',x,-.438,z+.061,.79,.054,.775)
        if k in (0,4,8):transom(f,x,-.472,z+.056,.769,.902,k!=0)
    sill(f,x,-.492,1.478,.824)
    f.post('#d6d6cb',9.91,-.452,.06,15.005,.059,8)
    f.post('#e9e8e2',9.91,-.452,15.023,.181,.135,9)
    for z in (1.464,4.922,8.924,13.576):
        f.box('#8e8e82',9.91,-.413,z,.161,.202,.051)
    # Set-back five-storey wall. Only the parts visible past the portal are
    # assembled here, the rest of the footprint remains in east8.
    for k in range(7):
        u=-17.928+4.115*k
        for j in range(5 if k<2 else 1):
            level=j if k<2 else 4
            z=level*3.98
            f.panel('#e3e1d7',u,-.059,z+.12,3.497,3.443)
            f.panel(G if level>0 else DL,u,-.084,z+.957,2.805,2.31)
            for s in (-1,1):
                for dx in (.792,1.421):f.box(N,u+s*dx,-.102,z+.958,.056,.096,2.303)
                f.box(N,u+s*1.102,-.11,z+2.562,.585,.087,.054)
            f.box(N,u,-.117,z+3.257,2.91,.085,.074)
            sill(f,u,-.093,z+.933,2.768)
            f.box(W,u,-.091,z+.03,4.097,.24,.544)
    f.box(W,-5.587,-.034,19.623,28.714,.271,.248)


def curved(u):
    return .021*u*u

def chord(f,a,b):
    v=curved(b)-curved(a)
    return Frame(f.b,f.p(a,curved(a)),f.a+atan2(v,b-a)),hypot(b-a,v)

def lower_glass(f,a,b,n,z):
    # Segmented curtain wall with continuous transom heights. The concrete
    # portal interrupts the two innermost bays up to the top of the shutter.
    for j in range(n):
        q,w=chord(f,a+(b-a)*j/n,a+(b-a)*(j+1)/n)
        q.panel(GL if j%2 else DL,w/2,-.011,z,w+.014,5.042-z)
        q.box(N,0,-.037,z-.008,.061,.123,5.082-z)
        if j==n-1:q.box(N,w,-.037,z-.008,.061,.123,5.082-z)
        for h in (z,2.975,3.965,4.994):
            if h>=z:q.box(N,w/2,-.041,h,w+.027,.116,.064)

def western_lower(f):
    """Convex facade on the Xuesen Road side of the East Lower Court."""
    # Solid three-stepped apron, with a ramp on the left of the photograph.
    f.box('road:#bab2a0',0,-.483,.012,15.76,1.281,.432)
    step(f,.172,-1.11,.443,15.764,3,.373)
    ramp=[(-9.51,-2.979),(-7.712,-2.979),(-7.712,.263),(-9.51,.263)]
    from buildings import BOX
    f.b.put('road:#c8b99d',[f.p(x,y,.018) for x,y in ramp]+
            [f.p(x,y,.055 if y<0 else .452) for x,y in ramp],BOX)
    for x in (-9.49,-7.734):
        f.b.put('#c2ae8f',[f.p(x+u,y,z+dh) for dh in (0,.105) for u,y,z in
                           [(-.073,-2.97,.045),(.073,-2.97,.045),(.073,.31,.452),(-.073,.31,.452)]],BOX)
    # Cap and front band. Keep the chord between consecutive samples small,
    # so raised lettering cannot dip behind its support.
    for j in range(40):
        a=-10+j*.5
        def section(col,front,back,base,top):
            # Shared X cuts through the rear and front arcs ensure no wedge
            # of daylight can appear under the eave when viewed obliquely.
            pts=[f.p(x,y+curved(x),h) for h in (base,top)
                 for x,y in ((a,front),(a+.5,front),(a+.5,back),(a,back))]
            faces=BOX[:3]+BOX[4:5]
            if j==0:faces+=BOX[5:6]
            if j==39:faces+=BOX[3:4]
            f.b.put(col,pts,faces)
        section('#ac6054',-.195,.353,5.242,6.646)
        section('#794638',-.22,.342,5.191,5.242)
        section(W,-.196,.392,5.063,5.191)
        section(W,-.203,.425,6.646,6.753)
        section(SL,-1.078,1.713,7.844,8.078)
        if j%2==0:f.box('#373c40',a,curved(a)-1.079,7.847,.017,.028,.222)
    for x in (-6.81,-2.853,2.853,6.81):
        q,_=chord(f,x-.006,x+.006)
        q.box('#905044',.006,-.202,5.242,.02,.031,1.386)
    for s in (-1,1):
        # White members are deep paired blades under the cap. The shorter
        # front returns do not reach grade. Brick and stone are separate.
        for x,w in ((5.102,1.98),(9.619,1.22)):
            u=s*x
            q,_=chord(f,u-.005,u+.005)
            q.box(R,.005,.433,.002,w,1.135,5.074)
            q.box(W,.005,-.305,1.965,.364,.509,4.79)
            q.box('#dadbd1',.005,.009,6.737,.426,1.692,1.064)
            q.box(W,.005,-.04,7.721,.389,2.032,.126)
            q.box('#f1ede1',.005,-.562,2.011,.314,.041,5.765)
            q.box('#bcbeb7',.005,-.391,1.939,.38,.367,.049)
        q,w=chord(f,*sorted((s*2.09,s*4.105)))
        q.box(R,w/2,.171,.001,w+.042,.586,.839)
        q,w=chord(f,*sorted((s*6.063,s*9.065)))
        q.box(R,w/2,.171,.001,w+.042,.586,.831)
        lower_glass(f,*sorted((s*2.06,s*4.15)),2,.818)
        lower_glass(f,*sorted((s*6.06,s*9.072)),3,.818)
    lower_glass(f,-2.068,2.068,5,3.984)
    # Right pier in the marker photo, about halfway between glass and blade.
    x=4.56
    q,_=chord(f,x-.003,x+.003)
    y=plate(q,0,-.137,2.382,.472,1.171,'#f0eadc','#c1a995')
    for k,v,w,h in [('東',3.179,.184,.237),('下',2.864,.222,.157),('院',2.513,.217,.205)]:
        script(q,k,0,y,v,w,h,'metal:#51483e','#322f2a',.014)
    # The wall of portrait panels at the rear is only legible as subdivisions.
    # No invented names or likenesses. The foreground opening remains empty.
    f.box('road:#938b7f',0,2.058,.009,4.037,4.372,.434)
    for s in (-1,1):
        f.box(N,s*2.087,.011,.44,.157,.713,3.604)
        f.box('#c3c0b3',s*2.005,2.099,.446,.126,4.193,2.433)
        f.box(N,s*2.075,-.339,3.029,.171,.045,.014)
    f.box(N,0,-.033,3.956,4.326,.503,.129)
    for x in (-.701,.701):f.panel('#25292c',x,-.29,3.958,.017,.126)
    f.box('#c5c2b9',0,.081,2.971,4.01,.601,.868)
    f.panel('#e6e4dc',0,-.241,2.995,3.965,.81)
    for j in range(13):f.panel('#d5d4cc',0,-.243,3.007+j*.062,3.949,.009)
    f.box('#403d36',0,4.156,.449,3.991,.105,2.538)
    f.box('#bebfb5',0,4.062,.61,3.973,.082,2.309)
    for k in range(5):
        for i in range(12 if k else 5):
            u=(i-5.5)*.321
            z=.786+k*.417
            f.panel(('#353735','#3d3834','#333131')[(k*2+i)%3],u,4.012,z,.302,.386)
            f.panel('#968975',u,4.007,z,.295,.055)
    # White cast metal in both scripts. Lift off the arc by less than a
    # millimetre at each chord. Rendering is actual relief from all angles.
    def bend(x,y,z):
        return f.p(x,y+curved(x),z)
    for k,z,w,h,d in [(CN,5.973,4.329,.369,.059),(EN,5.601,4.856,.278,.034)]:
        p=trace(k,-.015,z,w,h)
        relief(f,p,-.193,'metal:#ece6d4','metal:#3b302b',d,point=bend)

def eastern_lower(f):
    """Recessed east side of the same teaching building, from ce.sjtu.edu.cn."""
    # The rectangular floor-to-soffit reveal is charcoal metal with large
    # butt-jointed sheets. The entrance within it is a white frame.
    for s in (-1,1):
        x=s*6.821
        f.box(SL,x,-.738,.015,.356,2.052,9.472)
        for j in range(1,9):
            z=.404+1.025*j
            f.box('#38393e',x,-1.765,z,.367,.012,.016)
            f.box('#323943',x-s*.18,-.741,z,.017,2.011,.015)
        for y in (-1.034,-.245):f.box('#393c41',x-s*.178,y,.393,.023,.015,8.923)
    f.box(SL,0,-.738,9.229,13.991,2.053,.299)
    for k in range(-4,5):
        x=k*1.492
        f.box('#34373d',x,-1.767,9.237,.015,.012,.283)
        f.box('#2d353b',x,-.768,9.225,.016,1.994,.013)
    f.box(R,0,.179,6.181,13.374,.398,3.052)
    for k,z,w,h,d in [(CN,7.533,7.557,.675,.078),(EN,7.164,7.784,.385,.048)]:
        script(f,k,-.047,-.024,z,w,h,'metal:#ded4bc','metal:#544235',d)
    for s in (-1,1):
        x=s*4.979
        f.panel(DL,x,-.039,.482,3.193,5.711)
        for u in (-1.58,0,1.58):f.box(N,x+u,-.089,.455,.073,.163,5.733)
        for z in (.481,2.891,3.989,5.095,6.105):
            f.box(N,x,-.092,z,3.239,.183,.076)
        f.box('#e1e0d8',s*3.168,.173,.391,.262,.785,5.803)
        f.box('#c0bfb7',s*3.077,2.611,.39,.181,4.712,5.695)
    f.box('road:#aea498',0,1.893,.008,6.201,6.214,.419)
    f.box('#e7e4d9',0,.164,5.978,6.425,.772,.193)
    f.box('#c5c3b9',0,2.564,5.886,6.171,4.951,.156)
    for j in range(6):
        f.box('#bebdb5',0,.45+.772*j,5.712,6.111,.167,.182)
    f.box('#2d2c2c',0,4.767,.413,6.117,.195,5.44)
    f.box('#acaca3',0,4.525,3.081,6.081,.424,1.076)
    f.box('#d3d2c5',0,4.29,4.115,6.081,.154,.069)
    for s in (-1,1):
        f.box('wall:#854737',s*2.865,4.113,.426,.321,.36,5.271)
        f.box('#cecdbe',s*2.865,4.098,.429,.345,.389,.649)
    for j in range(7):f.box('#58524b',.781*(j-3),4.642,.464,.034,.033,2.416)
    f.box('road:#b4aea3',0,-.444,.009,13.415,.979,.413)
    step(f,0,-.893,.422,13.52,3,.323)
