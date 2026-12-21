"""Four hand-drawn characters in the proportions of the east tablet and south stele.
Stroke paths are original approximations in a 100 x 100 square."""
from math import hypot
from shapely import Polygon,union_all
from functools import lru_cache
from buildings import tess
STROKES=[
 ['40,5,3 52,9,10 54,19,4','10,30,2 23,32,7 56,25,6 76,22,10 85,24,2',
  '34,34,6 25,47,5 12,55,1','58,32,1 69,37,7 78,47,4','59,40,8 55,51,7 43,67,6 25,81,4 4,89,1',
  '26,51,2 38,60,6 56,76,7 78,89,11 95,87,1'],
 ['14,11,3 25,17,9 25,25,3','6,46,2 23,38,8 17,53,4 23,59,7 18,70,3 11,78,1',
  '3,83,3 14,76,6 30,76,7 58,84,8 81,85,11 97,81,2',
  '39,14,3 69,7,8 72,10,6 55,25,2','46,20,2 57,25,6 62,32,3',
  '36,28,6 33,70,3','35,33,3 73,26,6 80,30,7 76,67,6 72,71,8 64,63,1',
  '37,46,4 68,40,4','36,57,3 67,52,5','56,29,6 52,68,3'],
 ['10,47,3 22,48,7 49,40,6 75,35,8 88,36,2','51,5,3 57,12,10 48,42,7 39,61,6 23,77,4 7,85,1',
  '49,44,2 63,65,6 79,80,10 96,84,1'],
 ['36,7,4 21,15,7 24,40,5','24,23,4 35,19,4','24,33,4 36,30,4','43,7,3 58,19,4','56,5,4 42,21,2',
  '42,22,3 57,33,4','58,20,5 39,36,2','65,12,3 80,8,6 75,36,5','64,21,4 78,18,4','64,30,3 77,27,4',
  '16,37,3 12,55,7','17,43,4 81,36,4 90,39,7 79,51,1','31,55,3 62,48,5 66,51,4 48,63,3',
  '43,61,2 53,66,7 52,82,6 47,92,8 34,83,1','9,74,2 22,75,6 67,67,5 88,66,7 95,68,2']]
@lru_cache(None)
def forms(k):
 ink=[]
 for line in STROKES[k]:
  q=[tuple(map(float,x.split(','))) for x in line.split()]
  for (x,y,w),(X,Y,W) in zip(q,q[1:]):
   d=hypot(X-x,Y-y)*2;u=(Y-y)/d;v=(x-X)/d
   ink.append(Polygon([(x+u*w,y+v*w),(X+u*W,Y+v*W),(X-u*W,Y-v*W),(x-u*w,y-v*w)]))
 p=union_all(ink).buffer(.528,quad_segs=2,join_style='round').simplify(.23)
 return list(tess(p))
def tablet(f,c,y,z,h,pitch):
 for k in range(4):
  v=[f.p((k-1.5)*pitch+h*((x-50)/100+.089*(.5-t/100)),y,z+(1-t/100)*h) for tri in forms(k) for x,t in tri]
  f.b.put(c,v,[(i,i+1,i+2) for i in range(0,len(v),3)])
