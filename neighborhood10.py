"""SJTU cycle repair kiosks. See NEIGHBORHOOD10.md for source dates and limits."""
from math import cos,sin,pi,radians,hypot
from buildings import Batch,Frame
from housing10 import CAMPUS,AX,sub,face,window,local
from gates9 import trim
from shopletters12 import sign as shop_sign

WHITE='#efeee8'
COLD='#b1bbc2'
MATTE='#49515a'
TIRE='#292a32'
GREEN='#285347'
BLUE='#2a6188'
RUST='#a65a4b'

def bar(f,a,b,r=.025,c=MATTE):
 trim(f,c,a,b,r,5)

def ring(f,m,x,y,z,r,d,n=18):
 # Tire profile, flat spokes and display signs. Plane parallel to shopfront.
 def p(i,u):return x+u*cos(i*2*pi/n),y,z+u*sin(i*2*pi/n)
 for i in range(n):face(f,m,p(i,r),p(i+1,r),p(i+1,r-d),p(i,r-d))

def letters(g,txt,x,y,z,size,spacing):
 # The same cut-out capitals, different numbers and rail lengths.
 width=size*spacing*len(txt)
 shop_sign(g,txt,'enamel:#edece6','metal:#6d7680',x,y,z,width*.971,size,.071)
 g.box('#84929a',x,y+.037,z-.029,width,.081,.035)
 for i in range(max(2,round(width/.782))):
  u=x+(i+.5)*width/max(2,round(width/.782))-width*.5
  g.box(MATTE,u,y+.036,z-.057,.028,.04,.134)

def badge(f,x,y,z,r):
 # The photographed emblem has an open rear wheel and a long diagonal.
 shop_sign(f,'单车轮廓','enamel:#f2f0ed','metal:#6c767c',x,y,z,5.079*r,2.784*r,.075)

def apron(f,x1,x2,y1,y2):
 # Shallow concrete tie between the repair pad and the road edge.
 f.box('road:#b9b5ac',(x1+x2)/2,(y1+y2)/2,-.024,x2-x1,y2-y1,.069)
 for i in range(1,int((x2-x1)/2.26)):
  f.box('road:#a8a49e',x1+i*(x2-x1)/int((x2-x1)/2.26),(y1+y2)/2,.042,.024,y2-y1,.006)

def cycle(f,x,y,a,c,icon=0,z=.067,small=False):
 g=sub(f,x,y,a)
 r=icon or (.211 if small else .32);w=1.67*r
 def p(u,v,t=0):return u*r,t*r,z+v*r
 for i in [-1,1]:
  ring(g,c if icon else TIRE,i*w,0,z+r,r,r*.143)
  if not icon:
   ring(g,COLD,i*w,-.006,z+r,r*.87,r*.037)
   for k in range(3):
    u=.839*cos(k*pi/3);v=.839*sin(k*pi/3)
    bar(g,p(1.67*i-u,1-v),p(1.67*i+u,1+v),.004,COLD)
 def t(u,v,j,k,m=c,t=.092):bar(g,p(u,v),p(j,k),r*t,m)
 t(-1.67,1,-.58,2.17);t(-.58,2.17,-.267,1);t(-.267,1,-1.67,1)
 t(-.58,2.17,1.07,2.19);t(1.07,2.19,-.267,1)
 t(1.67,1,.865,2.73);t(.865,2.73,1.449,2.73)
 if icon:
  t(-.97,2.239,-.347,2.239);return
 t(-.58,2.17,-.71,2.556,MATTE)
 g.box(TIRE,-.699*r,0,z+2.442*r,.241,.142,.061)
 g.box(TIRE,.865*r,0,z+2.71*r,.034,.441,.034)
 if small:
  for k in (-1,1):
   bar(g,(-1.63*r,0,z+r),(-1.871*r,k*.176,z+.066),.018,c)
   ring(g,TIRE,-1.872*r,k*.178,z+.065,.068,.027,11)
  g.box('#cf7090',-1.28*r,0,z+.112,.334,.072,.121)
  return
 g.box(MATTE,-1.69*r,0,z+2.086*r,.39,.139,.029)
 g.box('#ad5340',-2.193*r,0,z+1.934*r,.054,.116,.057)
 g.box(MATTE,1.684*r,0,z+2.027*r,.238,.282,.127)
 g.box(TIRE,1.684*r,0,z+2.414*r,.252,.306,.021)

def row(f,x,y,n,a=-1.33,pitch=.614):
 for i in range(n):
  cycle(f,x+pitch*i,y+.107*sin(i*2.38),a+.096*cos(i*1.63),[WHITE,'#647b88','#679eb1','#c16854','#4a4a50',COLD,'#ab9159'][i%7])

def lamp(f,x,y,h=2.76):
 f.post(TIRE,x,y,.022,.811,.11,9)
 f.post(TIRE,x,y,.784,h-.787,.054,8)
 def p(a,r,z):return x+cos(a*pi/6)*r,y+sin(a*pi/6)*r,h+z
 for i in range(12):
  face(f,'light:#dcdadc',p(i,.089,0),p(i+1,.089,0),p(i+1,.29,.43),p(i,.29,.43))
  face(f,TIRE,p(i,.376,.46),p(i+1,.376,.46),(x,y,h+.543))
  if i%2==0:bar(f,p(i,.089,0),p(i,.317,.43),.017,TIRE)
 f.post(TIRE,x,y,h+.419,.043,.377)
 f.post(TIRE,x,y,h-.049,.082,.087)

def pad(g,x,y,w,d):
 g.box('road:#b5b2ac',x,y,-.021,w,d,.082)
 for i in range(1,int(w/1.9)):
  g.box('road:#968e84',x-w/2+i*w/int(w/1.9),y,.06,.022,d,.003)

def unit(f,c,t,x,y,w,d=2.67,z=.08,h=2.766):
 # Corrugated siding with corner channels and return edges. Ribs extend only
 # just past the cladding so glass and door trim sit proud of both surfaces.
 f.box(c,x,y,z,w,d,h)
 for off in (z+.022,z+h-.139):
  f.box(t,x,y,off,w+.081,d+.081,.118)
 for u in (-1,1):
  for v in (-1,1):
   f.box(t,x+u*(w/2-.031),y+v*(d/2-.031),z+.007,.151,.151,h-.013)
 for i in range(4):
  g=sub(f,x,y,i*pi/2)
  W,D=(w,d) if i%2==0 else (d,w);n=round(W/.233)
  for j in range(n):
   g.box(c,(j+.5-n/2)*W/n,-D/2-.008,z+.137,W/n*.552,.042,h-.279)
 return sub(f,x,y-d*.5)

def ribbon(f,x,z,w,h=.588,n=4):
 f.box('#ded9d0',x,-.073,z,w,.133,h)
 for i in range(n):window(f,x+(i+.5-n/2)*(w-.065)/n,-.154,z+.025,(w-.052)/n,h-.051,'glass:#4d616a',False,'#a6a7a6')
 f.box('#bdb8b2',x,-.132,z-.049,w+.05,.158,.053)

def door(f,x,w=1.833,z=.143,h=2.22):
 f.box('#d9d7d3',x,-.064,z,w+.132,.115,h+.074)
 for k in (-1,1):
  window(f,x+k*w*.25,-.137,z+.019,w*.5,h-.018,'glass:#263641' if k==1 else 'glass:#39464b',False)
  f.box(COLD,x+k*.127,-.213,z+.829,.034,.052,.402)
 f.box('#a3a2a0',x,-.313,.064,w+.286,.611,z-.026)

def awning(f,x,z,w,d,c,r=.154):
 p=[(x-w/2,-d,z-r),(x+w/2,-d,z-r),(x+w/2,-.015,z),(x-w/2,-.015,z)]
 face(f,c,*p)
 face(f,c,*[(a,b,t-.05) for a,b,t in reversed(p)])
 f.box(c,x,-d,z-r-.064,w,.049,.086)
 for k in (-1,1):
  u=x+k*(w/2-.073)
  bar(f,(u,-d,z-r-.05),(u,-.021,z-.038),.042,COLD)
  bar(f,(u,-d+.114,z-r-.077),(u,-.041,z-.423),.026,COLD)

def counter(f,x,y,w=1.6):
 f.box('#885a43',x,y,.068,w,.636,.814)
 for u in (-1,1):
  f.panel('#935c3c',x+u*w*.231,y-.328,.156,w*.446,.431)
  f.panel('#563d31',x+u*w*.049,y-.343,.344,.021,.103)
 f.panel('#b58559',x,y-.326,.613,w-.108,.226)
 f.box('#634738',x,y,.877,w+.052,.736,.076)
 for j in range(4):
  f.post([TIRE,'#879298','#52818e','#975448'][j],x+w*(.192*j-.326),y,.958,.142+.043*(j%3),.064,7)
 f.box(COLD,x-.13*w,y-.339,.706,.115,.046,.029)

def board(f,x,y,z=1.082):
 f.box('#dad6ca',x,y,z-.966,1.124,.211,1.889)
 f.box('#a34031',x,y,z+.776,1.178,.257,.165)
 for j in range(4):
  for i in range(4):
   u=x+(i-1.5)*.254;v=z+.54-j*.34
   f.panel([COLD,'#cdf2f2','#d99454'][int((i+.6*j)%3)],u,y-.123,v-.129,.222,.268)
   ring(f,[TIRE,MATTE,'#644f4a'][(i+j)%3],u,y-.147,v,.104,.047,10)
 f.box('#a35936',x,y,z-.949,1.075,.252,.167)

def bike1(f):
 pad(f,-.568,-.182,10.63,7.773)
 apron(f,-5.874,4.732,-5.188,-4.031)
 g=unit(f,'#20699b','#1a4269',0,0,6.119)
 awning(g,0,2.71,6.269,1.323,'#417b9b',.21)
 g.box('#387592',0,-1.327,2.353,6.303,.06,.171)
 g.box('#cbdad6',0,-1.379,2.376,6.277,.037,.039)
 door(g,-1.652);ribbon(g,1.236,1.683,2.583,.598,3)
 g.box('#205375',0,-.057,2.742,6.05,.091,.094)
 letters(g,'BIKE REPAIR SHOP',0,-.095,2.851,.513,.726)
 # Side banner and its mounting frame, visible from the dormitory lane.
 side=sub(f,-3.072,0,-pi/2)
 awning(side,0,2.753,2.84,1.331,'#4989a7',.441)
 side.box('#62c1e2',0,-1.33,.074,3.212,.073,2.286)
 # Campus map 98. This is a printed banner with the university seal and a
 # dashed tool motif. Keep clear of the folded red shade cloth at the corner.
 from gateletters12 import seal
 seal(side,-1.242,-1.379,1.933,.473,WHITE,WHITE,.001)
 for name,x,z,w,h in [('校园修车小站',-.303,1.974,1.163,.208),('小站标带',-.303,1.78,1.155,.144),
      ('小站一号',-.334,1.374,.547,.304),('修车工具纹',.706,.783,1.674,.947)]:
  shop_sign(side,name,WHITE,None,x,-1.382,z,w,h,0)
 badge(side,.16,-.123,2.854,.271)
 letters(side,'No.1',-1.026,-.151,2.816,.313,.628)
 # Folded red parasol and a workbench at left, bicycle row beside the banner.
 f.post('#6a3c41',-2.784,-1.88,.062,2.198,.029)
 for i in range(12):
  def p(j,k):
   a=j*pi/6
   return -2.784+k*cos(a),-1.88+k*sin(a),.238
  a,b=p(i,.178 if i%2==0 else .119),p(i+1,.178 if i%2 else .119)
  face(f,'#c23831' if i%2 else '#de5042',a,b,(-2.784,-1.88,2.298))
 f.post('#883336',-2.784,-1.88,1.134,.087,.127)
 f.post('#71674d',-2.784,-1.88,.058,.117,.201)
 counter(f,1.375,-1.936)
 row(sub(f,-4.87,0,-pi/2),-1.213,-.368,6,-1.326,.573)

def bike2(f):
 pad(f,-.08,-.947,16.33,10.267)
 apron(f,-10.199,-8.208,-2.124,4.016)
 g=unit(f,'#356687','#385470',-2.576,0,9.241,2.871,.076,2.987)
 h=unit(f,'#ac5e52','#934f4b',2.053,0,9.241,2.871,3.072,2.985)
 ribbon(h,.421,4.604,5.77,.804,4)
 letters(h,'BIKE REPAIR SHOP',-1.897,-.04,6.104,.461,.738)
 badge(h,1.913,-.037,6.074,.377)
 letters(h,'No.2',3.722,-.034,6.089,.343,.721)
 for i,x in enumerate((2.052,6.677)):
  k=sub(f,x,0,pi/2)
  window(k,0,-.068,3.207 if i else .245,2.633,2.687 if i else 2.613,'glass:#60757b' if i else 'glass:#293c41',True)
  if not i:
   k.box(COLD,.041,-.181,.912,.033,.063,.478)
   k.box('#777879',0,-.173,.042,2.743,.365,.181)
 for v in (-1.292,1.292):
  f.post('#515961',6.489,v,.065,3.028,.087,10)
  bar(f,(6.49,v,2.854),(2.092,v,2.854),.061)
 # Open landing and two visible guard rails.
 f.box(MATTE,-4.926,0,3.011,4.705,2.892,.134)
 k=sub(f,-2.578,-.193,-pi*.5)
 window(k,.092,-.083,3.129,1.504,2.253,'glass:#364549',True,'#593d3d')
 k.box(COLD,.175,-.15,4.025,.038,.048,.378)
 f.box('#8a969f',-5.392,-2.079,3.036,.237,1.291,.107)
 f.box('#814136',-4.912,.025,5.949,4.716,2.906,.108)
 for x in (-7.17,-5.701,-4.231,-2.801):
  f.box(MATTE,x,-1.372,3.123,.076,.078,1.069)
 for j in range(6):
  f.box('#83878a',-4.974,-1.376,3.274+j*.163,4.434,.051,.031)
 for v in (-1.371,1.371):
  f.box(MATTE,-7.169,v,3.012,.085,.092,2.957)
  f.box(MATTE,-4.922,v,5.828,4.688,.093,.133)
 # Exterior stair across the lower blue wall, clear of the entry on the end.
 f.box('#909496',-6.375,-2.079,3.007,1.761,1.362,.132)
 for j in range(17):
  x=-.215-.307*j;z=.182+j*.176
  f.box('#92999a',x,-2.077,z,.322,1.272,.063)
  f.box('#54616b',x,-2.077,z+.063,.262,1.243,.013)
 for v in (-1.474,-2.663):
  for j in range(5):
   x=-.089-1.336*j;z=.231+.719*j
   f.box(COLD,x,v,z-.134,.048,.052,1.083)
  for j in range(6):
   u=.23+j*.142
   bar(f,(.017,v,u-.044),(-5.45,v,u+2.851),.016 if j<5 else .031,COLD)
   bar(f,(-5.45,v,u+2.851),(-7.23,v,u+2.851),.017 if j<5 else .031,COLD)
  bar(f,(.022,v,.102),(-5.488,v,2.988),.081,COLD)
 for v in (-1.494,-2.678):
  f.box('#707b81',-7.202,v,.064,.077,.098,3.896)
 for j in range(6):f.box('#939fa5',-7.174,-2.078,3.108+.143*j,.049,1.196,.041)
 counter(f,4.796,.451,1.87)
 for u in (3.908,5.213):
  f.post('#b39271',u,-1.143,.523,.066,.213)
  for k in (-1,1):
   for q in (-1,1):f.box('#99775a',u+.109*k,-1.143+.102*q,.064,.051,.048,.462)
 row(f,-6.799,-3.799,4,-1.16)
 lamp(f,3.871,-4.222,3.053);lamp(f,-5.934,-4.906,2.859)
 cycle(f,7.07,-.292,1.427,'#7c6453')

def bike3(f):
 pad(f,.081,-.472,13.621,9.574)
 apron(f,-5.967,5.984,-16.418,-5.237)
 for i in range(6):
  f.box('road:#a6a39c',.009,-6.383-1.778*i,.046,11.899,.018,.006)
 f.box('road:#a7a9a2',.013,-16.391,.042,11.94,.136,.038)
 # Campus Home 920. Green cabin tints and narrow blue tariff boards.
 g=unit(f,'#1b4839','#173c32',-2.91,.613,6.688,2.67)
 h=unit(f,'#214833','#173e32',3.421,1.096,5.77,2.721)
 door(g,-.746,1.653,.132,1.983)
 ribbon(g,1.707,1.647,1.974,.581,2)
 door(h,-1.753,1.465,.126,2.276)
 ribbon(h,.812,1.626,2.035,.613,2)
 awning(g,0,2.788,6.782,1.827,'#29413f',.122)
 awning(h,0,2.794,5.817,1.38,'#27423f',.132)
 for x in (-3.231,3.218):
  g.box('#264c43',x,-1.753,.052,.098,.112,2.603)
 letters(h,'BIKE REPAIR',.852,-.05,2.865,.434,.713)
 badge(h,-1.824,-.029,2.863,.352)
 g.box('#2d5171',-2.435,-.104,.749,1.157,.082,1.554)
 for j,s in enumerate(['自行车','电动车','配件']):
  g.label('light:#c9d1ce',s,-2.407,-.166,1.934-.344*j,.214,1.12)
 g.box('#65acb6',.488,-.139,1.306,.517,.073,.916)
 for j in range(5):g.panel('#386a7a',.483,-.188,1.412+.136*j,.321,.015)
 side=sub(f,-6.272,.613,-pi/2)
 side.box('#244065',-.01,-.121,.26,1.061,.089,1.45)
 for j,s in enumerate(['精修','自行车','电动车']):
  side.label('light:#fafaf8',s,-.011,-.181,1.362-.36*j,.203,1.046)
 counter(f,-1.596,-1.318,2.044)
 # A low folded tarp covers the right-hand display in the newer photograph.
 def fabric(i,j):
  u=i/12;v=j/5
  z=.168+.906*(1-(v*2-1)**4)+.041*cos((i+j)*1.364)+.047*sin(2.383*i)
  if i in (0,12):z=.13+.09*sin(i+v*2)
  return 2.38+3.998*u,-3.234+v*2.742,z
 for i in range(12):
  for j in range(5):
   face(f,'#578975' if i%3 else '#4e8674',fabric(i,j),fabric(i+1,j),fabric(i+1,j+1),fabric(i,j+1))
 for x in (3.139,4.584,5.754):
  for i in range(12):
   a=i*pi/6;b=(i+1)*pi/6
   bar(f,(x+.274*cos(a),-1.794+.23*sin(a),1.1),(x+.274*cos(b),-1.794+.23*sin(b),1.1),.024,TIRE)
 row(f,-5.791,-3.922,9,-1.362,.588)
 g.post('#e2ddd4',-.723,-.418,2.354,.121,.127)
 g.post('#768582',-.723,-.418,2.462,.217,.027,8)
 g.post('#e9e4d8',-1.649,-.221,2.462,.091,.071,7)

def canopy4(f):
 # Shallow metal barrel with repeated springing steel hoops below.
 C='#ccc8b6';D='#b4ad98'
 def arc(x,y,t=0):return x,y,3.013+.911*(1-(x/4.923)**2)+t
 for i in range(18):
  x=-4.923+i*.547;u=x+.547
  face(f,C if i%2 else '#cbcabf',arc(x,-3.86),arc(u,-3.86),arc(u,3.86),arc(x,3.86))
  face(f,D,arc(x,-3.86,-.055),arc(x,3.86,-.055),arc(u,3.86,-.055),arc(u,-3.86,-.055))
  if i%2==0:bar(f,arc(x,-3.86,-.061),arc(x,3.86,-.061),.032,D)
 for j in range(5):
  y=-3.831+j*1.913
  for i in range(12):
   x=-4.923+i*.8205
   bar(f,arc(x,y,-.084),arc(x+.8205,y,-.084),.052,'#ab8868' if j==0 else D)
  for s in (-1,1):
   f.box(D,4.753*s,y,.061,.087,.089,2.975)
   bar(f,(4.753*s,y,2.141),arc(3.557*s,y,-.093),.041,D)

def bike4(f):
 pad(f,.081,-.247,10.577,9.849)
 apron(f,-4.669,5.166,-6.34,-5.122)
 canopy4(f)
 g=sub(f,-1.943,-1.025)
 g.box('#d9d7ca',0,2.19,.066,4.868,4.38,2.943)
 g.box('#b7b5ac',0,2.18,3.009,4.99,4.471,.144)
 door(g,.918,1.586,.094,2.161)
 g.box('#fdf5e7',.861,-.097,2.345,2.989,.121,.569)
 shop_sign(g,'精修自行车','#a72921',None,.863,-.174,2.418,2.841,.423,0)
 for j,s in enumerate(['精修','红字自行车']):
  shop_sign(g,s,'#a43733',None,-1.559,-.027,2.367-j*.521,.869+.412*j,.406,0)
 board(g,-.664,-.596)
 counter(g,2.279,-.884,1.675)
 g.box('#229862',-1.948,-.563,.083,.484,.545,.959)
 g.box('#43ab79',-1.948,-.563,1.044,.517,.594,.065)
 row(f,1.364,-.315,6,-1.344,.534)
 row(f,1.431,1.776,6,-1.372,.543)
 cycle(f,-1.446,-3.032,.135,'#e1b545')
 # Freestanding red and gold shop sign near the queue.
 a=sub(f,1.41,-3.913,-.231)
 # The leaning sign has large blue edging on the two light bottom rows.
 # Folded aluminium backing, two narrow edges with a faded red-orange print.
 face(a,'metal:#a19884',(.467,.034,.104),(-.467,.034,.104),(-.467,.334,1.816),(.467,.334,1.816))
 for j in range(28):
  z=.105+j*.061
  u=j/27
  col='#%02x%02x%02x'%(round(170+74*u),round(50+173*u**1.44),round(41+125*u**2.4))
  face(a,col,(-.467,.175*z,z),(.467,.175*z,z),(.467,.175*(z+.061),z+.061),(-.467,.175*(z+.061),z+.061))
 for x in (-.466,.466):bar(a,(x,.018,.101),(x,.323,1.817),.011,'#d5c5af')
 for z in (.101,1.816):bar(a,(-.466,.175*z,z),(.466,.175*z,z),.012,'#d5c5af')
 for name,col,outline,z,w,h in [('直销',WHITE,'#20509a',.198,.615,.257),('厂家',WHITE,'#20509a',.542,.613,.264),
   ('自行车','#fff8d9','#d79c38',.933,.746,.214),('凤凰牌','#149596',WHITE,1.23,.748,.204),
   ('永久牌','#2b5d9e',WHITE,1.497,.743,.206)]:
  shop_sign(a,name+'边',outline,None,0,.175*(z-.016)-.005,z-.016,w+.032,h+.032,0,.175)
  shop_sign(a,name,col,None,0,.175*z-.012,z,w,h,0,.175)
 bar(a,(0,.257,1.457),(0,.69,.068),.036,TIRE)
 lamp(f,-4.058,-4.277,2.844)

def bike6(f):
 pad(f,-.421,.089,11.269,8.327)
 apron(f,-5.834,5.061,-5.197,-4.053)
 g=unit(f,'#406887','#254968',-.546,0,6.638)
 door(g,1.506,2.208,.242,1.946)
 ribbon(g,-1.218,1.772,1.97,.553,3)
 g.box('#c5c3b6',-2.684,-.311,1.799,.718,.507,.565)
 g.panel('#65717a',-2.684,-.583,1.858,.557,.477)
 for i in range(4):g.panel('#b2b4b4',-2.683,-.602,1.926+i*.103,.537,.024)
 awning(g,1.853,2.535,3.079,1.36,'#315173',-.204)
 badge(g,1.493,-1.341,2.789,.351)
 letters(g,'No.6',2.852,-1.341,2.807,.231,.655)
 # Left trussed lean-to and plain corrugated extension to the right.
 awning(g,-1.929,2.713,4.35,2.312,'#445569',.106)
 g.box(MATTE,-1.957,-2.28,2.279,4.31,.072,.076)
 for i in range(18):
  x=-4.063+i*.233
  bar(g,(x,-2.285,2.321+i%2*.205),(x+.233,-2.285,2.526-i%2*.205),.016,COLD)
 for x in (-4.076,.206):g.box(MATTE,x,-2.264,.049,.068,.075,2.563)
 awning(g,4.278,2.469,2.936,1.938,'#a8bac2',.252)
 for u in (3.077,5.627):
  g.box('#936e57',u,-1.811,.073,.054,.064,2.167)
  bar(g,(u,-1.812,1.981),(u,-.013,2.392),.027,'#956e58')
 # Ladder, red hydrant and a low counter in the photograph.
 for v in (-.816,-.291):
  bar(f,(3.504,v,.069),(2.837,v,1.969),.029,'#976a4a')
 for j in range(6):
  x=3.414-j*.102;z=.313+j*.295
  bar(f,(x,-.819,z),(x,-.292,z),.029,'#8b674c')
 f.post('#6b4d3d',3.35,-3.501,.057,.491,.131)
 f.post('#9f4135',3.35,-3.501,.54,.421,.135)
 f.post('#bd5342',3.35,-3.501,.928,.049,.174)
 bar(f,(3.131,-3.501,.757),(3.568,-3.501,.757),.093,'#a33f33')
 counter(f,3.369,-1.984,1.741)
 row(f,-4.417,-2.521,6,-1.31,.567)
 cycle(f,4.167,-2.926,-1.148,'#8d3e43')

def tent(f,x,y):
 sides=3.044;d=sides/2
 g=sub(f,x,y)
 for i in range(4):
  t=sub(g,0,0,i*pi/2)
  t.box('#d0d2cf',-d,-d,.069,.047,.052,2.27)
  t.box('#37577b',0,-d,2.108,sides,.041,.213)
  for j in range(4):
   a=j/4;b=(j+1)/4
   za=2.32+.81*a*a;zb=2.32+.81*b*b
   x1=d*(1-.932*a);x2=d*(1-.932*b)
   face(t,'#5485ab' if j==0 else '#dae3ec',(-x1,-x1,za),(x1,-x1,za),(x2,-x2,zb),(-x2,-x2,zb))
  bar(t,(-d,-d,2.23),(0,0,3.076),.022,COLD)
  if i in (0,3):
   shop_sign(t,'车行天下永久领先',WHITE,None,.072,-d-.035,2.145,1.667,.137,0)
   for k in (-1,1):ring(t,WHITE,-.959+.062*k,-d-.037,2.216,.056,.011)
 g.box('#335d74',0,0,3.12,.21,.213,.03)

def bike7(f):
 pad(f,.633,-.854,9.848,7.943)
 apron(f,-5.413,-4.257,-4.795,2.922)
 apron(f,-10.582,-4.682,-6.835,-4.799)
 apron(f,-4.683,3.499,-7.681,-4.816)
 g=unit(f,'#2d5874','#1d3544',-2.245,.022,2.78,5.927,.061,2.823)
 door(g,0,2.319,.08,2.071)
 awning(g,0,2.768,2.846,.533,MATTE,.124)
 badge(g,.01,-.513,2.78,.309)
 for x in (-1.31,1.303):g.box('#485667',x,-.487,.062,.059,.068,2.539)
 tent(f,.801,-1.729);tent(f,3.892,-1.729)
 counter(f,.532,-1.432,1.077)
 row(f,1.692,-2.441,6,-1.242,.592)
 row(f,.672,.53,6,1.079,.584)
 cycle(f,-3.182,-4.14,.248,'#d994a6',0,.064,True)
 # Small low stool seen by the open service door.
 f.box('#986448',-1.147,-3.696,.318,.393,.281,.046)
 for k in (1,-1):f.box('#8e573a',-1.147+.135*k,-3.696,.067,.067,.263,.258)

def bike8(f):
 from housing10 import hip
 # The school aerial shows a pale roof and a short lane west of the eaves.
 # Tie the lane into the south edge of Nanyang South Road.
 pad(f,0,-.353,17.022,12.333)
 apron(f,-8.479,8.573,-11.031,-6.486)
 # The white annex at the back of the cycle shelter.
 f.box('#e3ded0',1.858,3.378,.062,12.278,4.633,3.168)
 hip(f,1.858,3.378,3.221,12.735,5.161,.97,'#af5e51',1.02)
 for x in (-2.514,1.399,5.294):
  window(f,x,1.031,.787,1.314,1.467,'glass:#545956',True,'#d2c9af')
  for i in range(5):f.box('#abaca7',x+(i-2)*.237,.973,.821,.028,.029,1.413)
  f.box('#abaca7',x,.953,1.505,1.356,.039,.03)
 f.post('#f3f0e5',7.773,1.003,.058,3.097,.062)
 g=sub(f,-6.165,.137)
 g.box('#ddd0b7',0,1.511,.059,3.689,3.022,2.267)
 g.box('#79695d',0,1.399,2.326,3.724,3.262,.113)
 g.box('#362d2a',-.413,-.014,.089,1.54,.094,2.045)
 g.panel('#275685',-.953,-.076,.161,.546,1.927)
 g.box('#334d65',.812,-.061,1.038,.913,.065,1.024)
 for i,t in enumerate(['交大单车','八号修车点']):
  g.label('#f7eee2',t,.811,-.124,1.819-i*.221,.139,1.054)
 for j in range(4):g.panel('#babeba',.812,-.112,1.131+j*.093,.694,.018)
 counter(f,-3.702,-.721,1.955)
 # Grey arch supports and taut pale shelter panels.
 for j in range(5):
  x=-8.258+j*4.106
  for i in range(2):
   y=-.915-i*3.291
   for k in range(9):
    def point(t):
     a=t*pi/9
     return x,y+1.6455*cos(a),.816+1.921*sin(a)
    bar(f,point(k),point(k+1),.052,'#565e5f')
   for v in ((y-1.6455,y+1.6455) if i==0 else (y-1.6455,)):
    f.post('#555f62',x,v,.052,.795,.053,7)
 for i in range(9):
  y=-5.816+i*.722
  h=2.748
  face(f,'#e6debe' if i%2 else '#dfd8b8',(-8.344,y,h),(8.27,y,h),(8.27,y+.722,h),(-8.344,y+.722,h))
  f.box('#b19987',0,y,h-.049,16.517,.049,.049)
 for y in (-5.821,-2.594,.686):
  f.box('#5c5956',-.053,y,2.677,16.701,.082,.112)
 # Valve loops and folded tubes hung over the service counter.
 for i in range(6):
  x=-4.43+i*.34
  bar(f,(x,-1.393,2.742),(x,-1.393,2.49),.007,TIRE)
  ring(f,[TIRE,'#367866','#9d5141'][i%3],x,-1.393,2.293,.201,.03,11)
 row(f,.547,-1.319,11,-1.327,.633)
 row(f,.672,-3.794,10,-1.311,.669)
 a=sub(f,6.819,-5.904,-.119)
 a.box(MATTE,0,0,.087,1.691,.749,.081)
 for u in (-.758,.758):a.box(MATTE,u,0,.142,.065,.078,1.761)
 a.box(WHITE,0,0,.49,1.694,.094,1.633)
 a.panel('#ad392e',0,-.063,.512,1.634,1.586)
 for name,x,z,w,h in [('交大八号修车点',-.011,1.618,1.532,.363),('自行车',-.074,1.117,.979,.328),('厂家直销',.002,.655,1.321,.319)]:
  shop_sign(a,name,WHITE if z>1.6 else '#e0bd58',None,x,-.079,z,w,h,0)
 for x in (-5.666,2.211):
  f.box('#696664',x,-6.25,.066,.328,.326,.06)
  for k in range(4):f.post(['#9e4d36','#ce703e','#eddbbb','#c44636'][k],x,-6.25,.127+.136*k,.137,.128-k*.026,7)

# Each origin is with respect to the same west-to-east grid as housing10.
# Local x follows the shopfront and local -y faces the customer approach.
# The final nested rectangles describe solid ground-level obstacles only.
SPEC={
 1:(-323.853,-174.612,-5.542,'西18路口','蓝色箱体两侧有白色自行车轮廓和 No.1，长边为英文店招，短边挂蓝色竖幅。',bike1,
    [(-4.413,-1.427,3.094,1.418),(-2.48,-2.224,2.495,-1.427),(-5.903,-1.646,-4.386,1.683)]),
 2:(-129.782,-36.957,0,'铁生馆旁','上下两层铁皮箱错位，蓝色底层外露钢梯，红色上层有长条窗和悬挑。',bike2,
    [(-7.246,-1.477,2.105,1.477),(-7.24,-2.702,.092,-1.45),(6.23,-1.419,6.657,1.407),(3.822,-.141,5.873,.719)]),
 3:(40.244,-182.437,90,'东区篮球场','参考家园网东一区照片，深绿箱体、蓝白修车牌、窄高窗和靠路的自行车排架。',bike3,
    [(-6.318,-.799,.51,1.993),(.51,-.321,6.366,2.495),(-2.589,-1.648,-.452,-.794),(2.39,-3.154,6.531,-.621)]),
 4:(140.065,73.266,-90,'东18路口','弧形铁棚下的白色修车屋有红字门楣、零件板和红黄立式招牌。',bike4,
    [(-4.591,-1.154,.51,3.441),(-3.073,-2.267,1.262,-1.075),(1.322,-1.389,4.672,2.892)]),
 6:(-397.671,658.012,-90,'西52西侧','蓝色小屋正面有白框气窗和自行车轮廓，入口两侧是不同高度的钢架雨棚。',bike6,
    [(-3.914,-1.43,2.818,1.436),(-4.67,-3.441,-1.053,-1.431),(2.785,-2.463,4.521,-.209)]),
 7:(-304.187,256.176,-34.8,'西33南侧','西二区斜向小路边，深蓝色小站搭两顶蓝白尖顶帐篷，伞下排放自行车。',bike7,
    [(-3.687,-3.041,-.782,3.059),(-.029,-3.258,5.352,1.498)]),
 8:(-431.897,-370.28,180,'西10南侧','浅棚采用连续弯拱支承，白色小屋前有木柜台和交大八号修车点红招牌。',bike8,
    [(-8.112,.042,-4.287,3.267),(-4.349,1.023,8.116,5.797),(-4.925,-1.171,-2.485,.15),(.23,-4.777,7.439,.276)]),
}
# Camera origins along existing roads, or within the full-width paved aprons.
LOOK={
 1:((-335.182,-180.519),(-.832,-.782,1.622),31),
 2:((-128.056, -49.337),(-0.331, -0.717, 3.131),21),
 3:((59.045,-190.836),(0,-.741,1.692),42),
 4:((131.931,71.313),(.042,-1.046,1.823),18),
 6:((-404.711,649.469),(-.511,-1.241,1.668),26),
 7:((-311.70255, 252.71649),(0.381, -1.171, 1.511),15),
 8:((-421.787,-356.131),(.19,-1.091,1.608),24),
}
def frame(j,b=None):
 x,y,a=SPEC[j][:3]
 return Frame(b,CAMPUS.p(x,y),AX+radians(a))
def polygon(g,rect):
 x,y,u,v=rect
 return [[round(n,4) for n in g.p(a,b)[:2]] for a,b in ((x,y),(u,y),(u,v),(x,v))]
def uid(j):return 'local10-bike'+str(j)
# Keep counters, filled cycle racks and canopy posts solid at walking height.
# Open-air forecourts and the raised metal roofs remain walkable below.
def fixtures(j):
 boxes={
  1:[(-2.979,-2.088,-2.618,-1.701)],
  2:[(-7.092,-4.524,-4.779,-3.025),(6.741,-1.172,7.399,.593)],
  3:[(-6.089,-4.771,-.702,-3.122)],
  4:[(-2.329,-3.313,-.612,-2.783),(.839,-4.082,1.961,-3.368)],
  6:[(3.65,-3.711,4.813,-2.199)],
  7:[(-3.755,-4.485,-2.721,-3.811)],
  8:[(5.879,-6.306,7.699,-5.447)]}[j]
 poles={
  2:[(3.871,-4.222),(-5.934,-4.906)],
  3:[(-6.142,-2.471),(.306,-2.471)],
  4:[(-4.058,-4.277)]+[(s*4.753,-3.831+i*1.913) for s in (-1,1) for i in range(5)],
  6:[(-4.622,-3.599),(-.34,-3.599),(3.35,-3.501),(5.081,-3.147)],
  7:[(-.717,-3.251)],
  8:[(-8.258+i*4.106,y) for i in range(5) for y in (-5.851,-2.562,.729)]}.get(j,[])
 return boxes+[(x-.107,y-.107,x+.107,y+.107) for x,y in poles]

def record(j):
 g=frame(j);x,y,a,place,note,fn,boxes=SPEC[j]
 doorpt={1:(-1.702,-3.22),2:(2.928,-.451),3:(-3.44,-2.267),4:(-1.043,-4.22),6:(.861,-2.332),7:(-1.875,-4.827),8:(-6.504,-2.089)}
 return dict(id=uid(j),name=f'自行车维修 No.{j}（{place}）',levels=2 if j==2 else 1,note=note,
    walkDoor=list(g.p(*doorpt[j])[:2]),
    points=polygon(g,boxes[0]),courtFootprints=[polygon(g,box) for box in boxes+fixtures(j)],
    aliases=[f'{j}号修车点',place+'修车点']+(['小树林修车点'] if j==2 else []))
RECORDS=[record(j) for j in SPEC]
VIEWS=[(uid(j),uid(j),f'{SPEC[j][3]} · {j} 号修车点',CAMPUS.p(*eye,1.68),frame(j).p(*aim),lens)
       for j,(eye,aim,lens) in LOOK.items()]

def build_extra(data,mesh):
 for j,s in SPEC.items():
  b=Batch(uid(j),mesh)
  s[5](frame(j,b))
  b.flush()

 # Small service links are separate from the buildings to preserve their
 # individual camera framing. Neither route replaces an existing GIS way.
 b=Batch('local10-bike-paths',mesh)
 apron(frame(2,b),-2.299,2.541,-17.319,-6.064)
 campus=Frame(b,(0,0),AX)
 campus.box('road:#999998',-442.684,-353.932,-.026,4.767,77.122,.067)
 for x in (-445.07,-440.29):
  campus.box('road:#b7b3ad',x,-354.121,.036,.12,76.61,.033)
 campus.box('road:#a6a4a2',-430.72,-357.272,-.021,20.218,3.994,.063)
 b.flush()

EVIDENCE={uid(j):[n] for j,n in ((1,98),(2,127),(3,128),(4,129),(6,131),(7,132),(8,133))}

def adjust(poses):
 zones={1:(-.542,-.181,6.164,4.124),2:(0,-.922,8.67,5.493),3:(0,-.481,7.281,5.146),
        4:(0,-.25,5.495,5.215),6:(-.327,.036,5.936,4.415),7:(.505,-.487,5.139,4.537),
        8:(0,-.316,8.889,6.531)}
 strips=[(frame(j).p(x,y),frame(j).a,w,d) for j,(x,y,w,d) in zones.items()]
 strips+=[(CAMPUS.p(-442.67,-353.932),AX,2.804,38.569),
          (CAMPUS.p(-430.72,-360.212),AX,10.273,5.144),
          (CAMPUS.p(-129.783,-48.81),AX,2.611,5.982),
          (CAMPUS.p(51.235,-182.437),AX,5.915,6.296),
          (frame(7).p(-4.337,-5.914),frame(7).a,6.424,1.583)]
 def keep(p):
  x,y=p[:2]
  for o,a,w,d in strips:
   if abs(o[0]-x)>w+d or abs(o[1]-y)>w+d:continue
   u,v=local(o,a,p)
   if abs(u)<w and abs(v)<d:return False
  return True
 for k,v in poses.items():
  if k.startswith(('tree','lamp','planter','bench','shrub','fallen','shelter','bike','roadbike','ebike','notice','locker','vending')):
   v[:]=[p for p in v if keep(p)]
