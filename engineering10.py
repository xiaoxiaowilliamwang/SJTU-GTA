"""V10. Engineering and science precincts. See ENGINEERING10.md for the surveys.
All polylines and profiles are generated in local metre frames. No reference raster
or third-party mesh is read at run time. Keys are the unchanged GIS feature IDs.
"""
from math import cos,sin,hypot,pi,atan2,tau,sqrt
from buildings import shell,Frame,tess,BOX
from shapely import Polygon,Point,LineString
from shapely.geometry.polygon import orient
K={
 57:'w282886152',
 58:'w282886162',
 59:'w283138960',
 60:'w283138961',
 61:'w283138962',
 62:'w283142157',
 63:'w283143107',
 64:'w283145567',
 65:'w283146788',
 66:'w283148476',
 67:'w283149132',
 68:'w283150440',
 69:'w283151276',
 70:'w283151410',
 71:'w283152532',
 72:'w283159862',
 73:'w283160111',
 74:'w283160137',
 75:'w283275958',
 76:'w283275959',
 77:'w283276122',
 78:'w283276180',
 79:'w283276215',
 80:'w283276278',
 81:'w283276323',
 82:'w283276334',
 83:'w283276416',
 84:'w283276510',
 85:'w283276949',
 86:'w283276950',
 87:'w283403451',
 88:'w283403765',
 107:'w286441144',
 108:'w286441145',
 120:'w288169139',
 126:'w288169145',
 127:'w288169146',
 164:'w295064696',
 199:'w539393584',
 224:'w539787349',
 225:'w539787350',
 226:'w539787351',
 227:'w539787352',
 228:'w539787353',
 229:'w539787354',
 230:'w539787355',
 238:'w545418877',
 257:'w1207394279',
 258:'w1207394280',
 259:'w1207394281',
 260:'w1207394283',
 261:'w1207394297',
 262:'w1207394298',
 263:'w1207394299',
 268:'w1413035308',
 269:'w1416060691',
 270:'w1416689899',
 271:'w1416689900',
 272:'w1416689901',
}
ORIG={
 57:(645.346, 663.022),
 58:(838.218, -111.677),
 59:(1152.488, 88.924),
 60:(900.987, -3.419),
 61:(869.238, 5.022),
 62:(753.504, -58.133),
 63:(1144.913, 255.9),
 64:(1168.982, 503.486),
 65:(1196.09, 436.385),
 66:(656.317, 800.814),
 67:(879.962, 781.35),
 68:(779.692, 771.428),
 69:(1076.646, 875.067),
 70:(1182.747, 799.439),
 71:(990.834, 755.83),
 72:(997.517, 675.011),
 73:(1050.179, 654.244),
 74:(1093.783, 610.062),
 75:(778.061, 114.459),
 76:(686.005, 142.3),
 77:(608.139, 313.91),
 78:(623.487, 266.459),
 79:(686.33, 280.648),
 80:(693.369, 195.366),
 81:(714.878, 173.331),
 82:(757.175, 170.431),
 83:(639.928, 219.279),
 84:(572.724, 273.495),
 85:(594.666, 224.807),
 86:(623.73, 178.684),
 87:(725.412, 1017.375),
 88:(1041.729, 1118.359),
 107:(-827.784, 81.964),
 108:(-811.689, -10.526),
 120:(-420.896, 23.573),
 126:(-515.147, 139.58),
 127:(-418.742, 104.612),
 164:(-500.898,182.493),
 199:(972.865, 957.255),
 224:(-816.326, 47.138),
 225:(-715.29, 27.128),
 226:(-676.668, -0.479),
 227:(-697.847, -65.431),
 228:(-767.65, -89.704),
 229:(-849.58, -89.731),
 230:(-867.285, -47.1),
 238:(692.216, -39.075),
 257:(-862.225, 236.903),
 258:(-943.933, 206.179),
 259:(-904.225, 220.642),
 260:(-824.144, 191.848),
 261:(-946.459, 146.673),
 262:(-908.322, 106.542),
 263:(-824.671, 137.984),
 268:(1383.514, 287.862),
 269:(1225.011, 34.67),
 270:(1254.247, 280.888),
 271:(1230.026, 293.806),
 272:(1255.346, 328.651),
}
IDS=set(K.values())
INDEX={v:i for i,v in K.items()}
A=.358
R='wall:#ad5341';T='wall:#994737';O='wall:#c96643';W='#e0dacd';F='#eeeae2';C='#bcb7ab';D='#484c51';M='#979b9d';B='#777b7f';Y='#ccc2b2'
G='glass:#3d5766';Q='glass:#546d79';N='glass:#2c485a'
GL=[Q,G,'glass:#577586',G,'glass:#4c6773']
def sub(f,x,y,a=0):return Frame(f.b,f.p(x,y),f.a+a)
def inv(f,p):
 x=p[0]-f.o[0];y=p[1]-f.o[1]
 return (x*f.c+y*f.s,y*f.c-x*f.s)
def quad(f,c,*pts): f.b.put(c,[f.p(*p) for p in pts],[tuple(range(len(pts)))])
def slab(f,c,q,z,h,r=None):
 P=orient(Polygon([f.p(x,y)[:2] for x,y in q]),1)
 shell(f.b,P,c,z+h,z,r or c)
def edge(f,p,q):
 x,y=p;u,v=q
 return sub(f,(x+u)/2,(y+v)/2,atan2(v-y,u-x)),hypot(u-x,v-y)
def around(f,q):
 for i,p in enumerate(q):
  a,w=edge(f,p,q[(i+1)%len(q)])
  if w>.064:yield i,a,w
def glazing(f,x,y,z,w,h,n=2,t=1,c=G,m=M,depth=.05):
 if w<.13 or h<.1:return
 f.panel(m,x,y,z,w,h)
 if w<.28:return
 f.panel(c,x,y-.02,z+depth,w-2*depth,h-2*depth)
 for k in range(1,n):f.panel(m,x+(k/n-.5)*w,y-.042,z,.06,h)
 for k in range(1,t):f.panel(m,x,y-.04,z+h*k/t,w,.062)
def arc(f,x,y,r,lo,hi,n):
 for j in range(n):
  q=(hi-lo)/n; t=lo+(j+.5)*q
  yield j,sub(f,x+r*cos(t),y+r*sin(t),t+pi/2),2*r*abs(sin(q/2))
def ring(f,x,y,r,s,t,u,z,h,c,n=30):
 v=[f.p(x+b*cos(t+(u-t)*i/n),y+b*sin(t+(u-t)*i/n),z+a) for i in range(n+1) for b,a in [(r,0),(s,0),(s,h),(r,h)]]
 f.b.put(c,v,[(i+j,i+(j+1)%4,i+4+(j+1)%4,i+4+j) for i in range(0,4*n,4) for j in range(4)]+[(0,3,2,1),tuple(4*n+k for k in range(4))])
def line(f,p,q,m,z,w,h):
 a,L=edge(f,p,q);a.box(m,0,0,z,L,w,h)
def stairs(f,w,d,n=3,rise=.117):
 for j in range(n):
  f.box('road:#bfb9af',0,(j*.34-d)*.5,j*rise,w,d-j*.34,rise)
  f.box('#dad5cc',0,-d+j*.34,(j+1)*rise-.032,w,.061,.032)
def foyer(f,w,h,canopy=2.3,steps=2,colour=D,glass=True):
 z=.117*steps
 if steps: stairs(f,w+1,canopy+.96,steps)
 f.box(colour,0,-.078,z,w,.2,h-z)
 n=max(2,2*int(w*.48));u=(w-.18)/n
 for j in range(n):
  x=(j+.5-n/2)*u
  f.panel(N,x,-.191,z+.05,u-.055,h-z-.171)
  if abs(x)<2.2:f.box(C,x+(.373 if j%2==0 else -.373)*u,-.256,z+.76,.033,.073,.66)
 f.box(M,0,-.214,z+2.29,w-.13,.067,.09)
 if canopy:
  f.box(Q if glass else W,0,-canopy*.5,h,w+.65,canopy,.109)
  f.box(colour,0,-canopy,h-.024,w+.85,.092,.21)
  for k in range(n//2+1):f.box(colour,(k/(n//2)-.5)*w,-canopy*.5,h-.097,.068,canopy,.151)
def gabled(f,x,y,z,w,d,h,col='#717177',hip=0):
 l=x-w/2;r=x+w/2;s=y-d/2;n=y+d/2
 for v,e in [(s,-1),(n,1)]:
  pts=[(l,v,z),(r,v,z),(r-hip,y,z+h),(l+hip,y,z+h)]
  quad(f,col,*(pts if e<0 else pts[::-1]))
  f.box(C,x,v,z-.14,w,.175,.17)
 for u,a in [(l,1),(r,-1)]:
  quad(f,col,(u,s,z),(u,n,z),(u+a*hip,y,z+h))
 f.box(C,x,y,z+h-.088,w-2*hip,.193,.123)
def plantbox(f,x,y,z,w,d):
 f.box('#b4a18c',x,y,z,w,d,.255)
 f.box('leaf:#4d6134',x,y,z+.25,w-.135,d-.135,.428)
 for j in range(max(1,int(w/.81))):
  f.box('leaf:#536935',x-w*.5+.477+.81*j,y,z+.662,.612,d-.19,.089+.026*sin(j*2))
def shaft(f,x,y,r,z,h,n=18,c=G,levels=3):
 f.post(c,x,y,z,h,r,n)
 for j in range(levels):
  u=z+j*h/levels
  f.post(W,x,y,u,.163,r+.14,n)
  f.post('#864535',x,y,u+.163,.403,r+.031,n)
  f.post(C,x,y,u+.543,.109,r+.083,n)
  f.post(M,x,y,u+h/levels*.63,.077,r+.04,n)
 for j in range(n):f.post(M,x+r*cos(tau*j/n),y+r*sin(tau*j/n),z,h,.055,6)
 f.post(F,x,y,z+h,.273,r+.38,n)
def edgecap(f,L,h,c=W):
 f.box(c,0,.056,h-.156,L+.052,.403,.238)
 f.box(c,0,.063,h+.079,L+.056,.252,.33)
 f.box('#8e8a80',0,.053,h+.409,L+.062,.317,.044)
def gantry(f,x,y,h,w,d,rows=4,gap=1.48):
 # Repeating roof elements following the roof axis.
 f.box('#696a6c',x,y,h,w,d,.133)
 for i in range(rows):
  u=x+(i-(rows-1)*.5)*gap
  f.box('#adacaa',u,y,h+.13,1.22,d-.19,.98)
  for j in range(2):
   v=y+(j-.5)*.861
   f.post(D,u,v,h+1.11,.054,.365,10)
   f.box(M,u,v,h+1.16,.66,.047,.026)
def skylight(f,x,y,z,w,d,n,c=Q):
 f.box(C,x,y,z,w,d,.57)
 f.box(c,x,y,z+.56,w-.28,d-.28,.097)
 for j in range(n+1):f.box(C,x+(j/n-.5)*(w-.2),y,z+.66,.098,d-.2,.072)
 f.box(C,x,y,z+.66,w,.113,.078)
def panels(f,x,y,h,w,d,n,m):
 for j in range(n):
  for k in range(m):
   u=x+(j+.5-n/2)*w/n;v=y+(k+.5-m/2)*d/m
   f.box(B,u,v,h+.06,w/n-.034,d/m-.058,.34)
   f.box('#374764',u,v,h+.39,w/n-.096,d/m-.168,.033)
def stripe(f,z,w,d,color):
 f.box(color,0,-.08,z,w+.055,d,.165)
def relief(f,w,n,h,style,door=None):
 # Frame rhythm specific to elevation family. Carry piers across floor slabs.
 if w<1.53:return
 dh=h/n
 wall,spacing,opening,drop,glass,tint,fins,bands=style
 cnt=max(1,round((w-.35)/spacing))
 step=(w-.42)/cnt
 panel=step*opening
 if w>5.7 and door is not None:
  dw=min(7.92,w-1.024)
  door=min((w-dw)*.5,max((dw-w)*.5,door))
  foyer(sub(f,door,0),dw,min(dh-.2,3.73))
 else:door=None
 for i in range(n):
  if bands and i:stripe(f,i*dh-.142,w,.349,bands)
  for j in range(cnt):
   x=(j+.5-cnt/2)*step
   if i==0 and door is not None and abs(x-door)<(dw+panel)*.5+.16:continue
   p=drop*dh+i*dh
   col=glass if isinstance(glass,str) else glass[(i+2*j)%len(glass)]
   glazing(f,x,-.082,p,panel,dh*(.873-drop),max(1,round(panel/1.19)),1,col,tint)
   f.panel(tint,x,-.141,p+dh*(.873-drop)*.72,panel,.045)
   if opening<.84 and panel>1.12:f.box(tint,x,-.098,p-.066,panel+.118,.263,.074)
 if fins:
  for j in range(1,cnt):
   x=(j-cnt/2)*step
   low=dh if door is not None and abs(x-door)<dw*.5+.25 else .114
   f.box(fins,x,-.156,low,min(.328,step*.111),.43,h-low)
def facade(b,d,h,n,style,roof='#9a9896',entry=True,skip=(),base=-.041,cap=True):
 P=orient(Polygon(d['points']),1); q=list(P.exterior.coords)[:-1]
 F0=Frame(b,(0,0),0)
 shell(b,P,style[0],h,base,roof)
 for i,f,w in around(F0,q):
  if cap:edgecap(f,w,h)
  if i in skip:continue
  u,v=inv(f,d['entry'])
  relief(f,w,n,h,style,u if entry and abs(v)<.07 and abs(u)<w/2+.06 else None)
 return Frame(b,d['position'],A)
def seq(b,d):return [(k,*edge(Frame(b,(0,0),0),p,q)) for k,(p,q) in enumerate(zip(d['points'],d['points'][1:]+d['points'][:1]))]
def vert(f,text,x,y,z,h,col=W):
 for j,t in enumerate(text):f.label(col,t,x,y,z-j*h*1.23,h)
def mk(f,p,w,d):
 return [f.p(p[0]+u*w*.5,p[1]+v*d*.5)[:2] for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]

# Electrical engineering. The four quadrants of the courtyard are in an oblique
# frame. The SEIEE axis and the research wings do not run parallel to one another.
def ee(b=None):return Frame(b,ORIG[76],-.425)
def round_hall(f,r=36.6):
 for radius,isIn,n in [(r,False,29),(15.95,True,15)]:
  for i,a,w in arc(f,0,17.66,radius,pi,tau,n):
   if isIn:a=sub(a,0,0,pi)
   a.box(R,0,.09,-.04,w+.1,.22,16.91)
   for j in range(4):
    z=.19+4.16*j
    glazing(a,0,-.055,z+.658,w-.238,2.81,2,4,GL[(i+j)%4],W,.082)
    a.box(W,0,-.067,z+3.422,w+.035,.418,.253)
   a.box(W,w*.5,-.164,.084,.253,.46,16.94)
   a.box(F,0,-.108,16.7,w+.076,.65,.417)
 ring(f,0,17.66,15.95,r,pi,tau,16.3,.552,'#bab8ae',58)
 ring(f,0,17.66,16.29,r-.651,pi,tau,0,.082,'#908477',58)
 for s in (-1,1):f.box(R,s*26.2,17.66,.043,20.72,.305,16.68)
 for i in range(14):
  a=pi+pi*i/13
  line(f,(16.2*cos(a),17.66+16.2*sin(a)),(36.64*cos(a),17.66+36.64*sin(a)),C,16.86,.169,.063)
 f.box(R,0,-8.199,16.71,6.86,20.42,1.841)
 f.box('#454853',0,-8.199,18.55,7.23,20.88,.21)
 glazing(f,0,-19.63,.3,6.823,17.589,5,11,N,M)
 v=sub(f,0,2.86,pi)
 foyer(v,12.375,4.22,3.25,3,W)
 stairs(sub(v,0,-.04),14,5.28,3)
 for y in [1,-1]:plantbox(f,8.38*y,6.84,0,2.36,6.34)
def plaza(f):
 # Icon in the centre brickwork, drawn as a clipped, inscribed word.
 f.box('road:#a87c71',0,32,.0,28.22,60,.051)
 f.box('road:#ae8278',0,70,-.031,27.21,21,.078)
 for i in range(-4,5):
  for x in [-.51,0,.51]:
   c='road:#cfc9bd' if x else 'road:#8a807e'
   f.box(c,x+i*3.022,32,.051,.082 if x else .937,59.92,.009)
 for i in range(-1,13):
  y=33+5.98*(i-5)
  for x in [-.364,0,.364]:f.box('road:#d5ccc5' if x else 'road:#7a7573',0,y+x,.059,27.46,.105 if x else .645,.006)
 f.post('road:#c6ac9d',0,28.21,.067,.01,5.51,48)
 import shapely as sh
 emblem=Point(0,28.21).buffer(4.69,quad_segs=19)
 pieces=[]
 x=-4.7
 for letter,w in [('S',2.29),('E',1.89),('I',.701),('E',1.89),('E',1.89)]:
  if letter=='I':pieces.append(sh.box(x,-5,x+w,5))
  elif letter=='E':
   pieces.append(sh.box(x,-5,x+w*.55,5))
   for l,h in [(-5,-2.1),(-.74,.78),(2.24,5)]:pieces.append(sh.box(x,l,x+w,h))
  else:
   pieces.extend([sh.box(x,-.56,x+2.17,5),sh.box(x,-5,x+2.17,-1.64),sh.box(x,-1.79,x+.98,1.02)])
  x+=w+.184
 from shapely.affinity import translate
 for p in sh.get_parts(translate(sh.union_all(pieces),yoff=28.21).intersection(emblem)):
  if p.area<.01:continue
  v=[f.p(-x,56.42-y,.081) for t in tess(p) for x,y in t]
  f.b.put('#2a458d',v,[(i,i+1,i+2) for i in range(0,len(v),3)])
 for s in [-1,1]:
  for j in range(3):
   a=sub(f,(-13+j*1.96)*-s,39+j*8,.206*s)
   plantbox(a,0,0,.054,1.42,5.6)
def electric(b,d,k):
 f=ee(b)
 if k==85:return cafe(b,d)
 if k==76:
  round_hall(f);plaza(f);return
 h,n=({75:(17.74,4),79:(20.5,5),80:(12.308,3),81:(12.308,3),82:(20.3,5),84:(8.12,2),85:(8.12,2),86:(8.12,2)}.get(k) or (22.836,6))
 tr=k in (77,78,83); wing=k in (80,81)
 P=orient(Polygon(d['points']),1)
 z=4.12 if k in (79,80,81) else -.048
 shell(b,P,W if k==79 else R,h,z,'#bdb9b1')
 if z>0:
  vs=[(x,y,z) for t in tess(P) for x,y in reversed(t)];b.put(C,vs,[(i,i+1,i+2) for i in range(0,len(vs),3)])
  for p in lower(d):shell(b,orient(p,1),R if wing else W,4.12,-.08,'#a19e97')
 for i,g,w in seq(b,d):
  edgecap(g,w,h)
  if w<1.4:continue
  if k==79:
   ee_arcade(g,w,i)
   continue
  if k==82 and i in [1,2,3,4,5]:
   g.box(W,0,-.042,.016,w+.072,.166,20.482)
   ee_arcade(g,w,8)
   continue
  if w<2.035:continue
  cnt=max(1,round(w/3.71));s=(w-.24)/cnt;dh=h/n
  front=tr and inv(f,g.o)[0]<0
  isout=tr and inv(Frame(None,d['position'],A),g.o)[0]>2.8
  for j in range(cnt):
   x=(j+.5-cnt*.5)*s
   for a in range(n):
    if wing and a==0:
     X,wy=inv(f,g.p(x,0))
     if (k==80 and 19.85<wy<26.19) or (k==81 and 19.85<wy<26.19):continue
    z0=dh*a
    if a==n-1 and n>=3:
     nn=max(1,round(s/1.193));step=s/nn
     for l in range(nn):
      glazing(g,x+(l+.5-.5*nn)*step,-.137,z0+.765,step*.617,dh*.608,1,3,GL[(j+l)%4],C)
    else:
     glazing(g,x,-.081,z0+.818,s*.856,dh*.591,3,2,GL[(a+j)%5],F,.063)
     g.box(T,x,-.123,z0+dh*.811,s*.886,.322,.158)
     if not isout or a in (1,n-2):
      g.box(W,x,-.248,z0+dh-.251,s+.027,.663,.185)
     if (not isout and j%2) or isout and j%2==0:
      g.box(W if not isout else T,x-s*.5,-.247,z0+.065,.219,.594,dh-.128)
  if w>18:g.box(W,0,-.16,h-.35,w,.815,.324)
 g=Frame(b,d['position'],A)
 if tr:
  a,x,y,v={77:(.365,-57.314,-1.47,.34),78:(.417,-54.789,-5.1,4.14),83:(.515,-52.2,-9.4,3.89)}[k]
  shaft(g,x,y,4.234,.015,h-.379,20,Q,n)
  t=Frame(b,g.p(v,v*.13),a)
  for s in (-1,1):
   w=6.42
   a0=sub(t,0,s*10.015,pi if s==1 else 0)
   a0.box(W,0,-.056,.025,w,1.093,h-.1)
   glazing(a0,0,-.638,.614,w-.64,h-1.29,4,n*2,G,M)
   foyer(sub(a0,0,-.701),5.17,3.314,1.79,1)
  gantry(t,30,3.31,h,26,2.32,17,1.494)
  t.box(B,28,3.21,h+1.22,36.12,2.862,.067)
  t.box('#888585',40.3,4.08,h,7.845,7.25,2.15)
  if k==78:panels(t,-28.12,-3.39,h,31.5,6.91,22,3)
 if k in (80,81):
  x=-20.28 if k==80 else 20.28
  a=sub(f,x,23.1,pi/2 if k==81 else -pi/2)
  for s in [-1,1]:a.box(W,3.27*s,0,.01,.259,12.1,4.12)
 if k==79:
  ee_square(b,d)
  shaft(f,-9.32,79.4,5.206,0,22.48,32,G,5)
  for m in range(3):f.post(W,-9.32,79.4,21.27+m*.63,.164,5.62,32)
 if k==82:
  shaft(f,6.58,68.437,4.966,0,22.48,32,G,5)
  for m in range(3):f.post(W,6.58,68.437,21.27+m*.63,.164,5.31,32)
 if k==75:skylight(g,7.23,.17,h,27,3.6,12)

# New science precinct. The gateway is free standing on the lawn; a separate
# building connects the two northern laboratory bars over a ground-floor path.
def lab(b=None):return Frame(b,ORIG[259],.358)
def archband(g,x,y,z,rise,r,thick,depth,c,m=None,h=0):
 def p(j,r0,zz):return x-r0*cos(pi*j/18),zz+(rise+r0-r)*sin(pi*j/18)
 for i in range(18):
  a=p(i,r,z);b=p(i+1,r,z);v=p(i+1,r+thick,z);u=p(i,r+thick,z)
  g.b.put(c,[g.p(X,t,Z) for t in (y,y+depth) for X,Z in (a,b,v,u)],BOX)
  if m and h>v[1]:
   g.b.put(m,[g.p(X,t,Z) for t in (y+.085,y+depth-.085) for X,Z in (u,v,(v[0],h),(u[0],h))],BOX)
def labarch(g):
 # Distinctive five pierced arches. Individual brick piers, caps, spring lines.
 y=-80.38
 f=sub(g,0,y)
 for s in (-1,1):
  p=sub(f,s*7.83,-.431,-s*.086)
  for x in [-2.32,2.32]:
   archband(p,x,-.381,3.86,1.323,1.674,.252,.83,F,O,6.25)
   for t in (-1,1):
    p.box(W,x+t*1.767,-.074,3.69,.579,1.019,.203)
  for x in [0,s*4.63]:
   p.box(O,x,0,.025,1.34,.827,6.475)
   p.box(C,x,-.021,.042,1.462,1.167,.352)
   p.box(F,x,-.021,.387,1.363,1.067,.682)
   p.box('#984b33',x,-.437,1.412,.985,.085,4.203)
   p.box(O,x,-.499,1.546,.834,.057,3.873)
   p.box(W,x,-.49,2.11,.751,.078,2.973)
  for z,h,w,c in [(5.764,.11,.89,W),(6.09,.53,.73,O),(6.585,.141,1.082,W),(6.717,.133,1.235,C)]:
   p.box(c,0,0,z,10.41,w,h)
  p=sub(f,s*2.965,0)
  for z,h,d,w,c in [(.026,.3,1.546,1.593,C),(.326,.807,1.35,1.56,F),(1.11,7.62,1.245,1.348,O),(4.814,.223,1.369,1.422,W),(8.054,.292,1.49,1.522,Y),(8.345,.159,1.58,1.695,F),(8.501,.206,1.645,1.873,C),(8.704,.143,1.845,2.027,W)]:
   p.box(c,0,0,z,w,d,h)
  for z,h in [(1.57,2.37),(4.037,.53),(5.107,2.671)]:
   p.box('#994437',0,-.631,z,1.002,.08,h)
   p.box(O,0,-.678,z+.068,.855,.038,h-.135)
 archband(f,0,-.656,4.912,1.65,2.203,.305,1.34,F,O,8.802)
 for z in [6.723,7.129]:f.box(W,0,-.067,z,4.66,1.318,.228)
 f.box(O,0,0,8.772,6.658,1.037,.851)
 for s in [-1,1]:
  quad(f,O,(-4,s*.58,8.669),(4,s*.58,8.669),(0,s*.58,10.636))
  a=(4.29*s,8.71);b=(0,10.737)
  for h,c,depth in [(0,C,1.942),(.141,F,2.095)]:
   f.b.put(c,[f.p(x,y,z+h+i) for i in (0,.157) for x,y,z in [(a[0],-.5*depth,a[1]),(b[0],-.5*depth,b[1]),(b[0],.5*depth,b[1]),(a[0],.5*depth,a[1])]],BOX)
 for r,z,c in [(.673,-.707,W),(.587,-.735,C),(.493,-.755,F)]:
  v=[f.p(r*cos(i*tau/25),z,7.793+r*sin(i*tau/25)) for i in range(25)]
  f.b.put(c,v,[(0,i,i+1) for i in range(1,24)])
 f.box(W,0,-.74,6.428,.24,.175,.746)
 for s in [-1,1]:
  for off in [-1,1]:line(g,(s*2.95,-55.6),(s*51,-55.6+off*32.5),'road:#cdc3ad',.016,2.319,.035)
 line(g,(-54,-55.6),(54,-55.6),'road:#d4cab6',.019,2.47,.034)
 for x,w,c in [(0,7.51,'#c6baa9'),(0,5.284,'#bfbbad'),(-1.812,.459,'#a19484'),(1.812,.459,'#a19484'),(0,1.346,'#c4ced1')]:
  g.box('road:'+c,x,-48,.015,w,98,.046+(8-w)*.0019)
 for r,z,c in [(8.6,.071,'#b4aaa0'),(7.399,.076,'#dad0bd'),(6.99,.079,'#bd957a'),(5.852,.083,'#e6d3be'),(5.639,.085,'#ae9583'),(4.517,.091,'#d2b6a0')]:
  g.post('road:'+c,0,-93,z-.029,.03,r,54)

# The software school entrance faces out of the elbow, normal to the
# short chamfer between the two long wings. Use the same axis for navigation.
def software_hall(b=None):
 return sub(Frame(b,ORIG[62],A),14.3,-11.5,.63)
def software_front(b,h):
 f=software_hall(b)
 # Wrap the glazing around the junction. The roof lantern is set back
 # inside the stone brow, above the rotunda, not over the west auditorium.
 r=13.95
 for i,g,w in arc(f,0,0,r,-pi/2-.69,-pi/2+.69,16):
  g.box('#263945',0,.094,.08,w+.03,.22,15.21)
  for j in range(4):
   glazing(g,0,-.04,.47+3.57*j,w+.013,3.56,1,2,N,D,.032)
  g.box(M,-w/2,-.088,.37,.067,.137,14.2)
  g.box('#e1e0d9',0,.08,14.59,w+.04,.54,4.4)
  for j in range(1,6):g.panel('#b1b2ae',0,-.197,14.59+j*.724,w,.018)
  g.box(W,0,-.21,18.89,w+.05,.17,.2)
 ring(f,0,0,10,14.12,-pi/2-.69,-pi/2+.69,h-.21,.206,B,20)
 for j in range(3):
  ring(f,0,0,13.64,16.06-j*.39,-pi/2-.71,-pi/2+.71,.02+j*.13,.132,'road:#c7c2b7',28)
 f.post('#bdbbb4',0,0,h-.04,1.43,10.52,48)
 f.post('#484d55',0,0,h+1.39,.09,10.34,48)
 for j in range(20):
  t=j*tau/20
  f.post(F,10.21*cos(t),10.21*sin(t),h+1.32,1.96,.105,8)
 for z in [1.36,2.89,3.18]:ring(f,0,0,10.11,10.44,0,tau,h+z,.14,W,48)
 skylight(f,0,0,h+1.47,12.4,8.28,9)
 # Paired doors, suspended glass canopy and the blue lettering on the fascia.
 g=sub(f,0,-r)
 glazing(g,0,-.21,.418,6.48,3.58,6,2,Q,D,.098)
 for x in (-2.16,0,2.16):
  for s in (-1,1):g.box(C,x+s*.128,-.322,1.29,.041,.064,.71)
 for x in (-3.26,3.26):
  g.box(B,x,-.24,.41,.18,.32,3.66)
  g.box('#303d47',x,-2.86,4.016,.185,6.14,.19)
  for j in range(2):
   y=-2.86-2.88*j
   cable(g,D,(x,-.10,7.31+j*.63),(x,y,4.19),.042)
 for j in range(6):
  g.box('glass:#466279',(j-2.5)*1.08,-2.87,4.054,1.058,5.871,.082)
 for j in range(5):g.box(D,0,-5.87+j*1.48,4.01,6.62,.083,.116)
 for i,ch in enumerate('软件学院'):
  # Carry each glyph on the local tangent so it cannot sink into the curve.
  a=(i-1.5)*.131
  sub(f,14.26*sin(a),-14.26*cos(a),a).label('#245a83',ch,0,-.05,16,1.35)
 # The tiled landing widens into a paved forecourt along the east wing.
 f.box('road:#b3b0a6',0,-22.03,.012,12.1,15.74,.048)
 a=Frame(b,ORIG[62],A)
 slab(a,'road:#c1bdb6',[(1,-36),(47,-36),(64,11),(38,11),(28,-11),(20,-20),(1,-24)],.007,.03)
 for j in range(5):
  x=40+1.28*j;y=-24+3.61*j
  a.box('#737a72',x,y,.033,.97,.97,.06)
  a.post('leaf:#677e45',x,y,.08,.54,.42,9)
 for x in (-4.91,4.91):
  f.box('road:#848585',x,-22.1,.06,.23,15.42,.009)
  for y in (-18.04,-21.16):
   f.post(D,x,y,.061,.65,.078,10)
   f.post(C,x,y,.61,.052,.08,10)

def cable(f,mat,p,q,r):
 # Straight circular sections for handrails, braces and small branches.
 from environment import Kit
 g=Kit()
 g.rod(mat,f.p(*p),f.p(*q),r,n=7,cap=True)
 g.flush(f.b.id,lambda key,m,v,faces:f.b.put(m,v,faces))

def science_link(f):
 # Both street fronts have recessed side bays. Four tall windows span
 # the central opening, with a single light on each return.
 f.box('#cfc9bb',0,0,5.32,20.58,19.94,5.89)
 f.box('#aca596',0,0,11.21,20.54,20.01,.09)
 for side in (0,pi):
  g=sub(f,0,0,side)
  for s in (-1,1):
   x=5.16*s
   for z,h,r,m in [(0,.26,.96,C),(.26,.25,.87,W),(.51,4.28,.76,F),(4.79,.28,.87,W),(5.07,.43,.99,F)]:
    g.post(m,x,-10.14,z,h,r,12)
   for j in range(12):
    a=tau*j/12
    g.post(W,x+.741*cos(a),-10.14+.741*sin(a),.51,4.28,.05,6)
  for x,w,y,count in [(0,12.12,-10.86,4),(-8.15,4.21,-9.98,1),(8.15,4.21,-9.98,1)]:
   g.box(W,x,y+.51,5.31,w,1.11,6.21)
   for z,h,d,m in [(5.18,.24,.38,C),(5.42,.33,.56,F),(5.76,.14,.28,C),(10.84,.14,.24,F),(11.25,.21,.41,F),(11.5,.22,.57,W)]:
    g.box(m,x,y,z,w+.14,d,h)
   for i in range(count):
    u=x+(i-(count-1)*.5)*2.49
    g.box(C,u,y-.067,6.16,1.59,.19,4.05)
    glazing(g,u,y-.173,6.28,1.36,3.83,2,4,N,D,.067)
    g.box(F,u,y-.154,6.06,1.69,.32,.148)
   for s in (-1,1):
    u=x+s*(w/2-.27)
    g.box(F,u,y-.14,5.77,.41,.34,5.59)
    g.box(W,u,y-.185,10.67,.67,.44,.32)
 # Pale forecourt flush with the roadway. Leave the central north-south
 # route continuous under the bridge, including the two outer aisles.
 f.box('road:#c7b6a2',0,-3.8,.011,19.94,28.22,.056)
 for x in (-7.75,-4.02,4.02,7.75):
  f.box('road:#978f85',x,-3.8,.067,.172,28.21,.009)
 for j in range(-2,3):
  f.box('#b6b0a4',0,j*3.82,5.06,20.51,.42,.27)
  for s in (-1,1):
   f.box('light:#fff0cd',2.72*s,j*3.82,5.03,1.13,.21,.035)
 for side in (-1,1):
  # Recessed entrance into each wing, seen from inside the covered walk.
  g=sub(f,side*10,0,side*pi/2+pi)
  g.box(W,0,.25,0,19.96,.6,5.42)
  glazing(g,0,-.116,.134,7.55,4.39,8,3,G,D)
  for x in (-1.95,0,1.95):
   for i in (-1,1):g.box(M,x+.1*i,-.226,1.04,.04,.061,.52)
  g.label('#705342','理科楼'+('5' if side==1 else '6')+'号楼',0,-.16,4.63,.39)
# Local courtyard coordinates. The seat curves away from the walkway.
SEATS=[(30,-41,.43),(36,-40,-.33)]
TANK=(50.82,-31.9)
APPLE=(33,-36.6)
def seat_parts(g):
 # Paired sculptural slats, varying in height along the back.
 for i in range(21):
  t=(i-10)*.032
  yield i,sub(g,7.8*sin(t),7.8*(1-cos(t)),t),.24+.29*(.5+.5*cos(i*.45))**2
def entropy(g):
 wood='#ac653b';steel='#454441'
 for i,a,rise in seat_parts(g):
  a.box(wood,0,0,.391,.226,.662,.09)
  a.box('#d2925a',0,-.31,.371,.226,.075,.087)
  a.box(wood,0,.29,.454,.226,.109,rise)
  a.box('#db9e65',0,.29,.447+rise,.226,.117,.028)
  for y in (-.219,.203):a.box(steel,0,y,.296,.263,.071,.097)
  if i%5==0:
   a.box(steel,0,0,.036,.113,.58,.331)
   a.box('#858583',0,0,.018,.18,.62,.042)
 g.box('#594532',0,-.363,.252,.89,.051,.192)
 g.label('#ffe7b8','熵减景观椅',0,-.396,.298,.101)
def apple(f):
 g=sub(f,*APPLE)
 g.post('grass:#877054',0,0,.011,.053,.81,24)
 cable(g,'#78553c',(0,0,0),(.08,.02,1.63),.09)
 for j in range(7):
  t=j*2.4
  u,v=cos(t),sin(t)
  p=(.08,.02,1.13+j*.073);q=(u*.76,v*.76,1.54+j*.101)
  cable(g,'#705336',p,q,.043)
  for i in (-1,1):
   x=q[0]+u*.47-v*i*.27;y=q[1]+v*.47+u*i*.27;z=q[2]+.474
   cable(g,'#77563d',q,(x,y,z),.023)
   # Short flowering spurs with leaves and clusters of pale blossom.
   for k in range(6):
    a=k*2.4+j
    X=x+.31*cos(a);Y=y+.31*sin(a);Z=z+.21*sin(k*1.5+j)
    cable(g,'#866140',(x,y,z),(X,Y,Z),.009)
    for n in range(8):
     t=n*2.4+k
     dx=.138*cos(t);dy=.138*sin(t);dz=.082*sin(n*3.8+j)
     quad(g,'leaf:#89a24f' if n%2 else 'leaf:#567c3d',(X,Y,Z),
          (X+dx*.59-dy*.27,Y+dy*.59+dx*.27,Z+dz*.4),(X+dx,Y+dy,Z+dz),
          (X+dx*.59+dy*.27,Y+dy*.59-dx*.27,Z+dz*.63))
    if k%2:
     for petal in range(5):
      t=tau*petal/5
      g.post('#fff3ef',X+.035*cos(t),Y+.035*sin(t),Z+.038,.035,.033,5)
 g.box('#543b2f',.06,-.12,1,.64,.05,.24)
 g.label('#f2dfb9','物理苹果树',.06,-.149,1.08,.082)
def dewar(f):
 # Landscape prop on the narrow service strip beside building 4.
 g=sub(f,*TANK, -pi/2)
 white='#e4e6e4'
 g.box('#a6a49d',0,0,.012,5.76,3.18,.193)
 for x in (-.73,.73):
  for y in (-.73,.73):
   g.post(B,x,y,.203,.94,.121,10)
   g.post(D,x,y,.202,.075,.21,10)
 # Elliptic end caps, barrel, rolled joints and mounting feet.
 profile=[(.57,0),(.61,.49),(.75,.88),(.93,1.078),(1.16,1.16),
          (5.61,1.16),(5.87,1.078),(6.07,.83),(6.21,.47),(6.26,0)]
 for (z,r),(Z,R0) in zip(profile,profile[1:]):
  for j in range(36):
   a,b=j*tau/36,(j+1)*tau/36
   v=[(r*cos(a),r*sin(a),z),(r*cos(b),r*sin(b),z),(R0*cos(b),R0*sin(b),Z),(R0*cos(a),R0*sin(a),Z)]
   quad(g,white,*(v[1:] if not r else v[:3] if not R0 else v))
 for z in (1.13,2.58,4.13,5.59):g.post('#c4c8c8',0,0,z,.041,1.174,36)
 for i,ch in enumerate('液氮'):g.label('#275e85',ch,0,-1.169,4.61-i*.71,.576)
 g.label('#275e85','LN2',0,-1.17,3.24,.244)
 for j in range(8):
  x=1.48+j*.138
  g.box(M,x,0,.22,.073,.81,2.46)
  g.box(C,x,0,2.67,.102,.86,.095)
 for x in (-2.73,-1.44,1.35,2.73):g.post(D,x,-1.47,.21,1.11,.044,8)
 for j in range(4):g.box(B,0,-1.47,.48+j*.272,5.56,.04,.04)

def science(b,d,k):
 f=lab(b)
 if k==259:
  labarch(f)
  science_link(f)
  for pose in SEATS:entropy(sub(f,*pose))
  apple(f)
  return
 if k==260:dewar(f)
 if k in (257,258):
  x1,x2=(10.336,79.95) if k==257 else (-74.301,-10.235)
  x=(x1+x2)/2;w=x2-x1
  g=sub(f,x,0)
  g.box(O,0,.35,-.08,w,26.93,27.34)
  g.box(W,0,.364,27.23,w+.37,27.221,.393)
  g.box('#ad6962' if k==257 else '#a8a497',0,.35,27.62,w-.63,26.36,.083)
  for s in [0,pi]:
   a=sub(g,0,.35,s);count=round(w/3.72);step=w/count
   a.box(F,0,-13.511,.041,w,.509,4.768)
   for i in range(count):
    u=(i+.5-count/2)*step
    glazing(a,u,-13.802,1.143,step*.632,2.174,2,2)
    glazing(a,u,-13.506,4.773,step-.51,22.013,2,12,N,D)
    for j in range(6):a.panel('#425057',u,-13.606,4.94+j*3.669,step-.461,.907)
    a.box(O,u-step*.5,-13.901,4.665,.979,1.02,22.439)
  for i in [-1,1]:
   a=sub(g,i*(w/2-.08),.356,i*pi/2)
   relief(a,26.417,7,27.347,(O,3.48,.746,.242,N,B,O,None))
  for x in [x1+10.15,x2-10.15]:
   a=sub(f,x,0);wide=17.986 if abs(x)<40 else 14.798
   a.box(T,0,.35,-.019,wide,29.61,30.36)
   gabled(a,0,.35,30.36,wide+.438,30.278,3.22,B)
   for s in (0,pi):
    g=sub(a,0,.35,s)
    g.box(F,0,-14.951,.04,wide,.462,4.56)
    glazing(g,0,-14.883,4.68,wide-.289,25.43,9,14,N,B)
    for j in range(7):g.panel('#424856',0,-15.004,5.66+j*3.481,wide-.13,.965)
    for i in range(-2,3):
     z=34.301-1.102*abs(i);x=i*wide/5.324
     g.box(O,x,-15.219,4.298,1.455,1.272,z-4.298)
     g.box('#d57751',x,-15.943,4.379,.262,.239,z-4.157)
     glazing(g,x,-15.242,1.156,1.499,2.367)
     g.box(C,x,-15.232,4.194,1.735,1.355,.278)
   for s in [-1,1]:
    for j in range(6):
     a.box(D,s*wide*.26,-10.85+j*4.4,31.93,2.153,2.678,.273)
  if k==257:skylight(f,46.23,3.16,27.699,8.94,7.15,3)
  return
 # Four older wings around the lawn, painted courses and grey hip roofs.
 h=19.343;g=Frame(b,d['position'],A+(pi/2 if k in [260,261] else 0))
 q=[inv(g,a) for a in d['points']]
 u,v=zip(*q);x=(min(u)+max(u))/2;y=(min(v)+max(v))/2;w=max(u)-min(u);dep=max(v)-min(v)
 g=sub(g,x,y)
 g.box(O,0,0,-.069,w,dep,h+.069)
 g.box(W,0,0,-.057,w+.285,dep+.285,3.951)
 for j in range(1,6):g.box(W,0,0,h*j/5-.187,w+.259,dep+.257,.189)
 wings=2 if k==262 else 3 if k==263 else 2
 for side in range(4):
  l,back=(w,dep) if side%2==0 else (dep,w)
  a=sub(g,0,0,side*pi/2);a=sub(a,0,-back*.5-.166)
  n=round(l/3.699);step=l/n
  for j in range(n):
   xx=(j+.5-n*.5)*step
   for i in range(5):
    if side%2==0 and abs(xx)<3.58:continue
    z=i*h/5+.92
    glazing(a,xx,-.065,z,1.877,1.99,2,2,Q,W,.101)
    a.box(F,xx,-.119,z-.11,2.08,.287,.111)
    if i in (3,4):
     archband(a,xx,-.254,z+1.8,.463,.941,.096,.155,W)
     a.panel(N,xx,-.084,z+1.99,1.021,.141)
  if side%2==0:
   a.box(B,0,.087,.054,8.28,.582,h-.32)
   glazing(a,0,-.319,.274,8.005,h-.762,7,10,G,C)
   foyer(sub(a,0,-.444),7.605,4.061,2.83,3,W)
   for i in (-1,1):
    x=i*(w/2-8.874)
    a.box(O,x,.548,18.462,10.335,1.389,1.268)
    archband(a,x,-.339,19.63,1.633,4.814,.306,.783,F)
    for j in range(13):
     p=(j-6)*.738
     a.box(O,x+p,.014,19.335,.759,.553,.318+1.523*sqrt(max(0,1-(p/4.666)**2)))
 gabled(g,0,0,h+.066,w+.43,dep+.576,2.516,'#959596',8.735)
 for j in [-1,1]:
  gabled(sub(g,j*(w/2-9.322),0,pi/2),0,0,h+.128,dep+1.01,17.91,2.488,'#969596',6.621)

# West entry of the Ruth Mulan Chu Chao Building. The old footprint omitted
# the one/two-storey lecture room and the west-facing foyer in the recess.
def ship(b=None):return Frame(b,ORIG[69],.3502)
def mulan(b):
 f=ship(b)
 for x,y,w,d,n in [(-16.06,23.67,87.46,23.61,8),(18.76,-31.36,75.229,19.87,6),(14.7,-4.651,12.17,34.32,5)]:
  h=n*3.849
  a=sub(f,x,y)
  a.box('wall:#bd593e',0,0,-.039,w,d,h+.04)
  a.box('#ddd6c9',0,0,h-7.703,w+.09,d+.099,7.695)
  for j in range(n):a.box(W,0,0,(j+1)*3.849-.163,w+.164,d+.166,.121)
  a.box(W,0,0,h,w+.41,d+.42,.363)
  a.box('#66676a',0,0,h+.366,w-.392,d-.397,.061)
  for k in range(4):
   side=k%2;L,dep=(w,d) if not side else (d,w)
   g=sub(sub(a,0,0,pi*k/2),0,-dep*.5)
   if side:
    if w<13:continue
    for j in range(n):
     z=j*3.849
     if j<n-2:
      for u in [-.967,.967]:
       if k==3 and y>0:
        g.box(W,u,-.052,z-.454,1.691,.169,1.07)
        g.box('#afaa9e',u,-.186,z+.527,1.827,.272,.092)
        glazing(g,u,-.14,z+.603,1.57,2.721,2,2,N,M)
       else:glazing(g,u,-.105,z+.313,1.578,3.024,2,2,GL[j%5],M)
     else:glazing(g,0,-.13,z+.671,4.127,1.98,4,1,Q,D)
    if k==3:
     import mulan12
     mulan12.west_end(g,y)
    continue
   cnt=max(2,round(L/3.397));s=(L-.629)/cnt
   for i in range(cnt):
    u=(i+.5-cnt*.5)*s
    for j in range(n):
     z=j*3.849
     if y>0 and k==0:
      if i<2:
       glazing(g,u,-.128,z+.963,s*.844,1.689,3,2,GL[(i+j)%4],W)
      else:
       glazing(g,u-.322,-.147,z+.656,s*.648,2.328,2,2,GL[(i+j)%4],W)
       v=u+s*.369
       g.box('#8f908d',v,-.183,z+.056,s*.241,.364,3.72)
       for t in range(21):
        g.box('#c8c8c4',v,-.405,z+.124+t*.173,s*.241,.129,.057)
       if j>0:
        g.box('#d2c9b5',u-.316,-.386,z+.517,s*.69,.443,.179)
     else:glazing(g,u,-.128,z+.844,s*.804,2.198,3,2,GL[(i+j)%4],W)
     if i>2 and i<cnt-2 and (k==0 or k==2):
      g.box(F,u,-.392,z-.039,s+.032,.738,.16)
      if j>=n-2:
       g.box('#afaeaa',u,-.473,z+.271,s-.08,.423,.625)
       g.panel('glass:#676c70',u,-.709,z+.373,s-.18,.46)
     if y>0 and i%5==0 and j<5:g.box(W,u,-.146,z+.684,s*.867,.317,.084)
    if i>1 and i<cnt-2:g.box(W,u+.5*s,-.392,.04,.178,.814,h-.043)
  gantry(a,-w*.25,0,h+.418,10.22,2.866,6)
 import mulan12
 mulan12.build(b)

def palm(f,x,y,h):
 for j in range(14):f.post('#927861',x,y,.19+j*h/14,h/14+.012,.241+.051*cos(j*.651),10)
 for i in range(19):
  a=i*2.399963;k=i%3
  def path(t,v=0):
   d=t*(2.379+.415*k)
   return x+d*cos(a)-v*sin(a),y+d*sin(a)+v*cos(a),h+.192+t*(3.71-.539*k)-t*t*(2.65+.324*k)
  for j in range(10):
   u=j/10;v=u+.093
   quad(f,'leaf:#445937',path(u,-.047),path(v,-.036),path(v,.036),path(u,.047))
   for side in [-1,1]:
    w=side*(.112+.486*sin(u*pi))
    for l in range(3):
     r=u+l*.027
     quad(f,'leaf:#596833' if (l+j)%2 else 'leaf:#495a28',path(r),path(r+.012),path(r+.118,w),path(r+.095,w))
def mechplane(b=None):return Frame(b,(1218.293,313.232),-2.285)
def mechanic(b,d,k):
 if k==270:
  p=Polygon(d['points'])
  h=34.356
  shell(b,orient(p,1),W,h,-.058,'#777775')
  # Curved A wing. Eight bays vertically, horizontal sunbreaks with a top trellis.
  for i,g,w in seq(b,d):
   if i in (7,16):
    g.box(R,0,-.084,.013,w+.159,.518,h+.21)
    glazing(g,1,-.423,1.751,2.718,h-3.787,3,12,N,M)
    g.label(F,'A',-4.07,-.504,h-6,2.459)
    continue
   g.box(G,0,-.033,.222,w+.101,.139,h-.291)
   n=max(3,round(w/1.684))
   for j in range(n):g.box(M,w*(j/n-.5),-.187,.065,.091,.239,h+.176)
   for j in range(8):
    z=j*h/8
    g.box(W,0,-.139,z,w+.136,.718,1.489)
    g.box(F,0,-.594,z+1.238,w+.171,1.455,.223)
    g.panel(M,0,-.335,z+3.736,w,.071)
   for u in [-.5,0] if i>=8 else [-.5]:
    g.box(F,u*w,-.381,.021,.733 if i<8 else 1.873,1.239,h+.491)
   g.box(W,0,-.13,h-.457,w+.322,.571,.942)
   for t in range(max(1,round(w/1.546))):
    g.box(M,w*((t+.5)/round(w/1.546)-.5),.966,h+.242,.163,2.559,1.304)
   g.box(W,0,.971,h+1.537,w+.501,3.247,.221)
  # The adjacent red-banded paving belongs to parking12._mechanical().
  import meisland12
  meisland12.build(b)
  return
 if k==271:
  a=facade(b,d,15.709,4,(R,5.85,.873,.203,Q,W,W,W),roof='#b0b0af',entry=False)
  for i,g,w in seq(b,d):
   if i in [11,13,15,16]:
    g.box(B,0,-.13,.182,w+.191,.382,13.792)
    glazing(g,0,-.365,.611,w-.196,13.423,max(2,round(w/1.198)),11,Q,M)
    g.box(F,w*.5,-.466,.023,.52,1.07,14.67)
    g.box(W,0,-.58,13.74,w+.149,1.317,.493)
    if i==13:
     foyer(sub(g,0,-.908),w-.238,4.276,3.321,5,W)
     g.box(W,0,-2.183,4.278,w+.627,3.731,.468)
   if i==16:
    g.box(R,w*.273,-.746,.03,4.368,1.369,15.97)
    glazing(g,w*.273,-1.493,1.588,2.53,11.958,2,7,G,M)
  return
 if k==272:
  a=facade(b,d,16.032,4,(R,4.3,.717,.2,G,W,None,W),roof='#bdbbb6',entry=False,skip=(0,1,8,9,10))
  for i,g,w in seq(b,d):
   if i in [8,9,10]:g.box(R,0,-.251,-.036,w+.453,.672,16.38)
   if i==10:
    glazing(g,w*.26,-.634,.815,w*.311,13.642,2,8,N,M)
    g.box(W,-.02,-.751,0,.642,.873,16.56)
    glazing(g,-w*.23,-.635,.815,w*.319,13.642,2,8,G,M)
   if i==0:
    g.box(W,0,-.69,8.955,w+.151,1.462,.693)
    glazing(g,0,-.251,1.551,w-.371,7.412,8,4)
  skylight(a,2,-4,16.084,14.322,3.85,7)

# Keep the ground plan separate from the upper contours for cross passages.
def lower(d):
 p=Polygon(d['points'])
 if d['id']==K[79]:return [p.buffer(-2.41,join_style=2)]
 q=p.difference(Polygon(mk(ee(),(0,23.03),75,6.34)))
 return [q] if q.geom_type=='Polygon' else list(q.geoms)
def attach(data):
 for d in data['buildings']:
  k=INDEX.get(d['id'])
  if k in (79,80,81):d['courtFootprints']=[list(p.exterior.coords)[:-1] for p in lower(d)]
  if k==227:d['courtFootprints']=[d['points']]+matframes(parisframe227())
  if k==164:
   d['courtFootprints']=[mk(parisframe(),(3.201,50.362),62.774,30.016)]
   d['walkDoor']=parisframe().p(18.013,35.354)[:2]
  if k==85:d['walkDoor']=coffeeframe().p(1.55,-.72)[:2]
  if k==69:d['walkDoor']=ship().p(-21.82,-4.587)[:2]
  if k==76:d['walkDoor']=ee().p(0,2.93)[:2]
  if k==57:d['walkDoor']=at(57).p(38.47,-19.708)[:2]
  if k==66:d['walkDoor']=at(66).p(13.06,-24.328)[:2]
  if k==268:d['walkDoor']=Frame(None,ORIG[268],A-.015).p(-30.019,0)[:2]
  if k==269:d['walkDoor']=Frame(None,ORIG[269],A-.0168).p(7.184,19.776)[:2]
  if k==62:
   g=software_hall()
   d['entry']=[round(v,3) for v in g.p(0,-14.12)[:2]]
   d['walkDoor']=g.p(0,-16.68)[:2]
   # Drop cars on Nanyang South Road opposite the relocated door.
   road=next((r for r in data.get('roads',[]) if r['id']=='w572408257'),None)
   if road:
    line=LineString(road['points'])
    d['roadPoint']=[round(v,3) for v in line.interpolate(line.project(Point(d['walkDoor']))).coords[0]]
   d['aliases']=list(dict.fromkeys(d.get('aliases',[])+['软院','软件大楼','软件学院大门']))
   d['courtFootprints']=[d['points'],[g.p(13.95*cos(i*tau/48),13.95*sin(i*tau/48))[:2] for i in range(48)]]
   for i,face,w in seq(None,d):
    if i in (17,19,20):d['courtFootprints'].append(mk(face,(0,-.43),w,.89))
  if k==259:
   f=lab()
   d['courtFootprints']=[mk(f,(x*5.16,y*10.14),1.76,1.76) for x in (-1,1) for y in (-1,1)]
   d['courtFootprints']+=[mk(f,(s*10,0),.62,20) for s in (-1,1)]
   d['aliases']=['理科楼连廊','理科楼56号楼','理科5号楼和6号楼','理科楼中庭']
   d['walkDoor']=f.p(0,-12)[:2]
  if k==69:d['courtFootprints']=[d['points'],mk(ship(),(-7.39,-4.587),28.89,33.39)]
def science_pois(data):
 f=lab()
 for key,name,aliases,location,approach in [
   ('entropyBench','熵减景观椅',['熵减椅','理科楼景观椅','物理苹果树'],(33,-41),(33,-46)),
   ('nitrogenTank','理科楼液氮罐',['大液氮罐','液氮罐子','液氮储罐'],TANK,(46,-32))]:
  data['pois'].append(dict(id=key,name=name,aliases=aliases,kind='landmark',positionEstimated=True,
                           points=[f.p(*location)[:2]],walkDoor=f.p(*approach)[:2]))
def parisframe227():return Frame(None,ORIG[227],A)
def obstacles():
 import mulan12
 import meisland12
 out=paris_curbs()+mulan12.obstacles()+meisland12.obstacles()
 for j in range(5):out.append(mk(at(62),(40+1.28*j,-24+3.61*j),.97,.97))
 out.extend([mk(lab(),TANK,3.16,5.74),mk(lab(),APPLE,.26,.26)])
 for pose in SEATS:
  for i,a,_ in seat_parts(sub(lab(),*pose)):
   if i%3==1:out.append(mk(a,(0,0),.756,.68))
 for x in (-4.91,4.91):
  for y in (-18.04,-21.16):out.append(mk(software_hall(),(x,y),.16,.16))
 for s in (-1,1):
  for x,y,w,d in [(2.965,-80.38,1.49,1.42),(7.83,-80.81,1.33,1.09),(12.46,-81.23,1.33,1.09)]:
   out.append(mk(lab(),(s*x,y),w,d))
 for x,y in [(-9.32,79.4),(6.58,68.437)]:out.append([ee().p(x+5*cos(j*tau/18),y+5*sin(j*tau/18))[:2] for j in range(18)])
 for x,y in [(-5.923,-4.14),(-1.81,-4.106),(5.462,-3.798)]:out.append(mk(coffeeframe(),(x,y),1.716,1.574))
 out.append(mk(sub(mechplane(),-9.743,-108.86,.352),(0,0),10.623,1.39))
 return out
def build(b,d):
 k=INDEX[d['id']]
 if 75<=k<=86:return electric(b,d,k)
 if 257<=k<=263:return science(b,d,k)
 if k==69:return mulan(b)
 if k in (270,271,272):return mechanic(b,d,k)
 return rest(b,d,k)
def camera(i,label,f,eye,aim,lens,key=''):
 return (key or K[i],K[i],label,f.p(*eye),f.p(*aim),lens)
def at(i):return Frame(None,ORIG[i],A)
VIEWS=[
 camera(259,'理科群楼 · 五孔拱门',lab(),(.61,-106.21,1.71),(0,-71,5.3),25),
 camera(258,'理科群楼 · 中庭连廊',lab(),(.21,-41.1,1.69),(0,-10,8.38),23),
 camera(76,'电院四号楼 · 半圆内院',ee(),(0,12.93,1.72),(1,68,9),22),
 camera(79,'电院 · 环形长廊',Frame(None,(0,0),0),(720.61,287.55,1.72),(682.33,265.137,9.187),20),
 camera(69,'木兰船建 · 西门雕塑',sub(ship(),-21.82,-4.587,-pi/2),(-3.05,-85.78,1.7),(0,0,15.683),21),
 camera(270,'机动学院 · 弧形主楼',mechplane(),(1.391,-25.76,1.73),(0,45,16.741),22),
]

MORE_VIEWS=[
 camera(62,'软件学院 · 圆厅正门',software_hall(),(0,-34.6,1.69),(0,-13.97,7.38),19),
 ('scienceLink',K[259],'理科楼 · 5、6 号楼架空连廊',lab().p(1,-30,1.7),lab().p(0,-10,5.15),23),
 ('entropyBench','entropyBench','熵减景观椅与物理苹果树',lab().p(33,-49.1,1.7),lab().p(33,-40.9,1.22),20),
 ('nitrogenTank','nitrogenTank','理科楼 · 液氮罐',lab().p(40.8,-35.8,1.7),lab().p(*TANK,3.1),24),
]

# Long, individually recessed medical blocks around the service courts.
def translational(b,d):
 h=23.8
 f=facade(b,d,h,5,('wall:#ba533d',3.977,.423,.21,N,D,None,None),roof='#cec6b8',entry=False,skip=(20,22,37,41,30,42,35,39))
 for i,g,w in seq(b,d):
  if w>28:
   g.box(R,0,-.173,19.059,w,.461,4.627)
   glazing(g,0,-.553,19.341,w-2.51,2.021,round(w/1.656),1,N,B)
   if i!=20:
    g.box(R,0,-.151,3.949,w,.44,15.127)
    n=round(w/4.02);s=(w-.523)/n
    for j in range(n):
     x=(j+.5-n*.5)*s
     glazing(g,x,-.425,4.309,s*.526,14.851,2,8,N,D)
     for m in (1,2):g.panel(D,x,-.522,4.113+4.768*m,s*.536,1.053)

 a=sub(f,-9.22,-39.01,-.0064)
 for j in range(5):
  for s in [-1,1]:
   glazing(a,26.442*s,-.173,.997+j*4.63,1.406,2.416,1,2,GL[j%5],M)
   glazing(a,21.368*s,-.183,.897+j*4.658,2.002,2.685,2,2,G,M)
 a.box(R,0,-.25,3.576,47.21,.394,20.79)
 for s in [-1,1]:
  t=sub(a,s*11.06,-.361)
  w=16.917
  t.box(D,0,-.292,8.47,w,.672,16.061)
  glazing(t,0,-.673,8.534,w-.137,15.597,14,8,Q,C)
  for j in [-1,1]:t.box(F,j*w*.5,-1.409,8.13,1.015,2.78,16.406)
  for j in range(-5,6,2):
   t.box(F,j*w/14,-1.617,8.295,.376,2.141,16.309)
  for z in (8.03,24.12):t.box(F,0,-1.421,z,w+1.073,2.752,.779)
  for j in range(6):
   x=(j-2.5)*2.309
   glazing(t,x,-.267,.315,1.075,7.736,1,4,G,B)
 glazing(a,0,-.508,8.336,5.289,15.966,4,6,N,C)
 for j in range(4):
  z=8.068+j*4.015
  a.box(W,0,-1.491,z,5.497,2.099,.43)
  for u in (0,.67):a.box(C,0,-2.487,z+.47+u,5.323,.102,.09)
  for x in range(-4,5):a.box(C,x*.543,-2.487,z+.47,.045,.086,.73)
 foyer(sub(a,0,-.712),6.457,4.22,3.477,3,F)
 a.box(W,0,-1.749,6.39,8.11,3.127,1.716)
 g=sub(f,38.47,-17.826,-.0064)
 g.box(R,0,-.524,.027,32.96,.964,23.532)
 for j in range(4):
  for k in range(-4,5):
   z=4.487+j*4.376
   if j<2 and abs(k)<=3:continue
   glazing(g,k*3.368,-1.071,z+.567,1.571,2.527,2,2,N,D)
 g.box(D,0,-1.038,.101,22.321,.677,10.989)
 glazing(g,0,-1.612,.172,22.282,10.852,13,4,N,D)
 for s in (-1,1):
  g.box(C,s*11.824,-4.909,.016,.969,8.224,11.537)
  g.box(W,s*11.824,-8.983,.075,1.047,.291,11.683)
  for m in range(4):g.box(M,s*(1.163+2.697*m),-8.043,.182,.264,.348,10.921)
 g.box(W,0,-5.013,11.372,24.736,8.372,1.314)
 g.box(D,0,-6.544,5.794,22.538,4.977,1.415)
 foyer(sub(g,0,-1.831),18.322,5.561,7.208,2,D,False)
 g.box('road:#c6bcb0',0,-26.766,-.024,32.681,54.419,.068)
 g.box('road:#beb3a2',-43.376,-44.324,-.028,119.141,10.281,.073)
 for s in (-1,1):g.box('road:#9e988b',s*12.738,-26.744,.049,.741,50.962,.014)
 # Rectilinear glass canopy over the sunken car park approach on the west.
 a=sub(f,-47.681,-32.784)
 a.box('glass:#627d82',0,0,3.841,10.519,14.197,.101)
 for i in (-1,1):
  for j in range(5):a.box(C,5.18*i,(j-2)*3.494,.016,.147,.164,3.868)
 for j in range(10):a.box(B,0,(j-4.5)*1.539,3.731,10.547,.083,.214)
 for j in range(6):a.box(B,(j-2.5)*2.089,0,3.761,.094,14.209,.143)
 for x in (-21.733,2.739):
  a=sub(f,x,42.967,pi-.004)
  glazing(a,0,-.386,.331,17.427,21.632,12,12,G,M)
  a.box(W,0,-.771,21.576,18.432,1.716,2.379)
  for j in range(-3,4):a.box(F,j*2.731,-.863,.028,.572,1.645,21.77)
 skylight(f,-9,2,h,33.33,10.849,22)
 skylight(f,64.31,17.98,h,13.384,11.923,7)
 for x in [-65.3,-32.27,28.477,72.3]:
  for y in (-7.874,7.611):gantry(f,x,y,h,17.269,2.702,10,1.53)
 for x in [-72.721,75.637]:
  for y in [-25.13,26.29]:
   f.box('#bdb9ae',x,y,h,10.007,6.781,1.752)
   f.box(W,x,y,h+1.751,10.294,7.012,.269)

def wenxuan(b,d):
 h=18.127
 f=facade(b,d,h,4,('wall:#c76739',3.733,.726,.19,Q,C,None,W),roof='#62616a',entry=False,skip=range(5,16))
 for i,g,w in seq(b,d):
  if i in range(6,14):
   g.box(M,0,-.079,.019,w+.211,.275,h-.082)
   glazing(g,0,-.326,.239,w+.077,h-.29,max(3,round(w/1.397)),8,'glass:#7c95a3',C)
   g.box(W,w*.5,-.327,.113,.271,.721,h-.112)
   for j in range(4):
    z=4.457*j
    for off in [0,.339,.679]:
     g.box(M,0,-.669,z+3.589+off,w+.223,1.031,.197)
    g.box(F,0,-.618,z+3.834,w+.192,.976,.079)
   g.box(W,0,-1.471,h+1.129,w+.931,.439,.551)
   n=max(1,round(w/1.836))
   for j in range(n):
    x=((j+.5)/n-.5)*w
    g.box(B,x,.428,h+1.209,.326,4.371,.306)
    if j%3==0:g.box(M,x,1.071,h,.233,.261,1.256)
   if i==12:
    t=sub(g,0,-.619)
    glazing(t,0,-.172,.141,w+.185,7.506,7,3,N,M)
    foyer(sub(t,0,-.38),w-.17,4.498,3.056,2,W)
  if i==14:
   g.box(O,0,-.275,.107,w+.007,.689,18.946)
   vert(g,'文选医学大楼',-5.227,-.696,15.015,1.339,W)
   for j in range(4):glazing(g,1.579,-.658,.693+4.427*j,10.191,2.918,6,2,GL[j],W)
 slab(f,'road:#afa99d',[(-39.519,-28.701),(-36.196,-8.75),(-21.04,-9.11),(-4.948,-12.736),(9.187,-21.779),(18.418,-26.151),(22.179,-33.531),(17.337,-39.949),(-4.719,-35.588),(-19.242,-32.225)],-.026,.067)
 skylight(f,-2.44,9.874,h,25.665,6.437,13)
 f.post(C,30.95,4.197,h,.271,3.481,32)
 f.post(Q,30.95,4.197,h+.272,.24,2.858,32)
def bio(b,d):
 h=17.554
 f=facade(b,d,h,4,('wall:#bd6040',4.173,.812,.258,GL,W,None,None),roof='#8a8a85',entry=False,skip=[*range(49,65),48])
 for i,g,w in seq(b,d):
  if i>=49:
   n=max(1,round(w/3.439))
   for j in range(4):
    z=j*4.302
    g.box(W,0,-.278,z+.992,w+.045,.719,2.633)
    for t in range(n):
     glazing(g,((t+.5)/n-.5)*w,-.685,z+1.185,w/n-.59,2.077,2,2,GL[(j+t)%5],W)
   if i in [49,50,51,62,63,64]:
    g.box('#686768',0,-.431,h+1.854,w+1.667,7.208,.214)
    g.box('#d1c9b7',0,-4.009,h+1.833,w+1.659,.275,.387)
    for t in range(n*2):
     x=((t+.5)/n/2-.5)*w
     g.box(D,x,-.689,h+1.654,.151,6.834,.204)
     if t%5==0:g.post(C,x,-1.601,.022,h+1.821,.189,10)
   else:g.box(W,0,-.137,h-.081,w+.228,.914,.322)
  if i in [9,23,34,43,16]:
   g.box(F,0,-.21,.043,w,.597,4.281)
   glazing(g,0,-.57,.596,w-.721,3.226,round(w/1.575),2,G,M)
 a=sub(f,-21.777,-82.105,-pi/2)
 a.box(O,0,.781,-.052,10.776,3.599,h+1.931)
 vert(a,'生命科学技术学院',-.882,-1.11,17.11,1.272,W)
 for x in [-4.47,4.47]:a.box(W,x,-1.086,.038,.369,.369,4.031)
 foyer(sub(a,0,-1.11),7.568,3.827,1.445,1,W)
 for y in [-23.479,24.09]:
  a=sub(f,-42.9,y,-pi/2)
  a.box(M,0,-.491,.018,10.373,1.219,h+.026)
  glazing(a,0,-1.12,.287,10.107,17.197,7,10,G,C)
  for j in range(5):a.box(F,0,-1.238,j*4.342,10.456,.423,.305)
  gantry(f,-12.311,y,h,28,2.49,17)
def pharmacy(b,d):
 h=17.78
 f=facade(b,d,h,4,('wall:#b96247',3.741,.826,.176,GL,W,None,W),roof='#9b9994',entry=False,skip=[0,2,3,9,10,18,19,23])
 for i,a,w in seq(b,d):
  if i in [0,2,3,9,10,18,19,23]:
   glazing(a,0,-.211,.169,w-.078,h-.276,max(2,round(w/1.416)),9,G,M)
   for j in range(1,5):a.box(F,0,-.239,4.34*j-.329,w+.074,.779,.509)
   if i==0:foyer(sub(a,0,-.358),7.48,3.895,3.209,2,W)
 for y in (27.771,-18.35):
  for x in [-14.566,14.188]:gantry(f,x,y,h,13.387,2.808,8)
  f.box('#65686c',0,y,h,5.819,12.22,1.143)
def agriculture(b,d,k):
 if k==88:
  # Red gable on the east edge of the glasshouses. The service door
  # and eave height are estimates from the distant farm photograph.
  f=Frame(b,d['position'],A-.0325)
  a=sub(f,2.83,0)
  a.box('#e2ded4',0,0,-.045,16.198,33.83,5.864)
  a.box('#bbb9ae',0,0,0,16.27,33.94,.596)
  roof='#b54c52'
  r=sub(a,0,0,pi/2)
  gabled(r,0,0,5.81,34.481,16.994,1.589,roof)
  for j in range(-29,30):
   x=j*.578
   for s in (-1,1):
    y=s*8.491
    quad(r,'#d27777',(x-.032,0,7.419),(x-.032,y,5.833),(x+.032,y,5.833),(x+.032,0,7.419))
  for j in range(2):
   g=sub(sub(a,0,0,j*pi),0,-16.935)
   g.box(C,0,-.086,5.644,16.591,.288,.195)
   g.box('#7c8580',0,-.036,.082,5.728,.189,4.25)
   for n in range(15):g.panel('#a6a89e',0,-.142,.236+n*.265,5.49,.239)
   for s in [-1,1]:glazing(g,s*5.323,-.081,1.14,3.255,2.014,3,2,'glass:#63807f',F)
   g=sub(sub(a,0,0,(.5+j)*pi),0,-8.128)
   for i in range(7):
    u=(i-3)*4.622
    if j==1 and i in (0,1):continue
    glazing(g,u,-.014,1.357,3.749,1.777,4,2,'glass:#6d8686',F)
    glazing(g,u,-.019,4.142,3.748,.873,5,1,'glass:#7a9698',W)
  f.box(W,-8.243,13.483,-.036,6.01,6.378,4.019)
  gabled(f,-8.245,13.482,3.982,6.46,6.76,.797,roof)
  g=sub(f,-8.36,10.246)
  foyer(g,2.778,2.96,.763,0,M)
  return
 h=21.106
 f=facade(b,d,h,5,('wall:#b15f47',3.879,.823,.239,G,F,None,W),roof='#65666a',entry=False,skip=(15,16,17,21,23))
 for i,g,w in seq(b,d):
  if i in [15,16,17,21,23]:
   g.box(W,0,-.198,4.129,w+.092,.697,12.657)
   for j in range(4):
    n=max(2,round(w/1.389))
    glazing(g,0,-.598,4.501*j+.712,w-2.321,2.648,n,2,GL[j],M)
    g.box(W,0,-.692,4.501*j+3.274,w+.021,.827,.237)
   g.box(F,0,-1,20.86,w+1.227,2.076,.463)
   for s in [-1,1]:g.box(W,s*(w*.5-.473),-.297,-.03,.681,1.796,21.022)
   for j in range(5):g.box(C,(j-2)*w*.185,-.154,16.881,.221,.708,4.121)
  if i==15:
   g.box(W,-19.693,-1.095,.06,14.743,.821,18.871)
   glazing(g,-19.693,-1.586,.211,14.291,18.448,10,10,G,F)
   for j in range(4):
    for s in [-1,1]:
     x=-19.693+(j-1.5)*3.426
     g.b.put(W,[g.p(x+u*s+v,y,z) for v in [0,.157] for y,u,z in [(-1.728,-1.702,.257),(-2.054,-1.702,.257),(-2.054,1.702,18.623),(-1.728,1.702,18.623)]],BOX)
   foyer(sub(g,-19.693,-1.813),12.299,4.251,2.808,2,C)
 for y in [49.51,-5.002,-43.374]:
  f.box(R,39.672,y,h,12.378,11.165,2.14)
  f.box(W,39.672,y,h+2.137,12.399,11.384,.171)
  gantry(f,13.221,y,h,26.424,2.795,16)

# Kume Sekkei, School of Mechanical Engineering. 2 + 3 + 4 levels in
# perpendicular bars. The open terraces recur on alternating pairs of sides.
def new_engineering(b):
 f=Frame(b,ORIG[268],A-.015)
 base='#35383b';dark='glass:#303c45';bronze='#864a3d';silver='#cdcec9'
 def bar(x,y,z,w,d,h,levels,axis):
  g=sub(f,x,y)
  g.box(base,0,0,z,w,d,h)
  for j in range(4):
   L,dep=(w,d) if j%2==0 else (d,w)
   u=sub(sub(g,0,0,j*pi/2),0,-dep*.5)
   n=max(2,round(L/1.688))
   glazing(u,0,-.055,z+.103,L,h-.184,n,levels*2,dark,'#555a5f')
   for k in range(levels):
    Z=z+h*k/levels
    u.panel(base,0,-.134,Z+.021,L,h/levels*.322)
   if j%2==axis:
    n=round(L/1.448)
    for i in range(n+1):u.box(silver,L*(i/n-.5),-.561,z+.037,.218,1.211,h-.061)
   else:
    # Closely spaced ceramic fins, with clear gaps at the eye line.
    for k in range(levels):
     Z=z+k*h/levels
     for i,a in enumerate((.014,.119,.227,.351,.451,.73,.897)):
      c=bronze if z<26 else '#523e38'
      u.box(c,0,-.399,Z+h/levels*a,L+.093,.586,.161 if i in (0,1) else .113)
    for i in range(0,n,2):u.box('#525251',L*(i/n-.5),-.288,z+.031,.054,.38,h-.069)
   u.box(B,0,-.456,z+h-.152,L+.04,.883,.118)
  g.box('#7d7a74',0,0,z+h-.04,w+.054,d+.067,.053)
 # West front looks towards the road. The middle overhang spans 86 m.
 for s in (-1,1):
  bar(.57,s*33.116,-.046,81.45,20.88,10.664,2,1)
  bar(s*31.946,.04,10.62,21.853,88.72,15.761,3,0)
  bar(.49,s*30.375,26.384,77.31,21.712,20.432,4,1)
  bar(s*17.422,0,26.384,6.787,39.133,20.179,4,0)
  bar(0,s*17.739,10.62,42.986,9.673,15.523,3,1)
 # Recessed ground entrance and bridge soffits.
 f.box(D,0,0,-.041,59.247,45.627,10.648)
 for s in (-1,1):
  a=sub(f,s*29.659,0,s*pi/2)
  glazing(a,0,-.055,.127,45.512,10.215,26,6,dark,M)
  for i in [-1,1]:a.box(F,i*9.481,-6.548,.043,1.142,1.245,10.623)
  foyer(sub(a,0,-.36),9.728,4.78,3.68,4,F,False)
  a.box(F,0,-3.788,4.783,10.224,.537,.447)
  for i in [-1,1]:a.box(F,i*4.939,-2.086,.176,.473,3.956,4.796)
  if s<0:
   a.label('#caa05a','机械与动力工程学院',0,-.324,6.029,.952,1.196)
   a.label('#ddc491','SCHOOL OF MECHANICAL ENGINEERING',0,-.284,5.613,.311,.764)
   a.box('road:#bcb6a9',0,-13.372,-.047,42.872,26.727,.107)
   a.box('road:#b2aa9c',0,-23.482,-.019,14.915,14.899,.074)
   for j in range(-5,6):a.box('road:#93887c',j*3.85,-17.296,.074,.124,14.936,.009)
  a=sub(f,0,s*31.019,pi if s==1 else 0)
  for m in [-1,1]:
   a.box(F,m*6.376,-3.47,10.572,1.56,1.427,15.928)
   for k in (-1,1):plantbox(a,m*11.281,k*5.187,10.618,3.858,1.479)
  for i in range(2):
   a.box('glass:#718690',0,-12.426,10.698+i*.594,40.451,.114,.571)
  a.box(M,0,-12.426,11.868,40.487,.129,.087)
  for x in (-9,0,9):
   a.box(W,x,0,46.82,5.961,2.297,1.028)
def ocean(b,d):
 # Campus construction office completion view from the south. Three waves
 # facing Dongchuan Road, checkerboard coating on the campus side.
 f=Frame(b,ORIG[269],A-.0168)
 h=22.537
 p=orient(Polygon(d['points']),1)
 shell(b,p,'#bac4c3',h,-.028,'#b7b4ad')
 for i,g,w in seq(b,d):
  if i==0:continue
  g.box(W,0,-.16,h-.029,w+.18,.683,.496)
  n=round(w/1.726)
  glazing(g,0,-.087,.247,w-.211,4.084,n,2,'glass:#2d4853',M)
  if i in (2,4):
   g.box(W,0,-.517,3.796,w+.123,1.276,2.866)
   g.box('glass:#90a9b0',0,-.91,6.66,w,.16,1.112)
   g.box('#43677a',0,-.294,7.772,w,.722,14.66)
   for t in range(18):
    z=7.772+t*.81
    for j in range(0,n,2):
     z0=(t*3+j+int(j/6))%13;c='#d1d2cd' if (t%4==0 or (t%4 in (1,2) and z0 in (1,3,6,8,11))) else ('glass:#3c647a' if z0<6 else 'glass:#436980')
     g.panel(c,((j+1)/n-.5)*w,-.681,z,w*2/n-.055,.773)
   if i==4:
    for x in [-25,49]:
     g.box(D,x,-1.26,.11,11.623,2.734,h+.184)
     glazing(g,x,-2.77,.394,11.469,22.294,7,12,N,M)
     foyer(sub(g,x,-2.854),10.923,4.369,2.585,2,W)
  else:
   for j in range(4):
    z=4.461+j*4.489
    glazing(g,0,-.116,z,w,4.527,n,2,'glass:#4d6573',M)
    g.box(W,0,-.977,z,w+.157,2.429,1.107)
    g.panel('glass:#94aeb7',0,-2.22,z+1.076,w,.953)
   for j in range(n+1):g.box(F,(j/n-.5)*w,-2.336,4.671,.082,.426,h-4.291)
 for j,(a,c,amp) in enumerate([(-115.522,-69.8,1.07),(-69.8,12.57,1.83),(12.57,109.42,2.071)]):
  def p(t):return a+(c-a)*t,-18.414-amp*(1.206+sin(pi*(t+.087)))
  n=round((c-a)/6.01)
  for i in range(n):
   g,w=edge(f,p(i/n),p((i+1)/n))
   glazing(g,0,-.085,.292,w+.135,22.034,4,10,'glass:#416472',M)
   for k in range(5):
    z=4.456*(k+1)
    g.box(W,0,.611,z-.497,w+.166,4.761,.731)
    if k<4:
     g.box('glass:#688595',0,-1.621,z+.247,w+.104,.125,1.003)
     g.box(M,0,-1.661,z+1.208,w+.125,.148,.104)
     for t in range(4):g.box(M,(t/4-.5)*w,-1.744,z+.205,.047,.153,.994)
    else:g.box(F,0,.517,z+.229,w+.181,4.694,.429)
 f.box('road:#c4c1b8',0,-25.123,-.048,219.281,8.146,.093)
 f.box('road:#afaea6',-16,23.481,-.044,193.063,12.91,.087)
 for i in range(-12,13):f.box('road:#9c9d9b',8.24*i,-25.225,.047,.166,8.02,.009)
 for x in (-96,-70,-42,-13,11,36,65,94):
  for y in (-7.248,6.387):gantry(f,x,y,h,18.923,2.794,11,1.47)
  f.box(C,x,0,h,8.749,7.99,1.281)
  f.box(W,x,0,h+1.281,8.972,8.315,.168)
VIEWS+=[
 camera(268,'新工程馆 · 西立面陶色格栅',Frame(None,ORIG[268],A-.015),(-82.54,8.033,1.74),(-26,0,23.81),15.75),
 camera(268,'新工程馆 · 临水退台',Frame(None,ORIG[268],A-.015),(-61.874,-58.239,1.704),(0,-25.21,30.278),15.37,'engTerrace'),
 camera(268,'新工程馆 · 机动学院正门',Frame(None,ORIG[268],A-.015),(-53.09,6.15,1.69),(-29.56,0,5.47),23,'engPortal'),
 camera(269,'海洋科学大楼 · 沿街波浪露台',Frame(None,ORIG[269],A-.0168),(60.85,-38.51,1.694),(5.14,-18,9.227),20),
 camera(269,'海洋科学大楼 · 北面玻璃与金属板',Frame(None,ORIG[269],A-.0168),(-90.93,32.74,1.72),(-38,16.21,7.446),22,'engNorth'),
 camera(57,'转化医学大楼 · 思源北路',at(57),(-9.31,-89.162,1.72),(-9.31,-38.94,11.926),23),
 camera(57,'转化医学大楼 · 双白框和入口',at(57),(42.48,-61.18,1.717),(19.22,-31.213,10.357),22,'engWest'),
 camera(66,'文选医学大楼 · 弧形格栅',at(66),(-18.379,-49.11,1.749),(-.71,-13.28,8.262),19),
 camera(227,'材料学院 · 徐祖耀楼圆廊',at(227),(43.332,-14.23,1.694),(13.349,1.112,12.912),16.45),
 camera(227,'材料创新大楼 · 北庭院',at(227),(17.89,-16.07,1.68),(-54.75,-27.09,8.47),22,'engMaterials'),
 camera(85,'电院二、三号楼 · e+ 咖啡餐厅',sub(Frame(None,ORIG[85],.46),11.43,-.475,pi/2),(.37,-12.918,1.683),(-.434,0,3.159),24),
 camera(65,'机动院 · 能源动力楼与院名石',mechplane(),(23.327,-111.896,1.683),(-20.88,-102.539,6.11),27),
 camera(164,'巴黎卓越工程师学院 · 转角',at(126),(-45.06,79.021,1.70),(-19.708,59.764,9.317),21),
]
def rest(b,d,k):
 if k==57:return translational(b,d)
 if k==66:return wenxuan(b,d)
 if k==67:return bio(b,d)
 if k==68:return pharmacy(b,d)
 if k in (87,88):return agriculture(b,d,k)
 if k==268:return new_engineering(b)
 if k==269:return ocean(b,d)
 if k in (70,71,72,73,74,199):return testlab(b,d,k)
 if k in (58,59,60,61,62,63,64,65,238):return southeast(b,d,k)
 return materials(b,d,k)

def skybridge(f,points,z,width,h):
 # Segmented skywalks, drawn from the two traces on the electronic campus map.
 for i,(p,q) in enumerate(zip(points,points[1:])):
  g,L=edge(f,p,q)
  g.box(W,0,0,z,L+.516,width,.299)
  g.box('#93989b',0,0,z+h-.169,L+.637,width+.393,.247)
  g.box(W,0,0,z+.296,L+.477,width-.19,.639)
  for s in [-1,1]:
   a=sub(g,0,0,pi if s==1 else 0)
   glazing(a,0,-width/2,z+.918,L+.421,h-1.121,max(2,round(L/1.213)),2,G,C)
   a.box(F,0,-width/2,z+h-.361,L+.694,.291,.335)
  if i and i%3==0:g.post(W,-L/2,0,.014,z,.271,10)
def testlab(b,d,k):
 f=Frame(b,d['position'],A)
 if k==199:
  # The tank itself is 300 m. Retain the survey envelope, including the west
  # support bays, rather than shortening the outside to the internal basin.
  f=Frame(b,d['position'],A+.004)
  p=orient(Polygon(d['points']),1)
  shell(b,p,'wall:#ac543f',9.254,-.061,'#4c4b50')
  for i,g,w in seq(b,d):
   if w>6:
    n=round(w/5.94);step=(w-.251)/n
    for j in range(n):
     x=(j+.5-.5*n)*step
     if i in (5,7):
      glazing(g,x,-.065,5.977,step-.939,2.216,4,2,GL[(j//4)%5],C)
      g.box(T,x-step*.5,-.147,.064,.341,.632,9.013)
     else:
      for m in (0,1):glazing(g,x,-.071,1.201+4.278*m,step-.688,2.424,3,2,GL[(j+m)%5],C)
   g.box(W,0,-.19,8.781,w+.19,.608,.451)
   g.box(C,0,-.071,.069,w+.116,.321,.707)
   if i==8:foyer(sub(g,0,-.321),7.466,4.049,3.735,1,W)
  gabled(f,19.804,-2.813,9.271,331.273,25.528,.702,'#454450')
  for i in range(82):
   x=-144.699+i*4.071
   for s in [-1,1]:
    quad(f,'#515261',(x,-2.81,10.002),(x+.096,-2.81,10.002),(x+.096,-2.811+s*12.741,9.301),(x,-2.811+s*12.741,9.301))
  f.box(R,-121.812,19.671,9.234,42.056,14.384,1.697)
  f.box('#a25b52',-121.813,19.673,10.923,42.315,14.807,.175)
  return
 if k==70:
  # Main span over the deep-water test basin. Barrel roof falls towards the
  # two long facades; the perimeter support buildings remain below that span.
  f=facade(b,d,12.471,3,(R,5.027,.657,.172,G,W,None,W),roof='#757882',entry=False)
  for i,g,w in seq(b,d):
   if i in (0,3,5,10,11,13):
    g.box(W,0,-.187,8.373,w+.012,.426,4.211)
    n=round(w/3.009)
    for j in range(n):glazing(g,((j+.5)/n-.5)*w,-.458,9.423,.884,2.13,1,2,G,F)
    g.box(F,0,-.523,4.012,w+.027,.967,.578)
    if i==5:foyer(sub(g,0,-.418),7.62,3.877,2.28,1)
  a=sub(f,-6.247,.817,pi/2+.011)
  a.box(W,0,0,12.437,84.66,57.94,4.167)
  a.box(D,0,0,13.638,84.776,58.017,1.699)
  def pt(x,t):return (x,29.565*t,16.78+4.866*(1-t*t))
  for j in range(22):
   u=j/11-1;v=u+1/11
   quad(a,'#d0ceca',pt(-42.669,u),pt(42.669,u),pt(42.669,v),pt(-42.669,v))
   for k0 in (-1,1):
    x=42.33*k0
    quad(a,W,(x,29.565*u,16.528),(x,29.565*v,16.528),pt(x,v),pt(x,u))
   for l in range(-3,4):
    x=11.533*l
    def up(t,x0):return x0,29.565*t,16.842+4.866*(1-t*t)
    quad(a,'#93999e',up(u,x-.334),up(u,x+.334),up(v,x+.334),up(v,x-.334))
  return
 h,n,ang,sty,roof={
  71:(17.783,4,1.195,(R,3.844,.772,.218,Q,M,W,None),'#696767'),
  72:(16.943,4,1.133,(R,3.672,.706,.209,GL,W,None,W),'#555962'),
  73:(18.163,4,.899,('wall:#af5a45',3.639,.848,.171,G,M,R,C),'#727478'),
  74:(20.749,5,.349,(R,3.427,.729,.246,GL,W,None,W),'#777979'),
 }[k]
 facade(b,d,h,n,sty,roof=roof,entry=False)
 f=Frame(b,d['position'],ang)
 if k==71:
  for x in [-15.221,11.37]:
   panels(f,x,-3.11,h,23.755,11.671,12,5)
   f.box(W,x,6.236,h,8.664,5.37,1.728)
  g=sub(f,-31.91,4.186,-pi/2)
  glazing(g,0,-.371,.089,9.875,13.737,6,7,G,M)
  foyer(sub(g,0,-.48),7.861,4.325,2.835,2,W)
  g.box(R,-4.74,-.361,0,1.533,.731,17.768)
 elif k==72:
  for s in [-1,1]:
   panels(f,17*s,1.07,h,27.559,13.948,15,5)
   g=sub(f,0,s*11.492,pi if s>0 else 0)
   g.box(M,0,-.393,.071,9.453,.722,h-.154)
   glazing(g,0,-.798,.247,9.277,h-.458,7,9,G,C)
   foyer(sub(g,0,-.934),7.653,3.857,2.654,2,W)
  f.box(W,0,0,h,4.42,18.91,1.359)
 elif k==73:
  for s in (-1,1):
   for y in [-8,8]:panels(f,16*s,y,h,23.413,8.136,13,3)
  skylight(f,-1.373,-1.036,h,11.516,6.821,7)
  g=sub(f,35.038,.062,pi/2+.044)
  g.box(W,0,-.383,-.045,13.938,1.058,h+.087)
  glazing(g,0,-.967,.107,12.519,h-.328,8,8,Q,M)
  foyer(sub(g,0,-1.072),10.127,4.814,3.532,2,W,False)
  a=Frame(b,d['position'],0)
  skybridge(a,[(-32.274,40.006),(-22.673,35.344),(-8.437,28.469),(2.633,22.866)],4.816,3.066,3.196)
  skybridge(a,[(-58.566,-6.274),(-53.738,-3.676),(-48.623,-2.531),(-43.252,-2.166),(-38.394,-2.863),(-33.378,-4.343),(-27.052,-7.292)],4.785,3.226,3.173)
  skybridge(a,[(24.357,7.028),(36.942,-.37),(44.113,-5.247),(47.996,-16.051)],4.816,3.066,3.196)
  skybridge(a,[(-2.021,-25.539),(4.811,-28.727),(10.467,-32.039),(15.802,-37.325),(18.837,-42.484),(22.446,-48.681)],4.785,3.226,3.173)
 else:
  shaft(f,-32.188,-8.772,10.953,.123,h-.107,23,Q,5)
  f.box(B,12.763,18.631,h,12.51,16.637,1.91)
  for y in (-10.93,6.541):panels(f,4.769,y,h,39.923,9.434,19,4)
  g=sub(f,33.954,-3.841,pi/2)
  g.box(W,0,-.31,.034,15.837,.847,10.94)
  glazing(g,0,-.769,.162,14.373,9.744,10,5,G,C)
  foyer(sub(g,0,-.901),9.533,4.622,3.154,3,W)

def smart(b,d):
 # Planned as four storeys. The narrower middle way turns north; the long
 # elevation shared by the two wings has a warm, fine-grained brise-soleil.
 f=Frame(b,d['position'],.367)
 p=orient(Polygon(d['points']),1)
 h=22.4
 shell(b,p,'wall:#d5cec1',h,-.039,'#969c80')
 for i,g,w in seq(b,d):
  g.box(W,0,-.137,h-.348,w+.349,.834,.346)
  n=max(2,round(w/1.611))
  if i in (5,11,1,3):
   glazing(g,0,-.101,4.849,w-.637,16.979,n,8,N,M)
   for j in range(n):g.box(C,w*((j+.5)/n-.5),-.416,4.694,.136,.787,17.359)
   for j in range(4):g.box(W,0,-.541,4.937+5.586*j,w+.188,1.329,.498)
  else:
   g.box(W,0,-.397,.017,w,.918,5.309)
   for j in range(max(1,round(w/4.266))):
    for l in range(2):g.panel('#9b948c',-w/2+1.377+j*4.213+l*1.29,-.863,1.396+(j%3)*.571,.704,.493)
   glazing(g,0,-.851,5.244,w-.142,16.782,n,9,N,D)
   for j in range(4):
    z=5.259+j*5.542
    g.box(F,0,-1.101,z-.391,w+.223,1.314,.42)
    if j<3:
     for t in range(2):g.panel('#7c6756',0,-.973,z+t*4.781,w,.654)
   n=max(2,round(w/.863))
   for j in range(n):
    x=((j+.5)/n-.5)*w
    c=sin(.136*x+.84)+cos(.077*x+1.6)
    if i in (0,4,8) and c>-.877:
     g.box('#976649' if j%7 else '#ae7153',x,-1.284,5.364,.142+.068*c,.542,10.775)
    if c<.872:g.box(C,x,-1.266,16.398,.151,.622,5.487)
   if i in [0,8,4]:
    ds=[-36.721,26.127] if i in (0,8) else [0]
    for x in ds:
     a=sub(g,x,-.901)
     a.box(D,0,0,.025,14.033,.754,5.083)
     glazing(a,0,-.419,.066,13.707,4.853,9,2,N,M)
     foyer(sub(a,0,-.516),9.283,4.388,4.953,3,W,False)
 for x in (-89,-22,25,75):
  f.box('#aaa79d',x,1.286,h,12.717,8.77,2.734)
  f.box(C,x,1.286,h+2.73,13.015,9.263,.216)
  skylight(f,x+10.805,-1.273,h,6.683,8.37,4)
 for x in (3.788,50.215):skylight(f,x,.111,h,16.711,12.278,10,N)
def signstone(f,w,h,txt,eng='',warm=True):
 # A continuous, asymmetric profile with the seams of a weathered naming stone.
 a=[(-.5,0),(-.497,.468),(-.431,.712),(-.311,.869),(-.156,.977),(.102,1),(.213,.94),(.321,.699),(.439,.586),(.5,.101),(.491,.027)]
 col='#baa083' if warm else '#c7b59f'
 v=[f.p(x*w,y,z*h+.072) for y in (-.763,.612) for x,z in a]
 n=len(a)
 f.b.put(col,v,[(j,(j+1)%n,n+(j+1)%n,j+n) for j in range(n)]+[(0,j+1,j) for j in range(1,n-1)]+[(n,n+j,n+j+1) for j in range(1,n-1)])
 for t in range(4):
  for j in range(10):
   x0=(j/11-.455)*w;x1=x0+w/11
   def z(x):return h*(.062*t+.055+.023*sin(1.396*x+t*.332)+.019*sin(2.873*x))+ .06
   quad(f,'#b29778' if t%2==0 else '#a98a73',(x0,-.767,z(x0)),(x1,-.767,z(x1)),(x1,-.767,z(x1)+.022),(x0,-.767,z(x0)+.022))
 f.label('#aa382b',txt,-.299,-.794,h*.342,min(.099*w,h*.213),1.204)
 if eng:f.label('#a84d38',eng,-.203,-.796,h*.164,min(.026*w,h*.074),.737)
def southeast(b,d,k):
 if k==58:return smart(b,d)
 if k==61:
  f=Frame(b,d['position'],.358)
  for j in range(3):
   z=j*4.311
   f.post('#c7bfb3',0,0,z,4.31,12.708,37)
   ring(f,0,0,11.81,13.687,0,tau,z+.047,.744,W,37)
   for i,g,w in arc(f,0,0,12.983,0,tau,37):
    glazing(g,0,-.057,z+.942,w-.123,2.869,2,2,Q,M)
    g.box(C,w*.5,-.15,z+.018,.267,.478,4.305)
  f.post(W,0,0,12.912,.412,13.845,37)
  f.post('#45434d',0,0,13.319,.157,13.355,37)
  ring(f,0,0,12.419,12.58,0,tau,13.463,.321,C,37)
  return
 if k in (59,60,62,238):
  h,n,skin,roof,skip={
    59:(16.381,4,'wall:#cfc6ba','#535058',(0,1,2,3,4,5)),
    60:(17.358,4,'wall:#cec4b7','#bcb8a9',tuple(range(22,30))),
    62:(18.937,5,'wall:#bdb7ae','#45444d',tuple(range(8,21))),
    238:(15.536,4,'wall:#c7bcae','#474750',(3,))}[k]
  f=facade(b,d,h,n,(skin,4.852 if k in (59,60) else 3.826,.772,.199,GL,D,None,C),roof=roof,entry=False,skip=skip)
  for i,g,w in seq(b,d):
   if i not in skip and w>14.681:
    g.box(F,0,-.476,h-.866,w+.471,1.362,.603)
    m=max(1,round(w/5.631))
    for j in range(1,m):g.box(W,(j/m-.5)*w,-.167,h*.265,.329,.646,h*.7)
   if (k==59 and i in [8,11]) or (k==60 and i==9) or (k==238 and i==4):
    g.box(D,0,-.268,.052,11.821,.574,4.075)
    foyer(sub(g,0,-.601),10.887,3.828,3.652,3,W,False)
  if k==59:
   for i,g,w in seq(b,d):
    if i in [0,1,3,4]:
     for j in range(4):
      count=max(1,round(w/3.711))
      for s in range(count):
       x=((s+.5)/count-.5)*w
       glazing(g,x,-.092,j*4.05+1.048,w/count*.784,2.15,2,2,Q,B)
       g.box(W,x,-.167,j*4.05+3.177,w/count*.843,.457,.131)
       if j<3:
        for a in range(4):g.panel(B,x,-.148,j*4.05+.407+a*.119,w/count*.815,.084)
     g.box(W,0,-.76,16.182,w+.316,2.141,.751)
   a=sub(f,-93.537,8.131,-pi/2)
   a.box('#343f49',0,0,.018,13.268,13.79,21.231)
   for i in range(4):
    g=sub(a,0,0,i*pi/2)
    glazing(g,0,-6.932,.085,13.798,21.061,9,15,N,D)
    for j in range(-9,10):g.box('#424554',j*.69,-7.098,.134,.153,.286,20.984)
    g.box(D,0,-6.913,21.104,13.914,.646,.274)
   a.box(W,-3.368,-7.316,.023,6.738,.756,15.333)
   vert(a,'航空航天学院',-3.369,-7.775,13.211,1.255,'#424751')
   f.box('#565760',33.567,2.145,h,81.622,26.912,1.126)
   for x in [4.224,55.66]:gantry(f,x,14.811,h+1.115,16.736,2.542,9)
   skylight(f,-72.74,12.29,h,23.11,4.293,13)
  if k==60:
   for i,g,w in seq(b,d):
    if i>=22:
     for j in range(4):
      glazing(g,0,-.144,j*4.339+.984,w-.295,2.823,round(w/1.556),2,Q,B)
      g.box(W,0,-.607,j*4.339+.032,w+.221,1.357,.764)
      g.box(Y,w*.5,-.529,j*4.339,.342,1.123,4.362)
     g.box(W,0,-.572,h-.269,w+.437,1.811,.488)
   f.box(C,-14.287,-10.547,h,26.289,6.731,1.337)
   skylight(f,10.47,11.271,h,11.207,10.039,6)
   for x in [-21.70,-2.736,15.282]:gantry(f,x,-6.178,h,11.823,2.229,7)
  if k==62:
   software_front(b,h)
   for i,g,w in seq(b,d):
    if i in (17,19,20):
     # Dark ribbon glazing and silver floor edges continue to the corner.
     for j in range(5):
      z=.49+j*3.669
      glazing(g,0,-.86,z,w,2.91,round(w/1.59),2,N,M)
      g.box(W,0,-.51,z+2.89,w,1.21,.52)
      g.box(B,0,-1.12,z+2.89,w,.054,.128)
    if 8<=i<=16:
     g.box('#bab8ae',0,-.07,.03,w,.195,h-.06)
     g.box(C,0,-.156,h-.34,w,.315,.42)
   a=sub(f,33.11,23.733,1.199)
   skylight(a,0,1.021,h,26.321,5.727,11)
  if k==238:
   a=sub(f,-29.731,.012,-pi/2)
   g=sub(a,0,-.207);glazing(g,0,-.105,.298,12.771,h-.744,8,8,N,M)
   skylight(f,-11,3.11,h,20.81,5.676,8)
  return
 h,n,sty,skip={
   63:(16.944,4,(R,4.018,.779,.223,G,C,None,W),(30,31,32,33,34)),
   64:(17.621,4,('wall:#b85b4a',4.376,.775,.225,G,M,None,W),(3,5)),
   65:(16.579,4,('wall:#ae503c',3.709,.827,.196,G,M,None,W),(4,5,6,7)),
 }[k]
 f=facade(b,d,h,n,sty,roof='#636366',entry=False,skip=skip)
 if k==63:
  for i,g,w in seq(b,d):
   if i in [30,31,32,33,34]:
    glazing(g,0,-.113,.192,w+.027,h+.634,max(2,round(w/1.479)),10,Q,M)
    if i==30:
     for j in range(4):
      g.box(W,0,-.33,j*4.226+.121,w,.912,1.593)
      g.box(W,0,-.401,j*4.226+3.941,w,1.626,.437)
     g.box(W,0,-.957,4.362,w,2.344,.993)
     foyer(sub(g,1.655,-.522),10.221,3.964,3.343,3,W)
    g.box(B,0,-.546,h+.725,w+.393,1.561,.493)
    if i in (32,33):
     for j in range(3):g.box(C,0,-.593,h+.614-j*.177,w+.293,1.338,.15)
    if i==33:
     g.box(R,0,-.797,.033,7.7,1.793,11.892)
     g.box(W,0,-.794,11.891,7.921,1.96,.338)
     g.label(W,'B',-1.436,-1.744,9.233,2.264)
  a=sub(f,22.682,36.953,.774)
  skylight(a,0,1.837,h,19.61,7.711,13)
  gantry(f,22.191,-25.75,h,25.718,2.813,14)
  a=sub(f,-30.508,-9.229,-.786)
  gantry(a,0,-1.168,h,23.011,2.89,13)
 if k==64:
  for i,g,w in seq(b,d):
   if i not in skip:continue
   if i==3:
    g.box(R,0,-.382,.012,w,.841,h+.163)
    glazing(g,1.443,-.858,.43,11.27,10.34,7,6,G,M)
    foyer(sub(g,1.443,-1.091),10.471,4.682,4.281,2,C,False)
    g.box(W,1.566,-1.971,5.268,14.127,4.02,.741)
   if i==5:
    for j in range(4):
     z=j*4.404
     glazing(g,0,-.112,z+.929,w-1.838,2.577,round(w/1.568),2,G,M)
     g.box(W,0,-.436,z,w,1.161,.548)
    for j in range(6):g.box(R,(j-2.5)*7.313,-.133,.016,1.466,.673,17.837)
    foyer(sub(g,0,-.685),12.801,4.393,3.112,2,W)
  gantry(f,-19.801,-11.104,h,34.132,2.818,21)
  skylight(f,9.377,17.125,h,18.978,4.679,10)
 if k==65:
  for i,g,w in seq(b,d):
   if i not in skip:continue
   if i==4:
    g.box(R,0,-.27,.018,w+.072,.678,h+.117)
    g.box(F,0,-.47,h-.352,w+.111,.987,.511)
    g.box(W,-.314,-.781,.015,1.514,1.378,h+1.341)
    g.label(F,'C',4.921,-.715,h-3.324,2.786)
    vert(g,'机械与动力工程学院',1.352,-.715,h-2.653,.514,W)
    vert(g,'能源动力楼',2.522,-.715,h-3.82,.544,W)
   if i==5:
    g.box(R,0,-.055,.027,w,.198,h)
    n=round(w/3.515)
    for j in range(n):
     u=(j+.5-n*.5)*w/n
     for m in (0,1,2,3):
      glazing(g,u,-.178,4.092*m+.762,w/n*.791,2.819,2,2,G,F)
      g.box(W,u,-.373,4.092*m,w/n+.053,.765,.501)
    foyer(sub(g,0,-.412),9.435,3.953,2.067,1,W)
   if i==7:glazing(g,0,-.072,.263,w-8.835,13.739,22,8,G,M)
  # Curved landing on the end closest to the B/C approach.
  a=sub(f,-50.55,-21.241)
  ring(a,0,0,6.693,9.861,-pi*.5,pi*.5,11.671,1.006,F,21)
  for i,g,w in arc(a,0,0,9.725,-pi*.5,pi*.5,16):
   g.box(D,0,0,13.494,w+.044,.072,.067)
   g.box(D,0,0,13.111,w+.044,.063,.045)
   g.box(D,-w*.5,0,12.595,.063,.084,.977)
  for y in [-20.101,23.499]:gantry(f,-24.321,y,h,19.481,2.618,11)
  skylight(f,21.85,-4.111,h,11.74,11.903,8)
  sg=sub(mechplane(b),-9.743,-108.86,.352)
  signstone(sg,10.623,2.839,'机械与动力工程学院','SCHOOL OF MECHANICAL ENGINEERING')

# Materials Innovation Building. Not present as a separate polygon in V9.
# Local extents are registered against the A/B building corners and the canal
# bank on the SJTU map. West tower has ten floors, eastern bar four.
MAT_W=[(-178.14,-11.972),(-164.201,-11.972),(-164.201,-2.55),(-113.336,-2.55),(-113.336,-58.74),(-178.14,-58.74)]
MAT_E=[(-97.94,-27.262),(23.231,-27.262),(20.587,-32.11),(19.157,-39.129),(19.622,-45.333),(21.541,-50.927),(25.894,-57.152),(-97.94,-57.152)]
def matframes(f):
 return [[f.p(x,y)[:2] for x,y in q] for q in (MAT_W,MAT_E)]
def matinnovation(f):
 wall='wall:#d5cdbf';glass='glass:#596b78'
 for idx,q in enumerate((MAT_W,MAT_E)):
  slab(f,wall,q,-.048,17.461,'#afada5')
  for i,g,w in around(f,q):
   g=sub(g,0,0,pi)
   g.box(W,0,-.17,16.957,w+.171,.735,.574)
   if idx==1 and i in range(1,6):
    if i in (2,3,4):
     glazing(g,0,-.093,.437,w-.236,4.01,round(w/1.331),2,G,D)
    g.box(C,0,-.671,4.355,w+.548,1.717,.337)
    for j in range(1,4):
     g.box(Y,0,-.427,j*4.227+.096,w+.541,.961,4.261)
     if i==3:glazing(g,0,-.934,j*4.236+.469,1.068,3.59,1,2,N,M)
    continue
   if w<4.25:continue
   g.box('#b9b0a2',0,-.127,.013,w,.297,4.18)
   n=max(1,round(w/1.384))
   if idx==1 and i==0:
    # Completion photograph from the courtyard. A freestanding perforated
    # wall under the cantilevered lab strip, then a glazed ribbon floor.
    for k in range(n):
     x=((k+.5)/n-.5)*w
     if abs(x+21.329)<6.24:continue
     for l in range(3):
      if cos(k*.381+l*.876)>.12:g.panel(D,x,-.294,1.14+.689*l,.584,.498)
    for j in range(2):
     g.box(W,0,-.964,4.023+j*4.064,w,2.413,.537)
    glazing(g,0,-.35,4.539,w-.213,3.641,n,2,G,B)
    g.box(wall,0,-1.082,8.59,w,2.455,8.382)
    glazing(g,0,-2.333,9.081,w-.546,7.475,n,4,glass,M)
    for j in range(n+1):g.box(W,(j/n-.5)*w,-2.552,8.637,.343,.626,8.215)
    g.box(W,0,-1.401,16.997,w+.113,3.16,.702)
    foyer(sub(g,-21.329,-.328),11.717,3.714,4.338,2,C,False)
    continue
   for j in range(4):
    glazing(g,0,-.211,4.349*j+.417,w-.496,3.467,n,2,glass,M)
    g.box(W,0,-.484,4.32*j,w+.067,1.047,.446)
   for s in range(n):g.box(C,(s/n-.5)*w,-.444,7.94,.147,.671,8.978)
   if idx==0 and i==3:foyer(sub(g,0,-.597),10.631,4.561,2.943,2,C)
 # Recessed air bridge between the western ten-floor volume and the bar.
 a=sub(f,-105.655,-42.62)
 a.box(W,0,0,4.278,15.604,18.657,8.442)
 for z in (0,pi):
  g=sub(a,0,0,z)
  glazing(g,0,-9.429,4.828,15.814,7.518,12,4,glass,B)
 a.box(W,0,0,8.39,15.889,19.246,.417)
 a=sub(f,-141.28,-35.641)
 a.box(wall,0,0,17.402,48.628,35.018,25.273)
 for i in range(4):
  s=(48.628,35.018) if i%2==0 else (35.018,48.628)
  g=sub(sub(a,0,0,i*pi/2),0,-s[1]*.5)
  w=s[0];n=round(w/1.481)
  for j in range(6):
   z=17.443+4.182*j
   glazing(g,0,-.142,z+.264,w-.689,3.407,n,2,GL[(j+i)%5],M)
   g.box(W,0,-.346,z+3.646,w+.12,1.091,.501)
  for j in range(n):g.box(C,(j/n-.5)*w,-.271,17.523,.209,.792,25.055)
 a.box('#a7a399',0,0,42.664,48.846,35.248,.109)
 a.box(W,0,0,42.771,17.789,12.517,2.292)
 for x in (-15.61,15.61):
  for y in (-8.11,8.11):gantry(a,x,y,42.774,12.749,2.79,7)
 for x in (-83.429,-50.126,-16.433,6.219):
  for y in (-49.771,-35.991):gantry(f,x,y,17.43,14.88,2.831,9)
 f.box('road:#c8c1b8',-38.423,-22.692,-.024,116.979,9.351,.073)
 for j in range(12):f.box('road:#afa99e',-91.34+j*9.648,-22.832,.043,.563,9.017,.018)
def materials_A(b,d):
 f=Frame(b,d['position'],A)
 matinnovation(f)
 p=[(-30.674,8.29),(-30.827,-7.563),(-24.677,-7.648),(-24.582,-12.938),(9.767,-13.271),(9.734,-9.631),(16.138,-9.731),(16.136,8.122)]
 slab(f,'wall:#d1d1c9',p,-.036,17.835,'#8a8583')
 for i,g,w in around(f,p):
  if i in [5,6] or w<3.717:continue
  g.box(F,0,-.191,17.689,w+.068,.736,.534)
  for j in range(4):
   z=j*4.392
   glazing(g,0,-.137,z+.908,w-.624,2.664,round(w/1.418),3,GL[j],F,.082)
   g.box(F,0,-.482,z+.572,w+.091,1.176,.318)
   g.box(W,0,-.431,z+3.54,w+.112,.897,.784)
  n=round(w/4.379)
  for j in range(n+1):
   x=(j/n-.5)*w
   g.box(F,x,-.644,.031,.587,1.562,17.913)
  if i==3:foyer(sub(g,-1.79,-.901),7.943,4.231,2.018,2,W)
 a=sub(f,16.06,3.239)
 # The upper canopy is open; do not close it with a solid disk.
 a.post(W,0,0,-.032,17.414,12.316,40)
 for i,g,w in arc(a,0,0,12.412,0,tau,36):
  for j in range(4):glazing(g,0,-.071,.823+j*4.348,w-.167,2.971,2,3,G,W)
 for j in range(5):
  z=j*4.343
  ring(a,0,0,11.789,13.371,0,tau,z-.082,.764,F,40)
  ring(a,0,0,12.071,13.572,0,tau,z+.681,.121,C,40)
 a.post('#828180',0,0,17.49,.344,12.637,40)
 ring(a,0,0,12.11,12.29,0,tau,17.823,.965,G,36)
 for j in range(12):
  ang=tau*(j+.037)/12
  x=13.051*cos(ang);y=13.051*sin(ang)
  a.post(W,x,y,.042,21.411,.596,16)
  a.post(F,x,y,19.873,1.787,.737,16)
  a.post(F,x,y,20.983,.491,.994,16)
  t=sub(a,0,0,ang)
  t.box(W,8.775,0,20.846,11.372,.587,.531)
  t.box(C,8.762,0,21.373,11.278,.65,.152)
 ring(a,0,0,3.062,3.791,0,tau,20.856,.673,W,40)
 ring(a,0,0,12.107,15.285,0,tau,21.264,.553,F,48)
 ring(a,0,0,12.232,15.512,0,tau,21.813,.231,'#646471',48)
 ring(a,0,0,14.955,15.594,0,tau,22.039,.223,F,48)
 skylight(f,-11.328,1.21,17.807,14.83,7.14,7)
def parisframe(b=None):return Frame(b,ORIG[126],A)
def tilted_letters(f,text,x,y,z,h,spacing):
 # Clockwise lettering reads down the corner panel from the car park.
 from buildings import glyph
 for j,ch in enumerate(text):
  t=glyph(ch)
  verts=[f.p(x+h*v,y,z-h*(u+j*spacing)) for face in t for u,v in face]
  if verts:f.b.put(F,verts,[(a,a+1,a+2) for a in range(0,len(verts),3)])

def sign_disk(g,x,y,z,r,m):
 v=[g.p(x+r*cos(tau*j/24),y,z+r*sin(tau*j/24)) for j in range(24)]
 g.b.put(m,v,[(0,i,i+1)for i in range(1,23)])
def paris_curbs():
 return [
  mk(parisframe(),(-29.536,55.477),1.534,1.874),
  mk(parisframe(),(-29.417,42.447),1.534,1.874),
  mk(parisframe(),(-29.422,48.468),1.733,4.078),
  mk(parisframe(),(-29.407,52.702),.326,1.717),
  mk(parisframe(),(-29.321,61.161),1.658,6.298),
  mk(parisframe(),(3.461,67.803),58.159,2.163),
  mk(parisframe(),(-34.686,38.166),5.033,2.416),
  mk(parisframe(),(-3.016,70.126),28.643,.412),
  mk(parisframe(),(-3.016,77.233),28.643,.412),
  mk(parisframe(),(10.329,73.694),1.774,7.079)]
def paris_land(f):
 # Surveyed parking court north of the Student Innovation Centre. The
 # north wall of Siyuan Hall is at y=40.55 in the frame of building 126.
 frame=sub(f,-3.201,-50.362)
 paved=[(-90.112,40.36),(-40.073,40.36),(-38.292,36.851),(-26.744,36.851),(-26.744,66.012),(-34.647,65.977),(-42.093,62.162),(-73.646,62.094),(-89.906,58.274)]
 slab(frame,'road:#767575',paved,-.029,.047)
 frame.box('road:#747477',1.344,73.754,-.048,69.194,17.73,.065)
 slab(frame,'road:#777677',[(-52.762,62.518),(-35.03,62.518),(-31.772,64.617),(-31.771,82.28),(-47.08,82.123),(-52.761,74.871)],-.022,.041)
 frame.box('road:#918d87',2.392,25.313,-.024,71.924,20.292,.043)
 # Parallel rows of white-edged perpendicular spaces with wheel strips.
 for y in (49.443,58.517):
  frame.box('road:#6c6769',-62.789,y,.018,41.38,5.11,.0075)
  for j in range(17):
   x=-83.157+2.544*j
   frame.box('road:#e5dbca',x,y,.0256,.088,5.09,.0055)
   if j<16:
    b=-1 if y<50 else 1
    frame.box('road:#c2b6a7',x+1.271,y-2.474*b,.0258,2.537,.086,.0056)
    for k in (-1,1):frame.box('#464748',x+1.275+k*.691,y+1.941*b,.03,.502,.124,.082)
 for j in range(11):
  x=-22.458+j*3.653
  frame.box('road:#e4d7bf',x,19.422,.02,.105,5.418,.005)
 for x in [-26.65,-20.854,19.949,25.595]:
  for y in [28.284,30.27]:
   frame.post('#77766f',x,y,.021,.19,.336,10)
   frame.post('leaf:#596e39',x,y,.204,.387,.297,9)
 plantbox(frame,-29.321,61.161,.021,1.658,6.298)
 plantbox(frame,3.461,67.803,.019,58.159,2.163)
 plantbox(frame,-34.686,38.166,.019,5.033,2.416)
 for x,y,rad in [(-29.536,55.477,.604),(-29.417,42.447,.644)]:
  frame.box('#b2afa3',x,y,.022,1.534,1.874,.187)
  frame.box('#705f46',x,y,.207,1.422,1.718,.04)
  for j in range(3):
   a=sub(frame,x,y,j*2*pi/3)
   a.b.put('#857464',[a.p(u+dx,v,z)for u,z in [(rad,.24),(.044,1.94)]for dx,v in [(-.036,-.036),(.036,-.036),(.036,.036),(-.036,.036)]],BOX)
  frame.post('#7696a7',x,y,.23,1.633,.149,10)
 for j in range(4):
  frame.box('road:#d4d3cf',-28.017-(j+.5)*.291,54.846,.019+(3-j)*.059,.298,2.817,.064)
 # Low curb turns across the sign-bearing corner.
 frame.box('#a29e8f',-28.829,61.915,.018,.286,6.622,.183)
 for v in [-1,1]:
  frame.post('#a32523',-29.376,52.702+v*.764,.016,.936,.053,8)
  frame.post(W,-29.376,52.702+v*.764,.801,.095,.054,8)
 frame.post('#b72b20',-29.441,52.702,.026,.784,.113,10)
 frame.post('#862824',-29.441,52.702,.805,.077,.142,10)
 # At-grade representation of the garage mouth. No underground lane.
 y=73.694
 frame.box('road:#888b88',-5.666,y,.017,32.054,6.842,.012)
 for j in range(29):
  frame.box('road:#747876',-17.825+j*.932,y,.029,.083,6.846,.008)
 for yy in [70.126,77.233]:
  frame.box('#a9aaa2',-3.016,yy,.017,28.643,.412,.518)
  frame.box('#cfcbc1',-3.016,yy,.529,28.729,.471,.083)
  for j in range(6):
   frame.box('#e9b753' if j%2==0 else '#424344',-17.314+j*.221,yy,.051,.225,.439,.518)
 frame.box('#515150',10.329,y,.018,1.774,7.079,1.202)
 frame.box(W,10.329,y,1.219,1.969,7.308,.179)
 face=sub(frame,9.417,y,-pi/2)
 face.panel('#29303d',0,-.044,.237,6.342,.977)
 face.box('#d7b747',0,-.107,.151,6.365,.065,.078)
 for x in [-2.273,0,2.273]:
  sign_disk(face,x,-.073,.769,.348,'#a02e2c');sign_disk(face,x,-.079,.769,.257,F)
 # Circular sign visible at the head of the ramp in the school photograph.
 fsign=sub(frame,-22.927,69.279,-pi/2)
 fsign.post(M,0,0,.021,3.527,.048,9)
 for z in [2.364,3.137]:
  sign_disk(fsign,0,-.07,z,.357,'#ac342c');sign_disk(fsign,0,-.076,z,.267,F)
 fsign.label(D,'5',0,-.088,2.895,.488)
 fsign.panel(D,0,-.09,2.149,.048,.336)
 quad(fsign,'#ad322c',(-.217,-.093,2.551),(-.186,-.093,2.589),(.214,-.093,2.181),(.181,-.093,2.141))
def paris(b):
 f=sub(parisframe(b),3.201,50.362)
 # Red school building north of the existing white building, along 纬六路.
 brick='wall:#bb5039';frame='#393d40'
 f.box(brick,0,0,-.064,62.774,30.016,17.457)
 f.box('#c6c3b7',0,0,17.391,62.847,30.025,.193)
 # North, along the garage lane. Projecting charcoal surrounds.
 g=sub(sub(f,0,0,pi),0,-15.013)
 for j in range(1,4):g.box('#843b2f',0,-.021,j*4.314,62.73,.062,.061)
 for j in range(14):
  x=(j-6.5)*4.188
  for t in range(4):
   z=.574+t*4.208
   g.box(frame,x,-.154,z,3.043,.378,3.39)
   glazing(g,x,-.369,z+.137,2.816,3.148,3,2,GL[(j+t)%5],D,.074)
   g.box(frame,x,-.318,z-.003,3.013,.732,.136)
 # South, the long two-storey white fascia is wrapped around the west
 # corner. The lower window band and one bay of tall glass step back.
 g=sub(f,0,-15.018)
 for j in range(10):
  u=-28.394+j*3.971
  glazing(g,u,-.146,.424,2.244,3.193,2,3,N,D,.121)
 g.box('#344854',-10.313,-.288,4.166,42.07,.633,4.737)
 glazing(g,-10.313,-.661,4.386,41.441,4.236,31,3,N,D)
 g.box(F,0,-.764,8.741,62.893,1.639,9.106)
 for j in range(11):
  u=-27.587+j*4.295
  g.box('#282e37',u,-1.622,9.613,2.917,.18,7.538)
  glazing(g,u,-1.726,9.755,2.726,7.328,2,4,G,D,.106)
 g.box(F,25.171,-.591,.048,12.425,1.498,8.761)
 glazing(g,25.163,-1.623,1.255,5.993,15.82,4,9,N,D)
 glazing(g,15.023,-.258,.13,7.616,12.073,5,6,Q,D)
 foyer(sub(g,14.812,-.382),7.116,3.652,2.029,2,W)
 # The bilingual lettering faces west towards the car park.
 a=sub(f,-31.416,0,-pi/2)
 a.box(brick,-10.414,-.106,.016,9.253,.409,17.651)
 for j in range(4):
  a.box('#803c31',-10.3,-.314,4.345*j+.211,9.354,.067,.064)
  for k in range(8):a.panel('#ac4830',-10.324,-.323,4.354*j+.671+.437*k,9.213,.035)
 vert(a,'巴黎卓越工程师学院',-12.423,-.412,15.827,1.006,F)
 tilted_letters(a,"École d'Ingénieurs Paris SJTU",-10.943,-.413,16.633,.577,.654)
 glazing(a,3.832,-.092,6.139,19.391,11.083,15,8,'glass:#536f85',D,.09)
 a.box(W,5.249,-.734,8.119,16.668,1.314,9.628)
 glazing(a,2.251,-1.411,9.443,7.37,7.213,6,5,G,frame,.103)
 for m in (-1,1):a.box(F,5.248+m*8.19,-1.417,8.153,.287,.483,9.643)
 for z in (8.239,17.612):a.box(F,5.249,-1.401,z,16.696,.504,.241)
 for i in range(4):
  x=-4.392+i*4.352
  glazing(a,x,-.239,.202,2.739,4.485,2,3,N,frame,.116)
  for j in [-1,1]:a.box(D,x+j*1.384,-.25,.137,.124,.639,4.687)
 g=sub(f,31.417,0,pi/2)
 for j in range(4):glazing(g,0,-.066,.896+4.279*j,17.484,2.963,12,2,GL[j],D)
 # Two rows of four green areas separated by pale raised walkways.
 for y in [-5.649,5.031]:
  for j in range(4):
   x=(j-1.5)*8.034
   f.box(W,x,y,17.584,7.613,8.651,.198)
   f.box('grass:#727744',x,y,17.762,7.085,8.206,.182)
 for x in [-23.423,23.423]:
  gantry(f,x,7.796,17.594,11.464,2.734,6)
  f.box(W,x,-3.437,17.586,9.363,12.635,1.373)
  f.box('#b4b3ad',x,-3.437,18.951,9.113,12.238,.108)
 paris_land(f)
def materials(b,d,k):
 if k==227:return materials_A(b,d)
 if k==164:return paris(b)
 cool='wall:#d5d5cd';pale='wall:#dbd9d2'
 h,n,style,roof={
 107:(12.894,3,(pale,4.374,.79,.156,GL,F,None,W),'#8b8785'),
 108:(15.896,4,(pale,3.881,.73,.186,G,W,None,W),'#57575c'),
 120:(11.889,3,(cool,3.567,.682,.192,Q,W,None,None),'#8d8d86'),
 126:(15.849,4,(pale,4.288,.881,.161,GL,F,None,F),'#939490'),
 127:(12.992,3,(pale,4.615,.677,.208,G,B,None,None),'#8c8d89'),
 224:(12.631,3,(pale,4.143,.741,.171,GL,C,None,W),'#737076'),
 225:(13.154,3,(cool,3.784,.717,.211,GL,C,None,W),'#626064'),
 226:(14.871,4,(pale,3.556,.758,.239,Q,W,None,None),'#646368'),
 228:(15.712,4,(cool,3.621,.804,.193,Q,W,W,W),'#68666b'),
 229:(12.388,3,(cool,4.206,.732,.174,GL,W,None,W),'#67666b'),
 230:(9.481,2,(pale,4.667,.826,.148,Q,M,None,C),'#6f6a6c'),
 }[k]
 f=facade(b,d,h,n,style,roof)
 if k==107:
  gabled(f,0,-1.254,h+.145,60.338,19.893,1.787,'#636067')
  for y in (-13.17,11.857):skylight(f,.116,y,h,46.334,3.119,25)
  g=sub(f,-30.263,0,-pi/2)
  g.box(W,0,-.756,3.663,11.879,2.517,.435)
  for s in [-1,1]:g.box(W,s*4.779,-1.75,0,.409,.446,3.886)
 elif k==108:
  for y in [3.242,17.663]:
   for j in range(19):f.post(M,-25.561+j*4.014,y,h,1.548,.208,7)
  gabled(sub(f,-17.834,-10.119,pi/2),0,0,h+.089,54.177,24.497,.993,'#64616b')
  f.box(W,15.434,11.556,h,8.05,16.253,2.331)
  glazing(f,26.623,-.775,.42,5.349,h-.839,4,10,G,W)
 elif k==120:
  a=sub(f,-11.042,21.677)
  gabled(a,0,0,h+.172,64.419,16.566,1.109,'#6b696e',5.87)
  for x in [0.711,-18.315,22.199]:
   a.box(W,x,1.82,h+.857,5.728,5.927,1.125)
  for i,g,w in seq(b,d):
   if i in (1,27):
    for j in range(1,round(w/3.567)):
     g.box(W,(j/round(w/3.567)-.5)*w,-.167,.013,.437,.626,h-.076)
   if i in (12,19,25):
    for j in range(1,round(w/2.515)):
     g.box(W,(j/round(w/2.515)-.5)*w,-.167,1.195,.566,.582,9.681)
 elif k==126:
  for i,g,w in seq(b,d):
   if i==0:
    g.box(O,0,-.328,3.804,w,.673,.407)
    g.box(W,0,-.479,3.783,w,1.057,.167)
    g.box(W,0,-.261,14.942,w,.603,.677)
    foyer(sub(g,-2.146,-.334),6.821,3.638,.678,1,W)
    for x in [-13.427,9.769]:plantbox(g,x,-.724,.033,9.093,.678)
   if i==9:g.box(R,1.683,-.248,.023,3.26,.56,15.638)
  f.box(W,-6.856,.512,h,7.655,10.394,1.492)
  skylight(f,19.743,5.412,h,9.449,6.676,4)
 elif k==127:
  gabled(f,-1.314,-1.94,h+.121,28.214,21.482,2.293,'#747379',7.938)
  skylight(f,15.341,11.63,h,13.736,5.032,9)
  g=sub(f,-1.998,-17.194)
  foyer(g,7.356,4.179,3.913,3,W,False)
  for x in [-3.721,3.721]:g.box(W,x,-2.964,.014,.428,.446,4.26)
 elif k==224:
  gabled(f,0,-1.145,h+.074,59.511,13.202,1.237,'#80817e')
  skylight(f,-3.75,7.39,h,37.326,3.892,16)
  g=sub(f,-30.375,-.314,-pi/2)
  for x in [-6.183,6.183]:
   g.box(C,x,-.254,.138,4.08,.566,4.237)
   for j in range(16):g.panel(M,x,-.572,.209+j*.233,3.944,.046)
 elif k==225:
  for x in [-15.669,11.771]:skylight(f,x,-5.288,h,13.941,10.813,8)
  f.box(W,-5.942,11.497,h,8.815,7.962,2.063)
  g=seq(b,d)[1][1]
  glazing(g,0,-.371,1.102,6.031,10.883,5,6,Q,W)
  g.box(W,0,-.599,11.983,6.27,1.327,.477)
 elif k==226:
  for x in (-11.036,11.135):f.box(W,x,3.716,h,8.216,6.178,1.993)
  skylight(f,2.663,-3.778,h,31.389,4.282,13)
  for s in (-1,1):
   g=sub(f,24.191*s,0,s*pi/2)
   g.box(W,0,-.673,0,3.373,1.477,h)
   for j in range(4):glazing(g,0,-1.435,1.116+j*3.642,2.047,2.178,2,2,G,M)
 elif k==228:
  f.box(W,-9.397,3.036,h,7.642,7.293,2.066)
  f.box(W,22.939,2.635,h,7.57,8.695,1.828)
  for s in (-1,1):
   g=sub(f,s*27.84,0,s*pi/2)
   g.box(W,.01,-.409,0,5.569,1.021,h+.563)
   glazing(g,.01,-.997,.252,4.147,h-.647,3,9,G,W)
   if s<0:foyer(sub(g,0,-1.104),4.783,3.271,1.839,1)
 elif k==229:
  gabled(f,-.017,1.541,h+.217,54.167,20.923,1.625,'#646568')
  f.box(W,-16.812,-10.776,h,9.927,7.139,1.318)
  glazing(f,17.183,-9.218,.677,5.632,11.286,4,7,G,M)
 elif k==230:
  for y in (-14.077,9.716):
   a=sub(f,-2.007,y)
   gabled(a,0,0,h+.073,44.793,11.476,1.003,'#626269')
   for j in [-1,1]:skylight(a,j*10.929,-.482,h+.97,16.186,3.571,7)
  a=sub(f,13.811,2.111,pi/2)
  gabled(a,0,0,h+.088,39.762,11.581,1.771,'#696971')

# e+ 咖啡餐厅. The central, east-facing glass front is in the alley between
# blocks 2 and 3. The scale of the frames is set by the glazed entrance.
def coffeeframe(b=None):return sub(Frame(b,ORIG[85],.46),11.43,-.475,pi/2)
def cafe(b,d):
 f=coffeeframe(b)
 p=orient(Polygon(d['points']),1)
 shell(b,p,'wall:#9d4b38',3.618,-.062,'#676465')
 for i,g,w in seq(b,d):
  if i not in [9,10,11,12] and w>3.04:
   glazing(g,0,-.098,.429,w-.548,2.582,max(2,round(w/1.22)),2,Q,D)
  edgecap(g,w,3.549,W)
 f.box('#373733',0,.931,.032,14.871,2.131,3.564)
 f.box(W,0,.61,3.523,15.122,2.081,.435)
 f.box(W,-3.467,7.824,3.693,7.113,16.382,4.284)
 f.box('#7c7b75',-3.467,7.818,7.962,7.177,16.564,.124)
 f.box('#313537',-3.467,-.453,4.023,6.331,.413,3.297)
 glazing(f,-3.467,-.725,4.109,6.122,3.219,5,1,'glass:#56717b',D,.075)
 for x in [-6.936,.033]:
  a=sub(f,x,7.616,pi/2 if x>0 else -pi/2)
  glazing(a,0,-.201,4.128,14.984,3.311,11,1,G,D)
 for z in [3.473,7.428]:
  f.box(W,-3.453,-.477,z,7.347,.884,.528)
 for x in [-6.884,-.023]:f.box(W,x,-.41,3.591,.464,.912,4.221)
 # Black service window and a narrow standing entrance under two distinct fascias.
 f.box('#312d2a',-3.245,-.206,.09,6.516,.389,3.415)
 glazing(f,-3.269,-.434,.437,6.007,2.876,5,1,'glass:#4c6667','#31302e',.067)
 f.box('#282828',-3.277,-.512,2.277,6.088,.061,.062)
 for j,txt in enumerate(['Coffee','To go']):f.label('#ece5df',txt,-.783,-.592,2.626-.211*j,.175,.798)
 f.box('#523c30',-6.941,-.321,.024,1.592,.819,3.385)
 f.label('#d7ccc0','e+咖啡餐厅',-6.914,-.741,2.965,.208,1.082)
 f.box('#3f3935',1.517,-.355,2.972,2.937,.486,.558)
 f.label('#ebb6b3','e+咖啡餐厅',1.498,-.639,3.082,.361,1.102)
 glazing(f,1.547,-.339,.281,2.803,2.729,2,1,'glass:#465755','#262728')
 for x in [1.48,1.644]:f.box('#c6b7a1',x,-.439,.871,.039,.066,.697)
 for j in range(2):
  g=sub(f,4.151+2.246*j,-.445-.467*j,-.206)
  g.box('#333032',0,.082,.029,2.359,.234,3.51)
  glazing(g,0,-.112,.165,2.311,3.219,2,1,'glass:#35494f','#303131')
  g.box(W,0,-.133,3.486,2.381,.632,.469)
 # The terrace is a low strip of artificial turf. The street beyond is pink
 # square brick, and the change of level runs behind the coloured chairs.
 f.box(W,1.502,-.714,.057,2.92,1.043,.204)
 f.box('road:#b77e6b',0,-11.811,-.019,16.631,24.741,.086)
 for j in range(43):
  y=-5.328-.438*j
  f.box('road:#9d7063',0,y,.067,16.625,.021,.0075)
 for j in range(39):f.box('road:#9f7365',(j-19)*.436,-14.721,.067, .019,18.861,.006)
 f.box('grass:#668447',0,-2.834,.07,14.799,4.963,.046)
 f.box('grass:#658441',0,-1.635,.116,14.798,2.568,.094)
 f.box('#536432',0,-2.899,.116,14.798,.043,.082)
 for j in range(10):f.box('leaf:#4e692f',(.5+j-5)*1.384,-3.969,.116,.016,1.983,.004)
 for x,y,w in [(-3.347,-.914,5.961),(5.126,-1.657,3.671)]:
  a=sub(f,x,y,-.183 if x>0 else 0)
  a.box('#50473a',0,0,.204,w,.501,.195)
  a.box('leaf:#3f562d',0,0,.387,w+.03,.498,.322)
  for i in range(round(w/.327)):
   a.post('leaf:#415f32' if i%3 else 'leaf:#4d632e',-w/2+.121+.325*i,-.097,.477,.21+.085*cos(i*2.31),.231,7)
 # Freestanding menu panel at the left edge of the entrance.
 f.box('#362e2c',.338,-1.558,.211,.538,.256,1.021)
 f.box('#bfae9c',.338,-1.558,1.095,.611,.331,.193)
 f.panel('#d6cbbd',.338,-1.716,.247,.485,.863)
 f.panel('#49352f',.338,-1.729,.393,.428,.612)
 for j in range(4):f.panel('#a5866a',.338,-1.749,.465+j*.111,.368,.032)
 f.panel('#a05b4e',.338,-1.733,.273,.424,.098)
 # A dark half-open door leaf projects in front of the glazing.
 a=sub(f,2.736,-.752,.836)
 a.box('#332d2f',0,.017,.247,.92,.075,2.631)
 glazing(a,0,-.065,.321,.836,2.378,1,1,'glass:#3a4d4d','#303336')
 a.box('#a3917c',-.354,-.139,.975,.029,.049,.648)
 def seat(x,y,a,c):
  g=sub(f,x,y,a)
  g.box(c,0,0,.507,.44,.441,.063)
  g.box(c,0,.219,.827,.416,.044,.126)
  for s in (-1,1):
   g.box(c,s*.174,.206,.536,.053,.059,.343)
   sub(g,s*.213,.193,-s*.246).box(c,0,-.051,.816,.063,.116,.147)
   for t in [-1,1]:
    g.b.put(c,[g.p(s*dx+u,t*dx+v,z) for dx,z in [(.224,.116),(.164,.521)] for u,v in [(-.017,-.017),(.017,-.017),(.017,.017),(-.017,.017)]],BOX)
 for i,(x,y) in enumerate([(-5.923,-4.14),(-1.81,-4.106),(5.462,-3.798)]):
  f.post('#c7c6bb',x,y,.143,.651,.043,8)
  f.post('#d9d8ce',x,y,.785,.071,.387,20)
  f.post('#bbb8ab',x,y,.117,.041,.24,16)
  f.post('#cdccc6',x,y,.156,.044,.149,13)
  for j in range(3):
   t=j*tau/3+.158*i+.302
   seat(x+.686*cos(t),y+.645*sin(t),t-pi/2,['#58a48c','#bd6b3d','#d585a2','#61915f'][(i*2+j)%4])
 # Closed cream parasol and the small group of pots along the outer curb.
 f.post('#7a7168',-3.725,-3.789,.117,2.743,.043,8)
 f.post('#c7b298',-3.725,-3.789,.946,1.631,.165,11)
 f.post('#a7a8a6',-3.725,-3.789,.119,.298,.213,12)
 for j in range(14):
  t=tau*j/14;u=t+tau/14
  quad(f,'#d8cdad' if j%2 else '#b5a481',(-3.725+.187*cos(t),-3.789+.187*sin(t),1.082),(-3.725+.187*cos(u),-3.789+.187*sin(u),1.082),(-3.725+.039*cos(u),-3.789+.039*sin(u),2.886),(-3.725+.039*cos(t),-3.789+.039*sin(t),2.886))
 f.post('#e2d4b2',-3.725,-3.789,2.862,.095,.037,8)
 def pot(x,y,z,r,h,c):
  a=sub(f,x,y)
  a.post(c,0,0,z,h,r,11);a.post(c,0,0,z+.854*h,.176*h,r+.021,11)
  a.post('#524636',0,0,z+h,.025,r-.024,10)
  for j in range(11):
   t=tau*j/11
   u=sub(a,0,0,t)
   p=h+z
   q=(1.351+.491*sin(3.8*j))*r
   b=(1.439+.744*cos(7.1*j))*r
   quad(u,['leaf:#657638','leaf:#687e46','leaf:#485927'][j%3],(.02,0,p),(.63*q,-.049,p+.76*b),(q,0,p+b),(.46*q,.054,p+.839*b))
 for j in range(5):f.box('#997555',-4.483+j*.189,-5.072,.117,.183,.323,.203+.027*sin(j))
 for x,r,h,c in [(-3.548,.187,.489,M),(-3.05,.189,.148,T),(-2.654,.113,.196,W),(-2.244,.22,.234,F),(-1.711,.148,.286,W),(-1.389,.127,.173,M),(-1.095,.121,.164,D)]:
  pot(x,-5.138,.116,r,h,c)
 for i in range(3):pot(3.788+.269*i,-1.966-.23*i,.208,.141,.186,'#927463')
def ee_arcade(g,w,i):
 # Arcades have stone balustrades on two floors and uninterrupted glazing
 # above. The ground arcade is genuinely cut back from the upper facade.
 outer=i>=13
 c='#d5c7b0';w2='#d9cfbd';beam='#cabeaa'
 count=max(1,round(w/6.478));s=w/count
 for j in range(count):
  x=(j+.5-count*.5)*s
  g.post(beam,x,1.135,-.05,4.249,.712,16)
  g.post(c,x,1.135,3.953,.384,.893,16)
  g.post(c,x,1.135,.066,.157,.868,16)
  for a in range(1,5):
   if a in (1,2) and outer:
    g.panel('#363434',x,-.086,a*3.36+1.384,s+.043,3.076)
    g.box(c,x,-.444,a*3.36+.887,s+.069,.967,1.493)
    g.box(beam,x-.5*s,-.393,a*3.36+1.018,1.697,.959,3.478)
    g.box(beam,x,-.413,a*3.36+1.018,.462,.968,3.478)
    if a==1:g.box(w2,x,-.217,3.927,s+.094,1.487,.734)
   else:
    z=a*4.1+.388 if not outer else 11.724+(a-3)*4.228
    glazing(g,x,-.106,z,s-.514,3.714 if outer else 3.284,4,2,Q,D)
    g.box(c,x,-.29,z-.623,s+.112,.624,.759)
    g.box(w2,x,-.609,z+2.292,s+.092,1.084,.161)
    g.box(w2,x,-.597,z+3.061,s+.113,.973,.142)
  g.box(w2,x-.5*s,-.399,10.676 if outer else 4.187,.719,1.021,10.009 if outer else 16.496)
  if outer:
   g.box(Y,x,-.724,4.047,s+.179,1.586,.521)
   g.box(W,x,-.513,19.766,s+.264,.711,.729)
   g.box(W,x-.5*s,-.744,11.049,.759,1.131,9.511)
   g.box(D,x,-.427,16.537,s-.242,.13,.13)
 g.box(w2,0,-.764,20.245,w+.219,2.311,.433)
 if outer:g.box(W,0,-1.931,20.245,w+.721,.314,.557)
def ee_square(b,d):
 import shapely as sh
 p=lower(d)[0]
 for i,g,w in around(Frame(b,(0,0),0),list(orient(p,1).exterior.coords)[:-1]):
  if w>5:
   g.box(R,0,-.07,.046,w,.196,4.062)
   glazing(g,0,-.218,.342,w-.324,3.329,max(2,round(w/1.33)),2,N,M)
 # Follow the ground-facing edge with connected concentric stone bands.
 q=LineString(d['points'][14:23])
 def path(offset):
  return q.parallel_offset(offset,'right',join_style=2)
 def ribbon(start,end,z,c):
  a=list(path(start).coords);t=list(path(end).coords)
  g=Polygon([*a,*reversed(t)]).buffer(0)
  for poly in sh.get_parts(g):
   vs=[(x,y,z) for tri in tess(poly) for x,y in tri]
   b.put(c,vs,[(i,i+1,i+2) for i in range(0,len(vs),3)])
 ribbon(0,20.377,.053,'road:#b58b78')
 ribbon(0,6.372,.059,'road:#c2b6a1')
 for j in range(4):ribbon(4.866+j*.482,4.97+j*.482,.067,'road:#867e72')
 for j in range(2):ribbon(9.326+j*6.731,9.772+j*6.731,.072,'road:#cbb9ad')
 for i in range(1,22):
  p=q.interpolate(q.length*i/22)
  near=q.interpolate(q.length*i/22+.162)
  a=atan2(near.y-p.y,near.x-p.x)
  g=Frame(b,(p.x,p.y),a)
  g.box('road:#c4afa4',0,-13.112,.071,.074,13.458,.006)

def adjust(poses):
 # Preserve actual tree rows beside the courts. Only suppress old procedural
 # instances that land in a new volume, open forecourt or paved path.
 import shapely as sh
 import numpy as np
 front=sub(ship(),-21.82,-4.587,-pi/2)
 parcels=matframes(parisframe227())+[
  mk(parisframe(),(3.201,50.362),63.218,30.816),
  mk(parisframe(),(-60.183,50.782),60.409,20.889),
  mk(parisframe(),(-42.577,72.095),20.188,19.144),
  mk(parisframe(),(-1.567,73.176),69.864,16.421),
  mk(parisframe(),(1.775,24.651),69.918,20.918),
  mk(at(227),(-42.9,-22.337),118.03,8.029),
  mk(mechplane(),(.794,-16.235),17.813,10.421),
  mk(at(66),(-6.711,-29.855),28.385,11.081),
  mk(at(66),(-18.724,-38.749),7.19,8.865),
  mk(Frame(None,ORIG[268],A-.015),(-69.723,7.805),23.244,10.932),
  mk(Frame(None,ORIG[268],A-.015),(-37.98,-51.26),10.84,7.886),
  mk(lab(),(0,-47),9.271,111.713),
  mk(lab(),(0,-12),20.72,32),
  mk(lab(),(0,-24),17.12,6),
  mk(lab(),(33,-40),12,10),
  mk(software_hall(),(0,-23),15,22),
  mk(lab(),(0,-83.48),28.514,12.907),
  mk(lab(),(0,-94.289),19.527,15.381),
  mk(ee(),(0,29.99),26.174,52.132),
  mk(ee(),(0,66.118),14.252,39.603),
  mk(coffeeframe(),(0,-5.729),15.714,12.914),
  mk(front,(0,-7.438),32.199,68.904),
  mk(front,(0,-48.248),15.223,37.813),
  mk(mechplane(),(.228,3.128),39.791,26.169),
  mk(mechplane(),(.657,-37.811),23.941,23.962),
  mk(at(57),(38.457,-34.612),28.077,35.617),
  mk(at(57),(-9.38,-55.833),15.014,25.705),
  mk(at(66),(12.46,-26.055),10.73,6.254),
  mk(Frame(None,ORIG[268],A-.015),(-42.551,.439),27.299,41.776),
 ]
 p=sh.union_all([Polygon(q) for q in parcels+obstacles()]);sh.prepare(p)
 for k,items in poses.items():
  if not len(items) or not k.startswith(('tree','shrub','lamp','planter','bike','ebike','roadbike','scooter','vending','sign','fallen','notice','bench','shelter','bin')):continue
  x,y=np.asarray([t[:2] for t in items]).T
  mask=sh.contains_xy(p,x,y)
  items[:]=[v for v,inside in zip(items,mask) if not inside]

 # Two supported saplings, compact bike parking and the clipped hedge
 # visible in the school's west-corner shot and panorama.
 f=parisframe()
 def put(k,x,y,z,theta,scale):
  if k in poses:
   pose=(*f.p(x,y,z),theta,scale)
   if not any(abs(a[0]-pose[0])<.12 and abs(a[1]-pose[1])<.12 for a in poses[k]):poses[k].append(pose)
 put('tree_plane_0',-29.536,55.477,.225,2.81,.504)
 put('tree_plane_1',-29.417,42.447,.225,1.29,.501)
 for j in range(6):
  put('bike',-29.266,46.779+j*.679,.027,A+.088*sin(j*2),.89)
 for j in range(4):
  put('shrub',-29.317,59.115+1.389*j,.162,.486*j,.911)

 import meisland12
 meisland12.adjust(poses)

def _keyed(m):return {K[i]:v for i,v in m.items()}
NAMES=_keyed({
 88:'现代农业工程训练中心（生物实验楼）',
 58:'智能大楼',63:'先进制造楼（机动 B 楼）',64:'汽车楼（机动 D 楼）',65:'能源动力楼（机动 C 楼）',
 67:'生命科学技术学院（生物药学楼群 1 至 4 号楼）',68:'生物药学楼群 6、7 号楼（原药学院）',70:'船建 C 楼（海洋深水试验池）',
 71:'能源研究院（曾宪梓楼）',72:'综合实验楼 · 西翼',73:'综合实验楼 · 中翼',74:'综合实验楼 · 东翼',
 76:'电群 4 号楼',77:'电群 1 号楼',78:'电群 2 号楼',79:'电子信息与电气工程学院 · 弧廊',80:'电群 4 号楼 · 西翼',81:'电群 4 号楼 · 东翼',
 82:'电群 5 号楼',83:'电群 3 号楼',84:'电群 1 号楼侧楼',85:'电群 2、3 号楼间 · e+ 咖啡餐厅',86:'电群 3 号楼侧楼',
 87:'农业与生物学院（陆伯勋食品研究中心）',108:'材料 D 楼',120:'化学化工学院 B 楼及东侧连体',126:'巴黎卓越工程师学院南侧配楼',
 127:'建工楼',164:'巴黎卓越工程师学院',199:'船模拖曳水池',225:'材料 E 楼',226:'材料 F 楼',227:'材料学院 A 楼（徐祖耀楼）及材料创新大楼',
 228:'材料 B 楼',229:'材料 H 楼',230:'材料 C 楼',259:'理科群楼 · 中轴拱门与连廊',269:'海洋科学大楼（海洋学院、药学院）',
 270:'机械与动力工程学院 · A 楼弧形主楼',271:'机械与动力工程学院 · A 楼前厅',272:'机械与动力工程学院 · A 楼侧翼',
})
LEVELS=_keyed({
 57:5,58:4,59:4,60:4,61:3,62:5,63:4,64:4,65:4,66:4,67:4,68:4,69:8,70:3,71:4,72:4,73:4,74:5,75:4,
 76:4,77:6,78:6,79:5,80:3,81:3,82:5,83:6,84:2,85:2,86:2,87:5,88:1,107:3,108:4,120:3,126:4,127:3,
 164:4,199:1,224:3,225:3,226:4,227:10,228:4,229:3,230:2,238:4,257:7,258:7,259:2,260:5,261:5,262:5,263:5,
 268:9,269:5,270:8,271:4,272:4,
})
NOTES=_keyed({
 57:'研究院公布地上五层、建筑高度 23.8 米，南侧按校图实拍区分两组深白框和东偏玻璃门厅。',
 58:'基建处公示地上四层，按校方效果图表现通长陶色遮阳和浅色底层，局部参照建设期屋面。',
 59:'校图照片可见深色玻璃楼梯塔和浅石材窗框，东西两翼按底图转折，塔楼位置为估算。',
 60:'校图航拍可见浅色南翼和弧形北翼，北面窗带按翼楼弧度估排。',
 61:'按微电子学院西北角独立圆形轮廓重建深色圆顶与环窗，窗数为估算。',
 62:'按校图航拍将入口、曲面幕墙和圆形采光顶对齐东南转角，西端为独立多边形厅。',
 63:'校图标为先进制造楼，院区照片可见 B 字标和玻璃转角，斜向两翼保留独立屋面。',
 64:'校图标明汽车楼为 D 楼，按航拍重建两排错位长翼和东端连体，入口尺度为估算。',
 65:'按校图和机动学院合照保留 C 字红砖端墙，院名石与棕榈位置按照片估计。',
 66:'校图照片中的凹弧玻璃、三道横遮阳和上挑格架沿道路展开，分格按弧长估算。',
 67:'按校图和思源交境还原弧形红砖外廊与横向翼楼，南端白框窗和挑檐取自学院实拍。',
 68:'校图仍显示原药学院的两排实验楼和连接廊，药学院新址另在海洋科学大楼。',
 69:'北翼四层高的竖款、英文西门门楣和双柱按校图与思源交境校正，雕塑对照交大新闻网和船建学院照片重建。',
 70:'校图标为船建 C 楼，深水试验池上方的浅色拱顶按航拍估计起拱高度。',
 71:'按校图定位曾宪梓楼的斜轴和错位端墙，屋顶分区参考方块交大，立面为估算。',
 72:'校图显示综合实验楼西翼与六餐相邻，按西侧长条轮廓排窗，两处连廊均保留架空。',
 73:'按校图重建斜轴中翼及通向两侧的四条连廊，连廊宽度与离地高度为估算。',
 74:'按综合实验楼东翼底图保留西侧圆角和北伸门厅，窗带与圆角玻璃为推定。',
 75:'按校图保留五号楼南面独立体量，屋面采光和外墙开间为估算。',
 76:'方块交大与校图均可见半圆内院，按思源交境加入红砖铺地、蓝色圆徽和入口玻璃雨棚。',
 77:'按航拍保留最北长翼、尽端圆窗塔及中段竖向玻璃，背面窗距为估算。',
 78:'校图可见二号楼南侧蓝灰屋面板和西端弧窗，按航拍分别处理外廊和院侧立面。',
 79:'按校图实拍区分底层圆柱、镂空石栏与上层玻璃，弧廊外铺地沿墙线展开。',
 80:'思源交境显示四号楼西翼底层有通道，按轴线留空并保留顶层窄窗。',
 81:'按校图保留向北收窄的东翼及底层横穿口，开口宽度参照同院西翼估计。',
 82:'校图可见五号楼沿校园东南侧伸展，圆塔面向四号楼内院，东端立面按轮廓估排。',
 83:'按航拍重建三号楼斜向长翼，西端圆窗和屋顶设备带分开处理。',
 84:'按校图保留一、二号楼间的短连体与折角，贴院立面为估算。',
 85:'交大家园实拍可见 e+ 咖啡餐厅的白框上层、绿色踏步、门前彩椅与红方砖。桌距与盆栽位置估算。',
 86:'校图可见三号楼西南侧向道路折转的低翼，未见清晰入口近照。',
 87:'按校图保留三排教学实验翼楼，以学院照片的白窗带和斜撑玻璃为参照，主入口位置待核。',
 88:'校图与农生院东区示意图对照，温室东面为生物实验楼。红色坡顶旁接短翼，开窗与卷门估计。',
 107:'校图定位土木环境楼在电力设备楼北面，按航拍深色屋顶和长条采光带估建。',
 108:'校图标为材料 D 楼，L 形两翼沿院落展开，排窗与管井位置为推定。',
 120:'按校图保留化工 B 楼和东侧折翼，浅色外墙与竖框窗参考电工力学楼照片。',
 126:'校图和思源交境显示此处为巴黎学院以南的白楼，北面保留红色水平线脚。',
 127:'校图标为建工楼，保留折角平面和东北伸出部分，入口、屋面高度为估算。',
 164:'校图和思源交境可见红色端墙、白框玻璃、竖排中法院名及车位，校图航拍可见屋顶八块绿化。',
 199:'校方公布拖曳水池长 300 米，外壳另含西侧附属空间，深色低坡屋面沿河延伸。',
 224:'按校图保留电力设备楼东西长轴，西门和配套机房外观为估算。',
 225:'按校图将旧激光楼归入材料 E 楼，保留东侧削角，屋顶采光与窗数未实测。',
 226:'校图中材料 F 楼位于 A 楼正北，南北立面沿细长轮廓排窗，端部楼梯为推定。',
 227:'校图与方块交大可见徐祖耀楼白色圆廊，南面另按校方资料补入十层塔楼和四层裙楼。',
 228:'按校图保留徐祖耀楼西面独立长条楼，白色窗框参考同院现存立面。',
 229:'校图标为材料 H 楼，保留端头扩宽和东北折角，窗数与屋顶坡度为估算。',
 230:'校图标为材料 C 楼，按底图保留两排低翼和夹院，排架及屋面高度为推定。',
 238:'校图可见软件楼北侧独立窄翼，按原轮廓保留东斜端和深色平屋面。',
 257:'按校图实拍区分理科五号楼低层浅色基座、红色竖肋和两处高起的端部。',
 258:'按航拍重建理科六号楼的灰顶与双端竖肋，南面与五号楼隔着中轴通道相望。',
 259:'南侧五孔拱门与北侧双楼之间的架空连廊分开建模。连廊保留四根独立柱及两侧通路。',
 260:'四号楼靠草坪一侧补建液氮罐和围栏，外形、尺寸与位置为估计。按理科院落航拍保留东侧灰坡屋面和双端凸起，白边拱窗数量为估计。',
 261:'校图可见三号楼沿西侧布置，门厅朝院内，细部参照同组浅色基座与红砖墙。',
 262:'按航拍识别南排西侧一号楼，保留中央入口和两端屋面起伏，窗数未实测。',
 263:'按航拍保留南排东侧二号楼及中央拱门间隙，屋顶与白色窗套参照同组立面。',
 268:'久米设计竣工图确认地上九层，交错叠置三组楼体，陶色横遮阳与银色竖百叶交替。',
 269:'按基建处竣工航拍重建东川路一侧三段波浪露台，北面蓝白玻璃拼板参考药学院实拍。',
 270:'按思源交境重建转盘立体字、分瓣花带和西侧棕榈，中央冠幅按校图估算。',
 271:'思源交境可见 A 楼前方折面玻璃门厅与浅色立柱，入口台阶宽度按比例估计。',
 272:'按校图重建 A 楼北侧短翼和转角，实际 C 楼位于能源动力楼一侧。',
})

# Only façade views that can be matched to a model. Generic AED placeholders,
# room photos and design renders are not exterior evidence.
EVIDENCE=_keyed({
 57:[536,1005],59:[154],63:[149],65:[149],66:[1623],67:[159,10000618],
 69:[10000634,148],76:[10000573],78:[139],79:[150],87:[160,10000621],
 164:[171],227:[151],257:[10000556,155],258:[10000566,155],259:[155,517],
 269:[161],270:[149],
})
LINKS=_keyed({
 259:'https://mp.weixin.qq.com/s/ugi2Wlk7VruLNif2F470kw',
 85:'https://ourhome.sjtu.edu.cn/mmbiz_jpg/rUWnSHnVckoWmCx3nOxFCqy9lFGYicYykZKIX16Z9zfXjaBIokuWcYHm3320GWcw6wFuUUzdQ9jNh6q2afCw0fw/640?wx_fmt=jpeg',
 88:'https://www.agri.sjtu.edu.cn/storage/agri/web/cn/page/2025/02/d278c0bd683c640f330087e0b1211db1.jpg',
 227:'https://jjc.sjtu.edu.cn/__local/1/E1/FA/437FDD4560DD7260FE9121CEAFC_0D893A11_35209.png',
 268:'https://www.kumesekkei.co.jp/project/image/0575_mainvisual.jpg',
 269:'https://jjc.sjtu.edu.cn/__local/2/6D/99/7BCD3E76DE8D18E8782CF2977AA_3F9CD3DD_6CCA4.jpg',
})
