"""New eastern court, laboratories and greenhouses, in the frame of building 69.
The evidence, estimated features and changed road segment are in EAST_ADD10.md.
"""
from math import atan2,cos,sin,pi,hypot
import shapely as sh
from shapely.geometry.polygon import orient
from buildings import Batch,shell,Frame
from engineering10 import (
  ship,sub,edge,around,slab,quad,glazing,foyer,stairs,gabled,gantry,edgecap,
  panels,ring,plantbox,relief,line,skylight,G,N,Q,GL,W,M,F,C,D,B,R,T,Y)
RECORDS=[]
_forms=[]
_clear=[]
def rect(l,s,r,n):
 return [(l,s),(r,s),(r,n),(l,n)]
def xy(x,y):return [round(v,3) for v in ship().p(x,y)[:2]]
def global_ring(q):return [xy(x,y) for x,y in q]
def register(key,name,pts,floors,comment,func,*settings,parts=None):
 label='east10-'+key
 record=dict(id=label,name=name,levels=floors,note=comment,points=global_ring(pts))
 if parts:record['courtFootprints']=[global_ring(p) for p in parts]
 RECORDS.append(record)
 _forms.append((label,func,pts,settings))
 _clear.extend(parts or [pts])

def build_extra(data,mesh):
 for name,func,pts,settings in _forms:
  batch=Batch(name,mesh)
  func(ship(batch),pts,*settings)
  if name=='east10-naoce-d':surrounds(ship(batch),pts)
  if name=='east10-farm-classroom':farmyard(ship(batch))
  batch.flush()

def roads(data):
 # On the official aerial the old straight service road is occupied by H.
 # Rejoin the existing north road on each side, avoiding duplicate geometry.
 rs=data['roads']
 if any(r['id']=='east10-h-bypass' for r in rs):return
 paths={r['id']:r for r in rs}
 through=paths.get('w130799708')
 north=paths.get('w130799949')
 if not through or not north:return
 old=through['points']
 if len(old)!=11 or len(north['points'])!=6:return
 def reset(r,pts):
  r['points']=pts
  r['length']=round(sh.LineString(pts).length,3)
  r['note10']='校图航拍显示旧线穿过船建 H 楼。沿东西山墙绕至北侧车道，转角位置估算。'
 n=north['points']
 junction=xy(59.18,87.914)
 reset(north,n[:4]+[junction]+n[4:])
 reset(through,old[:2]+[xy(53.83,45.56),xy(57.74,46.71),xy(59.18,50.14),junction])
 other=dict(through,id='east10-h-bypass')
 reset(other,[n[4],xy(126.41,68.18)]+old[3:])
 rs.append(other)

def adjust(poses):
 import numpy as np
 # Only remove generated items intersecting a new building or its landing.
 shells=[sh.Polygon(global_ring(q)).buffer(.49,join_style=2) for q in _clear]
 p=sh.union_all(shells)
 sh.prepare(p)
 for typ,points in poses.items():
  if not len(points) or not typ.startswith(('tree','shrub','bike','roadbike','scooter','ebike','bench','lamp','notice','sign','shelter','bin','planter','fallen')):continue
  x,y=np.asarray([a[:2] for a in points]).T
  mask=sh.contains_xy(p,x,y)
  points[:]=[a for a,b in zip(points,mask) if not b]

def shell_in(f,q,holes,cl,h,rf):
 p=orient(sh.Polygon([f.p(*pt)[:2] for pt in q],[[f.p(*pt)[:2] for pt in hole] for hole in holes]),1)
 shell(f.b,p,cl,h,-.041,rf)
def ordinary(f,pts,h,n,sty,door=None,roof='#787879'):
 slab(f,sty[0],pts,-.04,h+.04,roof)
 for i,g,w in around(f,pts):
  edgecap(g,w,h)
  relief(g,w,n,h,sty,door[1] if door and i==door[0] else None)

def overdoor(g,w,h):
 g.box('#445059',0,-.046,0,w+.32,.252,h+.13)
 g.box('#9c9fa1',0,-.222,0,w,.123,h)
 for j in range(1,round(h/.277)):
  g.panel('#c0bfb9',0,-.286,j*.277,w-.031,.071)
 g.box('#75777b',0,-.317,h-.055,w+.477,.641,.291)
 for u in [-1,1]:g.box(M,(w/2+.113)*u,-.16,0,.142,.471,h)
def rooflines(f,x,y,w,d,h,n,service=False):
 f.box('#e9e6e0',x,y,h,w,d,.132)
 for i in range(n):
  f.box('#b9b8b4',x+(i+.5-n/2)*w/n,y,h+.132,.066,d,.079)
 f.box('#cecbc8',x,y,h+.139,w,.193,.117)
 if service:
  for j in range(3):
   f.box('#989c99',x,y+(j-1)*d/3,h+.154,w,.369,.112)

# The north experimental hall has an extensive planted roof to the west,
# a light sheet roof on the east and three visible strips of windows.
def ship_d(f,q):
 h=15.16
 slab(f,R,q,-.048,h+.048,'#95948e')
 l,s=q[0];r,n=q[2]
 x=(l+r)/2;y=(s+n)/2;w=r-l;d=n-s
 for j,g,wd in around(f,q):
  edgecap(g,wd,h,F)
  if j%2:
   g.box(R,0,-.138,.08,wd,.337,h-.115)
   for u in [-.37,.37]:
    for t in range(3):glazing(g,u*wd,-.319,1.344+t*4.13,1.692,2.486,2,1,GL[t],W)
   if j==1:overdoor(sub(g,0,-.319),7.554,6.363)
   continue
  # Brick piers, pearl-white bands and a row of outdoor AC cages. The
  # three visible window rows do not imply three full internal floors.
  step=(wd-.454)/70
  g.box('#eee4d4',0,-.134,10.106,wd+.023,.366,h-10.112)
  g.box('#dfd4c0',0,-.096,-.014,wd+.021,.236,.723)
  for t in (5.414,10.052):g.box('#e9dfcb',0,-.134,t,wd+.06,.351,.613)
  doors=(12,36,63) if j==0 else (10,25,58)
  for i in range(70):
   u=(i+.5-35)*step
   if i in doors:overdoor(sub(g,u,-.328),4.647,5.277)
   for t in range(3):
    if not t and min(abs(i-k) for k in doors)<2:continue
    z=[.813,6.203,11.086][t]
    v=-.341 if t==2 else -.199
    glazing(g,u,v,z,1.429,3.418 if t==0 else 2.916,2,2,GL[(i//3+t)%4],D)
    if t==0:
     g.box('#666969',u,-.102,z+3.405,1.433,.241,.714)
     for hh in range(4):g.panel('#969899',u,-.245,z+3.461+hh*.147,1.416,.039)
    elif i%17 in (5,6,7,8,10,11,12,13) and j==2:
     a=sub(g,u,v)
     a.box('#b3aca4',0,-.41,z-.48,1.114,.683,.811)
     a.panel('#727575',0,-.799,z-.347,.95,.562)
     a.box(M,0,-.571,z-.71,1.577,1.186,.08)
     a.box(M,0,-1.13,z+.494,1.604,.091,.074)
     for k in range(8):a.box(M,(k-3.5)*.209,-1.13,z-.632,.042,.049,1.171)
    if t!=0 and not j:
     g.panel(W,u,-.178,z-.415,1.494,.531)
   if i%7==0 and i:
    g.box('#934936',u-step*.5,-.134,.131,.081,.23,9.752)
  if j==2:
   for i in [12,13,14,15,16,17,18,19,20,21]:
    u=(i+.5-35)*step
    if i%3==0:continue
    g.post('#788080',u,-1.93,.016,.866,.055,8)
    g.box('#404d5d',u,-1.967,.783,.39,.268,.352)
    g.box('#eee7cc',u,-1.951,1.12,.44,.319,.092)
    g.panel('#9ba9b1',u,-2.113,.849,.274,.164)
    g.box('#b99b35',u,-1.886,.019,.452,.395,.094)
 for a,c in [(l+.45,-76.72),(-76.25,-46.44)]:
  f.box('grass:#9c975e',(a+c)*.5,y,h+.041,c-a,d-.81,.144)
  for t in [-1,1]:
   f.box('#d8cdc1',(a+c)*.5,y+t*(d*.5-.72),h+.168,c-a,.594,.11)
  f.box(W,c-.5,y,h+.179,.89,d-.783,.381)
 rooflines(f,(r-46.144)/2,y,r+45.651,d-.775,h+.055,78)
 f.box('#d9d6cf',2.621,n-5.138,h+.193,21.113,8.898,2.422)
 rooflines(f,2.621,n-5.138,21.6,9.119,h+2.618,20)
 for i in range(17):f.panel('#747578',2.621+(i-8)*1.151,n-9.656,h+.68,.944,.967)
 for a in (-138.4,-81.44,-26.08):
  f.box(W,a,n-1.203,h+.157,4.11,2.122,.378)
 f.box('road:#b5b2a7',x,s-.678,-.012,w+1.23,1.669,.064)
 # A red paved triangular island with concentric rings is visible west of D.
 island=[(-213.15,80.87),(-202,78.37),(-187.93,69.99),(-171.04,57.66),(-161.26,51.26),(-154.59,54.69),(-154.71,78.95),(-157.38,81.024)]
 slab(f,'grass:#677544',island,-.005,.061)
 landing=[(-206,79.934),(-194.31,73.95),(-181.553,67.774),(-171,58.79),(-160.18,53.09),(-155.63,57.477),(-162.799,69.27),(-167.33,75.252),(-174.099,79.534)]
 slab(f,'road:#ab5f54',landing,.054,.039)
 for rad,colour,z in [(7.118,'#97826f',.093),(5.886,'#65594c',.114),(4.368,'#83776b',.137),(3.99,'#705950',.163),(2.1,'#84756b',.183)]:
  f.post(colour,-174.818,69.798,z,.026,rad,36)
 ring(f,-174.818,69.798,5.022,5.28,0,2*pi,.137,.022,'#ae9d89',42)
register('naoce-d','船建 D 楼（工程力学、船海结构力学实验室）',rect(-147.58,48.76,53.38,76.953),2,
 '木兰北侧狭长实验大厅。按基建处公布的 15 米通高及局部二层估排，航拍可见西段种植屋面和东段浅屋顶。',ship_d)
_clear.extend([rect(-147.6,47.6,53.4,49.88),[(-213.15,80.87),(-161.26,51.26),(-154.59,54.69),(-154.71,78.95)]])

def ship_f(f,q):
 h=13.512
 slab(f,R,q,-.038,h+.038,'#d9d8cf')
 for i,g,w in around(f,q):
  edgecap(g,w,h,F)
  if i in (2,5):
   for j in [-1,0,1]:
    glazing(g,j*3.297,-.098,1.001,1.503,1.686,2,1,N,W)
    glazing(g,j*3.297,-.098,3.818,1.503,1.386,2,1,N,W)
   continue
  # Upper solid panels are framed in red brick. The base of F has two
  # short bands of windows and a taller high-light over the wide bays.
  n=8 if w>42 else 5
  step=(w-.324)/n
  g.box(C,0,-.06,.021,w,.166,.376)
  for j in range(n):
   a=(j+.5-n*.5)*step
   zt=12.391
   end=(i==1 and j>n-3) or (i==3 and not j)
   if end:
    for k in (0,1):
     for t in [0,1]:glazing(g,a+(t-.5)*2.613,-.111,k*3.137+.931,1.431,1.734,2,1,G,M)
    continue
   g.box(W,a,-.11,.311,step-1.123,.24,zt-.334)
   for k in (0,1):
    if i==0 and j==1:continue
    glazing(g,a,-.251,k*3.573+.711,step-1.218,2.421,4,2,GL[k],W)
   if i==0 and j==1:foyer(sub(g,a,-.247),step-1.011,3.52,1.42,1,M)
   glazing(g,a,-.245,10.559,step-1.19,1.852,4,2,Q,W)
   g.box(R,a+step*.5,-.173,.03,.846,.498,13.397)
 # Two non-parallel sheet roofs separated by a narrow technical slot.
 for i,k in [(0,4),(1,3)]:
  g,w=edge(f,q[i],q[i+1]);u,v=edge(f,q[k],q[k+1])
  width=min(w,v)-.568
  rooflines(g,0,9.59,width,18.214,h+.089,round(w/.896))
 f.box('#484854',-299.477,128.977,h+.33,4.817,12.698,.284)
 for y in (124.33,133.57):f.box(W,-299.477,y,h+.594,4.77,.584,.423)
register('naoce-f','船建 F 楼（振动台、动力装置及自动化实验室）',
 [(-330.63,127.991),(-301.885,121.448),(-251.888,102.568),(-245.313,121.127),(-296.48,138.88),(-327.358,146.206)],2,
 '文治大道桥东，南洋东路弯道北侧。按二维折线和航拍分出两块白色屋顶，南面砖柱设高侧窗。',ship_f)

def ship_h(f,q):
 h=17.327
 l,s=q[0];r,n=q[2];x=(l+r)/2;y=(s+n)/2
 slab(f,T,q,-.045,h+.045,'#575861')
 for i,g,w in around(f,q):
  edgecap(g,w,h,D)
  if i==0:
   g.box(W,0,-.087,3.16,w-4.462,.387,11.587)
   for j in range(5):
    a=(j-2)*9.773
    for t in (0,1,2):
     if j==2 and t==0:continue
     glazing(g,a,-.332,1.811+t*4.467,8.455,2.757,6,2,GL[(j+t)%4],M)
     g.box(F,a,-.389,1.653+t*4.467,8.746,.61,.144)
    for e in [-1,1]:g.box(W,a+4.731*e,-.483,.011,.49,1.06,15.067)
   overdoor(sub(g,0,-.389),7.661,5.724)
   for z in (5.647,9.964,14.611):g.box(F,0,-.281,z,w-4.557,.688,.306)
  elif i==2:
   for j in (0,1,2):
    u=(j-1)*17.4
    overdoor(sub(g,u,-.03),5.85,6.868)
    glazing(g,u,-.124,12.18,14.77,2.281,11,2,Q,F)
  else:
   for j in range(13):
    a=(j-6)*6.288
    g.box(R,a-3.117,-.126,.025,.463,.476,h-.178)
    glazing(g,a,-.046,12.93,5.518,2.225,4,2,G,W)
    if j%4==1:overdoor(sub(g,a,0),4.975,5.495)
    else:glazing(g,a,-.042,1.61,4.861,1.992,4,2,G,C)
 # Three parallel white fields on the long shed and the smaller transverse
 # panel group above the south end. The dark gutters read from overhead.
 for j in range(3):
  a=l+9.417+j*17.473
  rooflines(f,a,39.316,16.619,65.121,h+.056,17)
  for k in range(1,6):f.box('#aba8a3',a,6.83+k*10.814,h+.268,16.703,.522,.112)
 for u in (92.21,109.51):
  for v in (-5.68,2.426):rooflines(f,u,v,16.429,7.277,h+.137,5)
register('naoce-h','船建 H 楼（风洞循环水槽、水声工程实验室）',rect(65.79,-10.76,118.956,72.492),2,
 '校图中南北向的高跨实验厅。按实景保留三列白屋面、黑色天沟和南端横向小跨，层数按立面估算。',ship_h)

def ship_g(f,q):
 h=11.779
 slab(f,R,q,-.041,h+.041,'#55545a')
 for i,g,w in around(f,q):
  edgecap(g,w,h,D)
  if i in [1,3]:
   overdoor(g,5.863,6.815)
   glazing(g,0,-.104,8.817,8.246,1.792,5,2,G,F)
   continue
  for j in range(8):
   a=(j-3.5)*5.494
   if i==0 and j in (0,6):
    g.box(W,a,-.121,.06,2.814,.391,9.465)
    glazing(g,a,-.373,.531,1.439,8.68,2,7,G,F)
    continue
   for k in range(2):
    glazing(g,a,-.08,1.44+4.599*k,2.516,2.098,2,2,GL[k],W)
    g.box(C,a,-.189,1.314+4.599*k,2.598,.39,.121)
 f.box(W,93.451,-24.441,h,45.065,14.979,2.239)
 rooflines(f,93.451,-24.441,h=14.023,w=45.23,d=15.264,n=51)
 for j in range(14):
  glazing(f,93.451+(j-6.5)*3.105,-31.953,h+.204,2.768,1.591,2,1,G,W)
register('naoce-g','船建 G 楼（水下工程实验室）',rect(70.693,-39.864,116.211,-16.364),2,
 '船建 H 楼以南的独立红砖楼，前缘低平深灰屋面，后段白色高侧窗。东、西入口形式为估测。',ship_g)

def ship_annex(f,q):
 ordinary(f,q,7.392,2,(R,4.125,.644,.247,G,F,None,W))
 f.box('#ede5db',108.107,-55.118,7.795,14.316,11.274,.75)
register('naoce-annex','船建 C 楼北侧配楼',rect(100.414,-61.472,115.799,-48.824),2,
 '二维图与方块交大均有此独立方楼，贴近深水试验池东北角。用途未确定，开窗按相邻建筑估画。',ship_annex)
def canopy(f,q):
 l,s=q[0];r,n=q[2];x=(l+r)*.5;y=(n+s)*.5
 f.box('#1c3c63',x,y,.039,r-l,n-s,2.132)
 f.box('#487976',x,y,2.16,r-l+.019,n-s+.022,.12)
 for i in range(31):
  f.box('#396764',x+(i-15)*(r-l)/31,y,2.277,.076,n-s,.064)
 f.box('#659383',x,y,2.34,r-l,.121,.054)
register('naoce-cover','船建院东侧低棚',rect(31.53,12.473,57.19,31.861),1,
 '航拍和方块交大均可见蓝边绿色覆盖物。只处理外部低矮轮廓，用途和高度待核。',canopy)

# Three real, open roof courts. Keep the one-sided wedge at the Wenzhi
# Avenue corner and a notch on the east. Coordinates are registered to 87/88.
_ag=[(-358.68,348.46),(-321.71,337.03),(-321.12,338.65),
     (-297.774,338.65),(-297.44,337.427),(-275.309,337.427),
     (-274.998,338.557),(-253.271,338.557),(-252.91,337.291),
     (-231.68,337.291),(-231.11,338.338),(-209.113,338.338),
     (-208.758,337.068),(-199.712,337.068),(-199.712,349.56),
     (-207.996,349.56),(-207.996,360.78),(-199.672,360.78),(-199.672,381.832),
     (-208.511,381.832),(-208.794,380.593),(-231.045,380.593),
     (-231.344,382.674),(-253.352,382.674),(-253.693,380.952),
     (-273.426,380.952),(-273.437,382.967),(-297.323,382.967),
     (-297.926,380.490),(-320.54,380.490),(-320.994,382.11),(-358.68,382.11)]
_courts=[
 [(-350.59,354.154),(-350.59,365.114),(-324.271,365.114),(-324.271,346.686)],
 [(-303.124,346.411),(-303.124,365.714),(-276.767,365.714),(-276.767,346.411)],
 [(-254.548,346.211),(-254.548,365.637),(-228.221,365.637),(-228.221,346.211)]]
def agri(f,q):
 brick='wall:#b45639'
 h=21.948
 shell_in(f,q,_courts,brick,h,'#dbd3c7')
 # Wenzhi side: a splayed two-level glass corner beneath recessed white
 # spandrels. Vertical fins and ribbon windows alternate along the length.
 for i,g,w in around(f,q):
  g.box(C,0,.052,h-.062,w+.032,.203,.147)
  if w<4.6:continue
  if i==0:
   g.box('#37444a',0,-.064,.176,w-.326,.228,7.416)
   glazing(g,0,-.198,.23,w-.861,7.189,18,2,'glass:#667e84','#848484',.106)
   for u in (-.335,-.165,0,.165,.335):
    g.box('#c4c0b5',u*w,-.284,.185,.115,.224,7.285)
   foyer(sub(g,-1.879,-.283),8.262,3.438,1.119,2,M)
   g.box(brick,0,-.693,7.394,w,1.529,h-7.413)
   g.box(F,-.386*w,-1.47,9.095,2.279,.083,11.212)
   glazing(g,-.386*w,-1.536,9.136,2.077,11.111,1,1,'glass:#a2b3b8',M)
   for j in range(12):
    u=(j-5.5)*1.674+5.789
    g.box(F,u,-1.471,9.11,1.241,.097,11.175)
    for k in range(3):glazing(g,u,-1.61,9.652+k*3.736,1.203,2.386,1,2,G,D)
    g.box(brick,u-.871,-1.725,8.881,.365,.831,11.711)
   g.box(brick,0,-1.213,7.361,w,1.713,1.716)
   g.box(brick,0,-1.091,20.344,w,1.832,1.599)
   continue
  if i in (4,8,12,18,22,26):
   n=round(w/2.109)
   u=(w-.451)/n
   g.box(D,0,-.066,.402,w-.447,.16,h-1.035)
   for j in range(n):
    x=(j+.5-n*.5)*u
    g.panel(W,x,-.162,.561,u*.691,h-1.428)
    for k in range(5):
     glazing(g,x,-.181,1.211+k*4.103,u*.678,2.788,1,2,G,D)
    if j:g.box(brick,x-u/2,-.461,.236,u*.298,1.128,h-.311)
   g.box(brick,0,-.523,8.269,w,.893,.887)
   g.box(brick,0,-.416,h-1.09,w,.771,1.097)
   continue
  if i in (2,6,10,20,24,28):
   for j in range(5):
    z=j*4.142+.918
    glazing(g,0,-.101,z,w-.631,2.481,round(w/1.558),2,GL[(i+j)%4],D)
    g.box(T,0,-.092,z+2.413,w+.031,.256,.111)
    for x in [-w*.167,w*.167]:g.box(W,x,-.164,z-.115,.638,.337,2.758)
   g.box('#898681',0,-.136,.031,w+.056,.351,.392)
   if i in (2,6):foyer(g,5.917,3.441,1.044,1,D)
   continue
  if i==31:
   for k in range(5):
    glazing(g,1.947,-.092,.883+k*4.155,22.881,2.831,15,2,G,D)
    g.box(brick,1.944,-.431,3.792+k*4.155,23.014,.826,.566)
   continue
  if i==30:
   relief(g,w,5,20.923,(brick,3.251,.512,.245,G,W,None,None))
   continue
  if w>7.6:
   for k in range(5):glazing(g,w*.129,-.094,k*4.103+1.073,w*.462,2.364,max(1,round(w/2.71)),2,G,M)
 # Long inner faces of each void contain uninterrupted glazing bands.
 for pts in _courts:
  for i,g,w in around(f,pts):
   g.box(W,0,.071,h-.212,w,.217,.364)
   if i%2==0:
    if i==2: # service core at the eastern edge of each void
     g.box(R,0,-.544,.024,w-.911,1.2,h+.371)
     g.box('#6c6660',0,-.533,h+.364,w-.902,1.175,.115)
    continue
   for k in range(5):
    glazing(g,0,-.112,1.03+4.162*k,w-.422,2.356,round(w/2.032),1,GL[k%4],D)
    g.box(F,0,-.15,.94+4.162*k,w-.491,.416,.111)
  slab(f,'road:#b9b1a4',pts,-.039,.085)
 # Roof equipment rows behind the courts, along the northern service side.
 for x in (-338.584,-291.18,-242.435):
  gantry(f,x,374.492,h,32.656,3.019,18,1.734)
  for j in [-1,1]:
   f.box('#b9bab8',x,374.483+3.198*j,h+.122,33.187,.572,.638)
   for i in range(5):
    f.box('#b5b6b4',x+6.819*(i-2),374.48+2.213*j,h+.101,.349,2.079,.461)
 for x in [-315.661,-267.018,-218.62]:
  f.box(C,x,360.271,h,3.491,11.97,.469)
  f.box('#777377',x,360.271,h+.466,3.118,11.52,.067)
  gantry(f,x+1.22,371.115,h,10.378,2.931,6)
 # Rectangular pavers turn into the oblique entrance apron.
 fore=[(-360.45,334.15),(-319.854,334.78),(-322.042,337.727),(-358.696,349.38),(-360.381,349.299)]
 slab(f,'road:#c1bdb4',fore,-.037,.106)
 for j in range(9):
  x=-358.88+4.269*j;y0=334.28+.067*j;y1=348.311-1.332*j
  f.box('road:#948e83',x,(y0+y1)/2,.07,.039,y1-y0,.006)
 for x in [-309.084,-263.998,-219.535]:
  f.box('road:#b9b3aa',x,336.704,-.015,21.114,3.687,.073)
register('agri-innovation','农科创新大楼',_ag,5,
 '三处露天内院、西端斜角入口与红砖竖肋参照航拍及校方效果图。楼层按五排开窗推读，背面开间估算。',agri)
_clear.extend([[(-360.45,334.15),(-319.854,334.78),(-358.696,349.38),(-360.381,349.299)]])

def animal(f,q):
 brick='wall:#a15149'
 h=23.442
 shell_in(f,q,[],brick,h,'#848379')
 # The visible brick skin has three tall registers over a low plinth.
 # Facade joints are independent of floor-count metadata.
 for i,g,w in around(f,q):
  g.box('#a3a1a1',0,.026,h-.076,w+.021,.219,.145)
  if w<5:continue
  for z in (3.713,9.597,15.615):g.box('#625a58',0,-.066,z,w+.02,.135,.099)
  if i==0:
   # Non-uniform sequence traced from the centre's south facade photograph.
   fields=[(3.1,1),(5.447,1),(9.471,0),(11.736,1),(14.532,0),(18.18,0),(20.353,0),
      (23.493,1),(26.836,0),(29.227,0),(32.097,0),(35.771,0),(38.075,0),
      (41.086,1),(44.205,1),(46.468,1),(49.812,1),(53.281,1),
      (55.532,0),(58.318,0),(62.076,0),(64.462,0),(66.647,0),(69.718,0),(72.031,0),(75.505,0),
      (86.818,1),(89.047,0),(91.294,0),(93.559,0),(96.752,0),(100.579,0)]
   fields=[(p-w/2,b) for p,b in fields]
   for j in range(15):
    x=2.615+3.578*j-w/2
    if j%5!=2:glazing(g,x,-.063,.817,1.954,2.154,2,1,GL[j%3],M)
   for slot in [(-w/2+63.748,16.434,3.754,2.817),(-w/2+94.28,10.791,5.138,3.467)]:
    x,zwide,height,depth=slot
    b=sub(g,x,0)
    b.box('#746962',0,-.127,.084,zwide+.574,.281,height)
    glazing(b,0,-.309,.161,zwide,height-.243,round(zwide/1.213),2,N,D)
    for t in [-1,1]:b.box('#dad6ca',t*(zwide/2+.108),-depth/2,.011,.638,depth,height+.285)
    b.box('#e0dacc',0,-depth/2,height,zwide+1.21,depth+.09,.528)
    b.box('#575658',0,-depth-.026,height+.529,zwide+1.231,.222,.121)
    for t in range(4):b.box('#cec7b8',0,-depth-.918+t*.319,t*.115,zwide+1.467,1.899-.6*t,.119)
   # Small courtyard sign, vertically aligned to the left of the white entrance.
   for j,c in enumerate('实验动物中心'):
    g.label(F,c,81.774-w/2,-.142,20.551-j*1.921,1.547)
  elif i==7:
   fields=[(-.356*w,0),(-.28*w,0),(-.031*w,1),(.019*w,1),(.078*w,1),(.124*w,1)]
   glazing(g,0,-.16,.36,w-.719,2.916,round(w/1.528),2,G,F)
   g.box(W,0,-.393,3.415,w+.128,1.312,.406)
  else:
   fields=[(3.424*(a+.5-round(w/3.424)*.5),a%5==0) for a in range(round(w/3.424))]
   if w>9:
    for j in range(round(w/4.327)):glazing(g,4.327*(j+.5-round(w/4.327)*.5),-.085,.898,1.448,2.017,2,1,G,W)
  for j,(x,white) in enumerate(fields):
   z=5.68 if not i and x>35 else 3.774
   if white:
    g.panel('#e3dfd5',x,-.046,z,1.177,h-z-.097)
    continue
   g.box('#664b42',x,-.032,z,1.471,.192,h-z-.063)
   glazing(g,x,-.136,z+.079,1.231,h-z-.201,1,10,GL[(i+j)%4],D)
   for c in (9.617,15.621):g.box('#30373d',x,-.168,c-.169,1.263,.108,.39)
 # Low access apron and two planted strips, estimated from the south-side road.
 for x,w in [(-161.83,50.902),(-111.172,8.394)]:plantbox(f,x,337.544,0,w,1.183)
 f.box('road:#c8bda8',-138.306,337.131,-.024,102.058,5.663,.083)
 for x in [-131.41,-97.152]:
  f.box('road:#c2bcae',x,335.942,-.029,15.488,4.241,.091)
 # External silhouette of the roof and stepped cores only.
 for x,y,w,d in [(-146.111,371.496,6.874,10.964),(-144.217,343.609,12.047,6.942),(-100.827,372.533,9.077,4.812),(-173.422,376.39,7.142,5.992)]:
  f.box(W if x<-105 else R,x,y,h,w,d,2.69)
  f.box(C,x,y,h+2.684,w+.177,d+.175,.204)
 for a in [-181.062,-166.167,-131.447,-115.206]:
  f.box('#b4b7b8',a,363.669,h+.204,1.224,21.037,.955)
  f.box('#ced0cf',a+2.491,354.013,h+.217,6.184,1.332,.98)
  f.box('#adadab',a+4.725,360.417,h+.276,1.617,11.92,1.41)
  gantry(f,a+3.114,368.418,h,5.831,2.711,3)
 for y in [353.410,369.783]:
  f.box('#ccd0d1',-145.373,y,h+1.644,70.346,1.134,.981)
 for y in [361.797,366.36]:
  f.post(C,-140.746,y,h,2.577,2.093,18)
  f.post('#555863',-140.746,y,h+2.568,.131,1.772,18)
  for j in range(5):sub(f,-140.746,y,pi/5*j).box(M,0,0,h+2.705,.087,3.52,.034)
_animal=[(-189.667,339.298),(-87.392,339.298),(-86.407,369.571),(-91.257,369.571),(-91.257,374.234),(-105.158,374.234),(-105.158,380.837),(-189.667,380.837)]
register('animal-centre','实验动物中心新大楼',_animal,3,
 '2023 年启用。按中心实拍区分南面白色嵌条、深色连续竖窗及东段院名。层数按公开面积及屋面估计，外墙分格独立推读。',animal)
_clear.append(rect(-189.75,334.116,-87.361,339.521))

def classlab(f,q):
 # The red two-storey stepped wing is a separate teaching facility. The two
 # window types are visible in the Agriculture School's practice base image.
 h=8.658
 brick='wall:#a25648'
 slab(f,brick,q,-.044,h+.044,'#55545b')
 for i,g,w in around(f,q):
  g.box(W,0,-.026,0,w+.013,.183,.609)
  g.box('#b6aaa0',0,.044,h-.066,w+.07,.288,.284)
  if w<4.311:continue
  if i==9:
   g.box(W,0,-.073,0,w+.16,.237,1.135)
   for u in (-3.08,3.08):glazing(g,u,-.161,5.588,2.712,1.822,3,2,G,W,.101)
   foyer(sub(g,-2.993,-.214),3.124,3.814,2.038,1,'#984435',False)
   continue
  n=max(1,round(w/4.668));step=(w-.52)/n
  for j in range(n):
   x=(j+.5-n*.5)*step
   for k in [0,1]:
    if i==0 and j==4 and not k:continue
    ww=1.662 if i in (1,4,7,8,9) else 2.396
    glazing(g,x,-.162,1.257+k*4.267,ww,2.143,2 if ww<2 else 3,2,G,W,.081)
    if j%5==3 or i in (7,8):
     g.panel('#dfdbd2',x,-.146,3.447,ww,2.058)
     g.panel(W,x,-.149,7.711,ww,.589)
   if j%4==1:
    g.box('#ad725b',x+step*.452,-.102,.142,.12,.238,h-.185)
  if i==0:foyer(sub(g,(4.5-n*.5)*step,-.173),5.799,3.822,2.711,2,W)
  if i in (1,4,6,9):
   g.box('#a6a39d',-w*.312,-.322,3.583,1.38,.57,.822)
   g.panel(D,-w*.312,-.631,3.739,1.204,.466)
 f.box(brick,51.068,282.427,h,15.342,7.679,3.354)
 f.box(C,51.068,282.427,h+3.35,15.49,7.84,.147)
 f.box('#837a76',51.068,282.427,h+3.491,15.114,7.309,.043)
 glazing(f,47.383,278.528,h+.683,1.171,2.191,1,1,G,W)
 f.box('road:#aca39b',25.593,266.719,-.014,65.321,2.093,.083)
_lab=[(-10.55,267.81),(52.478,267.81),(52.478,272.544),(60.557,272.544),
      (60.557,292.268),(32.948,292.268),(32.948,296.481),(10.073,296.481),
      (10.073,276.697),(-10.55,276.697)]
register('farm-classroom','东区农场 · 实验教学中心楼',_lab,2,
 '学院东区实习基地标注的独立两层红楼。航拍可见黑灰屋面和西端短翼，两类白框窗参考学院实拍。',classlab)

def ridge(f,pts,n,high,top):
 # Multi-span glass greenhouse with raised horizontal shade frames.
 l,s=pts[0];r,b=pts[2];w=r-l;d=b-s;x=(r+l)/2;y=(b+s)/2;dw=w/n
 steel='#667277';soft='#c4c7c3'
 f.box('#9c9991',x,y,-.037,w+.199,d+.164,.471)
 f.box('glass:#738b87',x,y,.424,w-.079,d-.062,high-.422)
 for index,g,length in around(f,pts):
  step=max(1,round(length/1.03))
  glazing(g,0,-.032,.438,length-.055,high-.445,step,3,'glass:#6d8988',soft,.067)
  g.box(steel,0,-.098,high-.07,length+.1,.128,.197)
  for k in range(round(length/4.625)+1):
   u=(k/round(length/4.625)-.5)*length
   g.box('#c3bfb2',u,-.166,.251,.105,.152,high+top+.291)
  g.box(steel,0,-.133,high+top+.486,length+.173,.092,.134)
  if index in (3,0) and length>17:
   a=sub(g,-length*.23,-.167)
   glazing(a,0,-.02,.048,2.614,2.947,2,2,'glass:#495f62',soft,.112)
   a.box(C,0,-.041,2.94,3.26,.347,.191)
   a.box('#707670',0,-.136,.34,.097,.114,2.559)
   a.box(steel,0,-.238,.986,.382,.042,.109)
 for j in range(n):
  u=l+(j+.5)*dw
  c1=['glass:#8c9b9f','glass:#8fa2a2','glass:#849697','glass:#8d9ea0'][j%4]
  c2='glass:#73898b' if j%3 else 'glass:#809597'
  # One pane on each side of a roof ridge. The lower pitch and slender
  # gutters remain visible through the dark top support grid.
  for t in [-1,1]:
   a=u+t*dw*.5
   verts=[(a,s,high),(a,b,high),(u,b,high+top),(u,s,high+top)]
   quad(f,c1 if t<0 else c2,*(verts if t>0 else verts[::-1]))
   for k in range(1,round(d/3.1)):
    v=s+d*k/round(d/3.1)
    verts=[(a,v-.033,high+.037),(a,v+.033,high+.037),(u,v+.033,high+top+.037),(u,v-.033,high+top+.037)]
    quad(f,soft,*(verts if t>0 else verts[::-1]))
    if k%2==0:
     f.box(steel,u,v,high+top+.411,dw+.02,.066,.036)
  for v in (s,b):
   verts=[(u-dw/2,v,high),(u+dw/2,v,high),(u,v,high+top)]
   quad(f,c1,*(verts if v==s else verts[::-1]))
  f.box(soft,u,y,high+top-.037,.106,d+.037,.112)
  f.box(M,u-dw*.5,y,high-.031,.126,d+.048,.186)
  f.box(steel,u-dw*.5,y,high+top+.392,.09,d+.164,.116)
  for k in range(3):f.box(M,u-dw*.5,y+(k-1)*d*.293,high,.076,.08,top+.497)
register('farm-glass','东区农场 · 玻璃温室',rect(-80.243,222.544,34.957,258.544),1,
 '学院图中的临河南排长温室。按公开面积约 4147 平方米拟合多跨屋顶及外遮阳格架，开间为估算。',ridge,32,4.411,1.046)
register('farm-small','东区农场 · 小温室',rect(-107.337,222.146,-88.117,258.146),1,
 '学院图中独立小温室位于玻璃温室西侧。按约 692 平方米拟合轮廓，外部黑灰框架参考航拍。',ridge,6,4.238,.944)
register('farm-north','东区农场 · 北排连栋温室',rect(-81.139,267.674,-16.63,308.079),1,
 '电子地图航拍和方块交大均可辨认北侧独立连栋温室。与实验教学中心楼间留通道，顶棚数量估计。',ridge,18,4.282,1.041)
register('farm-west-glass','西区农场 · 南排玻璃温室',rect(-499.066,196.715,-466.928,227.851),1,
 '文治大道西侧、河道北岸可辨认的玻璃温室。新旧图层中的邻棚数量不同，只保留两图均能比对的主体。',ridge,8,4.072,.997)

def arch_tunnel(f,w,d,h,rise,j):
 # Independent hoops under milk-white cladding in the film-tunnel groups.
 z=h-rise
 f.box('glass:#adb9b6',0,0,-.035,w,d,z+.036)
 tint=['#d6dcdb','#e4e5dd','#dce3de','#cbd4d4'][j%4]
 frame='#9da9a6'
 m=10
 def roof(i,v,lift=0):
  t=pi*i/m
  return (-.5*w*cos(t),v,z+rise*sin(t)+lift)
 for k in range(m):
  quad(f,tint,roof(k,-d/2),roof(k+1,-d/2),roof(k+1,d/2),roof(k,d/2))
  for sign in [-1,1]:
   q=[(0,sign*d/2,z),roof(k,sign*d/2),roof(k+1,sign*d/2)]
   quad(f,'glass:#becac8',*(q if sign>0 else q[::-1]))
  for kk in range(round(d/4.2)+1):
   v=d*(kk/round(d/4.2)-.5)
   quad(f,frame,roof(k,v-.06,.027),roof(k+1,v-.06,.027),roof(k+1,v+.06,.027),roof(k,v+.06,.027))
 for i in [0,pi]:
  a=sub(sub(f,0,0,i),0,-d*.5)
  glazing(a,0,-.042,.025,w,.99*z,max(3,round(w/1.649)),1,'glass:#9cb1ad',W)
  glazing(a,0,-.124,.021,1.876,z+.634,2,1,'glass:#849a96',M)
  a.box(M,0,-.066,z-.077,w,.166,.119)
def tunnels(f,q,n,axis,height=3.343):
 l,s=q[0];r,b=q[2]
 h=sub(f,(r+l)/2,(s+b)/2,pi/2 if axis else 0)
 w,d=(b-s,r-l) if axis else (r-l,b-s)
 for j in range(n):
  a=sub(h,(j+.5-.5*n)*w/n,0)
  arch_tunnel(a,w/n-.371,d,height,height*.51,j)
register('farm-film','东区农场 · 南排拱棚',rect(-176.542,231.669,-115.04,258.214),1,
 '航拍可见小温室西侧约六列乳白色薄膜棚。弧顶和拱架按照片比例估算，棚间仅留窄缝。',tunnels,6,False)
for j,width in enumerate([53.324,39.734,28.013]):
 register('farm-film-n'+str(j+1),'东区农场 · 北侧拱棚'+str(j+1),rect(-81.05,309.344+j*7.011,-81.05+width,315.993+j*7.011),1,
  '北排温室与校界林带之间三列东西向拱棚，按校图及方块地图逐列缩短。薄膜颜色与架高按航拍估算。',tunnels,1,True,3.119)
register('farm-film-w','西区农场 · 长拱棚',rect(-552.37,239.816,-511.026,323.127),1,
 '校图航拍与方块地图中试验田西侧的一组长棚，按五列折算，季节覆盖状态可能变动。',tunnels,5,False,3.831)
register('farm-film-nw','西区农场 · 北侧短棚',rect(-474.141,345.919,-447.463,361.185),1,
 '航拍中主田埂北侧的三列短棚，位置由文治大道与机耕道折点配准，精度低于有独立校图轮廓的楼。',tunnels,3,False,3.169)
register('farm-film-sw','西区农场 · 西南短棚',rect(-615.415,233.651,-572.194,251.071),1,
 '西区机耕路转角与主田埂间的短棚组按校图航拍处理，棚数和端面暂按近似。',tunnels,5,False,3.113)
# Simple planting beds mapped to the patches seen on the oblique view.
# Their colour is indicative and does not assign a permanent crop or variety.
_beds=[
 (-188.18,299.23,-165.62,329.435,0,0),(-163.693,299.23,-137.033,329.435,1,1),
 (-134.66,299.23,-90.438,329.435,1,2),(-188.18,265.984,-165.62,297.31,1,0),
 (-163.693,265.984,-137.033,297.31,0,1),(-134.66,265.984,-90.438,297.31,1,3),
 (-188.18,220.951,-179.032,258.462,1,0),(-176.43,220.958,-115.847,228.367,1,2),
 (-552.429,192.092,-507.954,226.733,1,3),(-462.593,194.682,-378.066,228.314,1,2),
 (-504.32,237.763,-462.552,325.071,0,1),(-450.991,237.763,-389.133,325.071,1,2),
 (-445.084,346.953,-383.172,379.508,1,3),(-685.006,269.041,-570.188,324.094,1,2),
 (-685.006,235.602,-619.327,258.472,0,0),(-683.16,192.089,-568.777,225.328,1,1)]
def beds(f,q,offset):
 fields=_beds[8:] if offset else _beds[:8]
 hues=[('grass:#65683c','grass:#687645'),('grass:#716643','grass:#667142'),
       ('grass:#826e57','grass:#806a4e'),('grass:#725c43','grass:#65523d')]
 for l,s,r,n,axis,t in fields:
  x=(l+r)/2;y=(n+s)/2;w,d=(n-s,r-l) if axis else (r-l,n-s)
  g=sub(f,x,y,axis*pi/2)
  g.box('#796448',0,0,-.034,w,d,.073)
  count=max(5,round(d/1.819))
  for row in range(count):
   v=(row+.5-count/2)*d/count
   g.box(hues[t][row%3==2],0,v,.039,w-.281,d/count*.727,.048 if t<2 else .028)
   if t==0:g.box('grass:#727e46',0,v,.086,w-.537,d/count*.497,.052)
  for k in (-1,1):g.box('road:#a98e6a',0,k*(d-.119)/2,.039,w,.247,.025)
def apron(f,q,h=.013,mat='road:#acaba5'):
 slab(f,mat,q,-.025,h+.025)

def surrounds(f,pts):
 # Thin hardstand beneath the vehicular spurs. The road surface itself
 # remains the environment layer, slightly above these paved areas.
 apron(f,[(-153.093,45.23),(-151.128,83.263),(-148.71,84.711),(56.579,86.737),(59.871,78.228),(60.671,42.113),(-139.8,41.179)],.011,'road:#93918c')
 apron(f,rect(57.834,-44.631,128.391,79.566),.015,'road:#868787')
 apron(f,rect(27.747,-20.073,58.133,41.145),.009,'road:#92928f')
 apron(f,rect(-65.331,33.741,28.349,43.745),.014,'road:#8f918d')
 apron(f,rect(-19.782,-44.224,57.907,-40.727),.013,'road:#ada89d')
 apron(f,rect(100.058,-76.213,124.571,-46.451),.009,'road:#91908d')
 # White parking bay lines along D and the isolated covered yard.
 for x0,x1,y,d in [(-141,-112,79.198,4.431),(-106,-45,79.321,4.477),(-4,15,79.799,4.571),(24,54,79.799,4.571),(-139,-118,43.75,-2.113),(31,55,38.663,-4.621)]:
  for j in range(round((x1-x0)/2.524)):
   u=x0+j*2.524
   if -116<u<-105 or -21<u<-15 or 20<u<27:continue
   f.box('road:#dad8ce',u,y+d/2,.0174,.093,abs(d),.005)
   if d>0:
    f.box('road:#dad8ce',u+1.249,y+d,.0172,2.53,.105,.005)
    for v in [.349,1.421]:f.box('road:#eee9d9',u+v,y+d+.202,.0175,.719,.041,.004)
 # A continuous shallow step runs from the existing Mulan forecourt
 # to the north edge of the ocean basin.
 apron(f,[(-27.209,-12.774),(-17.668,-20.58),(-16.843,-41.699),(57.583,-41.92),
          (57.477,-59.246),(32.461,-59.173),(20.772,-71.659),(9.041,-87.879),
          (2.446,-84.828),(6.815,-63.314),(-19.41,-49.346),(-26.83,-31.195)],.018,'road:#bfb8ab')
 for step in range(2):
  v=2.19*step
  p=[(-23.516-v,-19.134),(-23.517-v,-36.891),(-12.668-v,-43.377-v),(7.936-v,-43.377-v),(12.47-v,-50.19-v),(12.47-v,-65.38-v)]
  for a,b in zip(p,p[1:]):line(f,a,b,'road:#8997a5',.018,.786,.004)
 apron(f,[(-334.887,125.897),(-331.664,148.777),(-296.513,141.024),(-239.47,122.729),(-248.161,99.783),(-302.331,118.681)],.015,'road:#93918a')

def farmyard(f):
 apron(f,rect(-193.655,217.75,-86.923,332.126),.014,'road:#b4a590')
 apron(f,rect(-84.019,218.317,65.608,297.304),.012,'road:#b1ab9b')
 apron(f,rect(-358.717,334.732,-198.233,386.348),.017,'road:#aca99e')
 apron(f,rect(-192.631,336.786,-86.641,383.294),.016,'road:#a7a39b')
 apron(f,[(-359.77,318.477),(-346.681,318.577),(-331.232,330.417),(-359.77,330.367)],.017,'road:#bebbb4')

 for x0,x1,z in [(-351.11,-315.879,382.244),(-299.319,-249.048,383.083),(-188.188,-154.196,381.359),(-125.01,-110.06,381.402)]:
  for j in range(round((x1-x0)/2.61)):
   f.box('road:#d7d4c9',x0+j*2.61,z+1.861,.018,.088,3.706,.003)
 for west in [True,False]:beds(f,None,west)

_clear.extend([rect(l,s,r,n) for l,s,r,n,_,_ in _beds]+[
 rect(-359.712,333.761,-319.543,342.713),rect(-359.872,318.424,-334.024,332.421),
 rect(57.857,-43.167,127.502,79.569),rect(29.915,-20.073,58.131,41.145),
 rect(-148.432,43.583,53.57,84.632),rect(-58.338,36.457,24.564,43.717),
 rect(-18.951,-44.241,57.823,-41.129),rect(-24.98,-36.688,-18.641,-15.712),
 rect(-192.521,218.177,-88.414,330.27),rect(-81.992,220.671,63.885,295.776),
 rect(-191.112,336.862,-87.661,381.223),rect(-357.962,334.585,-199.158,386.113)])

def sight(k,name,eye,aim,lens):
 i='east10-'+k
 return i,i,name,ship().p(*eye),ship().p(*aim),lens
VIEWS=[
 sight('agri-innovation','农科创新大楼 · 西南转角',(-354.14,325.17,1.71),(-337.74,342.133,10.285),15),
 sight('animal-centre','实验动物中心 · 竖排院名',(-86.23,311.03,1.716),(-117.146,338.684,10.941),21),
 sight('naoce-d','船建 D 楼与船模拖曳水池',(-145.821,85.782,1.72),(-113.26,74.829,6.866),20),
 sight('naoce-f','船建 F 楼 · 南洋东路弯道',(-338.64,119.47,1.725),(-286.347,128.452,6.599),24),
 sight('farm-glass','东区农场 · 玻璃温室',(-81.413,265.24,1.72),(-33.483,252.314,3.739),22),
 sight('farm-classroom','东区农场 · 实验教学中心楼',(-22.262,264.27,1.72),(15.799,271.271,4.63),29),
]
EVIDENCE={
 'east10-agri-innovation':[143],
 'east10-animal-centre':[10000579],
 'east10-naoce-d':[10000555],
}
LINKS={
 'east10-animal-centre':'https://lac.sjtu.edu.cn/userfiles/1/%E7%A8%8B%E5%BA%8F%E9%99%84%E4%BB%B6/homepage/banner/homeBanner/2024/4/%E4%BA%A4%E5%A4%A7%E5%AE%9E%E9%AA%8C%E5%8A%A8%E7%89%A9%E4%B8%AD%E5%BF%831.jpg',
 'east10-farm-classroom':'https://www.agri.sjtu.edu.cn/storage/agri/web/cn/page/2025/02/d278c0bd683c640f330087e0b1211db1.jpg',
}
