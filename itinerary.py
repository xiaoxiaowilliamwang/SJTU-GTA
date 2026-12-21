from pathlib import Path
import json, math
legs=json.load(open('gis/course.json'))
def at(k,s):
 pts=legs[k]['points']
 for a,b in zip(pts,pts[1:]):
  d=math.dist(a,b)
  if s<=d:return [a[i]+(b[i]-a[i])*max(0,s)/d for i in (0,1)]
  s-=d
 return pts[-1]
def road(k,s,dist=20,aim=2.6,lens=24):
 return (*at(k,s),1.66),(*at(k,s+dist),aim),lens
views=[
('西9 · 宿舍门外',(-129,-433,1.65),(-119,-431,3.4),20),
('西区宿舍',*road(0,22)),
('西区林荫道',*road(0,103)),
('宿舍区转角',*road(0,157)),
('通往一餐',*road(0,305)),
('一餐南侧',*road(0,390)),
('第一餐饮大楼',(-310.4,-110.6,1.66),(-303,-109.3,3.25),16),
('思源南路西段',*road(1,114)),
('思源南路通道西口',(-107,-100.34,1.65),(-80,-91.28,2.2),27),
('思源南路通道内',*road(1,281,12,1.8,23)),
('向东骑行',*road(1,350)),
('东区教学楼群',*road(1,538)),
('东上院北侧',*road(1,654)),
('东上院 · 入口',(320,-110,1.66),(318,-121,4),22),
('思源湖 · 三帆',(-443,-287,2.25),(-435,-234,4.45),52),
('思源湖 · 燕云亭',(-395,-319,1.66),(-404,-310,3.1),28),
('包玉刚图书馆',(-439,-175,1.66),(-440,-142,9.0),22),
('思源湖 · 包图',(-503,-277,20),(-440,-152,6),36),
('南大门',(1047,-89,2.2),(1032,-46,8.6),31),
('主图书馆',(245,188,24),(231,294,20),27),
('思源湖 · 南岸',(-448,-373,1.66),(-453,-236,7),32),
('一餐西侧',(-309,-126,2),(-297,-108,5),25)]
if __name__=='__main__':
 from PIL import Image
 import subprocess as sp,sys
 w=int(sys.argv[1]);samples=int(sys.argv[2]);out=Path(sys.argv[3]);out.mkdir(exist_ok=True)
 h=w*9//16
 lines=''.join(' '.join(map(str,[*e,*a,l,0]))+'\n' for n,e,a,l in views)
 cp=sp.Popen(['build/film',str(w),str(samples)],stdin=sp.PIPE,stdout=sp.PIPE)
 cp.stdin.write(lines.encode());cp.stdin.close()
 for j,(n,e,a,l) in enumerate(views):
  im=Image.frombytes('RGB',(w,h),cp.stdout.read(w*h*3))
  im.save(out/f'{j:02}.jpg',quality=95,subsampling=0)
 assert cp.wait()==0
