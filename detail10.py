"""Small features resolved in the second round of cross-checks.
See CAMPUS10.md. These patches use the previous buildings' local reference frames.
"""
from math import *
from random import Random
from buildings import Frame
from hall8 import frame
from gates9 import trim
from food8 import face
from street10 import DB,key,rectangle,cleanup,edge
import innovation9 as si

def coffeeshell(b=None):return Frame(b,si.xyz(82.925,-18.22),si.A+pi)
def takeaway(f):
 # The level change and the short piers separating the three bays are visible from the parking aisle.
 AL='#b8b9b7';W='#e1dfdc';M='#525255';L='light:#fffbe6'
 g=coffeeshell(f.b)
 g.box(W,-8.161,-.053,.017,23.819,.186,4.544)
 g.box('#713b35',-8.12,-.211,4.33,23.771,.331,.12)
 g.box('#f0e9e1',-8.13,-.184,4.146,23.784,.477,.162)
 g.box('#b0a29b',-8.117,-.256,4.451,23.776,.41,.047)
 for i in (-20.294,4.319):
  g.box(W,i,-.376,-.023,1.118,.797,4.466)
 for j in range(6):
  u=(j-4.5)*3.995
  floor=.093 if j in (1,2,3) else .958
  g.box('#434346',u,-.164,floor,3.316,.074,3.875-floor)
  for n,(x,w) in enumerate([(-1.331,.503),(-.534,1.027),(.536,1.027),(1.325,.493)]):
   g.panel(('glass:#697675','glass:#555d59','glass:#626d6a','glass:#576060')[(j+n)%4],u+x,-.203,floor+.043,w,3.781-floor)
  for x in (-1.631,-1.054,1.054,1.634):
   g.box(AL,u+x,-.226,floor,.049,.081,3.865-floor)
  for z in (floor+.034,2.864,3.811):g.box(AL,u,-.232,z,3.296,.101,.067)
  if j in (1,2,3):
   g.box(AL,u,-.229,floor,.046,.076,2.793-floor)
   for t in (-1,1):
    g.box(AL,u+t*1.335,-.227,1.141,.567,.096,.048)
    g.box(AL,u+t*1.335,-.232,.916,.565,.069,.043)
    g.box('#a9b0a7',u+t*1.33,-.221,.301,.472,.039,.494)
   for x in [-.917,.916]:g.box('#e4decd',u+x,-.255,3.615,.173,.053,.044)
  if j==2:
   for x in (-.444,.449):g.box('#353632',u+x,-.242,3.529,.012,.012,.289)
   for j0,s in enumerate(('Coffee','Togo')):
    g.label('#a8a289',s,u-.113+.155*j0,-.254,3.252-.192*j0,.228,.624)
    g.label(L,s,u-.107+.155*j0,-.259,3.253-.192*j0,.204,.703)
   for i in range(12):
    t=tau*i/12;r=t+tau/12;x=u-.697
    face(g,L,(x,-.261,3.354),(x+.088*cos(t),-.261,3.354+.088*sin(t)),(x+.088*cos(r),-.261,3.354+.088*sin(r)))
 # Linear stone edging and low hedge. No unrelated trees in the window sightline.
 rng=Random(171)
 for u,w in [(-14.944,4.828),(-8.733,6.841),(-2.929,3.09)]:
  g.box('road:#7a7875',u,-.816,.013,w,.996,.464)
  g.box('road:#b7b4ab',u,-.812,.45,w+.044,1.061,.069)
  g.box('#59453b',u,-.824,.509,w-.122,.893,.055)
  for i in range(round(w*6.77)):
   x=u+(i+.48-round(w*6.77)*.5)/6.77
   a=frame(g,x,-.774+rng.uniform(-.21,.21),rng.random()*tau)
   a.box('leaf:#48513a',0,0,.553,.239,.402,rng.uniform(.13,.29))
   for k in range(11):
    d=frame(a,0,0,k*2.41)
    t=rng.uniform(.07,.306);h=rng.uniform(.728,1.114)
    c=rng.choice(('leaf:#263e24','leaf:#57572a','leaf:#4c6238','leaf:#33452d','leaf:#764b38'))
    face(d,c,(.003,0,.637),(t*.611,-.061,h-.127),(t,0,h),(t*.615,.074,h-.097))
def obs():
 g=coffeeshell()
 return [rectangle(g,x,-.822,w,1.025) for x,w in [(-14.944,4.828),(-8.733,6.841),(-2.929,3.09)]]
def adjust(poses):cleanup(poses,[(coffeeshell(),-9.774,-3.452,22.283,7.248)])
def yuandian():
 b=DB[33];p=b['points']
 return edge(None,p[0],p[1])[0]
g=coffeeshell();t=yuandian()
VIEWS=[
 ('coffee10',key(124),'思源楼 · 咖啡窗',g.p(-6.269,-7.949,1.704),g.p(-10.513,-.218,2.122),26),
 ('eryuan10',key(33),'洱源特产 · 转角',t.p(-6.064,-8.512,1.65),t.p(-.568,-.366,2.154),22)]
