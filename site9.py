"""V9 landmark registry. Keep GIS provenance and the model's display metadata separate."""
from math import *
from gates9 import E,S,polar,Q0,Q1
from buildings import Frame
IDS={'w279309242':'gates9','n3268435577':'gates9','w279496276':'admin9','w279496275':'admin9',
 'w284800630':'food9','w539393588':'food9','w762198744':'food9',
 **{i:'innovation9' for i in ('w286449957','w288169140','w288169141','w288169142','w288169143','w288169144')}}
NAMES={'w288169140':'学生创新中心C楼','w288169141':'学生创新中心B楼','w288169142':'学生创新中心A楼','w288169143':'学生创新中心·思源楼','w288169144':'思源楼南侧配楼','w286449957':'学生创新中心D楼及材料G楼'}
def build(b,d):
 i=d['id'];mod=__import__(IDS[i])
 if i=='w279309242':mod.east(b)
 elif i=='n3268435577':mod.south(b)
 else:mod.build(b,d)
def adjust(poses):
 import admin9,food9,innovation9,gates9
 for module in (admin9,food9,innovation9):module.adjust(poses)
 gates9.clear(poses)
# Explicit geometry heights, validated at export; EAST includes the ornaments above the ridge.
HEIGHT=dict(zip(IDS,(12.928,18.96,24.63,43.4,15.54,11.528,5.234,11.488,14.128,13.592,13.542,18.946,12.343)))
VIEWS=[
 ('w279309242',126,'东大门 · 金水桥'),('bracket',127,'东大门 · 彩画','w279309242'),('pool',128,'东大门 · 池边','w279309242'),
 ('eastWing',129,'东大门 · 副门','w279309242'),('inner',130,'东大门 · 内广场','w279309242'),
 ('n3268435577',132,'凯旋门'),('soffit',133,'凯旋门 · 仰视','n3268435577'),('colonnade',134,'凯旋门 · 水池','n3268435577'),('bench9',135,'凯旋门 · 柱廊','n3268435577'),
 ('w279496276',137,'行政A楼'),('w279496275',138,'行政B楼 · 钟楼'),('garden',139,'行政双楼','w279496276'),('office',141,'行政A楼 · 入口','w279496276'),
 ('w288169143',142,'学生创新中心'),('screen9',143,'思源楼 · 格栅','w288169143'),('w288169140',144,'学创C楼'),
 ('w284800630',146,'五餐 · 吉姆丽德'),('fifthSouth',147,'五餐 · 南侧','w284800630'),('w539393588',149,'六餐'),('w762198744',151,'七餐')]
def obstacles():
 # Reuse the same outlines for local collision and edge filtering.
 out=[]
 def poly(P,q):out.append([[round(v,4) for v in P(x,y)[:2]] for x,y in q])
 def box(P,x,y,w,d):
  poly(P,[(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)])
 def circle(P,x,y,r):poly(P,[(x+r*cos(t*pi/8),y+r*sin(t*pi/8)) for t in range(16)])
 for s in [-1,1]:
  box(E,4.51*s,0,4.71,6.58)
  box(E,8.89*s,0,4.48,10.74)
  box(E,12.09*s,0,2.16,4.41)
  box(E,17.8*s,0,2.11,4.36)
  box(E,33.68*s,0,29.91,.52)
  box(E,8.94*s,-20.42,6.33,11.71)
  box(E,19.78*s,-20,5.88,11.65)
  circle(E,s*8.51,-7.3,1.46)
  for y in (14.4,25.1,35.8):circle(E,s*8.4,y,1.03)
  for side in [-1,1]:
   circle(E,s*2.47,side*4.798,.245)
   circle(E,s*6.61,side*4.798,.245)
  box(S,s*7.46,0,2.65,6.19)
  circle(S,s*8.13,-5.115,.77)
  box(S,s*8.127,-6.364,1.93,.703)
  box(S,*polar(s,Q0),6.53,6.53)
  for side in [-1,1]:
   for x in (5.728,6.505):circle(S,x*s,side*2.731,.385)
   x,y=polar(s,Q0);circle(S,x-s*7.21,y+1.86*side,.45)
  from gates9 import paired_angles
  for _,angles in paired_angles():
   for q in angles:
    for r in (42.68,45.39):circle(S,*polar(s,q,r),.37)
  x,y=polar(s,Q1)
  for i in [-2.26,-1.284,1.284,2.26]:
   for j in [-1,1]:circle(S,x+i*cos(Q1)+s*j*1.94*sin(Q1),y-s*i*sin(Q1)+j*1.94*cos(Q1),.405)
  def arc(a,b,lo,hi):
   poly(S,[polar(s,a+(b-a)*j/28,r) for r,seq in [(lo,range(29)),(hi,range(28,-1,-1))] for j in seq])
  arc(.174,1.546,31.77,37.11)
  for i in range(5):
   circle(S,*polar(s,.4+i*.246,29.15),1.15)
   q=.365+i*.21;arc(q-.031,q+.031,39.22,39.92)
  for i in range(3):
   q=.47+i*.368;arc(q-.11,q+.11,21.21,28.32)
 box(E,26.84,21.3,.9,16.76);box(E,21.2,21.3,2.68,2.68)
 box(S,0,0,6.34,1.38);circle(S,0,-40.3,5.61)
 from innovation9 import xyz
 box(xyz,69.55,-50.8,.66,5.55)
 a=Frame(None,(621.456,499.877),.36).p
 box(a,-42.68,-40.85,8.61,8.61)
 # The lawn is divided by an axial footpath.
 for s in (-1,1):
  for t in (-1,1):box(a,1.3+7.98*s,-49.33+11.07*t,13.8,19.52)
 return out
def attach(d):
 import food9,innovation9
 from cameras import shots
 aliases={'w279309242':['庙门','紫气东来门','宣怀门','莲花南路'],'w279496275':['钟楼','行政楼'],'w279496276':['行政楼'],'w284800630':['五餐','吉姆丽德','GIMLID'],'w539393588':['六餐','伊诺'],'w762198744':['七餐','赛文']}
 for b in d['buildings']+d.get('pois',[]):
  i=b['id']
  if i not in IDS:continue
  b['meshHeight9']=HEIGHT[i]
  if i in NAMES:
   b['sourceName']=b['name'];b['name']=NAMES[i]
   aliases[i]=[b['sourceName'],'学创','学生创新中心','思源楼'] if i=='w288169143' else [b['sourceName'],'学创']
   innovation9.attach(b)
  if i in aliases:b['aliases']=list(dict.fromkeys(filter(None,b.get('aliases',[])+aliases[i])))
  if i=='w539393588':
   b['exteriorV5']=food9.six_outline(b)
   b['walkDoor']=[946.6658,688.0292]
  if i=='w284800630':
   b['courtFootprints']=[b['points'],[(604.9522,29.4127),(611.8574,32.0593),(601.3178,59.5587),(594.4126,56.9121)]]
 d['site9Solids']=obstacles()
 d['views9']={}
 for k,i,title,*target in VIEWS:
  _,(x,y,z),(X,Y,Z),lens=shots[i]
  d['views9'][k]=dict(pose=[round(v,6) for v in (x,y,atan2(X-x,Y-y),atan2(Z-1.7,hypot(X-x,Y-y)),2*atan(10.67/lens))],title=title,place=target[0] if target else k)
