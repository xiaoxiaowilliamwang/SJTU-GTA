"""Estimated finish details at the three road-to-door connections, in wall frames."""
from buildings import Frame,Batch
from math import atan2,hypot
from shapely import LineString,Point
def generate(data,mesh):
 for rec in data['buildings']:
  name=rec['name']
  if name!='西9':continue
  q=rec['points'];c=Point(rec['entry'])
  a,d=min(zip(q,q[1:]+q[:1]),key=lambda pair:LineString(pair).distance(c))
  b=Batch(rec['id'],mesh);f=Frame(b,rec['entry'],atan2(d[1]-a[1],d[0]-a[0]))
  n=16 if name=='第一餐饮大楼' else 10
  f.box('road:#918a80',0,-2.42,-.054,.6*n,4.84,.051)
  for i in range(n):
   for j in range(12):
    col=['#b9b1a4','#c5bcb1','#c0b6aa','#c0b7a9'][(i+3*j+i*j)%4]
    f.box('road:'+col,.6*(i+.5-n/2),-.4*(j+.5),-.004,.59,.391,.012)
  for i in range(18):
   f.box('road:#d39849',.285*(i-8.5),-2.75,.008,.274,.29,.006)
   for k in range(-2,3):f.box('#e2b25b',.285*(i-8.5),-2.75+.052*k,.014,.214,.018,.003)
  for side in (-1,1):
   x=side*(n*.3-.18)
   f.box('#5b5c5a',x,-1.94,.009,.22,2.96,.009)
   for j in range(46):f.box('#a8a7a1',x,-.51-j*.063,.018,.21,.025,.003)
  if name=='西9':
   f.box('wall:#938477',0,-.04,0,16.5,.12,.45)
   for s in (-1,1):
    x=s*4.5
    f.box('#b8b5a7',x,-.10,.38,.16,.22,17.3)
    for j in range(6):f.box('#696361',x,-.15,1.1+j*3,.18,.19,.041)
    for j in range(5):f.box('#dbc4aa',s*5.48,-.045,3.13*j+3.25,5.39,.112,.10)
   for j in range(5):
    for s in (-1,1):
     f.panel('#ceb49c',s*1.67,-.041,3.6+j*3.1,.102,3.08)
   f.box('#aca191',0,-.19,4.44,3.55,.47,.11)
   for j in range(3):
    f.box('#614d3e',(j-1)*1.03,-.1,4.62,.94,.14,1.62)
    f.panel('glass:#748d92',(j-1)*1.03,-.176,4.68,.855,1.5)
    f.panel('#cdc9bc',(j-1)*1.03,-.186,5.72,.86,.053)
  b.flush()
