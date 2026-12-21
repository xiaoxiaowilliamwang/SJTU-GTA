"""Yulan Garden. The two frontage views use marker 7 and 34, and the 2018 opening notice.
See DETAIL10.md. Local shop coordinates are centred on the north-facing door.
Only the visible display behind the threshold is modelled. There is no shop floor simulation.
"""
from math import *
from hall8 import frame,volume
from gates9 import trim
from food8 import face
from service10 import wall
from random import Random
GRAPHITE='#4a4c4d';DARK='#242834';AL='#b6b8b6'
def rack(g,x,y,w,n=3):
 # Rows behind the open entrance. The packaging colours, proportions and number are estimates.
 r=Random(534+int(x*167))
 g.box('#35373b',x,y,.156,w,.357,1.479)
 for k in range(6):
  t=.146+k*.269
  g.box('#292929',x,y-.061,t,w,.651,.044)
  g.box('#9b8c74',x,y-.389,t+.012,w,.018,.026)
  for j in range(n):
   u=x+((j+.5)/n-.5)*w
   m=r.choice(('#9b372e','#9c4121','#725442','#3d774e','#d5b34c','#e9d2a1','#3777a7','#323336'))
   z=r.uniform(.144,.211)
   g.box(m,u,y-.297,t+.047,w/n*.892,.135,z)
   g.box('#d7c79f',u,y-.368,t+z*.693,w/n*.689,.008,.032)
 for s in (-1,1):g.box('#292826',x+s*w*.5,y,.123,.036,.609,1.447)
def portal(g):
 # The kiosk turns an outside corner. Separate doors, stock silhouettes and a shallow ceiling
 # keep their parallax from the pavement, but stop before areas not seen in the references.
 g.box('road:#a9a197',0,2.54,.006,5.41,5.373,.088)
 g.box('#363a39',0,2.541,3.11,5.679,5.486,.138)
 for i in range(29):g.box('#53565b',0,i*.177,3.058,5.531,.034,.065)
 for x in (-1.339,1.194):
  for i in range(3):g.box('light:#fffae9',x,.64+i*1.774,3.021,1.621,.139,.067)
 g.box('#aaa699',0,4.552,.111,5.533,.183,3.082)
 g.box('#bcb6a6',2.757,1.966,.084,.205,4.355,3.028)
 for x in (-1.47,.845):rack(g,x,3.151,2.289,17)
 rack(g,-1.882,2.172,1.054,8)
 # Brown chairs and the visible end of the counter in the shop window.
 g.box('#b69268',1.28,.892,.814,2.38,.763,.081)
 for s in (0,1):
  t=frame(g,.383-s*.645,1.076,-pi/2)
  t.box('#816246',0,0,.529,.461,.483,.044)
  for a in (-.198,.198):
   for b in (-.193,.193):trim(t,'#77797a',(a*1.12,b*1.11,.104),(a,b,.544),.017)
  t.box('#7b5c48',0,.181,.543,.461,.062,.431)
 for s in (-2.642,-.323,.378,1.084,1.804,2.567):
  g.box(GRAPHITE,s,-.273,.081,.081,.135,2.982)
 for z in (.092,2.953):g.box(GRAPHITE,1.139,-.269,z,2.884,.141,.102)
 g.box('#494b4d',1.142,-.271,.082,2.881,.136,.218)
 for i in range(4):
  u=.049+i*.717
  g.panel(('glass:#566362','glass:#485058','glass:#657075','glass:#485053')[i],u,-.27,.303,.674,2.644)
  g.panel('#797d7a',u-.29,-.282,.409,.017,2.357)
 # White transfer on the inside of the shop glass, interrupted by the posts.
 from shopletters12 import sign
 sign(g,'LAWSON','#f2f2eb',None,1.336,-.295,2.105,1.114,.2,0)
 sign(g,'罗森','#f2f2eb',None,1.979,-.295,2.111,.081,.185,0)
 for s in (-1,1):
  # Both doors rotate out beneath the overhang, with a walk-width clear opening.
  f=frame(g,-1.481+s*1.092,-.267,s*1.267)
  for u in (0,-1.069*s):f.box(GRAPHITE,u,0,.082,.067,.078,2.904)
  for z in (.091,2.918):f.box(GRAPHITE,-.539*s,0,z,1.113,.068,.087)
  f.panel('glass:#5d686c',-.535*s,.005,.175,.995,2.739)
  f.box('#363a38',-.532*s,0,1.013,1.068,.109,.107)
  f.box(AL,-.941*s,-.104,.809,.043,.054,.609)
  for z in (.834,1.398):f.box(AL,-.941*s,-.054,z,.039,.139,.031)
  for t in range(4):
   a=pi*.5*t;u=-.51*s;h=1.844
   trim(f,'#b13428',(u+.147*cos(a),-.019,h+.193*sin(a)),(u-.147*sin(a),-.019,h+.193*cos(a)),.021,5)
 g.box('#413e38',-1.467,-.203,.082,2.179,.25,.026)
 for j in range(21):g.box('#e2c151',-2.491+j*.101,-.287,.108,.061,.064,.003)
def shop(f,lawson):
 # Columns and silver lining are not part of the blue sign.
 g=frame(f,19.627,9.49,pi)
 lawson(g,5.226)
 portal(g)
 side=frame(f,22.34,.901,pi/2)
 lawson(side,16.819)
 wall(side,0,-.258,.221,16.843,2.794,14,1,'#373d42',.121)
 for i in (0,1,2,3,4,5,6,7,8,9):
  side.box(GRAPHITE,(i-4.5)*1.696,-.36,.064,.058,.069,2.933)
 side.box(GRAPHITE,0,-.286,.057,16.852,.201,.19)
 for u in (-4.443,4.553):
  side.box('#363f3f',u,-.416,.072,.098,.092,2.978)
  side.box('#315b4e',u,-.451,.429,.894,.066,1.332)
  for j in range(4):side.panel('#d9d9c2',u,-.487,.626+j*.177,.68,.116)
  side.box('#b1b5ac',u,-.448,.344,1.033,.594,.117)
 for x,y in ((22.414,9.518),(16.933,9.524)):
  f.box('#50565a',x,y,.036,.458,.497,4.248)
  for j in range(3):f.box('#343637',x,y,.899+j*1.021,.483,.524,.019)
 for i in range(3):
  u=-1.611+1.616*i
  g.box('glass:#778e94',u,-2.034,4.178,1.563,3.604,.091)
  for j in (0,1,2):g.box('#404448',u,-.405-j*1.666,4.128,1.647,.089,.108)
  g.post('#333937',u,-2.094,4.013,.153,.082)
  g.post('light:#fff8e1',u,-2.094,4.007,.009,.065)
 for i in range(4):g.box('#333839',-2.437+i*1.624,-2.041,4.063,.084,3.904,.185)
 g.box('#939593',0,-3.975,4.077,5.036,.182,.278)
 # The east wing ends in the red wall visible immediately next to the convenience store.
 g.box('#b56e50',4.301,1.749,.052,3.296,4.104,4.009)
 for t in range(11):g.box('#955037',4.283,-.307,.303+t*.357,3.152,.026,.018)
 for t in range(3):g.box('#90523d',3.342+t,-.316,.081,.016,.027,4.012)
 f.box('road:#b5b3af',18.173,16.111,.018,22.82,13.205,.057)
 for i in range(19):
  f.box('#9a9994',18.217,9.83+i*.687,.075,22.775,.012,.005)
  for t in range(8):
   x=8.49+t*2.57+(i%2)*.631
   f.box('#aaa69c' if (t+2*i)%5 else '#888580',x,10.028+i*.687,.076,1.019,.286,.006)
 # The existing angled transparent corner on the southwest was retained during the renovation.
 f.box('#3e4546',-20.243,-14.717,-.039,6.66,10.411,10.194)
 for x,y,t,w in [(-20.228,-19.966,0,6.661),(-23.654,-14.732,-pi/2,10.455)]:
  r=frame(f,x,y,t)
  wall(r,0,-.038,.189,w,10.092,round(w/1.391),7,'#414a51',.117,True)
  for k in range(2):r.box('#30393d',0,-.049,4.12+5.993*k,w,.204,.174)
 for t in range(5):f.box('glass:#72878c',-22.866+1.313*t,-14.697,10.215,1.265,10.377,.099)
 for i in range(6):f.box('#5c6465',-23.547+i*1.313,-14.692,10.197,.066,10.487,.147)
