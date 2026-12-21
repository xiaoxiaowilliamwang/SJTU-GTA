"""Shore treatment over V2's original OSM water boundary."""
from math import *
from environment import Kit
from buildings import Frame,Batch
import shapely as S
from shapely.ops import nearest_points
from random import Random
from site7 import spans,xy,uv
RINGS=((-513.6,-300.1),(-511.7,-305.2))
# Read as groups of trees, not individual survey positions.
willows=[(-461,-202,.87),(-451,-198,1.02),(-444,-196,.82),(-437,-194,.99),(-429,-192.9,.81),(-423,-192,.9),(-415,-195,.77),(-409,-197,.88),(-402,-201,.78)]
platforms=[(-497.5,-331),(-484.6,-348.6),(-441.6,-372.1)]
def banks(w):return spans(list(w.exterior.coords))
def sites(w):
 west=banks(w)[0]
 for pt in platforms:
  u=west.project(S.Point(pt));p=west.interpolate(u);l=west.interpolate(u-2);r=west.interpolate(u+2)
  a=atan2(r.y-l.y,r.x-l.x)
  yield Frame(None,(p.x,p.y),a)
def clear_and_plant(d,poses):
 w=S.Polygon(next(a['points'] for a in d['areas'] if a['id']=='w160630448'))
 rows=[*willows,(-476,-193,.99),(-385,-252,.83),(-388,-233,.91),(-393,-216,.76),(-398,-303,.96),(-491,-334,.97),(-474,-355,.88),(-459,-369,.83),(-417,-382,.92)]
 court=S.Polygon([(-481,-211),(-474,-152),(-419,-144),(-404,-194),(-395,-208)])
 clear=S.union_all([court,w.boundary.buffer(7).intersection(S.box(-560,-389,-370,-190)),S.Point(*RINGS[0]).buffer(12),S.box(-409,-327,-380,-300),S.Point(-421,-411).buffer(30),S.box(-461,-392,-408,-366)])
 S.prepare(clear)
 for name,arr in poses.items():
  arr[:]=[q for q in arr if not S.contains_xy(clear,*q[:2])]
 roads=S.union_all([S.LineString(r['points']).buffer(r['width']/2+.6) for r in d['roads'] if S.LineString(r['points']).distance(w)<24])
 walls=S.union_all([S.Polygon(b['points']).buffer(.8) for b in d['buildings'] if S.Polygon(b['points']).distance(w)<26])
 for i,(x,y,h) in enumerate(rows+[(-391,-315,1.06),(-397,-326,.86),(-389,-321,1.02),(-392,-304,1.02),(-399,-306,.87),(-403,-320,.94),(-394,-323,.72),(-468,-176,1.15),(-472,-184,1.12),(-470,-167,1.15),(-476,-169,1.03)]):
  pt=S.Point(x,y)
  if roads.intersects(pt) or walls.intersects(pt) or w.distance(pt)<.48:continue
  key='tree_willow_0' if i<len(rows) else 'tree_camphor_'+str(i%2)
  poses[key].append((x,y,.736 if i<len(willows) else .068,i*2.37%tau,h*(.81 if i<len(willows) else 1)))
 # Groups at the treed ends of the east walk. Keep the court mouths clear.
 for i,(x,y) in enumerate([(-390,-214),(-385,-206),(-380,-203),(-379,-211),(-388,-223),(-383,-229),(-381,-237),(-375,-243),(-378,-248),(-374,-251),(-368,-270),(-364,-282),(-367,-289),(-362,-297),(-363,-309),(-364,-317),(-362,-324),(-365,-333),(-371,-337),(-378,-341),(-383,-349),(-388,-355),(-516,-215),(-516,-221),(-522,-214),(-527,-206)]):
  pt=S.Point(x,y)
  if w.distance(pt)<1.1 or roads.intersects(pt) or walls.intersects(pt):continue
  if any(hypot(x-p[0],y-p[1])<4.6 for key,arr in poses.items() if key.startswith('tree_') for p in arr):continue
  poses['tree_camphor_'+str(i%2)].append((x,y,.003,i*1.27,.86+.15*sin(i*1.8)))
 for code in ('tree_sakura_0','tree_sakura_1'):
  a=poses[code]
  near=[q for q in a if -588<q[0]<-456 and -445<q[1]<-217 and w.distance(S.Point(*q[:2]))<38]
  a[:]=[q for q in a if q not in near]
  poses['tree_camphor_'+code[-1]].extend(near)
 for f in sites(w):
  for x in (-2,2):poses['bench'].append((*f.p(x,-2.44,.062),f.a+pi,1.03))
 # Recorded planter, red deck tree and the first willow beyond it.
 for k,v in poses.items():
  v[:]=[p for p in v if not (-8<uv(p)[0]<14.9 and -9<uv(p)[1]<9 or 16<uv(p)[0]<44 and 0<uv(p)[1]<13)]
 from northsquare7 import plant
 plant(poses)
 # Clear the avenue access. The road tree row stays on either side of the path.
 for k,arr in poses.items():
  arr[:]=[p for p in arr if not (-5.95<uv(p)[0]<-1.72 and -18.85<uv(p)[1]<-8.82)]
 poses['tree_plane_0'].append((*xy(10.14,3.04),.075,.27,.542))
 for x,y,scale in [(24.3,5.16,1.08),(37.8,5.35,.86),(45.74,9.51,1.01)]:
  if w.distance(S.Point(xy(x,y)))>.42:poses['tree_willow_0'].append((*xy(x,y),.02,x%tau,scale))
 poses['bench'].append((*xy(12.93,4.63),.068,-1.19+pi,1.02))
 # The east-bank row follows the red promenade in the campus aerial view.
 for x,y,scale in [(-392.4,-229,.89),(-386.2,-248,.94),(-382.2,-261.2,.85),(-379.8,-271,.98),(-378.1,-282.5,1.06),(-378.1,-292.7,.86),(-388,-312.9,1.01),(-391,-349.1,.91),(-402,-359,.85)]:
  pt=S.Point(x,y)
  if w.distance(pt)<.58 or roads.intersects(pt) or walls.intersects(pt):continue
  if any(hypot(x-p[0],y-p[1])<3.71 for k,v in poses.items() if k.startswith('tree_') for p in v):continue
  poses['tree_willow_0'].append((x,y,.05,x%tau,scale))
 from island11 import verge
 verge(poses,banks(w)[1],w)
 arr=poses['tree_willow_0']
 near=[p for p in arr if -535<p[0]<-351 and -388<p[1]<-169 and w.distance(S.Point(*p[:2]))<17]
 arr[:]=[p for p in arr if p not in near]
 poses['tree_willow_lake'].extend(near)
def shore(g,w,d,mesh):
 west,east,north=banks(w)
 walls=S.union_all([S.Polygon(b['points']) for b in d['buildings'] if S.Polygon(b['points']).distance(w)<27])
 from northsquare7 import apron
 apron(g,w,d,mesh,north,walls)
 from west7 import plaza
 plaza(west,w,mesh)
 # West walk runs inland, widening to meet the water only in the seating bays.
 def pave(m,poly,z):
  g.fill(m,poly,z)
  for part in S.get_parts(poly):
   if part.geom_type!='Polygon':continue
   for a,b in zip(part.exterior.coords,list(part.exterior.coords)[1:]):
    g.add('#9e9586',[(*a,-.052),(*b,-.052),(*b,z),(*a,z)],[(0,1,2,3)])
 for line in [east]:
  path=line.offset_curve(-3.45,quad_segs=5)
  for r,m,z in [(1.42,'road:#e5dbcd',.048),(1.24,'road:#a85b50',.057)]:
   pave(m,path.buffer(r).difference(w).difference(walls),z)
  from island11 import east_walk
  east_walk(g,line,w,pave)
 for f in sites(w):
  for r,m,z in [(.17,'road:#d9d3c7',.059),(0,'road:#aa6255',.063)]:
   poly=S.Polygon([f.p(x,y)[:2] for x,y in [(-4-r,-.15),(4+r,-.15),(4+r,-5.2),(-4-r,-5.2)]])
   pave(m,poly.difference(w),z)
  for j in range(24):g.line('#80453c',f.p(-4,-.3-.2*j),f.p(4,-.3-.2*j),.012,.004,.066)
 from island11 import heming
 heming(g,d,w,pave)
def pavilion(g,b,mesh):
 # Double eaves on a light stone frame, the photographed column line follows the island footprint.
 p=S.Polygon(b['points']);x,y=p.centroid.coords[0];n=len(b['points'])
 a=atan2(b['points'][0][1]-y,b['points'][0][0]-x)
 def pt(i,r,z):return x+r*cos(a+tau*i/n),y+r*sin(a+tau*i/n),z
 # Pale stone deck: two narrow perimeter bands and joints to the column line.
 for z,r,h,col in [(-.021,3.71,.141,'#a59987'),(.115,3.52,.151,'#c4bca9')]:
  g.add(col,[pt(i,r,t) for t in [z,z+h] for i in range(n)],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(n,n+i,n+i+1) for i in range(1,n-1)])
 for i in range(n):
  for k in range(5):
   for ra,rb in ((.55,1.37),(1.38,2.71),(2.72,3.49)):
    def slab(r,v):
     u=pt(i,r,.273);w=pt(i+1,r,.273)
     return tuple(a+(b-a)*v for a,b in zip(u,w))
    u=k/5+.002;v=u+.196
    g.add(('#d0cabb','#cdc6b5','#cec8b9')[(i+k)%3],[slab(ra,u),slab(rb,u),slab(rb,v),slab(ra,v)],[(0,1,2,3)])
  g.add('#d0cbbf',[pt(i,.54,.273),pt(i+1,.54,.273),(x,y,.273)],[(0,1,2)])
  # Stacked bands below the tie beams and the projecting ends under each hip.
  for r,low,high in [(2.81,.273,3.42),(1.94,3.81,5.14)]:
   # Restored cool grey stone posts under pale lintels, marker 1010.
   g.rod('#8d9092',pt(i,r,low),pt(i,r,high),.158,.144,24,True)
   for z,h,r0,r1 in [(low,.157,.194,.19),(low+.157,.042,.184,.162),(high-.388,.048,.152,.19),(high-.34,.052,.197,.197),(high-.285,.076,.212,.235)]:
    g.rod('#c4baaa',pt(i,r,z),pt(i,r,z+h),r0,r1,16,True)
   g.line('#c9c0ae',pt(i,r,0),pt(i+1,r,0),.31,.275,high-.117)
   g.line('#b6ac9a',pt(i,r,0),pt(i+1,r,0),.352,.057,high-.232)
   g.line('#d2cbb9',pt(i,r,0),pt(i+1,r,0),.364,.061,high+.03)
   for rad,length,w,t,z in [(r,.43,.405,.096,.092),(r+.132,.754,.289,.105,.184),(r+.376,.995,.208,.112,.261)]:
    g.line('#beb49f',pt(i,rad-length/2,0),pt(i,rad+length/2,0),w,t,high+z)
   for u in (.27,.73):
    def loc(rr):
     p1=pt(i,rr,0);p2=pt(i+1,rr,0)
     return tuple(xx+(yy-xx)*u for xx,yy in zip(p1,p2))
    g.line('#c5bda9',loc(r-.18),loc(r+.43),.128,.098,high+.105)
  if i!=3:
   # Wood seat slats with separate stone feet. The back flares outward.
   def seat(t,r,z):
    u=pt(i,r,z);v=pt(i+1,r,z);return tuple(a+(b-a)*t for a,b in zip(u,v))
   for j in (.18,.82):
    g.line('#b9b09d',seat(j,2.41,0),seat(j,2.948,0),.148,.336,.44)
    g.line('#583e32',seat(j,2.375,0),seat(j,2.99,0),.085,.068,.628)
   for j in range(5):
    r=2.424+.132*j
    g.line(('#714433','#7e503c','#774735')[j%3],seat(.047,r,0),seat(.953,r,0),.095,.054,.685)
   for r,z,h,w in [(2.943,.743,.085,.088),(3.062,.922,.068,.074),(3.194,1.209,.102,.144)]:
    g.line('#6c4133',seat(.046,r,0),seat(.954,r,0),w,h,z)
   for j in range(1,13):
    t=.035+j*.93/13
    g.rod('#79503d',seat(t,2.927,.702),seat(t,3.195,1.202),.041,n=8)
  for low,high,r0,r1 in [(3.32,4.23,1.62,4.17),(5.01,6.61,.066,3.02)]:
   # Red lower tiles, yellow glazed crown. The school map photograph
   # and the long view across the lake both show this two-tone roof.
   top=low>4
   pans=('#b4833a','#ad7930','#bf8a3f','#ba8739') if top else ('#984b36','#a4513a','#a3553a','#994935')
   cap,join,lid=('#c79340','#b58138','#8c622a') if top else ('#af5c41','#a75239','#803e30')
   def tile(t,v):
    r=r0+(r1-r0)*t;P=pt(i,r,0);Q=pt(i+1,r,0)
    return (P[0]+(Q[0]-P[0])*v,P[1]+(Q[1]-P[1])*v,low+(high-low)*max(0.,1-t)**1.75+.58*t**4*(2*v-1)**6)
   for j in range(22):
    for k in range(10):
     t=k/10;v=j/22
     z=[tile(t,v),tile(t+.1,v),tile(t+.1,v+1/22),tile(t,v+1/22)]
     g.add(pans[(i+j+k//3)%4],z,[(0,1,2,3)])
     g.add('#ece0c5',[(x,y,h-.137) for x,y,h in z],[(3,2,1,0)])
     g.rod(cap if j else lid,z[0],z[1],.058 if j else .112,n=9)
     if k in (2,4,6,8,9):g.rod(join,z[0],z[3],.014,n=4)
    # Tile mouths just proud of the faceted, light fascia.
    p0=tile(1,j/22);q0=tile(1,(j+1)/22)
    P=lambda p,z:(p[0],p[1],p[2]-z)
    g.add('#ddd6bf',[P(p0,.013),P(p0,.156),P(q0,.156),P(q0,.013)],[(0,1,2,3)])
    g.rod('#c3baa5',P(p0,.151),P(q0,.151),.03,n=6)
    g.rod(cap,tile(.97,j/22),tile(1.024,j/22),.059,.073,n=12,cap=True)
    g.rod(lid,tile(1.024,j/22),tile(1.026,j/22),.055,.055,n=12,cap=True)
    # Narrow circular lip on each end tile. The stamp itself is indistinct.
    g.rod(cap,tile(1.026,j/22),tile(1.028,j/22),.044,.043,n=12,cap=True)
   g.rod(join,tile(1,0),pt(i,r1+.059,low+.98),.13,.023,9,True)
 # Plaque over the landward opening.
 face=a+3.5*tau/n
 plaque=Batch('siyuan_yanyun',mesh)
 t=Frame(plaque,(x,y),face+pi/2)
 import gateletters12
 gateletters12.pavilion(t,n)
 plaque.flush()
 # Cap the opening of each pitched ring.
 for h,r in ((4.05,1.82),(6.54,.092)):
  for i in range(n):g.add('#cabfa9',[(x,y,h),pt(i+1,r,h),pt(i,r,h)],[(0,1,2)])
 for z,r,h,u in [(6.49,.228,.094,.218),(6.584,.221,.076,.114),(6.66,.105,.088,.171),(6.748,.171,.106,.168),(6.854,.168,.098,.082),(6.952,.082,.101,.018)]:
  g.rod('#b68334',pt(0,0,z),pt(0,0,z+h),r,u,n=14)
