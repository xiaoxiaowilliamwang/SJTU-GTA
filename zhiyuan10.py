"""Zhiyuan Lake and the axial approach, metric local model.
Water shapes stay in the GIS file. Align the deck edges and planting beds to them.
Photo 215, 218, 3D campus orthophoto, SJTU Block Map 1250,64,1296,3.
"""
from math import *
from pathlib import Path
from random import Random
import json
import shapely as sh
from shapely.affinity import scale,translate
from buildings import Frame,Batch,BOX,tess,glyph
from food8 import edge,face
from hall8 import volume
O=(897.388,320.452);A=.35696850841652883
P=Frame(None,O,A).p
B='zhiyuan10-decks';G='zhiyuan10-lawn';I='zhiyuan10-sign';S='zhiyuan10-stone'
WEST='w279309246';EAST='w279309245';LAWN='w279309249'
EVIDENCE={B:[218],G:[215],S:[218]}
LINKS={I:'https://oce.sjtu.edu.cn/xy_news/13136.html'}
DARK='#70655c';SLAB='road:#b8b4ad';KHAKI='road:#d0bda1';PALE='#d7cdc1';SAND='#af9f8c'
def local(p):
 dx,dy=p[0]-O[0],p[1]-O[1]
 return (dx*cos(A)+dy*sin(A),dy*cos(A)-dx*sin(A))
areas={d['id']:d for d in json.loads((Path(__file__).parent/'gis/campus.json').read_text())['areas']}
west,east=[[local(p) for p in areas[k]['points']] for k in (WEST,EAST)]
VIEWS=[
 (WEST,WEST,'致远湖 · 双桥',P(-10.67,6.14,1.854),P(-11.3,82.51,3.56),26),
 ('zhiPlaza',WEST,'致远湖 · 北岸弧形台阶',P(-56.344,106.554,2.156),P(-21.24,84.131,1.71),21),
 ('zhiSpine',LAWN,'电院大草坪 · 中轴花带',P(10.9,-122.61,1.7),P(-.488,-39.44,2.2),31),
 ('sjtuSign',LAWN,'大草坪 · I ♥ SJTU',P(66.761,-114.614,1.69),P(66.446,-107.176,1.07),24)]
def boxes(f,poly,z,depth,wall,top):
 for p in sh.get_parts(poly):
  if p.geom_type=='Polygon' and p.area>.0005:volume(f,list(p.exterior.coords)[:-1],z,z-depth,wall,top)
def slab(f,x,y,z,w,h,c):
 f.b.put(c,[f.p(x+i*w/2,y+j*h/2,z) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],[(0,1,2,3)])
def crossing(f,s):
 # A pale square-in-square border runs along the OUTSIDE edge of each deck.
 x=.498+s*11.078;z=.161
 f.box('#9b938a',x,39.74,-.358,12.914,82.43,.519)
 for i in range(16):
  y=1.13+5.09*i
  slab(f,x,y,z+.005,12.47,5.085,'road:#938b86')
  slab(f,x-s*1.968,y,z+.012,7.872,4.38,SLAB)
  for j in range(3):
   slab(f,x-s*(4.61-2.58*j),y,z+.016,.041,4.354,'#a8a29c')
  for j in (-1,1):slab(f,x-1.969*s,y+j*2.392,z+.013,7.88,.354,KHAKI)
  for j in range(3):
   u=x+s*(2.022+.703+1.369*j)
   for k in range(4):
    v=y+(k-1.5)*1.267
    slab(f,u,v,z+.012,1.263,1.171,'road:#e0d0b7' if j==0 else 'road:#c3bbb0')
    if j==0:slab(f,u,v,z+.017,.988,.898,KHAKI)
 for side in (-1,1):
  u=x+side*6.286
  f.box('#ad9f8d',u,39.75,z,.346,82.283,.145)
  f.box('#c1ac99',u,39.75,z+.173,.151,82.293,.125)
  f.box(PALE,u,39.75,z+.839,.193,82.336,.123)
  # Closely spaced narrow stone balusters between short square piers.
  for j in range(19):
   y=-1.382+j*4.567
   f.box('#b6a28f',u,y,z,.342,.343,1.128)
   f.box('#d3c5b2',u,y,z+1.114,.405,.411,.094)
   f.box(PALE,u,y,z+1.206,.298,.293,.044)
   if j<18:
    for t in range(8):
     v=y+.51+t*(3.55/7)
     f.box('#cbbdb0',u,v,z+.249,.106,.142,.609)
def smooth(q,n=8):
 out=[]
 a=[q[0]]+list(q)+[q[-1]]
 for i in range(1,len(a)-2):
  for k in range(n):
   t=k/n
   def bez(a,b,c,d):return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
   out.append(tuple(bez(*p) for p in zip(*a[i-1:i+3])))
 return out+[q[-1]]
def band(f,path,w0,w1,z,h,c,doSide=False):
 # Positive offset is left of the traversal. Smooth the long chord changes so
 # the paving and its joints follow the river instead of forming little boxes.
 n=len(path)
 def parallel(i,u):
  a=path[max(i-1,0)];b=path[min(i+1,n-1)]
  angle=atan2(b[1]-a[1],b[0]-a[0])
  return (path[i][0]-sin(angle)*u,path[i][1]+cos(angle)*u)
 for i in range(n-1):
  q=[parallel(i,w0),parallel(i+1,w0),parallel(i+1,w1),parallel(i,w1)]
  face(f,c,*[(x,y,z) for x,y in q])
  if doSide:
   for j,k in [(0,1),(2,3)]:
    face(f,'#a59c91',(*q[j],z-h),(*q[k],z-h),(*q[k],z),(*q[j],z))
def pos(path,t,d=0):
 p=path.interpolate(t);a=path.interpolate(max(0,t-.03));b=path.interpolate(t+.03);ang=atan2(b.y-a.y,b.x-a.x)
 return (p.x-d*sin(ang),p.y+d*cos(ang),ang)
southW=smooth(west[2:11])
southE=smooth(east[9:18])
northW=smooth(west[16:10:-1])
northE=smooth(east[8:2:-1])
def bank(f,path,south,side):
 l=sh.LineString(path)
 if south:
  band(f,path,-4.16,-1.9,.121,.233,'road:#c4bbac',True)
  band(f,path,-1.91,.78,.093,.182,'road:#afa699',True)
  band(f,path,.51,.92,.152,.234,'#908579',True)
  for i in range(2,int(l.length),3):
   x,y,a=pos(l,i,-2.027);g=Frame(f.b,P(x,y),A+a)
   g.box('#a0988e',0,0,.121,.032,4.24,.008)
  for i in ([53.4,92.6,145.7] if side<0 else [22.3,61.,103.8]):
   if i>l.length-2:continue
   x,y,a=pos(l,i,-3.75);g=Frame(f.b,P(x,y),A+a+pi)
   for j in range(5):g.box('#795640',0,.102*(j-2),.547,1.734,.088,.047)
   for j in range(3):g.box('#855e42',0,.23+j*.028,.695+.127*j,1.73,.066,.109)
   for s in (-1,1):
    g.box('#353936',s*.674,.219,.149,.054,.055,.913)
    g.box('#363932',s*.674,0,.122,.102,.442,.074)
    g.box('#373939',s*.674,-.17,.186,.064,.066,.392)
    g.box('#373939',s*.674,-.16,.573,.049,.049,.218)
    g.box('#343837',s*.674,0,.783,.044,.427,.039)
 else:
  # Six wide sitting steps, a strip of square paving and a way behind.
  for j in range(6):
   w=-1.28+.608*j
   band(f,path,w,w+.611,.099+.122*j,.222,'road:#c8beb0' if j%2 else 'road:#c6bcad',True)
  band(f,path,2.367,5.748,.712,.711,SLAB,True)
  # Fill behind the terraces to meet grade gradually in the park.
  for t in range(10):
   band(f,path,5.742+t*.494,6.241+t*.494,.658-.062*t,.068,'road:#b8b6ae',True)
  for i in range(1,int(l.length)):
   x,y,a=pos(l,i,4.08);g=Frame(f.b,P(x,y),A+a)
   g.box('#948d84',0,0,.712,.026,3.34,.006)
  for i in [10.,36.,68.]:
   if i>l.length-6:continue
   x,y,a=pos(l,i,.378);g=Frame(f.b,P(x,y),A+a)
   g.box('#b19f8e',0,0,.123,9.393,3.458,.714)
   g.box('leaf:#3e5433',0,0,.834,9.054,3.195,.238)
   for k in range(9):g.post('leaf:#5d3534',(k-4)*.928,.297*cos(k*.42),1.043,.23,.612,9)
def approach(f):
 # Broad paved axis, paired diagonal stone grids and central lozenge hedges.
 for side in (-1,1):
  u=1.22+side*10.616
  f.box(SLAB,u,-89.12,-.044,12.822,175.421,.132)
  for i in range(33):
   y=-4.27-5.171*i
   slab(f,u,y,.095,12.818,.282,KHAKI)
   slab(f,u,y-.18,.096,12.816,.054,DARK)
   slab(f,u+4.285*side,y-2.586,.099,.134,5.168,DARK)
   slab(f,u-4.119*side,y-2.586,.099,.121,5.168,DARK)
   f.box('#726451',u+3.159*side,y-1.724,.091,1.65,1.62,.049)
   f.box('#cec7b7',u+3.159*side,y-1.724,.141,1.577,1.525,.017)
   f.box('#695842',u+3.159*side,y-1.724,.161,1.33,1.318,.027)
 f.box('road:#b9b5ad',1.29,-88.12,-.064,8.793,176.229,.136)
 for j,(y,n) in enumerate([(-13.25,2),(-43.4,4),(-88.31,4),(-132.92,4),(-164.17,1)]):
  r=n*5.1
  f.box('#c7bcad',1.19,y,.081,5.47,r*2,.202)
  f.box('grass:#677543',1.19,y,.283,5.14,r*2-.364,.071)
  for i in range(n):
   t=y+(i-(n-1)*.5)*10.2
   path=sh.Polygon([(1.19,t+5.1),(3.338,t),(1.19,t-5.13),(-.96,t)]).buffer(.175,quad_segs=3)
   boxes(f,path,.744,.454,'leaf:#4a352d','leaf:#643f39')
   for sign in (-1,1):
    f.box('grass:#536338',1.19+sign*3.33,t,.083,1.327,1.408,.075)
def logo(f):
 # The 2023 pictured sign, 1.4 m tall lettering with a white offset backing;
 # the grass-side direction and position are inferred from the voxel map.
 from shapely.geometry.polygon import orient
 def face3(poly,y,depth,c,edgecolour):
  for a in sh.get_parts(poly):
   if a.geom_type!='Polygon' or a.area<.0001:continue
   a=orient(a,1)
   q=[(u,y,z) for t in tess(a) for u,z in t]
   if q:f.b.put(c,[f.p(*p) for p in q],[(j,j+1,j+2) for j in range(0,len(q),3)])
   q=[(u,y+depth,z) for t in tess(a) for u,z in t]
   if q:f.b.put(edgecolour,[f.p(*p) for p in q],[(j+2,j+1,j) for j in range(0,len(q),3)])
   for ring in [a.exterior,*a.interiors]:
    for (x,z),(u,h) in zip(ring.coords,list(ring.coords)[1:]):face(f,edgecolour,(u,y,h),(x,y,z),(x,y+depth,z),(u,y+depth,h))
 def symbol(ch,w,x):
  if ch=='♥':
   p=sh.Polygon([(16*sin(t)**3,13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)) for t in [i*pi/45 for i in range(90)]]).buffer(0)
  elif ch=='I':
   p=sh.union_all([sh.box(-.2,0,.2,1),sh.box(-.45,0,.45,.166),sh.box(-.45,.834,.45,1)])
  else:p=sh.union_all([sh.Polygon(t) for t in glyph(ch)],grid_size=.0005).buffer(.015,quad_segs=2).simplify(.003)
  a,b,r,d=p.bounds
  return translate(scale(translate(p,-(a+r)/2,-b),w/(r-a),1.087/(d-b),origin=(0,0)),x,.367)
 items=[symbol(c,w,x) for c,w,x in [('I',.473,-2.948),('♥',1.132,-1.994),('S',.918,-.731),('J',.637,.275),('T',.922,1.244),('U',.944,2.448)]]
 base=sh.union_all([t.buffer(.137,quad_segs=4) for t in items]).simplify(.002)
 face3(base,-.059,.139,'#f6f2e9','#d9dbd8')
 for j,t in enumerate(items):face3(t,-.079,.022,'#ca2e48' if j==1 else '#243c49','#c5c2b7')
 for u in (-3.126,-2.729,-2.38,-1.618,-.72,.31,1.3,2.452):f.box('#dbd8ce',u,.014,-.072,.035,.043,.479)
def lake_stone(f):
 # Tapered granite standing stone with shallow relief lettering. The original
 # brush strokes are not available, so use the project typeface on this face.
 r=Random(218)
 q=[(-.817,-.07),(.833,-.05),(.993,.389),(.959,.922),(.603,1.131),(.182,1.09),(-.483,1.061),(-.916,.952),(-1.02,.818),(-.964,.513)]
 def rock(g,s,t):
  material=['#9b8e76','#988974','#8d816b','#a89b80','#a69a81','#847960']
  def trace(x,z,h=0):return g.p(x*s,(.084*z+.015*x+h)*s,z*s)
  v=[trace(x,z) for x,z in q]
  for i,a in enumerate(v):
   b=v[(i+1)%len(v)]
   g.b.put(r.choice(material[0:3]),[a,b,trace(0,.56,-.009)],[(0,1,2)])
  for k,(o,d) in enumerate(((.126,.003),(.51,-.017),(.654,-.126))):
   w=[trace(x*(1+d)+r.uniform(-.04,.04),z+(.19 if z<0 else -.18)*(-2*d)+r.uniform(-.041,.041),o) for x,z in q]
   for i,a in enumerate(v):
    j=(i+1)%len(v)
    g.b.put(r.choice(material),[a,w[i],w[j],v[j]],[(0,1,2),(0,2,3)])
   v=w
  for i,a in enumerate(v):
   g.b.put(r.choice(material),[v[(i+1)%len(v)],a,trace(0,.53,.663)],[(0,1,2)])
  if t:
   for j,ch in enumerate('致远湖'):
    vs=[trace((j-1)*.546+u*.349,.357+z*.342,-.022) for tri in glyph(ch) for u,z in tri]
    if vs:g.b.put('#751f18',vs,[(u,u+1,u+2) for u in range(0,len(vs),3)])
 rock(f,1,True)
 rock(Frame(f.b,f.p(-1.314,.091),f.a-.55),.276,False)
 rock(Frame(f.b,f.p(.99,-.161),f.a+.141),.347,False)
 for j in range(9):f.box('road:#a19b8e',-.63-j*.043,-.841-j*.553,.033,.837,.359,.077)
STONE=pos(sh.LineString(southE),88.654,-1.024)
sx,sy,sa=STONE
VIEWS.extend([(EAST,EAST,'致远湖 · 湖名石与钟楼',P(sx+6.432,sy-6.819,1.691),P(sx-6.231,sy+1.451,1.331),39),
 ('twinBridge',WEST,'致远湖 · 石栏与水道',P(-27.9,-5.2,1.644),P(6.202,35.914,2.111),23)])
def build_extra(data,mesh):
 for k in (B,G,I,S):
  b=Batch(k,mesh);g=Frame(b,O,A)
  if k==B:
   for s in (-1,1):crossing(g,s)
   for p,s in [(southW,-1),(southE,1),(northW,-1),(northE,1)]:bank(g,p,p is southW or p is southE,s)
   g.box(SLAB,.574,86.88,-.059,38.6,12.66,.206)
   for v in (79.67,-1.32):
    g.box('#b8ae9e',.478,v,-.048,8.92,2.073,.282)
    g.box('leaf:#474e27',.478,v,.232,8.806,1.982,.59)
    g.box('leaf:#633833',.478,v-.125,.823,8.227,.761,.12)
  if k==G:approach(g)
  if k==I:logo(Frame(b,P(66.446,-107.176),A))
  if k==S:lake_stone(Frame(b,P(sx,sy),A+1.152))
  b.flush()
def adjust(poses):
 # The original environmental sampler populates even the centres of bridges.
 # Keep the documented rows along the south axis and the few isolated crowns.
 margins=sh.union_all([sh.LineString(q).buffer(5 if j<2 else 6.3) for j,q in enumerate((southE,southW,northE,northW))])
 sh.prepare(margins)
 def keep(p):
  x,y=local(p)
  if not (-172<x<181 and -183<y<148):return True
  return not (-19<x<21 and -177<y<97 or 51<x<82 and -131<y<-86 or sh.contains_xy(margins,x,y) or (-55<x<54 and 87<y<113 and k.startswith(("tree","shrub"))))
 for k,q in poses.items():
  if k.startswith(('tree','reeds','shrub','stone','car','bench','sign','lamp','fallen','bike','bush','ebike')):q[:]=[p for p in q if keep(p)]
 for side in (-1,1):
  for i in range(33):
   u=1.22+side*13.775;y=-5.994-5.171*i
   poses['tree_plane_near'].append([*P(u,y,.118),.432*i,.606+.048*cos(i*3.23)])
  for j,(y,n) in enumerate([(-13.25,2),(-43.4,4),(-88.31,4),(-132.92,4),(-164.17,1)]):
   for i in range(n):
    t=y+(i-(n-1)*.5)*10.2
    poses['tree_camphor_near'].append([*P(1.19+side*3.33,t,.083),.4681*(i+j),.348+.024*cos(t)])
 for i,(path,sign) in enumerate(((northE,1),(northW,1))):
  l=sh.LineString(path)
  for t in range(6,int(l.length)-4,8):
   u,v,a=pos(l,t,5.41)
   if abs(u)>21:poses['tree_plane_near'].append([*P(u,v,.537),t+.61,.475+.048*sin(t)])
 poses['tree_camphor_near'].append([*P(sx+.01,sy+.674,.06),.43,.329])
def obstacles():
 def rect(x,y,w,h):
  return [P(x+i*w,y+j*h)[:2] for i,j in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]]
 return ([rect(.498+s*11.078+t*6.286,39.74,.338,82.16) for s in (-1,1) for t in (-1,1)]
 +[rect(1.19,y,5.4,n*10.2) for y,n in [(-13.25,2),(-43.4,4),(-88.31,4),(-132.92,4),(-164.17,1)]]
 +[rect(66.446,-107.176,6.341,.215),rect(sx-.15,sy+.25,1.123,1.873)])
def attach(d):
 for item in d['areas']:
  k=item['id']
  if k==EAST:item.update(name='致远湖 · 东岸',aliases=['湖名石','致远湖石','湖名石与钟楼'],walkDoor=list(P(13,-.1)[:2]))
  if k==WEST:item.update(name='致远湖 · 双桥',aliases=['致远湖西岸','双桥','北岸台阶'],walkDoor=list(P(-10,3)[:2]))
  if k==LAWN:item.update(name='电院大草坪 · 东侧',aliases=['I LOVE SJTU','I ♥ SJTU','我爱交大','大草坪'],walkDoor=list(P(11,-108)[:2]))
  if k=='w279309248':item['name']='电院大草坪 · 西侧'
