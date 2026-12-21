"""Short spring sprays on slender arching branches around Siyuan Lake."""
from environment import Kit
from math import *
from random import Random
def make(far):
 g=Kit();rng=Random(63013);u=rng.uniform
 def p(x,y,z):return (x+.19*sin(z*.71),y+.039*sin(z*1.8),z)
 for i in range(10):
  g.rod('#cec8b8' if i<2 else '#645546',p(0,0,.52*i),p(0,0,.52*(i+1)),.249-.016*i,.233-.016*i,10)
 for j in range(13):
  t=j/13;a=j*2.399;z=1.98+t*2.72;r=u(2.9,4.28)*(1-.58*t*t)
  h=5.46+3.6*t+u(-.36,.44)
  root=p(0,0,z)
  knee=p(.36*r*cos(a+.12),.36*r*sin(a+.12),z+(h-z)*.68)
  g.rod('#5b4e41',root,knee,.143-.068*t,.079,7)
  for k in range(4):
   b=a+.262*(k-1.52);R=r*u(.72,1.09)
   H=h+u(-.65,.5)
   tip=p(R*cos(b),R*sin(b),H)
   mid=p(.705*R*cos(b),.705*R*sin(b),H+.13)
   g.rod('#665a46',knee,mid,.061,.031,5)
   g.rod('#766b49',mid,tip,.031,.014,4)
   for n in range(12 if not far else 7):
    A=b+u(-.161,.161);D=R*u(.59,1.21)
    start=p(D*cos(A),D*sin(A),H+u(-.32,.22))
    g.rod('#767549',tip,start,.014,.006,3)
    size=min(H-u(.66,2.91),u(1.58,4.64))
    L=u(.012,.025) if not far else u(.056,.116)
    col=rng.choice(['leaf:#627634','leaf:#859843','leaf:#839040','leaf:#768b49','leaf:#96a34c'])
    m=12 if not far else 6
    def K(i,side):
     f=i/m;o=.49*(1-exp(-4*f))+.099*sin(1.85*f+2*b)+.087*sin(8*f+b)
     v=side*(.35+.65*sin(pi*f)**.44)*L
     return (start[0]+o*cos(A)+v*cos(2*A+n),start[1]+o*sin(A)+v*sin(2*A+n),start[2]-f*size+side*.015)
    for i in range(m):
     g.add(col,[K(i,-1),K(i,1),K(i+1,1),K(i+1,-1)],[(0,1,2,3)])
     if not far:
      for side in (-1,1):
       x,y,z=K(i,side*.56)
       tilt=A+side*u(.68,2.74)
       width=u(.015,.043)
       L=u(.092,.234)
       def spray(a,v,z0):return x+a*cos(tilt)-v*sin(tilt),y+a*sin(tilt)+v*cos(tilt),z-z0
       # Separate pointed leaves on a hanging shoot, with air between sprays.
       g.add(rng.choice([col,'leaf:#96a44d','leaf:#819649','leaf:#657733']),
             [(x,y,z),spray(.54*L,-width,.062),spray(L,0,.21+L*.49),spray(L*.55,width,.052)],[(0,1,2,3)])
 return g.parts()
