"""Shared registration of individually modelled buildings and scene clearance."""
from math import *
from buildings import Frame
IDS={'w221476871':'four8','w279301639':'hall8','w292024321':'hall8','w219751253':'arena8','w279494332':'chen8','w295065784':'lee8',
     'r17362243':'east8','w279306694':'east8','w279306693':'east8','w154427164':'food8','r16439961':'food8'}
def build(b,d):
 mod=__import__(IDS[d['id']])
 (mod.station if d['id']=='w292024321' else mod.build)(b,d)
def clear(poses):
 import food8,four8
 food8.adjust(poses);four8.adjust(poses)
 def reject(x,y):
  if -1100<x<-840 and 277<y<546:
   dx=x+971.563;dy=y-408.844
   u=dx*cos(-.45)+dy*sin(-.45);v=dy*cos(-.45)-dx*sin(-.45)
   r=hypot(u,v);q=abs(atan2(v,u))
   if (q<.918 and r<117) or q>2.32 and r<95 or r<61:return True
  for x0,y0,a,l,lo,r,hi in [
   (-477.727,-554.423,1.147,5,-61,55,-23),
   (-477.727,-554.423,1.147,-19,-38,53,-19),
   (-477.727,-554.423,1.147,16,-27,55,20),
   (-790.664,254.706,.350275,24,-12,37,19),
   (353.019,-169.033,.35,-33,-11,-15,23),
   (278.959,-4.527,.35,-40,-2,-18,18),
   (236.258,139.973,.35,-45,-11,-31,11),
   (354.042,181.574,.35,-62,-41,-39,7)]:
   if abs(x-x0)>86 or abs(y-y0)>86:continue
   u=(x-x0)*cos(a)+(y-y0)*sin(a);v=(y-y0)*cos(a)-(x-x0)*sin(a)
   if l<u<r and lo<v<hi:return True
  return False
 for k,v in poses.items():
  if k.startswith(('tree','shrub','bench','bike','ebike','roadbike','vending','locker','bin','shelter','parking','sign','car','lamp')):
   v[:]=[a for a in v if not reject(*a[:2])]
 four8.street(poses)
 from cameras import H
 for i in range(2):
  k='tree_sakura_'+str(i)
  for p in list(poses[k]):
   if (p[0]+475.923)**2+(p[1]+488.711)**2<42**2:
    poses[k].remove(p)
    if p[1]>-482:poses['tree_camphor_'+str(i)].append(p)
 # Visible edge of the two cycle banks at Jingjing Hall. Leave both approaches open.
 for lo,count in ((-15.4,24),(16.5,13)):
  for j in range(count):
   if j%11==8:continue
   x=lo+.773*j
   poses[['roadbike','bike','ebike','roadbike'][j%4]].append((*H(x,-34.98+.11*cos(j*4.6),.054),1.147+pi/2+.138*sin(j*2.6),.97))
# Highest generated point in the individual mesh. Do not overwrite GIS heights.
HEIGHTS={'w154427164':12.49,'w219751253':29.341,'w221476871':14.68,'w279301639':20.3,
 'w279306693':21.37,'w279306694':20.401,'w279494332':21.49,'w292024321':4.54,
 'w295065784':23.26,'r16439961':13.22,'r17362243':20.371}
def attach(d):
 # Do not mutate the original GIS polygons.
 import hall8,arena8
 for b in d['buildings']:
  i=b['id']
  if i in HEIGHTS:b['meshHeight8']=HEIGHTS[i]
  if i=='w279306694':
   import east8
   b['courtFootprints']=east8.middle_collision(b)
  if i=='w279301639':
   b['exteriorV5']=[hall8.hall(*p)[:2] for p in hall8.outline()]
   b['walkDoor']=hall8.hall(26.35,-13.01)[:2]
  if i=='w219751253':
   f=Frame(None,arena8.O,arena8.A)
   b['exteriorV5']=[f.p(*arena8.rim(tau*k/84))[:2] for k in range(84)]
   b['walkDoor']=f.p(81.4,0)[:2]
  if i=='w292024321':
   b['courtFootprints']=[]
   f=Frame(None,b['position'],.35)
   for a,u,r in [(-2.78,-.67,10.65),(-.58,1.74,11.68),(1.76,3.45,11.68)]:
    for k in range(15):
     t=a+.19+(u-a-.38)*k/14
     b['courtFootprints'].append([f.p(s*cos(w),s*sin(w))[:2] for w,s in ((t-.068,4.7),(t-.068,5.25),(t+.068,5.25),(t+.068,4.7))])
    for k in range(8):
     t=a+(u-a)*k/7
     for rad in (3.73,r-.91):
      b['courtFootprints'].append([f.p(rad*cos(t)+.157*cos(j*pi/4),rad*sin(t)+.157*sin(j*pi/4))[:2] for j in range(8)])
  if i=='w295065784':
   import lee8
   f=Frame(None,lee8.O,lee8.A)
   b['walkDoor']=f.p(18.18,7.32)[:2]
   b['exteriorV5']=[f.p(x,y)[:2] for x,y in [(-25.54,34.87),(-25.54,-34.87),(25.54,-34.87),(25.54,-5),(17.3,-5),(17.3,14.9),(25.54,14.9),(25.54,34.87)]]
  aliases={'w219751253':['霍体','新体','霍英东体育馆'],'w295065784':['李图','诺贝尔山'],'w292024321':['菁菁堂校车站','候车亭'],'r16439961':['二餐'],'w154427164':['一餐'],'w221476871':['四餐'],'r17362243':['百号教室'],'w279306693':['郑蔡翠菊教学楼']}
  if i in aliases:b['aliases']=list(dict.fromkeys(b.get('aliases',[])+aliases[i]))
 # Persist direct views in web/data.js. Compute the heading and vertical FOV
 # once from the matching Blender camera, not a second hand-written pose.
 from cameras import shots
 d['views8']={}
 for key,j in (STOPS|EXTRAS).items():
  _,(x,y,z),(a,c,h),lens=shots[j]
  d['views8'][key]=[round(v,6) for v in (x,y,atan2(a-x,c-y),atan2(h-1.66,hypot(a-x,c-y)),2*atan(10.67/lens))]
STOPS={'w279301639':100,'w292024321':123,'w219751253':102,'w295065784':105,'w221476871':118,'w154427164':107,'r16439961':108,'r17362243':109,'w279306694':111,'w279306693':112,'w279494332':114}
EXTRAS={'ticket':101,'leeFront':122,'leeSteps':117,'eastDoor':121,'crossing':124}
def connect(nodes,edges,nid):
 from cameras import H,T
 from lee8 import A,O
 from buildings import Frame
 from math import dist
 for key,road,coords in [
  ('hall','w572408274',[H(x,-13,0) for x in (49,44,39,34,30,28,26.35)]),
  ('gym','w130799738',[T(x,0,0) for x in (72,75,78,81.4,86,91,96,101,106)]),
  ('lee','w130800012',[Frame(None,O,A).p(x,7.32) for x in (35,32,28,24,20,18.18)]),
  ('middle','',[(245,-7.78),(250,-6.43),(254.01,-5.43),(258.85,-4.17),(264,-2.85),(269,-1.56),(274.33,-.14)])]:
  p=[list(map(lambda v:round(v,4),t[:2])) for t in coords]
  prev=min({k for i,j,f,b,r in edges if (f|b)&1 and (not road or road==r) for k in (i,j)},key=lambda i:dist(nodes[i],p[0]))
  for xy in p:
   cur=nid(xy)
   if prev!=cur:edges.append([prev,cur,1,1,'v8-estimate-'+key])
   prev=cur
