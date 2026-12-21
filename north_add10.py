"""SJTU–SPIC campus and Jiaohui Bridge. Survey and limits in NORTH_ADD10.md."""
from math import atan2,sin,cos,pi,hypot,sqrt
import shapely as sh
from buildings import Batch,Frame
from engineering10 import (ship,sub,edge,around,slab,quad,glazing,foyer,stairs,edgecap,
  panels,ring,plantbox,relief,line,skylight,G,N,Q,GL,W,M,F,C,D,B,R,T,Y)
from east_add10 import rect,xy,global_ring
from courts10 import panel,football,striped,disk,ring as marking
A='wall:#bd7257'
S='wall:#b5634e'
H='#eeeae3'
steel='#a9b2b6'
blue='#284a6b'
pv='#3b4e67'
floor='road:#c2bdb6'
RECORDS=[]
_forms=[]
_clear=[]
EVIDENCE={'north10-gate':[720]}
LINKS={'north10-jiaohui':'https://designschool.sjtu.edu.cn/ee88ef23917f8a4dd2894969af6dd93d/b90247712e0c3e3f09e56121ce4578b1/detail/62de60a2a7fb2eca772dae7c/detail/650a98d6614c35f70e7bbf8b',
 'north10-coffee':'https://news.sjtu.edu.cn/resource/upload/202302/20230218_143357_909.jpg',
 'north10-pool':'https://news.sjtu.edu.cn/resource/upload/202302/20230217_110405_381.jpeg'}
def reg(id,name,p,n,note,fn,*settings,parts=None,kind='building',aliases=()):
 key='north10-'+id
 r=dict(id=key,name=name,points=global_ring(p),levels=n,note=note,kind=kind,aliases=list(aliases))
 if parts is not None:r['courtFootprints']=[global_ring(u) for u in parts]
 RECORDS.append(r)
 _forms.append((key,fn,p,settings))
 _clear.extend(parts or [p])
def build_extra(data,mesh):
 for key,fn,p,settings in _forms:
  b=Batch(key,mesh)
  fn(ship(b),p,*settings)
  b.flush()
def adjust(poses):
 import numpy as np
 polygons=[sh.Polygon(global_ring(p)).buffer(.41,join_style=2) for p in _clear]
 polygons += [sh.Polygon(global_ring(rect(*r))) for r in [
  (-1023,118,-1012,161),(-1014.6,150,-994,162),(-1043,152,-1020,165),(-1010,319,-911,340),
  (-1009,353,-891,382),(-981,332,-950,387),(-997,315,-958,331),
  (-880,308,-804,338),(-1099,293,-1032,339),(-1137,277,-1065,293),(-1105,302,-1085,322)]]
 p=sh.union_all(polygons)
 sh.prepare(p)
 for typ,q in poses.items():
  if not len(q) or not typ.startswith(('tree','shrub','bike','roadbike','scooter','ebike','bench','lamp','notice','sign','shelter','bin','planter','fallen','stone_seat')):continue
  x,y=np.asarray([a[:2] for a in q]).T
  q[:]=[a for a,b in zip(q,sh.contains_xy(p,x,y)) if not b]

# Keep nodes identical to those on the adjoining polylines. All the joins
# are calculated in the same orthogonal frame as the original centre street.
X=-1017.68
def roads(data):
 from engineering10 import inv
 f=ship()
 lines=data['roads']
 paths={r['id']:r for r in lines}
 if 'north10-jiaohui-link' in paths:return
 if any(k not in paths for k in ['w130799888','w130800022','w572408262','w585865902']):return
 def split(k):
  r=paths[k];pts=r['points']
  for i,(a,b) in enumerate(zip(pts,pts[1:])):
   u,v=inv(f,a);x,y=inv(f,b)
   if min(u,x)<X<max(u,x):
    q=xy(X,v+(X-u)*(y-v)/(x-u))
    pts.insert(i+1,q)
    r['length']=round(sh.LineString(pts).length,3)
    return q
 n=split('w130799888')
 s=split('w572408262')
 v=split('w585865902')
 if not (n and s and v):return
 def segment(key,name,q,bridge=False):
  tags={'highway':'pedestrian','bicycle':'yes'}
  if bridge:tags['bridge']='yes'
  lines.append(dict(id='north10-'+key,name=name,points=q,width=4,widthEstimated=not bridge,
   kind='pedestrian',walk=True,bike=True,tags=tags,length=round(sh.LineString(q).length,3),
   note10='设计学院交慧桥选址图及校图航拍定位，南接南洋北路步行道，北接智慧能源学院轴路。'))
 segment('jiaohui-n','',[paths['w130800022']['points'][-1],n])
 segment('jiaohui-link','交慧桥',[n,xy(X,131.2)],True)
 segment('jiaohui-s','',[xy(X,131.2),v,s])
 # The current office annex covers the old parking loop. The island in
 # the aerial is immediately east of the new wing. Keep both shared nodes.
 l=paths.get('w130800006');u=paths.get('w130799835')
 if l and u and len(l['points'])==7:
  a=xy(-1036.9,317.58);b=xy(-1021.4,317.98)
  u['points']=[a,b]
  l['points']=[b,xy(-1021.7,302.9),xy(-1025,300),xy(-1034.2,300),xy(-1037,303.5),a]+l['points'][5:]
  for r in [l,u]:
   r['length']=round(sh.LineString(r['points']).length,3)
   r['note10']='校图三维航拍中低翼向南伸出，原停车环线按低翼东侧现状绿岛调整。'
 # Current east court forecourt and the lab side of its parking strip.
 for a in data.get('areas',[]):
  if a['id']=='w539852467':a['points']=global_ring(rect(-936,354,-898,359.2))

def section(f,p,n,h,col=A,door=None,top=False,width=3.45,op=.73,skip=(),bands=H,cap=H):
 slab(f,col,p,-.041,h+.041,'#737278')
 for j,g,l in around(f,p):
  edgecap(g,l,h,cap)
  if j in skip or l<2.6:continue
  if top:
   g.panel(H,0,-.025,h-h/n,l,h/n-.05)
  st=(col,width,op,.214,GL,H,None,bands)
  relief(g,l,n,h,st,door[1] if door and j==door[0] else None)
  if l>9 and n>=2:
   # Thin parapet returns, stone sills, and the base course beneath the brick.
   g.box('#b9b1a7',0,-.042,.012,l,.11,.35)
   for x in (-l*.5+.326,l*.5-.326):
    g.box('#b8a08e' if col in (S,A) else '#dfdbd1',x,-.069,.14,.153,.169,h-.21)
   if bands:
    for k in range(1,n):
     g.box('#a69c93',0,-.109,h*k/n-.211,l,.191,.064)
 return p
def terrace(f,x,y,w,d,z=.014):
 panel(f,floor,x,y,w,d,z)
def trim(f,q,z,m=H):
 for _,g,w in around(f,q):g.box(m,0,-.068,z,w+.14,.22,.241)
def plantroof(f,x,y,z,w,d):
 f.box('#bdc1ba',x,y,z,w,d,.214)
 f.box('leaf:#7d975b',x,y,z+.21,w-.53,d-.53,.081)
def bar(f,p,q,d,m=D):
 # Extruded truss member, possibly diagonal in all three axes.
 import numpy as np
 from buildings import BOX
 vec=np.subtract(q,p)
 i=np.cross(vec,[0,0,1])
 if np.linalg.norm(i)<.001:i=np.array([1,0,0])
 i=i*(d*.5/np.linalg.norm(i));j=np.cross(vec,i);j/=np.linalg.norm(vec)
 f.b.put(m,[f.p(*(np.array(v)+a*i+b*j)) for v in (p,q) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],BOX)

# East administrative quadrangle. The gate under the hall is a real void.
an=rect(-1011,356,-979,371)
ac=rect(-987,341,-980,356)
aw=rect(-989,326.7,-972,341)
ae=rect(-963,326.7,-945,341)
ann=rect(-1011,326.6,-989,337)
def admin(f,p):
 section(f,an,3,11.95,S,(0,-3),True)
 panels(f,-995,363.5,12,30.4,12.9,5,4)
 section(f,ac,3,11.94,H,None,False,3,.84,(0,2))
 section(f,aw,3,12.06,S,(0,0),True,skip=(1,))
 section(f,ae,3,12.06,S,(0,0),True,skip=(3,))
 section(f,ann,2,7.74,S,None,False,4,.61)
 for x in [-972,-963]:
  g=sub(f,x,334,pi/2 if x==-972 else -pi/2)
  glazing(g,0,-.08,.34,10.6,4.37,7,2)
  f.box(S,x,326.55,0,2.31,.767,11.96)
 f.box(H,-967.5,333.85,6.56,9.1,14.32,5.51)
 f.box('#46494a',-967.5,333.85,6.45,8.99,14.16,.17)
 f.box(H,-967.5,333.85,12.05,10.42,9.82,2.91)
 f.box('#8d9192',-967.5,333.85,14.93,10.77,10.21,.34)
 skylight(f,-967.5,333.85,15.28,7.5,7.1,3)
 for y,a in [(326.66,0),(341.08,pi)]:
  g=sub(f,-967.5,y,a)
  glazing(g,0,-.062,8.93,8.99,1.85,7,1,Q,H)
  g.box(H,0,-.11,7.78,15.12,.23,.82)
  glazing(g,0,2.03,12.64,8.74,1.47,6,1)
  for x in (-4.72,4.72):g.box(S,x,-.23,0,1.49,.77,7.96)
 terrace(f,-965.4,367,62.7,39.58,.032)
 terrace(f,-982.6,343.4,58.8,46.2,.035)
 terrace(f,-935.4,346.7,41.3,9.08,.033)
 for j in range(-3,4):
  for i in range(9):
   if (i+j)%2:panel(f,'road:#7c797e',-967.5+j*1.71,322.81+1.694*i,1.59,1.57,.045)
 # Round paving and planting at the centre of the photographed court.
 disk(f,'road:#aba79f',-966,362.9,7.8,.043)
 marking(f,H,-966,362.9,7.28,w=.188,z=.052,n=48)
 for k in range(13):
  a=k*2*pi/13
  f.post('#86756a',-966+5.92*cos(a),362.9+5.92*sin(a),.052,.324,.365,8)
  u,v=-966+5.92*cos(a),362.9+5.92*sin(a)
  f.post('leaf:#648248',u,v,.376,.39,.356,8)
  f.post('leaf:#788b4e',u,v,.757,.158,.289,8)
  f.post('leaf:#97a85d',u,v,.907,.073,.202,8)
 for j in range(12):
  a=(j+.5)*pi/6.
  line(f,(-966+7.78*cos(a),362.9+7.78*sin(a)),(-966+2.06*cos(a),362.9+2.06*sin(a)),M,.052,.063,.012)
 f.post('#8d877d',-966,362.9,.053,.295,1.39,16)
 f.post('leaf:#69824e',-966,362.9,.348,.31,1.23,16)
 for j in range(-2,3):
  panel(f,'road:#acaaa4',-966+2.14*j,372.5,.937,3.71,.046)
  panel(f,'road:#acaaa4',-966+2.14*j,353.3,.937,3.71,.046)
 for j in [-1,1]:
  for k in range(7):
   panel(f,'road:#aca9a4',-966+9.32*j,362.9+1.719*(k-3),3.22,.768,.049)
  x=-967.5+4.23*j
  f.box(H,x,341.03,.01,.15,.24,6.53)
  f.box(H,x,326.67,.01,.15,.24,6.53)
 for k in range(4):
  f.box('#6c6b6b',-967.5,328.27+3.67*k,6.402,8.53,.24,.147)
 for x in [-969.73,-967.5,-965.27]:
  f.box('#dfdfdc',x,334.2,6.405,.079,13.11,.054)
 for x in [-986,-948]:
  for k in range(4):panel(f,'road:#a39d94',x,359.2+k*4.27,.081,3.96,.044)
 for j in range(11):panel(f,H,-935.6+j*2.6,356.5,.087,4.8,.044)
reg('admin','智慧能源创新学院行政楼',[(-1011,326.6),(-945,326.6),(-945,341),(-980,341),(-979,356),(-979,371),(-1011,371),(-1011,356),(-987,356),(-987,341),(-989,341),(-989,337),(-1011,337)],3,
 '校图行政楼有南北两翼。按航拍留出穿楼门洞、棋盘铺地与中轴圆形花池，楼层为估计。',admin,parts=[an,ac,aw,ae,ann],aliases=['智慧能源创新学院','东部行政楼','国家电投'])
def teach(f,p):
 section(f,p,3,11.96,S,(0,.1),True)
 plantroof(f,-922.8,334,11.98,9.43,8.5)
 plantroof(f,-937,334,11.98,7.69,8.5)
 f.box(H,-936.9,342.4,11.95,15.4,5,.78)
 terrace(f,-928,326.03,34,6.74)
reg('teach-e','智慧能源东部教学楼',[(-945,328.6),(-931,328.6),(-931,326.6),(-915.2,326.6),(-915.2,343.8),(-945,343.8)],3,
 '校图东部教学楼紧接行政楼东端，航拍可见双绿顶、折进的南面及白色横向窗带。',teach)
def lab(f,p):
 section(f,p,4,15.83,S,(0,2.7),False,3.51,.886,skip=(1,3))
 for j in range(1,5):trim(f,p,j*3.955-.22)
 panels(f,-923.4,372,15.9,12.8,14,3,4)
 panels(f,-882.4,372,15.9,18.74,14.3,4,5)
 f.box('#ccc8bc',-913.4,376.73,15.81,7.42,5.24,2.42)
 for j in range(6):
  f.box('#dadada',-906+j*1.63,371,15.86,1.36,4.01,1.3)
  for y in [370,372]:f.post(D,-906+j*1.63,y,17.16,.052,.411,10)
 for x in [-935.3,-931.5]:f.box(D,x,371.35,15.87,3.18,16.4,.24)
reg('lab','智慧能源实验楼',rect(-937.6,361,-870.3,380),4,
 '航拍中平行剑川路的红白长楼。保留两端分区的光伏阵列、中段设备和南接仿真中心的关系。',lab)
def sim(f,p):
 section(f,p,3,11.98,S,(0,-1),False,3.3,.84)
 panels(f,-883.2,350.2,12,10,18,2,5)
 panels(f,-872.2,346.4,12,10.9,8.99,3,3)
 for j in range(3):
  f.post(S,-889,348.7,j*4,3.98,3.12,16)
  ring(f,-889,348.7,3.12,3.23,pi*.5,pi*1.5,j*4+.98,1.76,Q,16)
reg('sim','智慧能源仿真中心',[(-889,340.1),(-866.2,340.1),(-866.2,351.4),(-876.6,351.4),(-876.6,361),(-889,361)],3,
 '按校图保留实验楼东南的折尺形接楼，深蓝屋面分两向敷设，西侧圆形挑出按航拍估计。',sim)
def gym(f,p):
 slab(f,A,p,-.03,12.81,'#464757')
 for i,g,w in around(f,p):
  edgecap(g,w,12.78,B)
  g.box('#b2a18e',0,-.093,.01,w+.07,.264,2.32)
  if i==0:
   foyer(g,9.2,3.62,3.14,4,H)
   glazing(g,0,-.16,4.35,w-3,5.84,9,3,G,Y)
   g.box(Y,0,-.452,10.22,w,.96,.33)
   for j in range(-4,5):g.box(C,j*(w-3)/9,-.25,3.94,.21,.622,6.28)
  elif i in (2,6):
   for j in range(6):glazing(g,(j-2.5)*w/6,-.12,7.46,w/6-.84,2.22,3,1,G,C)
 for x in range(-849,-816,2):f.box('#51505e',x,361.5,12.772,.105,40.83,.078)
 terrace(f,-833.6,332.5,37.35,10.92,.021)
reg('gym','智慧能源体育馆',[(-845,337.7),(-821.3,337.7),(-813.9,345.4),(-813.9,378),(-817.6,382),(-847.9,382),(-851.1,378.8),(-851.1,345.4)],1,
 '校图田径场北侧独立大跨馆，南立面两角切斜、浅色台阶和深色整屋面据三维航拍。',gym)
def library(f,p):
 section(f,p,3,12.32,S,(0,-.2),False,3.92,.731)
 skylight(f,-988.5,296,12.32,12.36,7.25,5,'glass:#4282a5')
 f.box('#c6c0b6',-979.1,308.7,12.29,6.1,5.8,2.37)
 f.box(H,-991.1,279.15,3.68,16.2,2.88,.62)
 terrace(f,-991,278.6,36,6.07)
reg('lib','智慧能源创新学院图书馆',rect(-1011.6,280.6,-975.3,315.4),3,
 '校图图书馆和三维图蓝色天窗定位，航拍外架遮挡严重，仅推估开窗及层数，不保留施工围挡。',library)

# West teaching and residential cluster. Old map's parking loop now passes
# under a projecting wing. Keep its eastern curb and the north access.
def office(f,p):
 p=op
 slab(f,S,p,-.041,17.88,'#6a6b77')
 for i,g,w in around(f,p):
  edgecap(g,w,17.84)
  if i%2==1:
   relief(g,w,4,17.84,(S,3.1,.67,.24,Q,H,None,H))
  else:
   g.panel('#9f3740',0,-.032,.02,w,17.8)
   for k in range(4):
    glazing(g,0,-.15,k*3.94+.75,w-3.4,3.17,21,1,N,'#b4b6b9')
    g.box(H,0,-.16,k*3.94+.37,w-3.17,.38,.385)
   g.box('#8c2e3c',0,-.184,16.02,w,.32,1.73)
   g.box(H,0,-.32,17.52,w+.33,.49,.26)
   for x in [-1,1]:g.box(H,x*(w/2-.21),-.09,0,.32,.34,17.54)
 panels(f,-1068.5,329.55,17.85,42,13.14,7,4)
 section(f,annex,2,7.26,H,(0,-5),False,4,.87)
 panels(f,-1071,304.45,7.26,11.6,8.14,3,3)
 panels(f,-1052,304.45,7.26,9.5,8.14,2,3)
 plantroof(f,-1061.1,304.45,7.26,7.78,8.16)
 f.box(H,-1064.2,315.1,0,28.3,9.2,7.26)
 for x in [-1078.35,-1049.98]:
  g=sub(f,x,315.11,-pi/2 if x<-1050 else pi/2)
  for j in [0,1]:glazing(g,0,-.106,j*3.53+.6,8.35,2.71,5,1,N,H)
 for j in range(10):
  x=-1076.17+j*3.01
  g=sub(f,x,298.45)
  g.box('#d7d4ce',0,-.18,6.987,2.91,.462,.144)
  g.box('#4a5056',0,-.245,.02,2.914,.178,.42)
 terrace(f,-1062.73,295.41,33.56,6.45,.0319)
 terrace(f,-1073,289.7,23.44,20.8,.031)
 terrace(f,-1065,314,59,36,.023)
 terrace(f,-1030,310,19,35,.018)
 for j in range(3):
  marking(f,'#86898b',-1087,278,10+j*1.02,pi*.81,pi*1.6,w=.139,z=.032)
 terrace(f,-1087.9,284.3,23.8,27.3)
op=rect(-1092.2,319.7,-1043.6,337.7)
annex=rect(-1078.35,298.46,-1046.56,310.5)
reg('offices','智慧能源综合办公楼',[(-1092.2,319.7),(-1078.35,319.7),(-1078.35,298.46),(-1046.56,298.46),(-1046.56,310.5),(-1050,310.5),(-1050,319.7),(-1043.6,319.7),(-1043.6,337.7),(-1092.2,337.7)],4,
 '二维图综合办公楼。按三维图补入面向球场的低翼、深蓝连续玻璃、白挑板及红色框带。',office)
def meeting(f,p):
 section(f,p,3,12.34,A,None,False,3.2,.686)
 for x in [-1128,-1121,-1114]:
  glazing(f,x,330.76,.56,2.22,10.54,1,4,N,D)
  f.box(S,x+1.6,330.77,.03,.71,.47,12.4)
 panels(f,-1120,339.1,12.37,17.5,13.98,4,5)
 g=sub(f,-1103.2,334.4,-.664)
 g.box(D,0,0,0,14.71,11.55,12.09)
 glazing(g,0,-5.8,.45,14,10.58,7,4,G,'#b0b2b3')
 for j in [-6.94,6.94]:g.box(S,j,-5.49,.03,.98,1.03,12)
 foyer(sub(g,0,-5.81),5.6,3.39,2.21,2)
 f.box('#acbfc5',-1093.4,314.25,5.59,7.7,12.51,2.91)
 for j in range(8):
  f.box(H,-1093.4,308.4+j*1.61,8.42,7.78,.109,.18)
  for x in [-1097.31,-1089.49]:f.box('#8e9fa7',x,308.4+j*1.61,5.52,.13,.108,2.98)
 f.box('#d1d5d7',-1093.4,314.25,5.33,8.03,12.51,.32)
 for x in [-1096.32,-1090.48]:f.box('#8d8d87',x,319.83,.014,.23,.26,5.38)
reg('multi','智慧能源多功能楼',rect(-1133.1,331,-1109.5,347.2),3,
 '按校图保留朝向综合办公楼的斜接体。三维航拍可见竖向窗、折角玻璃和西部教学楼之间的透明顶廊。',meeting,
 parts=[rect(-1133.1,331,-1109.5,347.2),[(-1109.49,332),(-1100.5,325.3),(-1094,334.41),(-1106,343.5),(-1109.49,339)]])
def west(f,p):
 section(f,p,5,18.96,S,(1,-1),True,3.87,.797)
 for i in range(1,6):trim(f,p,i*3.746-.41)
 panels(f,-1113.6,298,18.96,36,6.95,6,2)
 for j in range(5):f.box('#b0aaa1',-1114+j*2.32,304.16,18.92,1.62,3.84,.93)
 terrace(f,-1088,297,11.64,15.43,.026)
reg('teach-w','智慧能源西部教学楼',rect(-1133.7,290.4,-1090.8,308.07),5,
 '西侧标有西部教学楼。按三维图保留通长红白带窗、浅色顶层以及独立光伏带。',west)
def wcafe(f,p):
 section(f,p,2,8.79,S,(0,1),False,4.1,.84)
 q=[(-1131.8,256),(-1101.9,256),(-1089.6,268.3),(-1096.2,275.87),(-1131.8,275.87)]
 slab(f,S,q,8.8,4.31,'#575659')
 for k,g,w in around(f,q):
  edgecap(g,w,13.11)
  glazing(g,0,-.084,9.68,w-.83,2.35,max(1,round(w/1.41)),1,Q,H)
 skylight(f,-1117,247,8.8,11.83,15.12,4,N)
 g=sub(f,-1107.9,226.8)
 for k in range(7):g.box(H,(k-3)*3.9,-1.84,.02,.258,.258,3.99)
 g.box(Q,0,-1.06,4,26.6,2.39,.17)
 terrace(f,-1107.9,222.3,37.9,6.06)
reg('west-meals','智慧能源西部餐厅',[(-1131.8,226.8),(-1086.8,226.8),(-1086.8,265.6),(-1096.2,275.87),(-1131.8,275.87)],3,
 '校图西部餐厅东北角斜切。航拍显示北侧抬高、天井覆面和南侧玻璃廊，背面开窗估计。',wcafe)
def flat(f,p):
 # The west tower has continuous projecting white floor plates.
 slab(f,'#ddd3c5',p,-.041,40.61,'#aeaba4')
 for i,g,w in around(f,p):
  edgecap(g,w,40.57)
  if i==0:
   for j in range(12):
    z=3.34*j
    g.box(H,0,-.28,z+.34,w,.683,.371)
    g.panel('#ddd8c7',0,-.21,z+.75,w,2.56)
    for k in range(12):
     x=(k-5.5)*w/12
     glazing(g,x,-.286,z+1,2.63,1.82,2,1,Q,H)
     g.box(H,x-1.45,-.324,z+.754,.17,.625,2.99)
   for x in [-17.74,17.74]:g.box('#cbb6a4',x,-.62,.08,1.3,1.3,40.5)
  elif w>5:
   relief(g,w,12,40.57,(H,3.62,.67,.235,G,H,None,H),0 if i==2 else None)
 f.box(H,-1119.2,200.61,40.55,8.49,6.94,2.86)
 skylight(f,-1101.5,199.8,40.6,6.91,4.94,4)
 terrace(f,-1104,171,44,5.2)
reg('flat1','智慧能源学员公寓（1）',[(-1128,172.2),(-1087,172.2),(-1087,193.8),(-1096,195.2),(-1107.4,201.9),(-1112,209),(-1128,209)],12,
 '按二维图学员公寓（1）及三维图还原西南角高层与内收的东北角，南面白色格栅窗廊。层数按航拍估算。',flat)
def pool(f,p):
 slab(f,A,p,-.042,8.44,'#494b50')
 for i,g,w in around(f,p):
  edgecap(g,w,8.4,A)
  if w>5:
   glazing(g,0,-.103,4.34,w-.92,2.75,round(w/1.64),2,G,H)
   for j in range(1,round(w/6)):
    g.box(H,(j/round(w/6)-.5)*w,-.119,.14,.21,.32,6.91)
   if i:glazing(g,0,-.096,.93,w-1.2,2.1,round(w/1.75),1,Q,H)
   else:foyer(g,12.6,3.21,4.16,2,H,False)
   g.box(H,0,-.077,3.85,w,.176,.21)
   g.box(H,0,-.077,7.36,w,.176,.151)
 f.box(A,-1026,175.9,.04,4.85,5.59,11.56)
 for j in range(3):glazing(f,-1026,173.06,1.06+3.53*j,2.21,2.31,2,1,N,H)
 f.box(H,-1026,175.9,11.58,5.17,5.78,.24)
 panels(f,-1050,185.8,8.4,31.78,21.3,6,8)
 panels(f,-1040.8,205.2,8.4,30.8,12.3,6,4)
 terrace(f,-1049.9,171.2,49.3,11,.026)
reg('pool','智慧能源游泳馆',[(-1071,173.21),(-1023.42,173.21),(-1023.42,212.4),(-1057.32,212.4),(-1057.32,197.6),(-1071,197.6)],2,
 '校图游泳馆在交慧桥西北。启用仪式照片可见浅红转角、两道窗带和独立东端，屋顶有两片光伏。',pool)
def utility(f,p,n,roof):
 if p[1][0]-p[0][0]>40:
  for q in pumpunits:utility(f,q,n,roof)
  return
 section(f,p,1,n,S,None,False,4.25,.62,bands=None,cap=C)
 for i,g,w in around(f,p):
  if i==0:
   for x in [-w*.28,w*.28]:
    g.box(D,x,-.31,.12,2.27,.17,2.73)
    for j in range(9):g.panel(M,x,-.409,.22+j*.271,2.11,.114)
 f.box(roof,(p[0][0]+p[1][0])/2,(p[0][1]+p[2][1])/2,n,p[1][0]-p[0][0]-.38,p[2][1]-p[1][1]-.38,.08)
pumpunits=[rect(-1099.3,373.89,-1076.98,382),rect(-1075.8,373.89,-1053,382)]
for id,name,p,h,roof in [('switch-w','西部变电站',rect(-1136.3,368.8,-1111,378.28),5.08,'#625f63'),
 ('water','水泵房',rect(-1099.3,373.89,-1053,382),4.09,'#5d5755'),
 ('switch-e','东部变电站',rect(-1032.8,374.1,-1021.84,382.6),4.69,'#7e8082')]:
 reg(id,'智慧能源'+name,p,1,'校图标注'+name+'，依剑川路南侧航拍位置及屋面长宽，按单层附属楼估算。',utility,h,roof,parts=pumpunits if id=='water' else None)

def _partners(f,x,y,z,w):
 # Partner lockup measured at Jianchuan Rd and on the workshop. Both signs
 # have the seal, the calligraphic name over English, then a two-tone ribbon.
 from gateletters12 import seal,school
 from shopletters12 import sign
 red='enamel:#932f3e'
 steel='metal:#745157'
 side='metal:#46576d'
 navy='enamel:#243e65'
 d=w*.0065
 seal(f,x-.434*w,y,z+.066*w,.132*w,red,steel,d)
 school(f,x-.172*w,y,z+.039*w,.353*w,.077*w,red,steel,d)
 sign(f,'西87校名外文',red,None,x-.172*w,y-.006,z+.01*w,.353*w,.024*w,0)
 sign(f,'电投青','enamel:#409678',side,x+.196*w,y-d,z+.036*w,.104*w,.096*w,d+.002)
 sign(f,'电投红','enamel:#bd3942',steel,x+.192*w,y-d-.002,z,.104*w,.098*w,d+.004)
 sign(f,'国家电投',navy,side,x+.388*w,y-d,z+.072*w,.224*w,.05*w,d+.002)
 sign(f,'SPIC',navy,side,x+.363*w,y-d,z+.009*w,.174*w,.052*w,d+.002)

def _college_cheek(f):
 # The marker 720 photo shows a projecting slab with a raked right edge.
 from shopletters12 import sign
 path=[(-4.87,.582),(3.16,.582),(4.935,3.431),(-4.87,3.431)]
 front=[(x,-2.82,z) for x,z in path]
 back=[(x,-2.568,z) for x,z in path]
 quad(f,'#eeece9',*front)
 quad(f,'#dad5ce',*back[::-1])
 for j in range(4):
  quad(f,'#dcdad4',front[j-1],back[j-1],back[j],front[j])
 # The broad green part tapers to a point at the red sweep.
 for k in range(14):
  t=k/14
  a,b=-4.865+2.82*t,-4.865+2.82*(k+1)/14
  top=lambda v:(.828-.108*v**5)
  quad(f,'#61974c',(a,-2.826,.705),(b,-2.826,.705),(b,-2.826,top((k+1)/14)),(a,-2.826,top(t)))
  a,b=-2.047+5.26*t,-2.047+5.26*(k+1)/14
  top=lambda v:(.708+.087*(1-(1-v)**28))
  quad(f,'#b33839',(a,-2.826,.705),(b,-2.826,.705),(b,-2.826,top((k+1)/14)),(a,-2.826,top(t)))
 _partners(f,-1.044,-2.82,2.542,4.984)
 ink='enamel:#262e58'
 side='metal:#636475'
 sign(f,'能源门学院',ink,side,-.924,-2.869,1.908,5.14,.482,.054)
 sign(f,'COLLEGE OF SMART ENERGY',ink,side,-1.657,-2.843,1.68,3.72,.154,.028)
 sign(f,'能源门研究院',ink,side,-.615,-2.869,1.095,5.82,.482,.054)
 sign(f,'RESEARCH INSTITUTE OF SMART ENERGY',ink,side,-.62,-2.843,.881,5.825,.147,.028)

# South bank elevations of the college, seen looking across from the garden.
def coffee(f,p):
 slab(f,'wall:#c89581',p,-.041,8.21,'#6a6a6b')
 for i,g,w in around(f,p):
  edgecap(g,w,8.17,H)
  g.box(H,0,-.032,7.35,w+.09,.122,1.39)
  if i:
   relief(g,w,2,7.74,(A,3.17,.46,.23,G,D,None,None))
   continue
  # Low, navy sign seen in the February 2023 ceremony photographs.
  q=sub(g,-w/2,0)
  for j in range(14):
   x=2.68+j*2.14
   glazing(q,x,-.065,4.18,1.066,2.54,1,1,'glass:#39484c',D)
   if x>12:glazing(q,x,-.065,.47,1.06,2.54,1,1,G,D)
  for x in [1.61,5.89]:q.box('#b28778',x,-.08,3.22,.089,.18,4.4)
  q.box('#5f6d73',5.45,-.079,.01,10.8,.31,3.28)
  glazing(q,3.16,-.255,.12,3.42,2.82,3,3,Q,D)
  glazing(q,7.82,-.255,.12,3.42,2.82,3,3,'glass:#85929d',D)
  q.box('#304357',5.46,-.553,3.03,11.61,1.27,.978)
  q.box('#3b5166',-.152,1.9,3.03,.43,4.01,.978)
  from shopletters12 import sign as shop_sign
  # Cross-river opening photograph: offset round emblem, Chinese, baseline-aligned smaller English.
  shop_sign(q,'圆盘','enamel:#f3f1e3','metal:#666e72',2.354,-1.252,3.198,.621,.621,.076)
  shop_sign(q,'红上弦','#c45949',None,2.354,-1.264,3.435,.494,.321,0)
  shop_sign(q,'绿下弦','#65a481',None,2.354,-1.264,3.262,.494,.284,0)
  shop_sign(q,'学院咖啡',H,'metal:#788186',4.497,-1.259,3.302,2.772,.453,.079)
  shop_sign(q,'COLLEGE COFFEE',H,'metal:#788186',7.676,-1.246,3.302,3.292,.268,.065)
  for x in [2.19,3.17,4.09,6.88,7.82,8.74]:q.box('#b4b3af',x,-.327,1.04,.069,.082,.49)
  q.box('#59606a',5.42,-1.123,3.933,11.74,.24,.086)
  for x in [3.75,8.03,10.17,12.31,14.45,16.59,18.73,20.87,23.01,25.15,27.29,29.43]:
   q.box('#bc8b7e',x,-.043,4.27,.026,.052,3.04)
  q.box('#9c928c',5.42,-.336,-.034,11.83,.82,.135)
  q.box('#d7d0c1',5.42,-.721,.067,11.87,.119,.047)
  q.box('#f7f5f0',7.246,-.126,7.536,12.57,.117,1.103)
  _partners(q,4.344,-.1845,7.72,6.178)
  shop_sign(q,'能源楼学院','enamel:#204978','metal:#46576d',10.88,-.226,8.051,4.696,.455,.045)
  shop_sign(q,'能源楼英文','enamel:#204978','metal:#46576d',10.88,-.21,7.737,4.696,.218,.029)
  q.box('#eeeae1',.365,.704,.09,.755,1.775,8.62)
 panels(f,-995.72,170.37,8.78,29.5,17.6,5,7)
 terrace(f,-995,157.19,38.3,7.3,.027)
reg('coffee','智慧能源实习工场西段（学院咖啡）',rect(-1011.42,159.7,-980,181.1),2,
 '校图实习工场西段。2023 年交慧桥启用照可见学院咖啡深蓝店招、上方校院标识和粉砖竖窗，店铺按该时期复原。',coffee,aliases=['学院咖啡','COLLEGE COFFEE','实习工场'])
def practice(f,p):
 section(f,p,2,8.35,S,None,True,4.06,.65,bands=None)
 panels(f,-954.8,170.91,8.45,41.9,17.94,9,7)
 terrace(f,-955.23,156.3,45.72,7.23)
reg('practice','智慧能源实习工场东段',rect(-977.42,160.23,-932.31,181.21),2,
 '校图实习工场沿三号河，三维航拍中东段为红墙、浅色檐口和两坡深色覆面，与西段留有窄缝。',practice)
def guest(f,p):
 section(f,rect(-996,190.6,-966.4,211.74),4,14.72,S,(2,-5),True,3.31,.55,bands=None)
 section(f,rect(-1008.7,190.6,-996,211.74),2,7.51,S,None,False,3.15,.46,bands=None)
 f.box(H,-970.1,195.6,14.69,6.31,6.28,1.55)
reg('guest','智慧能源第二招待所',rect(-1008.7,190.6,-966.4,211.74),4,
 '校图标为招待所，校图第二招待所点位落入本楼。按航拍表现双层西端和白顶层的较高东段，层数估计。',guest)
def cafe(f,p):
 section(f,p,2,8.81,A,(0,-6.76),False,4.14,.78)
 section_top=rect(-997.1,232,-965.5,262.3)
 slab(f,S,section_top,8.79,5.34,'#797780')
 for i,g,w in around(f,section_top):
  edgecap(g,w,14.13)
  glazing(g,0,-.08,9.4,w-1.87,3.84,12,2,Q,H)
 plantroof(f,-982.2,228,8.81,11.1,6.6)
 skylight(f,-981.5,247.6,14.13,22.02,6.76,7,'glass:#4d98b9')
 for y in [238.6,256.23]:panels(f,-981.67,y,14.14,26.1,8.9,6,3)
 f.box(H,-977.01,260.28,14.1,4.91,5.25,2.34)
 f.box(H,-982.21,218.8,4.24,29.18,.24,4.19)
 for j in range(8):glazing(f,-995+j*3.65,218.599,5.37,2.62,1.82,2,1,Q,D)
 terrace(f,-987.91,216.1,47,9.21)
reg('east-meals','智慧能源东部餐厅',[(-1010,219),(-965.5,219),(-965.5,263.5),(-1010,263.5)],3,
 '校图东部餐厅位于图书馆南侧。保留南部低翼、露台绿化、高起的光伏屋顶和蓝色横天窗。',cafe)
def residence(f,p,n):
 h=3.36*n
 section(f,p,n,h,S,None,True,3.27,.577,bands=None)
 for x in [-933.8,-915.1]:
  y=p[-1][1]-4.09
  f.box('#a09a93',x,y,h-.02,5.19,7.17,2.23)
  f.box('#ded9ce',x,y,h+2.21,5.66,7.31,.351)
 for x in [-944,-938,-931,-924,-917,-909]:
  for j in range(1,n):
   f.box('#cfd2d1',x,p[0][1]-.34,j*3.36+.28,.85,.51,.491)
reg('dorm1','智慧能源学生宿舍楼（1）',[(-949.2,227.3),(-935,227.3),(-932,229),(-917.2,229),(-914,230.6),(-903.2,230.6),(-900.2,232.3),(-900.2,243.16),(-949.2,243.16)],5,
 '按校图名称保留（1）栋。三维航拍可见南面折进、白色顶层与两处独立屋顶间，门位未核实。',residence,5)
reg('dorm2','智慧能源学生宿舍楼（2）· 8号楼',[(-949.3,201.3),(-935,201.3),(-931.6,202.7),(-917.9,202.7),(-914,204.6),(-902.4,204.6),(-900.3,206),(-900.3,216.9),(-949.3,216.9)],4,
 '校图智慧能源8号楼点位与学生宿舍楼（2）相合。按航拍保留阶梯墙线、粉红墙和双屋顶间。',residence,4,aliases=['智慧能源创新学院8号楼'])
def flat2(f,p):
 section(f,p,5,16.88,H,None,False,3.26,.637,bands=H)
 for j in [-920,-910,-904]:
  for k in range(5):
   f.panel('#a93746',j,163.99,.12+k*3.36,3.33,3.19)
   glazing(f,j,163.89,.94+k*3.36,2.35,1.79,2,1,G,H)
 f.box('#8c9dac',-915.31,164.4,.04,2.26,2.19,16.9)
 for k in range(5):glazing(f,-915.31,163.26,.91+k*3.366,1.44,1.98,1,1,Q,H)
 panels(f,-913.81,174.45,16.89,25.8,12.2,6,4)
 f.box(H,-916.04,176.91,16.88,4.41,6.32,2.18)
reg('flat2','智慧能源学员公寓（2）',rect(-928.28,164.53,-900.48,181.7),5,
 '校图学员公寓（2）在实习工场和操场之间。航拍可见白色主体、红色分格和蓝灰色竖向楼梯间。',flat2)

# Main white arch and the two sloping sign cheeks. Ground photo, marker 720.
gateL=rect(-954.88,380.1,-945.2,385.4)
gateR=rect(-987,380.1,-977.12,385.4)
def gate(f,p):
 g=sub(f,-966,385.37,pi)
 # Twin-curvature arch through the road, not a filled volume.
 for i in range(32):
  a=-11.67+i*23.34/32;b=a+23.34/32
  def pt(x,y,h=0):return (x,y,1.32+7.61*(1-(x/11.67)**2)+h)
  for k in [0,.55]:
   points=[pt(a,-.18,k),pt(b,-.18,k),pt(b,4.94,k),pt(a,4.94,k)]
   quad(g,H,*(points if k else points[::-1]))
  for y in [-.18,4.94]:
   pts=[pt(a,y),pt(b,y),pt(b,y,.55),pt(a,y,.55)]
   quad(g,'#e5e3db',*(pts if y<0 else pts[::-1]))
  if i%2==0:bar(g,pt(a,-.15,-.05),pt(a,4.94,-.05),.119,'#d8d8d5')
 for s in [-1,1]:
  z=sub(g,s*15.97,2.58)
  z.box('#e3dfd4',0,0,0,9.68,5.17,3.26)
  z.box(H,0,0,3.25,9.97,5.52,.21)
  glazing(sub(z,0,2.67,pi),0,0,.72,7.23,1.79,5,1,N,M)
  z.panel('#b4afa4',0,-2.611,.39,9.55,.052)
  if s<0:
   _college_cheek(z)
  else:
   z.panel('#4b9445',-3.34,-2.631,.68,2.96,.154)
   z.panel('#b63c37',1.46,-2.632,.68,6.64,.107)
  z.box('#877e73',0,-2.996,.04,9.9,.72,.257)
  z.box('leaf:#6a8539',0,-3.04,.28,9.86,.62,.28)
 terrace(f,-966,384,37.2,5.64,.045)
reg('gate','智慧能源创新学院 · 剑川路665号入口',rect(-987,380.1,-945.2,385.4),1,
 '校图实拍720和三维图中见白色跨门弧顶、双侧门房，复原东侧绿红细线及两行院名。门洞留通行空间。',gate,
 parts=[gateL,gateR],kind='gate')

# Curved deck, widening at each abutment, and alternating spatial triangulation.
# There is no solid sheet between the rails. A compact square-section model of
# the steel units preserves the view to the river through the open guard.
YS,YN=131.2,152.81
def rail(t):
 return 2.01+1.37*(2*t-1)**2
def pier(t):
 return YS+t*(YN-YS)
def truss(g,s,t):
 y=pier(t)
 r=rail(t)
 wave=sin(t*pi+(s*.61))
 return [(s*r,y,.122),(s*r,y,1.23),
  (s*(r+1.12+.49*wave),y-.19,1.71+.39*wave),
  (s*(r+.89-.36*wave),y,.49+.29*sin(2*pi*t-s*.41)),
  (s*(r+.19),y,-.275)]
def bridge(f,p):
 g=sub(f,X,0)
 # Deck levels stay within ten centimetres of each approach.
 n=18
 for j in range(n):
  t=j/n;u=(j+1)/n;a=rail(t);b=rail(u)
  y=pier(t);v=pier(u);z=.118
  for s in [-1,1]:
   p0=(0,y,z);p1=(s*a,y,z);p2=(s*b,v,z);p3=(0,v,z)
   order=[(p0,p1,p3),(p1,p2,p3)] if (j+s)%2 else [(p0,p1,p2),(p0,p2,p3)]
   for k,vs in enumerate(order):
    col=['road:#c3c2be','road:#cecdc7','road:#d7d6ce'][(j+s+k)%3]
    quad(g,col,*(vs if s==1 else vs[::-1]))
   bar(g,(0,y,z),(s*b,v,z),.021,M) if (j+s)%2==0 else bar(g,(s*a,y,z),(0,v,z),.021,M)
   ta,tb=truss(g,s,t),truss(g,s,u)
   for k in [0,1,2,3,4]:bar(g,ta[k],tb[k],.083 if k<2 else .057,steel if k in (0,3,4) else '#e1e6e8')
   for k,l in [(0,1),(1,2),(0,3),(0,4),(2,3),(3,4)]:bar(g,ta[k],ta[l],.051,'#757f88')
   for k,l in [(0,2),(2,3),(3,4),(2,1)]:bar(g,ta[k],tb[l],.052,'#d2d8dc')
   if j==n-1:
    for k,l in [(0,1),(1,2),(0,3),(2,3),(3,4)]:bar(g,tb[k],tb[l],.055,'#8f9ca7')
   # A slim upper edge of the laminated glass rather than an opaque blue wall.
   bar(g,(s*a,y,1.121),(s*b,v,1.121),.029,'glass:#7192a2')
   bar(g,(s*a,y,.19),(s*b,v,.19),.105,D)
  for k in [-1,0,1]:
   bar(g,(k*(a-.88),y,-.09),(k*(b-.88),v,-.09),.311,'#989e9c')
  bar(g,(-a,y,-.03),(a,y,-.03),.21,'#9f9e9a')
 for y in [YS+.5,YN-.5]:
  for x in [-1.7,1.7]:g.post('#807f7b',x,y,-1.07,.94,.255,10)
 for s in [-1,1]:
  y=YS if s==-1 else YN
  q=rect(-3.41,y-1.54 if s==-1 else y,3.41,y if s==-1 else y+1.54)
  slab(g,floor,q,-.042,.115,floor)
 # Flared approaches visible from Nanyang North Road and the college.
 terrace(g,0,127.72,9.71,7.17,.031)
 terrace(g,0,160.06,8.94,14.57,.031)
 for s in [-1,1]:
  for y in (133.09,150.75):
   g.box('leaf:#527340',s*5.22,y,.017,1.65,3.12,.69)
reg('jiaohui','交慧桥',[(X+s*rail(k/18),pier(k/18)) for s in (1,-1) for k in (range(19) if s==1 else range(18,-1,-1))],1,
 '按设计学院选址、内弧两侧、约四米净宽及三角钢杆重建，南接南洋北路。桥面起伏为漫游简化。',bridge,kind='bridge',parts=[])
def obstacles():
 obs=[]
 for s in [-1,1]:
  outer=[(X+s*(rail(k/18)+.105),pier(k/18)) for k in range(19)]
  inner=[(X+s*(rail(k/18)-.11),pier(k/18)) for k in range(18,-1,-1)]
  obs.append(global_ring(outer+inner))
 return obs+[global_ring(rect(-801,205,-795.52,270))]

# The entire eastern oval and its stand are absent on the older base layer.
FX,FY=-844.94,237.65
STRAIGHT=38.17
def oval(radius):
 return [(FX+radius*cos((k/29.+j)*pi),FY+(-STRAIGHT if j else STRAIGHT)+radius*sin((k/29.+j)*pi)) for j in range(2) for k in range(30)]
def course(f,p):
 g=sub(f,FX,FY)
 slab(f,'road:#b54f44',p,-.04,.053)
 for j in range(7):
  r=41.76-1.14*j
  for s in [-1,1]:
   panel(g,'road:#e6cbb7',s*r,0,.063,STRAIGHT*2,.026)
   marking(g,'road:#e6cbb7',0,s*STRAIGHT,r,0 if s==1 else pi,pi if s==1 else 2*pi,w=.06,z=.026,n=43)
 for k in range(7):
  panel(g,H,-38.5,-27.5+k*1.47,6.77,.064,.029)
 striped(g,65.91,105.61,16,('grass:#478334','grass:#61983f'))
 football(g,62.67,99.2,'full')
 for s in [-1,1]:
  # Two grass wedges at the bends, visible in the school aerial.
  q=[(-24,57),(-19,61),(-10,66),(0,68),(0,57)]
  slab(g,'grass:#7c983e',[(s*x,s*y) for x,y in q],.0135,.009)
  # Detached east-side covered bench runs and their steps
  q=sub(g,46.55,s*16.3,pi*1.5)
  for k in range(6):q.box('#c5b7ad',0,-2.62+k*.78,.01,32.5,.79,.18+k*.326)
  for j in (0,1,4,5):
   q.box('#6d8093',0,-2.62+j*.78,.21+j*.326,31.89,.44,.195)
  for k in range(6):q.box(W,(k-2.5)*6.22,1.51,.02,.119,.223,4.72)
  q.box('#e5e5e0',0,-.54,4.44,32.51,5.8,.18)
  for k in range(20):q.box('#9eaaad',(k-9.5)*1.63,-.54,4.61,.054,5.8,.076)
 panel(g,'road:#59a788',20.7,78.5,35.4,10.2,.017)
 panel(g,'road:#529278',-33,-74,12.4,9.4,.017)
reg('oval','智慧能源创新学院田径场',oval(42.36),1,
 '校图东侧跑道和航拍定位。深浅分带足球场、红色跑道、东岸窄看台及白棚按图布置，场线估算。',course,kind='pitch',parts=[])
VIEWS=[]
for id,title,eye,aim,lens in [
 ('jiaohui','交慧桥 · 学院咖啡与三角钢栏',(-1017.67,130.24,1.7),(-1014.93,158.92,2.89),22.14),
 ('admin','智慧能源 · 中庭望向穿楼门洞',(-961.28,375.42,1.7),(-967.67,337.74,5.81),23.2),
 ('offices','智慧能源 · 西院的红框与玻璃连廊',(-1087.32,282.68,1.7),(-1067.85,317.77,7.64),19.84)]:
 key='north10-'+id
 VIEWS.append((key,key,title,ship().p(*eye),ship().p(*aim),lens))
