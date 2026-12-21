"""SJTU exterior kit. ENU metres. All unmeasured facade details are estimates.
Shapely >=2.1, GEOS>=3.10. For Chinese lettering optionally install fonttools
and set SJTU_FONT to the path to a Noto CJK font (.ttc SC is face #2).
"""
import os, random
from math import sin, cos, pi, hypot, atan2, sqrt
from functools import lru_cache
from collections import defaultdict
import shapely as sh
from shapely.geometry.polygon import orient
STONE='#e2daca'; PALE='#efe6d7'; BRONZE='#705038'; GOLD='#d9b376'; STEEL='#525d61'
SHADE='#464649'; TILE='#34383a'; RED='wall:#ad5242'; LIGHT='light:#ffda91'
GLASS=['glass:#456575','glass:#577887','glass:#406074','glass:#668590','glass:#355363']
class Batch:
    def __init__(self,uid,mesh):
        self.id=uid
        self.out=mesh
        self.layers=defaultdict(lambda:([],[]))
    def put(self,m,v,f):
        a,b=self.layers[m]
        i=len(a);a.extend(v)
        b.extend(tuple(j+i for j in face) for face in f)
    def flush(self):
        for m,(v,f) in self.layers.items():
            if v and f:self.out(self.id,m,v,f)
        self.layers.clear()
BOX=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
class Frame:
    """Local X along wall, local Y inward. Vertical coordinate is base."""
    def __init__(self,b,o,a):
        self.b=b;self.o=o;self.a=a;self.c=cos(a);self.s=sin(a)
    def p(self,x,y,z=0):
        return (self.o[0]+x*self.c-y*self.s,self.o[1]+x*self.s+y*self.c,z)
    def box(self,m,x,y,z,w,d,h):
        w/=2;d/=2
        self.b.put(m,[self.p(x+i,y+j,k) for k in (z,z+h) for i,j in ((-w,-d),(w,-d),(w,d),(-w,d))],BOX)
    def panel(self,m,x,y,z,w,h):
        w/=2
        self.b.put(m,[self.p(x-w,y,z),self.p(x+w,y,z),self.p(x+w,y,z+h),self.p(x-w,y,z+h)],[(0,1,2,3)])
    def post(self,m,x,y,z,h,r,n=12):
        v=[self.p(x+r*cos(i*2*pi/n),y+r*sin(i*2*pi/n),k) for k in (z,z+h) for i in range(n)]
        self.b.put(m,v,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[(n,i+n,i+n+1) for i in range(1,n-1)])
    def label(self,m,s,x,y,z,size,spacing=1.12):
        for i,ch in enumerate(s):
            tris=glyph(ch)
            v=[self.p(x+size*((i-(len(s)-1)*.5)*spacing+u),y,z+size*w) for t in tris for u,w in t]
            if v:self.b.put(m,v,[(k,k+1,k+2) for k in range(0,len(v),3)])
def tess(poly):
    for t in sh.constrained_delaunay_triangles(poly).geoms:
        yield list(orient(t,1).exterior.coords)[:3]
@lru_cache(None)
def font():
    path=os.getenv('SJTU_FONT','/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc')
    if not os.path.exists(path):return None
    try:
        from fontTools.ttLib import TTFont
    except ImportError:return None
    t=TTFont(path,fontNumber=2 if path.lower().endswith('.ttc') else 0)
    return t.getGlyphSet(),t.getBestCmap(),t['head'].unitsPerEm
@lru_cache(None)
def glyph(ch):
    if not font():return []
    from fontTools.pens.basePen import BasePen
    gs,cmap,em=font()
    if ord(ch) not in cmap:return []
    loops=[]
    class Pen(BasePen):
        def _moveTo(self,p):loops.append([p])
        def _lineTo(self,p):loops[-1].append(p)
        def _curveToOne(self,a,b,c):
            p=loops[-1][-1];self._lineTo(tuple((p[i]+3*a[i]+3*b[i]+c[i])/8 for i in (0,1)));self._lineTo(c)
    gs[cmap[ord(ch)]].draw(Pen(gs))
    poly=sh.Polygon()
    for ring in loops:
        if len(ring)>2:poly=poly.symmetric_difference(sh.Polygon([(x/em-.5,y/em+.12) for x,y in ring]).buffer(0))
    return list(tess(poly.simplify(.006)))
def shell(b,poly,m,h,z=-.055,roof='#93908a'):
    for r in [poly.exterior,*poly.interiors]:
        q=list(r.coords)[:-1];n=len(q)
        b.put(m,[(x,y,k) for k in (z,h) for x,y in q],[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
    v=[(x,y,h) for t in tess(poly) for x,y in t]
    b.put(roof,v,[(k,k+1,k+2) for k in range(0,len(v),3)])
def entry(fr,x,s,tall=False):
    for i in range(4):fr.box('#b7b2a9',x,-.7+.175*i,.12*i,3.8,1.4-.35*i,.12)
    w=4.45
    fr.box(STEEL,x,-.08,.48,w-.6,.16,2.6)
    for i in range(4):
        p=x+(i-1.5)*.88
        fr.panel(GLASS[2],p,-.168,.59,.8,2.30)
        fr.box(GOLD,p+(.27 if i%2==0 else -.27),-.203,1.31,.035,.07,.54)
    h=3.18 if not tall else 5.85
    for sign in (-1,1):
        fr.box(STONE,x+sign*2,-1.69,0,.27,.27,h)
        fr.box(STEEL,x+sign*1.22,-1,h-.18,.12,2,.18)
    fr.box('#a89c8d',x,-1,h,w,2.12,.25)
    fr.box('#cfc5b0',x,-2.01,h+.1,w+.03,.23,.50)
    fr.box(LIGHT,x,-1.85,h-.025,2.15,.12,.05)
    if s:fr.label(BRONZE,s,x,-2.135,h+.165,min(.38,3.9/(len(s)*1.12)))
def facade(b,d):
    name=d['name']; kind=d['kind']; uid=d['id']; rng=random.Random(uid)
    poly=orient(sh.Polygon(d['points'],d.get('holes',[])),1)
    if uid=='w279309242':
        east(b,poly);return
    h=d['height'];N=max(1,int(d['levels']));dh=h/N
    tower=uid=='w1467754477';bao=uid=='w279302450';lib=uid=='w279301643'
    chen=name=='陈瑞球楼';hall=name=='菁菁堂';gym=name=='霍英东体育中心'
    old=name in ('上院','下院','中院','东中院','东下院');dorm=kind=='dorm'
    detailed=old or tower or lib or bao or chen or hall or gym or name=='东上院' or kind=='dining'
    palette=['#b5735f','#c48970','#ccc1aa','#ab7665','#b89b83'] if dorm else ['#ccc5b7','#c59f85','#ab6a56','#b96956','#d7ceba']
    wall='wall:'+rng.choice(palette)
    if old or chen or tower or bao:wall='wall:'+('#ad5142' if bao else '#a55b49')
    if lib or hall or gym or name=='第二餐饮大楼':wall='wall:#ded9d0'
    route=name in WEST_DORMS or name in ('东上院','第一餐饮大楼')
    if name=='东上院':wall='wall:#a55f47'
    if name=='第一餐饮大楼':wall='wall:#d6cdbf'
    if name in WEST_DORMS:wall='wall:'+rng.choice(('#e0c2a5','#e4c8b2','#dcb79f'))
    shell(b,poly,wall,h,roof=rng.choice(['#817e78','#a6a099','#908e88']))
    if name in WEST_DORMS:dorm_roof(b,poly,h)
    ent=sh.Point(d['entry']);done=False
    for ring in [poly.exterior,*poly.interiors]:
        q=list(ring.coords)
        for p,r in zip(q,q[1:]):
            dx,dy=r[0]-p[0],r[1]-p[1];L=hypot(dx,dy)
            if L<.12:continue
            fr=Frame(b,p,atan2(dy,dx));mid=L*.5
            front=fr.s>-.25 and fr.c>.45
            fr.box('#d4c9b6',mid,0,h-.21,L+.075,.37,.28)
            if h>=6 and not gym and name not in WEST_DORMS:
                fr.box(wall,mid,.09,h+.05,L+.03,.22,.53)
                fr.box('#dad6cc',mid,.09,h+.58,L+.06,.36,.085)
            fr.panel('#766c61',mid,-.028,-.05,L,.47)
            if L<1.8:continue
            line=sh.LineString([p,r])
            door=(not done and L>=5 and line.distance(ent)<.035)
            x0=min(L-2.32,max(2.32,line.project(ent))) if door else -15
            if route:
                route_wall(fr,L,d,door,x0,rng,wall)
                done=done or door
                continue
            if name=='东中院' and 257<fr.p(mid,0)[0]<259 and -1<fr.p(mid,0)[1]<2:
                middle_gallery(fr,L)
                continue
            if door:
                done=True
                entry(fr,x0,name if detailed or kind=='lab' else '',name=='东上院')
            band=lib or tower or (name=='第一餐饮大楼') or (hall and (fr.c<-.65 or abs(fr.c)<.55)) or (chen and door) or (bao and L>10)
            if tower and not front and fr.c<-.3:band=False
            count=max(1,round((L-.3)/(2.55 if band else 3.55)))
            w=(L-.3)/count;ww=w*(.93 if band else .67 if dorm else .74)
            if band and not bao:
                for j in range(1,count):
                    fr.box(PALE if not tower else STEEL,.15+j*w,-.081,.18,.09,.18,h-.37)
            if chen and L<16:fr.panel(STONE,mid,-.025,h*.6,L,h*.38)
            if lib and L>24 and front:
                for j in range(0,count,2):fr.box(RED,.15+j*w,-.34,dh,.82,.78,h-dh+.33)
            if old or dorm or bao or lib or tower or chen or gym:
                for i in range(1,N):
                    if old or lib or tower or gym or bao:
                        fr.box('#ded9cf' if not bao else '#b3634b',mid,-.14,i*dh-.09,L+.04,.36,.21)
                    else:fr.panel('#d9c6ad',mid,-.047,i*dh,L,.12)
            for i in range(N):
                if (gym or hall) and not band and i>0:continue
                z=dh*i+(.19 if band else .25)*dh;hh=dh*(.425 if bao else .70 if band else .52)
                if band and not bao:
                    for k in (.23,.78):
                        fr.panel(STEEL,mid,-.112,z+k*hh,L,.067)
                for j in range(count):
                    x=.15+(j+.5)*w
                    if i==0 and abs(x-x0)<2+ww*.5:continue
                    if tower and not band and j%3:continue
                    col=rng.choice(GLASS[:4]) if rng.random()>.04 else LIGHT
                    if not band:fr.panel('#7a7066' if (dorm or old) else '#efe4d3',x,-.041,z-.065,ww+.14,hh+.14)
                    fr.panel(col,x,-.071,z,ww,hh)
                    if detailed or (dorm and front) or kind=='lab':
                        fr.panel('#c2bdb2',x,-.092,z,.052,hh)
                    if detailed and not band:
                        fr.panel(STEEL,x,-.102,z+hh*.71,ww,.069)
                    if dorm and not front and j%3==0 and i>0:
                        fr.box('#d3ccc1',x+ww*.27,-.27,z-.57,.76,.46,.45)
                        fr.panel('#7d8380',x+ww*.27,-.507,z-.51,.61,.33)
                if i>0 and L>12 and (old or dorm) and front:
                    fr.box('#d3c9b9',mid,-.43,i*dh-.15,L,.95,.19)
                    fr.box(wall if old else '#948474',mid,-.854,i*dh,L,.12,.70)
                    fr.box(STEEL,mid,-.854,i*dh+.94,L,.07,.055)
                    for j in range(count+1):fr.panel(STEEL,.15+j*w,-.882,i*dh+.69,.055,.27)
            if bao and front and L>40:
                fr.box(RED,mid,-1.48,2.6*dh,25,3.1,.62)
                for x in (mid-10,mid+10,mid-4,mid+4):fr.post(RED,x,-2.43,0,2.6*dh,.37)
                for i,ch in enumerate('包玉刚图书馆'):fr.label(GOLD,ch,mid+11,-.2,9.4-i*1.26,1.01)
            if hall and L>18:
                fr.box(STONE,mid,-1,3.25,L,2.1,.65)
                for i,ch in enumerate('菁菁堂'):fr.label(BRONZE,ch,mid+L*.37,-.18,h-.98-i*.87,.80)
            if chen and door:
                fr.box(STONE,x0,2,h,5,5,4.3)
                fr.panel(GLASS[2],x0,-.19,h,4.54,3.6)
                for i,ch in enumerate('陈瑞球楼'):fr.label(GOLD,ch,x0+1,-.22,h-1.75-1.67*i,1.25)
    # roof access volume, louvred condensers, distinct from mapped wall height
    centre=poly.representative_point();R=min(6,centre.distance(poly.boundary)*.78)
    if R>2.4 and h>7 and not gym and name not in WEST_DORMS:
        q=list(poly.exterior.coords)
        p,r=max(zip(q,q[1:]),key=lambda pr:hypot(pr[1][0]-pr[0][0],pr[1][1]-pr[0][1]))
        f=Frame(b,(centre.x,centre.y),atan2(r[1]-p[1],r[0]-p[0]))
        f.box(wall,0,0,h,R*1.32,R*.96,2.36)
        f.box('#c1bdaf',0,0,h+2.36,R*1.37,R*1.02,.21)
        for i in range(4):f.panel(STEEL,0,-R*.48-.02,h+.72+.18*i,R*.78,.10)
        # Mechanical services kept within the footprint.
        for x in (-1.37,0,1.37):
            xx,yy,_=f.p(x,R*.48+1.6)
            if not poly.contains(sh.Point(xx,yy).buffer(1.14)):continue
            f.box('#564f47',x,R*.48+1.6,h,1.18,1.65,.17)
            f.box('#babbb4',x,R*.48+1.6,h+.17,1.06,1.53,.96)
            for yp in (1.26,1.97):
                f.post(STEEL,x,R*.48+yp,h+1.13,.058,.287,8)
                f.box('#a2a09d',x,R*.48+yp,h+1.19,.055,.54,.033)
                f.box('#a2a09d',x,R*.48+yp,h+1.19,.54,.055,.033)
            for i in range(4):f.panel(STEEL,x,R*.48+.829,h+.4+i*.124,.8,.065)
    if gym:
        c=poly.centroid
        t=Frame(b,(c.x,c.y),.34)
        rings=32
        v=[t.p(54*cos(i*2*pi/rings)*(1-j*.076),46*sin(i*2*pi/rings)*(1-j*.076),h+6*(1-(1-j*.076)**2)) for j in range(13) for i in range(rings)]
        for j in range(12):
            for i in range(rings):
                k=j*rings+i;u=j*rings+(i+1)%rings
                b.put('#bec3c4' if i%4 else '#9ca4a8',[v[k],v[u],v[u+rings],v[k+rings]],[(0,1,2,3)])
        for i in range(rings):b.put(GLASS[0],[v[-rings+i],v[-rings+(i+1)%rings],t.p(0,0,h+6)],[(0,1,2)])
def generate(data,mesh):
    for d in data['buildings']:
        b=Batch(d['id'],mesh)
        import site8,site9,site10
        if d['id'] in site10.IDS:site10.build(b,d)
        elif d['id'] in site9.IDS:site9.build(b,d)
        elif d['id'] in site8.IDS:site8.build(b,d)
        elif d['id'] in ('w279301641','w539852457','w539852458'):
            import third
            third.building(b,d)
        elif d['id'] in ('w288168320','w288168319','w288168318'):
            import dorm_east
            dorm_east.building(b,d)
        elif d['id'] in ('w279301638','w279302446','w279302448','w279309910'):
            from schools import school,art
            (art if d['id']=='w279309910' else school)(b,d)
        elif d['id'] in ('w279301643','w1467754477'):
            from main_library import building,tower
            (building if d['id']=='w279301643' else tower)(b,d)
        elif d['id']=='w279301645':
            from north import wing
            wing(b,d)
        elif d['id']=='w279302450':
            from north import shell_bao
            shell_bao(b,d)
        else:facade(b,d)
        b.flush()
    from schools import connectors
    connectors(data,mesh)
    for p in data.get('pois',[]):
        if p['id'] in ('n3268435577','sjtu300'):
            b=Batch(p['id'],mesh)
            if p['id']=='n3268435577':site9.build(b,p)
            else:siyuan(b,p['points'][0])
            b.flush()
def east(b,poly):
    # Traditional two-slope roof, with curved and raised eaves.
    c=poly.centroid;f=Frame(b,(c.x,c.y),1.91)
    for sign in (-1,1):
        f.box(RED,sign*8.45,0,0,5.65,13.2,7.4)
        f.box(STONE,sign*8.45,0,0,5.76,13.42,1.28)
        f.box(RED,sign*15.5,0,0,2.4,6,4.2)
        f.box(STONE,sign*15.5,0,0,2.53,6.2,.78)
        f.post('#8f2e23',sign*5.8,-6.8,0,7.4,.34)
        f.box(PALE,sign*6.62,-6.664,1.7,.8,.14,4.2)
        for i,ch in enumerate('交通大学'):f.label(BRONZE,ch,sign*6.62,-6.752,4.98-i*.89,.61)
    f.box(RED,0,0,6.53,22.6,13.22,1.5)
    f.box('#27504d',0,0,6.85,22.72,13.64,.51)
    for i in range(-14,15):
        f.box('#8c4029',i*.77,0,7.25,.44,14.66,.48)
        f.box('#16665d',i*.77,0,7.66,.56,15.02,.26)
        f.box(GOLD,i*.77,0,7.92,.36,15.32,.14)
    f.box('#2b393a',0,-6.95,6.78,4.8,.22,1.04)
    f.label(GOLD,'交通大学',0,-7.073,6.92,.83)
    def roof(w,d,z,H,off=0):
        for s in (-1,1):
            for i in range(90):
                def pt(k,j):
                    t=j/7;u=(k/45-1)
                    return f.p(off+u*w,s*d*t,z+H*(1-t)**1.75+.86*abs(u)**9*(.44+.56*t))
                for j in range(7):
                    v=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)]
                    b.put('#414a4b' if i%2 else TILE,v if s==1 else v[::-1],[(0,1,2,3)])
        f.box(TILE,off,0,z+H-.1,w*2,.55,.51)
    for s in (-1,1):roof(3.65,4,4.14,1.9,s*14.25)
    roof(12.84,8.2,8.06,3.54)
def south(b,o):
    f=Frame(b,o,.325);f=Frame(b,f.p(-3.78,0),.325)
    plaza(f,39,15)
    # granite courses frame a three-step mitred soffit
    for s in (-1,1):
        f.box('wall:#b4aa9d',s*7.55,0,-.02,2.65,6.06,18.97)
        for i in range(25):
            f.box('#ded7cd' if i%3 else '#d9d3c8',s*7.55,0,i*.7584,2.73,6.15,.739)
        f.box(STONE,s*5.8,0,13.3,1.02,6.08,2.25)
        for side in (-1,1):
            f.post(STONE,s*6.58,side*3.27,0,5.13,.33,18)
            for z,r,h in [(0,.5,.39),(.4,.43,.16),(4.64,.42,.15),(4.83,.53,.25),(5.1,.63,.21)]:
                f.post(PALE,s*6.58,side*3.27,z,h,r,18)
            f.box(STONE,s*6.58,side*3.27,5.3,1.56,1.53,.2)
        # mitred shoulders
        v=[f.p(s*x,y,z) for y in (-3.075,3.075) for x,z in [(5.61,13.81),(5.61,15.45),(3.25,15.45)]]
        b.put(STONE,v,[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)])
        # pairs of columns on either side of the traffic lanes
        for i in range(8):
            k=i/7;x=s*(17+19*k);y=1.3-5*k*k
            for a in (-1,1):
                f.post(STONE,x,y+a*1.09,0,4.6,.31)
                for z,h,r in [(0,.23,.49),(.23,.16,.39),(4.25,.2,.4),(4.45,.18,.51)]:f.post(PALE,x,y+a*1.09,z,h,r)
            if i:
                prev=(i-1)/7;dx=s*19/7;dy=-5*(k*k-prev*prev)
                u=Frame(b,f.p(x-dx*.5,y-dy*.5),.325+atan2(dy,dx))
                u.box(STONE,0,0,4.62,hypot(dx,dy)+.21,3.34,.74)
                u.box(PALE,0,0,5.3,hypot(dx,dy)+.25,3.62,.22)
    f.box('#afa698',0,0,15.19,12.5,6.04,3.76)
    for i in range(5):
        for j in range(5):f.box(STONE,(j-2)*2.45,0,15.168+i*.7584,2.434,6.15,.74)
    for i in range(6):f.box(PALE,0,-3+i*1.2,15.04,7.62,.11,.19)
    for i in range(-3,4):f.box(PALE,i*1.18,0,15.02,.12,6.1,.2)
    for s in (-1,1):
        for m,scale,y in [(PALE,1.1,3.125),('#ada699',.92,3.142)]:
            q=[(-3.22,0),(-2.35,-.86),(2.35,-.86),(3.22,0),(2.35,.86),(-2.35,.86)]
            b.put(m,[f.p(scale*x,y*s,17.38+z*scale) for x,z in q],[(0,1,2),(0,2,3),(0,3,4),(0,4,5)])
    for i in range(3):f.box(STONE,0,0,i*.13,7.36-i*.38,1.96-i*.28,.13)
    f.box('#d9caba',0,0,.39,6.3,1,1.84)
    f.box('#e4d8ce',0,0,2.23,6.46,1.13,.12)
    f.label(BRONZE,'交通大学',0,-.51,.82,.9,1.53)
def siyuan(b,o):
    from siyuan import gate
    gate(b,o)

def plaza(f,w,d):
    for i in range(-w,w,3):
        for j in range(-d,d,3):
            col='road:#c7b9ab' if (i+j)%2 else 'road:#cbbfb1'
            f.b.put(col,[f.p(i+x,j+y,-.018) for x,y in [(0,0),(3,0),(3,3),(0,3)]],[(0,1,2,3)])

# Breakfast route. Individually modelled facades over the original GIS shells.
WEST_DORMS={'西'+str(n) for n in range(8,25)}
def local_bar(f,m,x1,y1,z1,x2,y2,z2,width):
    """Small sloping brace in the YZ plane, or flat trim along X."""
    if abs(x1-x2)<.0001:
        angle=atan2(z2-z1,y2-y1)
        a=sin(angle)*width/2; c=cos(angle)*width/2
        v=[f.p(x1+i,y+j,z+k) for y,z in ((y1,z1),(y2,z2)) for i,j,k in
           [(-width/2,-a,c),(width/2,-a,c),(width/2,a,-c),(-width/2,a,-c)]]
        f.b.put(m,v,BOX)
    else:f.box(m,(x1+x2)/2,y1,z1,abs(x2-x1),width,width)

def cooling(f,x,z,y=-.29):
    f.box('#dbd7ca',x,y,z,.79,.42,.52)
    f.panel('#9c988f',x+.26,y-.217,z+.08,.13,.34)
    for radius,dy,col in ((.215,.218,'#5d6464'),(.102,.232,'#8c9192')):
        v=[f.p(x-.087+radius*cos(i*pi/8),y-dy,z+.26+radius*sin(i*pi/8)) for i in range(16)]
        f.b.put(col,v,[(0,j,j+1) for j in range(1,15)])
    for i in range(-3,4):
        f.panel('#b6b6ac',x-.087,y-.244,z+.26+i*.053,.40-i*i*.013,.012)
    for s in (-1,1):f.box(STEEL,x+s*.27,y,z-.05,.045,.49,.055)

def dorm_roof(b,poly,h):
    # A hip-roof approximation from the wall footprint. No polygon dilation.
    # Distance-to-eave at each sample gives a common pitch even for L and T plans.
    import numpy as np
    a,y0,c,y1=poly.bounds
    x,y=np.meshgrid(np.arange(a,c,.96),np.arange(y0,y1,.96))
    mask=sh.contains_xy(poly,x,y)
    pts=sh.multipoints(np.stack([x[mask],y[mask]],1))
    border=poly.exterior.segmentize(.85)
    tri=sh.get_parts(sh.delaunay_triangles(sh.GeometryCollection([pts,border])))
    tri=tri[sh.covered_by(tri,poly.buffer(.00001))]
    if not len(tri):return
    xy=sh.get_coordinates(tri).reshape(-1,4,2)[:,:3,:].reshape(-1,2)
    z=h+.12+.325*sh.distance(sh.points(xy),poly.exterior)
    verts=np.column_stack([xy,z]).tolist()
    b.put('#b46156',verts,[(i,i+1,i+2) for i in range(0,len(verts),3)])

def route_entry(f,x,name,category):
    box=f.box
    for i in range(4):
        box('#a8a298',x,-.70+.175*i,.12*i,3.8,1.4-.35*i,.12)
        box('#d5caba',x,-1.393+.35*i,.12*i+.089,3.81,.03,.027)
    for j in range(-3,4):f.panel('#676561',x+j*.51,-1.405,.021,.012,.089)
    for s in (-1,1):
        f.post(STEEL,x+s*1.85,-1.35,.11,.87,.032)
        f.post(STEEL,x+s*1.85,-.24,.41,.87,.032)
        local_bar(f,STEEL,x+s*1.85,-1.35,.98,x+s*1.85,-.24,1.28,.056)
    box('#303838',x,-.062,.48,3.83,.13,2.89)
    for j in range(4):
        u=x+(j-1.5)*.92
        f.panel('glass:#25414d',u,-.14,.545,.871,2.22)
        f.panel('glass:#6a8287',u,-.14,2.84,.871,.42)
        box('#b8b6ab',u,-.178,1.265,.89,.057,.086)
        box('#d4c9ad',u+(.31 if j%2==0 else -.31),-.233,1.18,.035,.064,.59)
    for j in range(-2,3):box('#848c89',x+.92*j,-.158,.48,.054,.079,2.82)
    if category=='first':
        crimson='#ad2429'
        for s in (-1,1):
            box(crimson,x+3.32*s,-.43,0,.53,.91,7.56)
            box('#7a1a22',x+3.32*s,-.43,0,.56,.93,.29)
            local_bar(f,STEEL,x+s*3.24,-.85,7.42,x+s*3.24,-3.52,4.83,.065)
        box(crimson,x,-.43,3.31,6.42,.86,.43)
        box(crimson,x,-.43,4.39,6.68,.86,.35)
        for j in range(-5,6):
            box(crimson,x+.89*j,-2,4.53,.076,3.97,.135)
            if j<5:box('glass:#91a4a8',x+.89*j+.445,-2,4.625,.84,3.91,.057)
        box(crimson,x,-3.94,4.56,9.14,.124,.174)
        f.label('#952027',name,x,-.395,5.04,.75,1.3)
        return
    if category=='west':
        box('#c8c2b2',x,-1.13,3.24,5.05,2.35,.19)
        box('#514639',x,-2.28,3.32,5.1,.14,.173)
        for side in (-1,1):
            box('#928477',x+2.28*side,-1.91,0,.19,.22,3.25)
            box(STONE,x+2.28*side,-1.91,0,.255,.277,.47)
        box('#404a50',x,-2.37,3.11,1.5,.09,.633)
        f.label(PALE,name,x,-2.43,3.196,.442,1.23)
        box('#394148',x+2.1,-.18,1.26,.255,.11,.464)
        f.panel('light:#82bec9',x+2.1,-.241,1.47,.19,.179)
        box('#554c41',x-2.66,-.12,1.23,1.17,.14,.973)
        f.panel('#bad1c9',x-2.66,-.205,1.289,1.057,.86)
        for i in range(3):
            f.panel('#f2ead4',x-3.0+.338*i,-.22,1.48,.287,.514)
            for j in range(4):f.panel('#8b8d86',x-3.0+.338*i,-.23,1.55+j*.09,.222,.012)
    else:
        # Upper teaching hall entrance. Form assumed from nearby campus typology.
        for s in (-1,1):
            box('wall:#9a5643',x+s*2.38,-1.09,0,.48,1.83,6.97)
            box('#e7dcc4',x+s*2.38,-2.06,0,.565,.162,.56)
            box('#b89a80',x+s*2.38,-2.06,6.42,.59,.22,.39)
        box(STONE,x,-1.06,6.68,5.87,2.33,.38)
        box('#544e44',x,-1.33,3.41,5.63,2.71,.25)
        box('#d8c6a3',x,-2.65,3.48,5.68,.18,.76)
        f.label('#593521',name,x,-2.754,3.6,.55,1.35)
        for j in range(6):box('#806c58',x,-.28-j*.4,3.336,4.42,.085,.081)
        for j in range(-2,3):
            f.panel(GLASS[1],x+j*.819,-.175,3.89,.79,2.67)
            box('#b2b2a2',x+j*.819-.398,-.20,3.89,.04,.088,2.67)
    for j in (-1,1):box(LIGHT,x+1.17*j,-1.5,3.202,.52,.124,.047)

def curtain(f,L,h,x):
    """First dining hall. Red frame, tension braces and tall glazed entrance."""
    panel=f.panel;box=f.box
    n=max(2,round(L/1.48));step=L/n
    for j in range(n):
        u=(j+.5)*step
        for k in range(6):
            z=.15+k*1.87
            panel(('glass:#4d6870','glass:#5a7880','glass:#607989')[k//2],u,-.036,z,step-.029,1.858)
        box('#bac1bd',u-.5*step,-.09,.09,.055,.157,11.28)
    for k in range(7):box('#c5c5bc',L*.5,-.086,.122+k*1.87,L,.13,.058)
    for j in range(n):box('#e8dfca',(j+.5)*step,-.22,h-1.28,step-.024,.5,1.29)
    box('#c1baad',L*.5,-.39,h-.27,L,.41,.13)
    if x>=0:route_entry(f,x,'第一餐饮大楼','first')

def middle_gallery(f,L):
    """Western connection. The '东中院' inscription is visible in the source."""
    x=L/2;h=15.6;box=f.box
    for s in (-1,1):
        box('#655f57',x+3.44*s,-.4,0,.56,.89,9.12)
        box(RED,x+2.59*s,-.09,0,.61,.22,3.98)
    f.panel('#413931',x,-.087,0,5.01,7.7)
    for k in range(3):f.panel(GLASS[2],x+(k-1)*1.63,-.162,4.58,1.18,2.33)
    box('#ddccaa',x,-.74,3.66,6.48,1.57,.89)
    f.label(BRONZE,'东中院',x,-1.537,3.894,.434,1.25)
    for i in range(-14,15):box('#c1ad93',x+.221*i,-1.411,4.55,.029,.034,.824)
    box('#bbb5a0',x,-1.41,5.34,6.52,.072,.066)
    for k in range(-2,3):
        box('#c9b384',x+1.337*k,-1.07,7.79,1.32,2.23,1.57)
        box('#b7a275',x+1.337*k,-1.07,7.62,.084,2.24,.17)
    for i in range(-4,5):
        f.panel('glass:#8fa5a7',x+i*.999,-.137,10.69,.976,3.06)
        box('#857b68',x+i*.999-.496,-.139,10.62,.052,.1,3.21)

def route_wall(fr,L,d,door,x0,rng,wall):
    """Per-bay modules for the morning route. Retain the navigable entry point."""
    name=d['name'];h=d['height'];N=int(d['levels']);dh=h/N
    first=name=='第一餐饮大楼';west=name in WEST_DORMS;upper=name=='东上院'
    if first and (door or L>40):
        curtain(fr,L,h,x0 if door else -1)
        return
    if door:route_entry(fr,x0,name,'west' if west else 'upper')
    narrow=west and L<=17.6 and abs(fr.s)>.8 and L>=9
    if narrow:
        fr.label('#623f32',name[1:],L*.5,-.185,h*.765,1.12,1)
        for z in (.36,h-.65):fr.box('#e7d8c2',L*.5,-.056,z,L,.14,.16)
    count=max(1,round(L/(3.71 if west else 3.38)))
    step=L/count
    if L>5:
        fr.post('#b8afa2',.26,-.189,0,h-.14,.062,8)
        for i in range(N):fr.box('#81796e',.26,-.127,i*dh+.7,.173,.26,.06)
    balcony=west and fr.c>.65 and L>6.6
    rail='#696862';trim='#ddd5c3';dark='#484746'
    for i in range(N):
        base=dh*i
        if i and not narrow:
            fr.box('#eadfca' if west else '#d7cab7',L/2,-.112,base-.119,L,.254,.189)
        if narrow:continue
        for j in range(count):
            x=step*(j+.5)
            if door and abs(x-x0)<2.62+step*.34 and (i==0 or (upper and i<2)):continue
            if step<1.52:continue
            wh=dh*(.533 if west else .605)
            z=base+dh*(.228 if west else .218)
            w=step*(.54 if west else .761)
            fr.panel(dark,x,-.042,z-.085,w+.17,wh+.19)
            fr.panel(rng.choice(GLASS[1:4]),x,-.076,z,w,wh)
            # Light anodized frame, casement transom and a projecting sill.
            for s in (-1,0,1):
                fr.panel(trim,x+s*(w-.044)*.5,-.092,z,.055,wh)
            fr.panel(trim,x,-.094,z+.732*wh,w,.053)
            fr.box(trim,x,-.128,z-.106,w+.19,.301,.116)
            if not west:
                fr.box('#d4c5ab',x,-.159,z+wh+.024,w+.23,.47,.126)
                if upper and step>2:
                    fr.box('#bea381',x-step*.45,-.155,z-.18,.157,.354,wh+.49)
                    for s in (-1,1):fr.panel('#c6bbac',x+s*w*.25,-.097,z,.037,wh)
            if west and i>0 and j%2==0 and step>=2.85:
                cooling(fr,x+.26,z-.544)
            if i==0 and west:
                for k in range(1,8):fr.panel('#858789',x+w*(k/8-.5),-.178,z,.021,wh)
                fr.panel('#858789',x,-.179,z+wh*.38,w,.035)
        if balcony and 0<i<N-1:
            fr.box('#d2bca7',L/2,-.59,base-.091,L-.48,1.22,.15)
            fr.box('#e7d8c2',L/2,-1.13,base+.01,L-.47,.14,.811)
            fr.box(rail,L/2,-1.137,base+.996,L-.46,.067,.066)
            for j in range(count):
                fr.panel(rail,.26+(L-.52)*j/count,-1.188,base+.81,.046,.217)
            for side in (.27,L-.27):fr.box('#dac2ac',side,-.578,base,.118,1.14,.84)
        if upper and L>9 and i:
            fr.box('#8c5037',L*.5,-.097,base+.096,L,.208,.288)
    if upper and L>7:
        for k in range(1,count):
            if not door or abs(k*step-x0)>3:
                fr.box('#c3ac8f',k*step,-.134,0,.219,.31,h-.26)
