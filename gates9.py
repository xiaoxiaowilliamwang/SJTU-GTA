"""East gate and South gate. Local +y leads into the campus, +x runs to the viewer's right."""
from math import *
from buildings import Frame,BOX
from environment import Kit
from landmarks import _trimmed
from stone_lions import lion
import gateletters12
from hall8 import volume,sector,windows,frame
E0=(1301.51,636.25); EA=1.93
S0=(1031.991,-46.524); SA=.346
E=Frame(None,E0,EA).p
S=Frame(None,S0,SA).p
WHITE='#e1ddd4';LIME='#cfc8ba';STONE='#b4ada1';DARK='#383b3b';GOLD='#d5a244'
JADE='#245456';BLUE='#215577';RED='#87352b';PAINT='#962c26'
def ball(f,m,x,y,z,a,c,h,n=10):
 v=[f.p(x+a*cos(t)*cos(q),y+c*cos(t)*sin(q),z+h*sin(t)) for t in (-1.51,-.76,0,.76,1.51) for q in (tau*i/n for i in range(n))]
 f.b.put(m,v,[(i+j*n,(i+1)%n+j*n,(i+1)%n+(j+1)*n,i+(j+1)*n) for i in range(n) for j in range(4)])
def trim(f,m,A,B,r,n=6):
 g=Kit();g.rod(m,f.p(*A),f.p(*B),r,n=n)
 for c,v,fs in g.parts():f.b.put(c,v,fs)
def postlamp(f,x,y,h):
 for z,r,d in [(0,.35,.15),(.15,.28,.13),(.28,.23,.96),(1.24,.29,.16),(1.4,.325,.18)]:f.box(WHITE,x,y,z,r*2,r*2,d)
 for z,r,d in [(1.58,.19,.19),(1.77,.14,.21),(1.98,.093,h-1.98),(h,.15,.16)]:f.post(DARK,x,y,z,d,r)
 if h>4:
  f.post('#cfcabd',x,y,1.58,.185,.308,16)
  f.post(WHITE,x,y,1.722,.156,.269,16)
  f.post('#303438',x,y,1.874,.19,.302,12)
  f.post('#3c4145',x,y,2.064,.14,.204,12)
  for j in range(4):
   g=frame(f,x,y,j*pi*.5)
   g.b.put('#c2baad',[g.p(xx,-.345,zz) for xx,zz in [(-.301,1.447),(0,.956),(.301,1.447)]],[(0,1,2)])
   for t in (-1,1):trim(g,'#e2dcd2',(t*.303,-.356,1.449),(0,-.356,.953),.027)
   for n in range(3):
    for k in range(3-n):
     ball(g,WHITE,(k-1+.5*n)*.131,-.359,1.368-n*.119,.058,.024,.045,7)
 g=Kit()
 for j in range(6):
  a=j*pi/3;u=(j+1)*pi/3
  def p(t,r,z):return f.p(x+cos(t)*r,y+sin(t)*r,h+z)
  g.add('#f2e7bf',[p(a,.144,.15),p(u,.144,.15),p(u,.261,.69),p(a,.261,.69)],[(0,1,2,3)])
  g.rod(DARK,p(a,.144,.15),p(a,.277,.69),.022)
  g.add(DARK,[p(a,.32,.69),p(u,.32,.69),p(a,0,.86)],[(0,1,2)])
 for c,v,fs in g.parts():f.b.put(c,v,fs)
 ball(f,DARK,x,y,h+.89,.072,.072,.108)
def palace_roof(f,w,d,e,crest,main=True):
 # Sweep the two long slopes outwards only below the gable, then close the hip ends.
 a=.59*w;cut=.48;lift=.89 if main else .44;scale=1 if main else .64
 def width(t):return a+(w-a)*max(0,(t-cut)/(1-cut))
 def pt(x,t,side):
  return x,t*d*side,e+(crest-e)*(1-t)**1.89+lift*(abs(x)/w)**9*(.52+.48*t)
 def face(m,q):f.b.put(m,[f.p(*p) for p in q],[(0,1,2,3)])
 for s in [-1,1]:
  for j in range(12):
   t=j/12;v=t+1/12
   for i in range(32):
    x=i/16-1;u=x+1/16
    q=[pt(x*width(t),t,s),pt(u*width(t),t,s),pt(u*width(v),v,s),pt(x*width(v),v,s)]
    face('#284f50' if i%3 else '#305a59',q if s>0 else q[::-1])
  N=64 if main else 21
  for i in range(-N,N+1):
   x=i*(w-.035)/N;start=0 if abs(x)<=a else cut+(1-cut)*(abs(x)-a)/(w-a)
   q=[pt(x,start+(1-start)*j/8,s) for j in range(9)]
   for p,u in zip(q,q[1:]):trim(f,'#3f6965' if i%3 else '#446f69',p,u,.053*scale,5)
   _,y,z=q[-1]
   trim(f,'#37625c',(x,y-s*.14,z),(x,y+s*.084,z-.019),.079*scale,7)
   trim(f,'#963525',(x,y-s*.046,z-.146*scale),(x*(1-.065*abs(x/w)**6),s*(d-1.95*scale),e-.45*scale),.066*scale,5)
   if main:trim(f,'#dfaf5c',(x,y,z-.146),(x,y+s*.015,z-.146),.041,5)
  for i in range(40):
   x=w*(i/20-1);u=x+w/20
   p=pt(x,1,s);q=pt(u,1,s)
   face(RED,[p,q,(u,q[1],q[2]-.22*scale),(x,p[1],p[2]-.22*scale)])
   face('#76342a',[(x,p[1],p[2]-.22*scale),(u,q[1],q[2]-.22*scale),(u*.821,0,e-.57*scale),(x*.821,0,e-.57*scale)])
  for side in [-1,1]:
   for j in range(7):
    t=cut+(1-cut)*j/7;u=t+(1-cut)/7
    p=pt(side*width(t),t,s);q=pt(side*width(u),u,s)
    face(JADE,[p,q,(q[0],0,q[2]-.04),(p[0],0,p[2]-.04)])
    trim(f,'#254b47',p,q,.128*scale)
    if main and j>=2:
     ball(f,'#344f49',p[0],p[1],p[2]+.168,.132,.104,.117,7)
     ball(f,'#344f49',p[0]+side*.067,p[1]+s*.034,p[2]+.289,.076,.071,.116,7)
     trim(f,'#344f49',(p[0]-.065*side,p[1],p[2]+.16),(p[0]-.163*side,p[1],p[2]+.282),.034)
   for i in range(16):
    t=i*cut/16;u=(i+1)*cut/16
    p=pt(side*a,t,s);q=pt(side*a,u,s)
    face('#694339',[p,q,(q[0],q[1],e+.32),(p[0],p[1],e+.32)])
    trim(f,'#41665b',p,q,.085*scale,6)
    r=i/16
    for k in range(5):
     t=cut+(1-cut)*k/5;u=t+(1-cut)/5
     p=pt(side*width(t),t,s);q=pt(side*width(u),u,s)
     trim(f,'#37605e',(p[0],p[1]*r,p[2]),(q[0],q[1]*r,q[2]),.043*scale,5)
  for j in range(3):
   ball(f,'#31574d',s*(a-.2+.14*j)*1,0,crest+scale*(.14+j*.233),.32*scale,.24*scale,.32*scale)
  trim(f,'#244e46',(s*(a+.1),0,crest+.34*scale),(s*(a+.37),0,crest+1.01*scale),.1*scale)
 f.box('#39615a',0,0,crest-.098,2*a+.32,.42*scale,.23*scale)
def _beam_field(f,x,width,upper):
 # The green / blue lozenges alternate by bay. The interior middle bay
 # has the same two fields as its neighbours, with no rear tablet.
 z=5.995 if upper else 5.556
 base=-5.838
 main=('#22568a' if upper else '#246653') if abs(x)<4.3 or abs(x)>7 else ('#286553' if upper else '#225789')
 f.box('#385469',x,base+.04,z-.184,width,.08,.368)
 for sign in (-1,1):
  f.box('#dfbd80',x,base-.004,z+.176*sign-.008,width,.012,.016)
 def octagon(cx,w,h,c,d):
  dx=min(.093,w*.25)
  f.b.put(c,[f.p(cx+u,base-d,z+v) for u,v in
    [(-w*.5,0),(-w*.5+dx,-h*.5),(w*.5-dx,-h*.5),(w*.5,0),(w*.5-dx,h*.5),(-w*.5+dx,h*.5)]],[(0,1,2,3,4,5)])
 w=width*.528
 for dw,h,c,d in [(.12,.342,'#d5b47c',.012),(.075,.297,'#dde0c7',.015),(0,.244,main,.019)]:
  octagon(x,w+dw,h,c,d)
 for k in (-1,1):
  u=x+k*width*.389
  for w0,h,c,d in [(.52,.326,'#e0c590',.011),(.469,.282,'#30546b',.014),(.242,.211,'#9e8965',.018),(.209,.177,'#346c6c',.021),(.057,.058,'#d9ba70',.024)]:
   f.b.put(c,[f.p(u+a,base-d,z+v) for a,v in ((-w0*.5,0),(0,-h*.5),(w0*.5,0),(0,h*.5))],[(0,1,2,3)])
  for j in (-1,1):
   ux=x+k*(width*.5-.085)
   f.b.put('#e5d5a4',[f.p(ux+off,base-.017,z+t) for off,t in
      ((-.069*k,0),(.007*k,.144*j),(.051*k,.144*j),(-.021*k,0))],[(0,1,2,3)])
def _inside_window(f,x):
 # Four lower timber leaves with a separate narrow band of upper lights.
 f.box('#872a24',x,-5.319,1.17,3.962,.065,4.092)
 for z,h in [(1.22,.147),(3.146,.144),(4.115,.15),(4.983,.182)]:
  f.box('#a1382e',x,-5.392,z,3.942,.102,h)
 for i in range(4):
  u=x+(i-1.5)*.902
  f.box('#6f2720',u,-5.378,1.554,.863,.064,1.522)
  f.box('#902d25',u,-5.424,1.623,.743,.036,1.366)
  f.panel('glass:#524748',u,-5.446,2.019,.632,.934)
  f.panel('glass:#4e4444',u,-5.373,3.413,.708,.598)
  for h,w,y in [(2.019,.638,-5.456),(3.413,.715,-5.392)]:
   H=.927 if h<3 else .596
   for j in (-1,0,1):
    f.box('#9f3c2d',u+j*w*.49,y,h,.031,.032,H)
    f.box('#9e3b2e',u,y-.003,h+(j+1)*H*.491,w,.031,.027)
 for j in (-2,-1,0,1,2):
  f.box('#962f27',x+j*.902,-5.435,1.371,.082,.086,2.872)
 f.box('#883026',x,-5.52,3.258,3.883,.441,.088)
 f.box('#b04b35',x,-5.731,3.225,3.918,.042,.091)
def painted(f,outer=True):
 # Blue-green beam bands, alternating diamond motifs and corbel stacks.
 f.box('#164254',0,-5.25,5.27,21.9,.52,1.58)
 for z,h,c in [(5.29,.16,RED),(5.53,.043,GOLD),(5.93,.19,'#23716a'),(6.12,.11,PAINT),(6.51,.16,JADE),(6.72,.18,RED)]:
  f.box(c,0,-5.64,z,22.06,.28,h)
 for i in range(-16,17):
  x=i*.667
  f.box('#197670',x,-5.79,6.18,.37,.69,.13)
  f.box(RED,x,-5.87,6.31,.51,.86,.17)
  f.box(BLUE,x,-5.98,6.48,.602,1.07,.14)
  f.box('#225950',x,-6.17,6.62,.283,1.64,.26)
  for s in [-1,1]:
   trim(f,'#d1ac71',(x,-6.334,6.3),(x+s*.308,-6.334,6.595),.023)
  f.box('#dda859',x,-7.01,6.721,.113,.06,.093)
  # Stepped painted corbels between the eave and the transverse beam.
  for sign in [-1,1]:
   trim(f,'#316465',(x,-6.775,6.51),(x+sign*.29,-6.775,6.81),.071)
   trim(f,'#be995a',(x,-6.859,6.51),(x+sign*.29,-6.859,6.81),.016)
  f.box('#aa3730',x,-6.827,6.427,.204,.097,.139)
  f.box('#285584',x,-6.87,6.355,.288,.063,.09)
  ball(f,'#c69654',x,-6.919,6.493,.049,.024,.049,8)
 for x,w in [(-8.93,3.907),(-4.615,3.875),(0,4.52),(4.615,3.875),(8.93,3.907)]:
  for upper in (False,True):_beam_field(f,x,w,upper)
 for side in [-1,1]:
  for x in [2.47*side,6.76*side]:
   f.box(RED,x,-5.09,4.34,.38,.89,1.93)
   for j in range(6):
    f.box([BLUE,JADE,RED,GOLD][j%4],x,-5.595,4.4+j*.167,.26+.06*j,.375,.13)
   ball(f,GOLD,x,-5.59,4.347,.071,.076,.141)
   for h,w,c in [(4.42,.352,JADE),(4.5,.382,GOLD),(4.55,.404,BLUE),(4.78,.401,GOLD),(4.83,.438,RED),(5.09,.491,GOLD),(5.15,.519,JADE)]:
    f.box(c,x,-5.82,h,w,.116,.043)
   for q in (4.66,4.96):
    f.b.put('#e8be6f',[f.p(x+u,-5.816,z+q) for u,z in [(-.102,0),(0,-.095),(.102,0),(0,.095)]],[(0,1,2,3)])
   for k in [-1,1]:
    f.box('#245765',x+k*.562,-5.58,4.949,.793,.426,.28)
    f.box('#953630',x+k*.562,-5.81,5.013,.728,.04,.132)
    f.box(GOLD,x+k*.56,-5.842,5.044,.64,.02,.034)
   for k in [-1,1]:
    trim(f,BLUE,(x,-5.61,4.81),(x+k*1.22,-5.61,5.32),.104)
    trim(f,'#68a68c',(x,-5.73,4.83),(x+k*1.17,-5.73,5.29),.038)
 if not outer:return
 for m,w,h,y in [(RED,3.72,1.32,-6.11),(GOLD,3.57,1.2,-6.26),('#272431',3.41,1.07,-6.34),(GOLD,3.27,.96,-6.391),('#161e29',3.18,.884,-6.423)]:
  f.box(m,0,y,5.98-h/2,w,.103,h)
 for side in (-1,1):
  f.box('#b67a36',side*1.115,-6.19,5.163,.319,.249,.165)
  f.panel('#8b3423',side*1.115,-6.318,5.197,.228,.086)
 gateletters12.east(f)
# The two parapets of the bridge carry lotus finials. Pond returns have low
# square caps. Corner piers are owned by one run only; the lamp is the pier.
def baluster(f,x,y,length,N,arch=False,cross=False):
 def h(t):return .092+(.13+.157*sin(t*pi) if arch else 0)
 def beam(ya,yb,za,zb,w,z,d,m):
  v=[f.p(x+u,y1,h1+z+a) for a in (0,d) for u,y1,h1 in ((-w/2,ya,za),(w/2,ya,za),(w/2,yb,zb),(-w/2,yb,zb))]
  f.b.put(m,v,BOX)
 for j in range(N+1):
  u=y+j*length/N;z=h(j/N)
  if j not in (0,N) or not (arch or cross):
   height=1.12 if arch else .775
   f.box(WHITE,x,u,z,.32,.32,height)
   f.box('#c9c6bd',x,u,z+height-.034,.35,.35,.078)
   for side in (-1,1):
    f.box('#bfbcb3',x+side*.161,u,z+.129,.017,.237,height-.211)
    f.box('#e6e2db',x+side*.172,u,z+.155,.012,.186,height-.265)
   if arch:
    levels=[(.13,1.16),(.166,1.19),(.165,1.25),(.119,1.288),(.173,1.35),(.166,1.443),(.113,1.518),(.008,1.646)]
    for k in range(16):
     a=k*pi/8;c=a+pi/8
     def pt(t,r,h):return f.p(x+cos(t)*r,u+sin(t)*r,z+h)
     d=.81 if k%2 else 1
     for (r,H),(R,K) in zip(levels,levels[1:]):
      f.b.put(WHITE,[pt(a,r*d,H),pt(c,r*(1.81-d),H),pt(c,R*(1.81-d),K),pt(a,R*d,K)],[(0,1,2,3)])
   else:
    f.box(WHITE,x,u,z+.818,.37,.37,.232)
    f.box('#eae6df',x,u,z+1.05,.344,.344,.039)
  if j==N:break
  v=u+length/N;Z=h((j+1)/N);k=(u+v)*.5;H=(z+Z)*.5
  y0=u+(.29 if j==0 and arch else .14)
  y1=v-(.29 if j==N-1 and arch else .14)
  dh=.36 if arch else .06
  for base,depth,width,m in [(0,.128,.37,LIME),(.117,dh+.082,.208,WHITE),(.186+dh,.064,.241,'#d0cabe'),(.456+dh,.063,.184,'#cbc6bc'),(.514+dh,.091,.229,WHITE)]:
   beam(y0,y1,z,Z,width,base,depth,m)
  # Relief panels below the openings and the carved scrolls above the spacers.
  if arch:
   for n in range(3):
    at=(n+.5)/3;mid=y0+(y1-y0)*at
    for side in (-1,1):
     for dx,dz,wd,m in [(.107,.185,.0,'#bfbaaf'),(.118,.211,.056,'#e4e0d8')]:
      f.box(m,x+side*dx,mid,z+(Z-z)*at+dz,.014,(y1-y0)/3-.046-wd,.282-wd)
  ball(f,WHITE,x,k,H+dh+.337,.092,.094,.121,8)
  for jj in (-1,1):
   for yy,zz in [(k+jj*.086,H),(y0+.071,z) if jj<0 else (y1-.071,Z)]:
    ball(f,WHITE,x,yy,zz+dh+.439,.094,.092,.083,7)
    for side in (-1,1):
     ball(f,'#cac4b9',x+side*.089,yy,zz+dh+.434,.011,.042,.043,6)
  if arch:beam(u,v,z-.233,Z-.233,.435,0,.241,'#a9a29a')
def bridge_base(f,s):
 # Curved edge walks with a continuous rise instead of stair steps.
 for i in range(22):
  d=[]
  for a in (0,1):
   for x,k in [(4.65,i),(5.951,i),(5.951,i+1),(4.65,i+1)]:
    d.append(f.p(s*x,-26.04+11.2*k/22,.065+a*(.113+.163*sin(k*pi/22))))
  f.b.put(['road:#beb8ac','road:#bab5a9','road:#c2bcaf'][i%3],d,BOX)
def wing(f):
 for a in (0,pi):
  g=frame(f,0,0,a)
  g.box('#304e56',0,-2.307,2.713,3.75,.32,.398)
  g.box('#1b6561',0,-2.5,2.819,3.78,.12,.076)
  g.box('#ab784b',0,-2.501,3.06,6.92,.12,.038)
  for u in [-2.83,2.83]:
   g.box('#d7cbbb',u,-2.158,2.765,2.05,.072,.137)
   for i in range(24):
    g.panel('#b97560',u,-2.158,.697+i*.086,2.044,.009)
  for t in (-1,1):
   trim(g,'#285762',(t*1.698,-2.36,2.413),(t*.701,-2.36,2.765),.101)
   trim(g,'#589488',(t*1.698,-2.476,2.41),(t*.701,-2.476,2.755),.027)
def wall_cap(f):
 # Tiled coping and stone foot return along the flank walls.
 f.box('#bcb5a8',0,0,.02,29.97,.526,.276)
 f.box('#315650',0,0,3.193,30.04,.128,.105)
 for side in (-1,1):
  f.b.put('#2b514f',[f.p(x,side*y,z) for x,y,z in [(-15,0,3.216),(15,0,3.216),(15,.489,3.018),(-15,.489,3.018)]],[(0,1,2,3)])
  for k in range(142):
   x=.211*(k-70.5)
   trim(f,'#42625f',(x,0,3.214),(x,side*.514,3.017),.046,6)
  for j in range(29):
   f.box('#ab6253',0,side*.233,.322+j*.086,29.886,.013,.009)
def courtyard(f):
 # East apron, paired pools, bridge and interior history wall.
 f.box('road:#bbb4a8',0,-20.83,-.094,99.9,30.12,.162)
 f.box('road:#c6c3bc',0,21.22,-.043,58.93,43.12,.102)
 for i in range(-24,25):
  f.box('road:#a39f97',i*2,-20.83,.069,.025,30.09,.003)
 for i in range(26):f.box('road:#aaa69f',0,-35+i*1.13,.069,99.84,.022,.004)
 for j in range(6):
  f.box('road:#aaa59e',0,4+j*7.4,.06,58.9,.33,.012)
 for s in [-1,1]:
  f.box('road:#a7a5a0',s*8.4,24,.063,.3,38,.011)
  for y in (14.4,25.1,35.8):
   f.post('#a09b92',s*8.4,y,.038,.235,1.02,18)
   f.post('leaf:#405532',s*8.4,y,.271,.6,.866,16)
  f.box('#968c7e',s*8.93,-20.42,.071,5.92,11.55,.208)
  f.box('water:#46625c',s*8.93,-20.42,.279,5.73,11.19,.028)
  baluster(f,s*6.04,-26.04,11.2,5,True)
  baluster(f,s*11.96,-26.04,11.2,6)
  for y in (-26.04,-14.84):baluster(frame(f,s*9,y,pi/2),0,-2.96,5.92,3,cross=True)
  for y in (-26.04,-14.84):postlamp(f,6.04*s,y,4.52)
  bridge_base(f,s)
  f.box('grass:#465a39',s*19.78,-20,.073,5.8,11.52,.166)
  for j in range(2):_trimmed(frame(f,19.78*s,-23.5+j*6.97,0),0,0,.31,2.08,1.89)
  f.box('road:#b6ab9c',s*24.71,20,.07,7.23,7.23,.15)
  for j in range(48):
   f.box('#c77961',s*11.112,0,1.19+j*.088,.026,10.48,.012)
  for i in range(54):
   f.box('road:#ada8a1',s*16.35,-34.79+i*.52,.071,29.12,.012,.003)
 # Back wall has a pitched tile cap. Incised text not legible at survey distance.
 f.box('#c5bbb0',26.84,21.3,0,.77,16.72,3.38)
 f.box('#94765b',26.41,21.3,.73,.128,15.45,2.12)
 f.box(JADE,26.84,21.3,3.35,1.43,17.5,.26)
 for j in range(96):f.box('#446860',26.83,12.99+j*.175,3.59,1.38,.07,.069)
 for k,z,w,h,m in [(0,.13,2.67,.52,STONE),(1,.65,2.2,1.49,'#a89888'),(2,2.14,2.37,.18,LIME)]:f.box(m,21.2,21.3,z,w,w,h)
 # Monument is modelled only as the silhouette visible from the portal.
 ball(f,'#594c3b',21.2,21.3,3.23,.53,.54,1.15)
 ball(f,'#514535',21.2,21.3,4.54,.24,.263,.347)
def east(b):
 f=Frame(b,E0,EA)
 courtyard(f)
 f.box('road:#bbb1a3',0,2,-.018,40,20,.084)
 f.box('#7a3025',0,0,5.341,21.93,10.1,1.65)
 for side in [-1,1]:
  a=frame(f,0,0,0 if side==1 else pi)
  painted(a,side==1)
  for s in [-1,1]:
   x=s*8.89
   if side==1:
    a.box('#d6cdbf',x,0,5.37,4.468,10.608,.251)
    a.box('wall:#8b463a',x,0,-.07,4.42,10.54,6.86)
    a.box('#bdb6ac',x,0,.022,4.57,10.73,1.03)
    a.box('#ded5c3',x,0,1.04,4.68,10.81,.13)
   if side<0:_inside_window(a,x)
   for j in range(51):
    a.panel('#bf8c7d',x,-5.282,1.18+j*.084,4.4,.013)
    for k in range(11):
     a.panel('#b17b69',x+(k-5.25+j%2*.5)*.386,-5.285,1.18+j*.084,.012,.077)
   for u in [2.47,6.61]:
    a.post('#9c2924',s*u,-4.798,.09,5.88,.224,16)
    a.post('#b1a191',s*u,-4.798,.04,.49,.303,14)
   for j in range(2):
    y=-3.114
    X=s*(3.568+j*1.881)
    a.box('#802629',X,y,.09,1.889,.315,5.216)
    for k in [-1,1]:
     for z,h in [(.32,1.576),(2.17,.736),(3.16,1.95)]:
      a.panel('#a33e37',X+.44*k,y-.167,z,.792,h)
      a.panel('#852328',X+.44*k,y-.169,z+.044,.711,h-.09)
    px=X+s*(.755 if j==0 else -.755)
    ball(a,GOLD,px,y-.23,1.37,.099,.062,.103)
    for l in range(10):
     def handle(t):return (px+.08*cos(t),y-.324,1.314+.085*sin(t))
     trim(a,'#b38b48',handle(l*pi/5),handle((l+1)*pi/5),.014,5)
   # Pale carved stone door stops flanking the open centre passage.
   for z,w,h,mat in [(.075,.418,.209,STONE),(.284,.359,.512,LIME),(.795,.407,.121,WHITE),(.913,.334,.216,LIME)]:
    a.box(mat,s*2.396,-5.146,z,w,.455,h)
   ball(a,WHITE,s*2.396,-5.14,1.164,.154,.153,.195,8)
   a.box('#872926',s*2.358,-.984,.034,.19,3.94,5.23)
   for z in [.55,2.41,4.25]:a.box('#b26940',s*2.24,-.976,z,.063,3.86,.056)
 for s in [-1,1]:
  a=frame(f,14.975*s,0,0)
  for u in [-2.83,2.83]:
   a.box('wall:#9e4031',u,0,-.035,2.06,4.29,3.31)
   a.box(LIME,u,0,.04,2.16,4.4,.65)
   for k in [-1,1]:a.post(PAINT,u*.638,k*2.1,0,3.11,.146)
  a.box(RED,0,0,2.79,7.64,4.52,.65)
  a.box(JADE,0,0,3.02,7.88,4.92,.28)
  wing(a)
  wall_cap(frame(f,s*33.68,.11,0))
  palace_roof(a,4.26,3.17,3.44,5.103,False)
  f.box('wall:#993b2a',s*33.68,.11,-.058,29.94,.46,2.98)
  f.box(JADE,s*33.68,.15,2.85,30.12,.86,.216)
  lion(f,s*8.51,-7.3)
  sector(f,'#91856d',8.51*s,-7.3,1.11,1.93,pi,2*pi,.06,.254,24)
  for j in range(34):
   q=pi+(j+.5)*pi/34;ball(f,['#9b2241','#c2416c','leaf:#425b2c'][j%3],8.51*s+1.54*cos(q),-7.3+1.54*sin(q),.33,.139,.14,.168,6)
 # Coffered soffit spanning the through passage.
 for j in range(10):f.box('#4d5e53',0,-4.69+j*1.043,5.05,4.68,.151,.36)
 f.panel('#e1d9ca',-8.15,-5.321,2.72,.839,.498)
 palace_roof(f,13.47,6.9,7.19,11.886)
# South gate. x along the colonnades, y north along Wenzhi Avenue.
Q0=.196; Q1=1.386; R=44
def polar(side,t,r=R):return side*(17+r*sin(t)),-42+r*cos(t)
def walkarc(f,s,m,r,w,z,h,t0=Q0,t1=Q1,n=42):
 a,b=sorted([pi/2-s*t0,pi/2-s*t1])
 sector(f,m,17*s,-42,r-w/2,r+w/2,a,b,z,h,n)
def pillar(f,x,y,h=5.46,r=.335):
 # Three tapering stone drums and a Tuscan capital. Recesses between
 # sections remain visible at oblique angles under the arcade.
 f.box('#c7bfb3',x,y,.09,2.64*r,2.64*r,.225)
 lo=.467;hi=h-.429
 f.post('#a69f96',x,y,lo,hi-lo,r*.888,16)
 for k in range(3):
  a=lo+k*(hi-lo)/3;b=lo+(k+1)*(hi-lo)/3-.013
  v=[f.p(x+rr*cos(j*pi/9),y+rr*sin(j*pi/9),z) for z,rr in [(a,r*(1.065-.044*k)),(b,r*(1.021-.044*k))] for j in range(18)]
  f.b.put(['#d2ccc3','#d9d3cb','#d2cdc4'][k],v,[(i,(i+1)%18,(i+1)%18+18,i+18) for i in range(18)])
 for z,rr,d in [(.293,1.285,.105),(.395,1.153,.089),(h-.475,1,.059),(h-.41,1.105,.149),(h-.263,1.26,.134)]:
  f.post('#c8c0b4',x,y,z,d,r*rr,18)
 f.box('#ded8ce',x,y,h-.13,2.75*r,2.75*r,.16)
def paired_angles():
 for i in range(1,7):
  q=Q0+(Q1-Q0)*i/7
  yield q,(q-.011,q+.011)
def lodge_details(g):
 # Hood mould, central window keystone and recessed panel above the cornice.
 for t in [-1,1]:
  g.box('#c8bfb4',t*1.251,-3.245,1.382,.211,.223,3.59)
  g.box('#e1dcd4',t*1.203,-3.358,1.447,.061,.069,3.489)
  g.box('#c2baae',t*2.226,-3.392,1.23,.136,.16,4.08)
  g.box('#ded7ce',t*2.079,-3.362,1.21,.152,.112,4.07)
  for q in [-1,1]:
   x=t*2.58
   trim(g,'#c9bfb3',(x,-3.506,3.833),(x+q*.243,-3.506,4.317),.036)
   trim(g,'#d0c7bb',(x,-3.517,4.812),(x+q*.245,-3.517,4.694),.029)
  ball(g,'#b0a89c',t*2.58,-3.527,3.786,.054,.026,.072)
  g.box('#c4bbac',t*2.295,-3.411,6.05,.267,.176,1.103)
 for i in range(3):
  w=3.04-.263*i;d=-2.59-.049*i
  for t in (-1,1):g.box('#ccc4b8',t*.5*w,d,7.38,.105,.135,.805-i*.118)
  g.box('#dcd5c9',0,d,8.144-i*.118,w+.077,.159,.112)
 g.b.put('#d4cdc2',[g.p(x,y,z) for y in (-3.576,-3.15) for x,z in [(-.157,4.871),(.157,4.871),(.26,5.523),(-.26,5.523)]],BOX)
def endroof(a):
 corners=[(-2.748,-2.748),(2.748,-2.748),(2.748,2.748),(-2.748,2.748)]
 for i,(x,y) in enumerate(corners):
  u,v=corners[(i+1)%4]
  a.b.put('#527279',[a.p(x,y,7.6),a.p(u,v,7.6),a.p(0,0,8.667)],[(0,1,2)])
  trim(a,'#97a7a2',(x,y,7.609),(0,0,8.676),.042,5)
  for z,w,h in [(5.64,1.22,.506),(6.162,1.501,.174),(6.336,1.14,.866),(7.2,1.269,.115)]:
   a.box('#d8cfc3',x*.811,y*.811,z,w,w,h)
def arcade_ceiling(f,s,q):
 a=frame(f,*polar(s,q,R),-s*q)
 a.box('#4c4743',0,0,5.512,.704,.704,.135)
 a.box('#cdc4ab',0,0,5.508,.619,.619,.014)
 for t in [-1,1]:
  for u in [-1,1]:trim(a,'#464441',(0,0,5.393),(t*.335,u*.335,5.521),.023)
def arch_colonnette(g,s):
 for u in (5.728,6.505):
  pillar(g,s*u,-2.731,4.873,.289)
  g.box('#c9c0b4',s*u,-2.742,.14,.767,.812,.526)
 for z,w,h in [(4.841,1.364,.175),(5.013,1.53,.496),(5.505,1.713,.187),(5.68,1.826,.145)]:
  g.box('#d9d3ca',s*6.173,-2.736,z,w,1.051,h)
def portico(f,s):
 # A pair of concentric colonnades, with the pool on the concave side.
 walkarc(f,s,'road:#cbbeb1',37.05,27.5,-.09,.167,.024,1.617)
 for rad in [31,39.58,46.91]:
  walkarc(f,s,'road:#988f83',rad,.241,.077,.009,.068,1.572)
 for i in range(15):
  q=.082+i*.1055
  walkarc(f,s,'road:#a4998e',37.14,26.77,.078,.008,q,q+.004,1)
 for rad in (31.95,36.9):
  walkarc(f,s,'#726b5f',rad,.41,.046,.135,.185,1.54)
  walkarc(f,s,'#c8b9a9',rad,.544,.178,.041,.185,1.54)
  walkarc(f,s,'#9b8d78',rad-.11,.02,.219,.005,.185,1.54)
  for j in range(31):
   a=.195+j*.04375
   walkarc(f,s,'#937d6b',rad,.526,.22,.003,a,a+.00059,1)
   f.post('#7b7063',*polar(s,a+.019,rad),.218,.006,.063,8)
 # Slight step and a shadow line below the colonnade.
 walkarc(f,s,'#aaa297',R,4.489,.077,.092)
 walkarc(f,s,'#cdc6bc',R,4.53,.169,.042)
 for i in range(1,52):
  a=Q0+i*(Q1-Q0)/52
  walkarc(f,s,'#a39b90',R,4.518,.21,.003,a,a+.000296,1)
 walkarc(f,s,'water:#50605b',34.42,4.62,.085,.04,.185,1.54)
 for q in (.18,1.54):walkarc(f,s,LIME,34.42,5.34,.06,.19,q-.006,q+.006,1)
 for j in range(5):
  x,y=polar(s,.365+.21*j,39.57)
  a=frame(f,x,y,-s*(.365+.21*j))
  for i in [-1,1]:a.box('#aa998b',.87*i,0,.082,.34,.683,.37)
  for i in range(6):a.box('#9d7959',0,.116*(i-2.5),.45,2.45,.106,.094)
 for j in range(3):
  q=.47+j*.368
  walkarc(f,s,'#8f847b',24.77,7.04,.058,.238,q-.11,q+.11,9)
  for a,c in enumerate(['leaf:#485832','leaf:#522e2c','leaf:#3e512c']):
   walkarc(f,s,c,22.48+a*2.28,2.32,.28,.69 if a==1 else .58,q-.106,q+.106,9)
 for j in range(5):
  x,y=polar(s,.4+j*.246,29.15);f.post(LIME,x,y,.074,.4,1.135,24)
  f.post('#655749',x,y,.474,.015,.853,24)
  f.post('#877762',x,y,.083,.079,1.143,24)
  g=frame(f,x,y,j*1.72+s*.525)
  # Open multi-stem crowns observed by the inner edge of the pool.
  for k in range(5):
   a=k*tau/5
   def point(t,l,h):return l*cos(t),l*sin(t),h
   A=point(a,.074,.478);B=point(a,.232,1.073+.185*cos(j+k));C=point(a,.581,1.61+.131*sin(j*.73+k))
   trim(g,'#645745',A,B,.056,7)
   trim(g,'#5a5043',B,C,.044,6)
   for side in (-1,0,1):
    angle=a+side*.53
    size=.475 if side==0 else .865+.131*sin(a+j)
    z=2.56+.304*cos(a*3+j) if side==0 else 1.94+.291*sin(j+a)
    P=point(angle,size,z)
    trim(g,'#67574a',C,P,.025,5)
    # Follow the observed open, low-forking crowns. Each leaf starts
    # directly on one of the fine terminal shoots.
    from random import Random
    rng=Random(2000+j*113+k*23+side*5+s*781)
    for m in range(5):
     ang=angle+m*2.39996+j*.61
     tip=(P[0]+.28*cos(ang),P[1]+.28*sin(ang),P[2]+rng.uniform(-.19,.32))
     trim(g,'#60513f',P,tip,.013,4)
     for n in range(3):
      d=ang+(n-1)*1.75+rng.uniform(-.34,.34)
      dx=.314*cos(d);dy=.314*sin(d);dz=rng.uniform(-.19,.291)
      trim(g,'#615444',tip,(tip[0]+dx,tip[1]+dy,tip[2]+dz),.008,3)
      for h in range(14):
       t=(h+.2)/14
       x0=tip[0]+t*dx;y0=tip[1]+t*dy;z0=tip[2]+t*dz
       th=d+h*2.39996
       l=rng.uniform(.13,.243);w=l*.261;r=rng.uniform(-.087,.142)
       co,si=cos(th),sin(th)
       blade=[g.p(x0+co*u-si*v,y0+si*u+co*v,z0+a) for u,v,a in [(0,0,0),(.43*l,-w,.51*r), (l,0,r),(.43*l,w,.37*r)]]
       palette=['leaf:#3f4b31','leaf:#4b5532','leaf:#586038','leaf:#6b7249','leaf:#787d4d']
       g.b.put(palette[int(max(0,min(4,rng.uniform(-1.9,2.3)+z0)))],blade,[(0,1,2,3)])
 for q,angles in paired_angles():
  for rad in (42.68,45.39):
   for t in angles:pillar(f,*polar(s,t,rad))
  a=frame(f,*polar(s,q),-s*q)
  a.box('#c1b7a8',0,0,5.458,1.91,4.334,.195)
  a.box('#dcd4c9',0,0,5.325,1.82,4.106,.144)
 for q in [Q0+(Q1-Q0)*(j+.5)/7 for j in range(1,6)]:arcade_ceiling(f,s,q)
 for z,w,h,m in [(5.627,4.54,.351,WHITE),(5.974,4.83,.107,LIME),(6.079,4.57,.45,'#d6cbb9'),(6.529,4.86,.13,WHITE),(6.649,5.08,.14,LIME),(6.786,4.65,.08,'#736f6a')]:
  walkarc(f,s,m,R,w,z,h)
 # Square end cap with dark top and open paired columns.
 x,y=polar(s,Q1);a=frame(f,x,y,-s*Q1)
 for i in [-2.26,-1.284,1.284,2.26]:
  for j in [-1,1]:pillar(a,i,j*1.94,h=5.65,r=.346)
 endroof(a)
 for w,z,h,m in [(5.5,5.64,.65,STONE),(5.68,6.29,.19,WHITE),(5.38,6.48,.69,'#d8cebe'),(5.84,7.17,.26,WHITE),(5.45,7.43,.17,'#4d5f68')]:a.box(m,0,0,z,w,w,h)
 # Street-facing lodge and lintel over the pedestrian opening.
 x,y=polar(s,Q0);a=frame(f,x,y,0)
 a.box('#c2b6a5',0,0,.063,6,6,6.845)
 for j in range(10):
  a.box('#ddd4c8',0,0,.07+j*.653,6.22,6.22,.638)
 for sign in [-1,1]:
  g=frame(a,0,0,0 if sign==1 else pi)
  windows(g,0,-3.16,1.58,2.29,3.33,4,4,glass=['glass:#313939','glass:#293031'],bar=.078)
  lodge_details(g)
  for u in [-2.58,2.58]:
   for z,w,h in [(.06,.885,1.15),(1.21,.713,3.81),(5.02,.873,.24),(5.26,.96,.18)]:g.box('#e7e0d2',u,-3.23,z,w,.356,h)
   ball(g,LIME,u,-3.44,4.38,.242,.068,.319)
  for z,w,h in [(1.42,2.79,.171),(4.89,2.76,.16),(5.05,3,.09)]:g.box(WHITE,0,-3.264,z,w,.29,h)
 for z,w,h,m in [(5.44,6.64,.55,LIME),(5.99,6.94,.18,WHITE),(6.17,6.74,1.02,'#d2c8b8'),(7.19,7.08,.23,WHITE),(7.42,5.15,.92,LIME),(8.34,5.48,.13,WHITE),(8.47,5.01,.08,DARK)]:a.box(m,0,0,z,w,w,h)
 for t in (-1,1):
  a.box('#a9a095',0,t*2.58,7.496,3.247,.034,.726)
  a.box('#c2b8a8',0,t*2.619,7.52,2.411,.045,.382)
 for j in (-1,1):pillar(a,-s*7.21,1.86*j)
 for z,w,h,m in [(5.46,4.85,.39,LIME),(5.85,5.17,.19,WHITE),(6.04,4.92,.63,'#d5cbb9'),(6.66,5.34,.19,WHITE)]:a.box(m,-s*5.49,0,z,5.26,w,h)
 for j in range(3):postlamp(f,*polar(s,.325+.51*j,20.9),3.83)
def south(b):
 f=Frame(b,S0,SA)
 f.box('road:#737475',0,-20.5,-.088,35.14,69,.126)
 f.box('road:#69696b',0,-41.36,-.074,81.86,24.78,.114)
 # Central island with lightly radiating paving joints and a rounded road kerb.
 f.box('road:#d6cabc',0,.14,-.068,18.27,17.4,.205)
 for s in [-1,1]:
  sector(f,'road:#d6c9b8',0,s*8.83,.001,9.13,-pi if s==-1 else 0,0 if s==-1 else pi,-.039,.175,54)
  sector(f,'road:#b79561',0,s*8.83,9.13,9.24,-pi if s==-1 else 0,0 if s==-1 else pi,.062,.058,54)
  for i in range(9):
   a=s*pi*(i+1)/10
   sector(f,'road:#96897b',0,s*8.83,.015,9.12,a-.006,a+.006,.136,.005,1)
  for r in (2.73,4.83,8.91):sector(f,'road:#a09a93',0,s*8.83,r-.161,r+.161,-pi if s==-1 else 0,0 if s==-1 else pi,.136,.008,48)
  sector(f,'road:#cc9744',0,s*8.83,9.013,9.241,-pi if s==-1 else 0,0 if s==-1 else pi,.121,.019,54)
  portico(f,s)
  # Stone paving returns, the widened approaches and the visible edge of Dongchuan Road.
  volume(f,[(s*x,y) for x,y in [(16.8,5.91),(29.2,5.9),(53,-12.8),(68,-32),(69,-54),(16.8,-54)]],.035,-.057,'#ab9e91','road:#bdb4a9')
  volume(f,[(s*x,y) for x,y in [(16.6,-24),(19.4,-29),(24.7,-36),(30.2,-43),(33,-55),(14,-55)]],.051,-.04,'#666969','road:#767778')
  for j in range(12):f.box('road:#d1cfc5',s*(32+.8*j),-57.65,.054,.381,10.93,.009)
  for j in range(16):
   f.box('road:#a5988b',s*(18.91+3.08*j),-48.17,.041,.073,10.5,.008)
  for j in range(9):f.box('road:#dcdace',s*13.33,-30+j*7,.06,.132,3.12,.012)
  for x in (11.17,15.42):
   a=frame(f,s*x,-8.92,0 if s>0 else pi)
   volume(a,[(-.148,-2.06),(.148,-2.06),(.148,.427),(.537,.062),(0,2.11),(-.537,.062),(-.148,.427)],.074,.065,'#d2d0c8','road:#d2d0c8')
  # Granite piers, recessed fluting at the top and side columns.
  f.box('#998e80',s*7.46,0,.07,2.597,6.14,18.85)
  f.box('#ded7ce',s*7.46,0,18.927,2.647,6.19,.033)
  for i in range(25):
   f.box('#d2cabe' if i%3 else '#cec6b9',s*7.46,0,.124+i*.7535,2.649,6.198,.739)
  for a in (-1,1):
   g=frame(f,0,0,0 if a==1 else pi)
   arch_colonnette(g,s)
   g.box('#a49785',s*5.931,-2.811,15.912,.42,.412,2.99)
   # Shape the shoulder on the front and back of the coffered soffit.
   for j in range(4):
    x1=5.247-j*.44;x2=x1-.451;z=13.46+j*.287
    p=[(x1,z),(x2,z+.288),(x2,16.08),(x1,16.08)]
    b.put('#d5ccbd',[g.p(s*x,y,h) for y in (-3.091,-1.9) for x,h in p],BOX)
   g.box('#d2cabd',s*5.739,-2.486,12.817,1.062,1.2,3.238)
   g.box('#d9cfbe',s*2.986,-2.507,14.584,1.147,1.175,1.252)
   for j in range(5):g.box('#d9cdbc',s*4.33,-2.56,15.28+j*.733,2.66,1.05,.721)
   ring=[(-3.043,0),(-2.172,-.91),(2.172,-.91),(3.043,0),(2.172,.91),(-2.172,.91)]
   if s==-1:continue
   for i,(u,v) in enumerate(zip(ring,ring[1:]+ring[:1])):
    b.put('#beb3a5' if i in (0,4,5) else '#e7dccc',[g.p(x*l,y,17.42+z*l) for (x,z),l,y in [(u,1,-3.21),(v,1,-3.21),(v,.71,-3.117),(u,.71,-3.117)]],[(0,1,2,3)])
  lion(f,s*8.127,-5.115)
  for sign in [-1,1]:
   x=s*8.127+sign*.586
   f.box('#892239',x,-6.364,.167,.726,.652,.5)
   f.box('#aa4351',x,-6.364,.622,.759,.685,.071)
   f.box('#523e2c',x,-6.364,.694,.698,.592,.012)
   f.post('#665946',x,-6.364,.7,.27,.047)
   for l in range(7):
    a=l*tau/7
    ball(f,'leaf:#44532e',x+.168*cos(a),-6.364+.17*sin(a),.989+.097*sin(3*a),.181,.17,.17,6)
 f.box('#aca395',0,0,15.226,12.376,5.744,3.576)
 for j in range(-2,3):
  for i in range(5):f.box('#ddd5c8',j*2.252,0,15.195+i*.753,2.232,6.191,.735)
 # Paired central coffer rows and stepped recessed borders.
 for j in range(5):
  for i in range(-3,3):
   x,y=(i+.5)*1.799,(j-2)*1.211
   for w,d,z,h,m in [(1.817,1.231,15.038,.164,'#d9cfc0'),(1.609,1.032,15.098,.098,'#b4aa99'),(1.513,.93,15.156,.046,'#ebdfd3')]:
    for side in (-1,1):
     f.box(m,x+side*(w-.109)/2,y,z,.109,d,h)
     f.box(m,x,y+side*(d-.11)/2,z,w-.216,.11,h)
 for j in range(4):
  f.box('#c2b7a6',0,0,.14+j*.117,12.32-j*.4,5.26-.67*j,.118)
  f.box('#e1d5c8',0,0,.258+j*.117,12.31-j*.4,5.264-.67*j,.014)
 f.box('#a79a87',0,0,.614,6.34,1.36,.215)
 # Only the road face is inscribed. The campus side has a plain field.
 f.box('#d2c5b3',0,.00625,.829,6.187,1.2055,1.881)
 for side in (-1,1):
  f.box('#d2c5b3',side*3.0895,-.60275,.829,.008,.0125,1.881)
 f.box('#e5d9c8',0,0,2.71,6.29,1.26,.113)
 for side in (0,pi):
  g=frame(f,0,0,side)
  for sign in (-1,1):
   g.panel('#a19380',sign*2.976,-.611,.962,.022,1.64)
   g.panel('#a19380',0,-.611,1.78+sign*.82,5.975,.022)
   for u in (-1,1):
    g.panel('#aa9a85',sign*2.78,-.611,1.763+u*.666,.206,.022)
    g.panel('#aa9a85',sign*2.878,-.611,1.705+u*.566,.023,.174)
  if side==0:gateletters12.south(g)
 for x in [-6.56,-4.37,-2.18,0,2.18,4.37,6.56]:f.box('road:#a59f96',x,-5.77,.137,.351,6.16,.007)
 for y in (-3.68,-6.32,-8.78):f.box('road:#a59f96',0,y,.137,18.137,.328,.007)
 f.box('road:#707274',0,-62.37,-.09,280,18.63,.128)
 for s in [-1,1]:
  for i in range(18):f.box('road:#d2d0bf',s*(37+i*5.9),-61.25,.047,3.45,.147,.01)
 # Roundabout towards Dongchuan Road.
 f.post('road:#b6a997',0,-40.3,.054,.081,10.17,56)
 f.post('#c9bbaa',0,-40.3,.135,.215,5.581,48)
 f.post('leaf:#485c34',0,-40.3,.35,.131,5.41,48)
 for j in range(7):
  a=j*tau/7;ball(f,'leaf:#483534',2.91*cos(a),-40.3+2.91*sin(a),.4,1.97,1.83,1.17)
def clear(poses):
 def test(x,y):
  for (X,Y),a,left,right,near,far in [(E0,EA,-33,32,-37,46),(S0,SA,-62,62,-54,6),(S0,SA,-18,18,6,25)]:
   u=(x-X)*cos(a)+(y-Y)*sin(a);v=(y-Y)*cos(a)-(x-X)*sin(a)
   if left<u<right and near<v<far:return False
  return True
 for k,v in poses.items():
  if k.startswith(('tree','lamp','planter','shrub','bench','bike','ebike','roadbike','sign','car','notice','shelter','vending','fallen','bin')):
   v[:]=[p for p in v if test(*p[:2])]
