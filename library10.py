"""Model catalogue shared by standalone GLB, Blender and the interactive inspection atlas.
No scaling or global simplification. Keep all source geometry in metres.
"""
from pathlib import Path
from collections import defaultdict
import json,math
import numpy as np
import site8,site9,site10,courts10
from street10 import key
from generate import scene
SOURCE={**site8.IDS,**site9.IDS,**site10.IDS,**site10.EXTRA_IDS}
SOURCE.update({key(i):v for v,ids in [('schools',[5,14]),('third',[7,232,233]),('main_library',[9,273]),('north',[11,16]),('schools',[24]),('dorm_east',[112,113,114]),('lakeside',[154])] for i in ids})
SOURCE.update({'sjtu300':'siyuan','siyuan_square':'west7','n2835240260':'stonework','siyuan_lawn':'lawn','siyuan_sails':'stonework','w197995457':'field10','w130800152':'field10'})
OLD={
 1:'一餐的红顶折翼和向内收的南门。门窗依校图照片估算，后侧按斜俯视角分段。',
 3:'霍英东体育中心。白色主馆圆顶、环绕的低翼及弧形入口台阶。外圈曲率为估计。',
 4:'四餐沿路的低长窗带和向西的玻璃入口。后场按屋面关系估算。',
 5:'下院红砖外廊和可穿行过厅。结合思源湖西北侧的步行方向检查了入口。',
 6:'菁菁堂的折线屋顶、玻璃门厅、售票处和大台阶。入口方向按校图与巡游画面调整。',
 7:'三餐沿文俊路一侧退进的入口与台阶，瑞幸独立列号。屋顶按斜俯视关系划分。',
 9:'主图书馆。多翼体块、屋面光伏、前部廊柱和连接各阅览区的连廊。注意区分东侧图书信息大楼。',
 11:'信息楼的转折红砖立面与连续条窗。核对了和包玉刚图书馆之间的通道。',
 14:'中院折转长翼、内侧走廊及穿楼通道。入口楼梯、廊柱与教室开间按照片推算。',
 16:'包玉刚图书馆。转角窗带、屋顶突出体、面向碑池的柱廊及入口台阶。',
 21:'东下院围合院落和相接的走廊，东侧入口留出穿行净空。',
 22:'东中院的多排平行楼翼和跨接连廊。楼层、窗带和入口楼梯依校园实景推算。',
 23:'东大门古典门楼、绿色瓦顶、翼墙、门前广场和内外车道。柱间可以通行。',
 24:'程及美术馆的弧形玻璃外墙、开口和沿湖转折的轮廓，幕墙分格近似。',
 42:'陈瑞球楼的围合平面、中庭与南向玻璃门厅，按校图和地面影像核对。',
 54:'行政 B 楼。红砖外墙、塔楼和下层白色廊柱及相邻连廊。',
 55:'行政 A 楼。前庭几何花园、门廊和石阶。种植位置为景观范围估计。',
 165:'李政道图书馆。双翼体量、深色竖向分格、入口平台及诺贝尔山。',
 112:'东27，按东区宿舍群影像分段建模，阳台及开窗为同组推定。',
 113:'东25，修车点一侧可见公寓立面。重复开间与栏杆由同组推定。',
 114:'东23，靠近修车点的山墙与宿舍长翼。开间由同组推定。',
 124:'思源楼西侧主入口和广场。北侧咖啡窗、红色横向线脚和花坛来自思源交境巴黎学院视角。',
 154:'燕云亭。弧形屋面、题额、亭柱和临水一侧，保留亭下行人通路。',
 232:'三餐左侧瑞幸咖啡。蓝色门楣、白色店名与沿街玻璃，按校图照片的拍摄时期复原。',
 233:'捭阖坊的退距、开窗和临水空间。沿岸小径和桥另在完整校园场景中。',
 273:'图书信息大楼。调整高层轮廓、竖向立面和与低层裙楼的交接。'
}
NOTES={key(i):v for i,v in OLD.items()}
# Name these by ID, since they predate some source-table ordinal changes.
NOTES.update({'w295065784':OLD[165],'w292024321':'校车站环形候车顶棚、中央立柱和两侧雨挡，保留可进入的候车区域。',
 'w284800630':'五餐的红色桁架和门前铺面。北侧另按校图补建校园饼屋。',
 'w539393588':'六餐的入口、玻璃窗带和外侧屋面，依据校图相片和航拍区分各面。',
 'w762198744':'七餐低屋面、外廊与分段窗带。开窗尺寸和后勤入口按航拍估计。',
 'r16439961':'二餐的长翼、南侧入口和连廊，按多角度校图与实景区分入口和后场。',
 'r17362243':'东上院分翼体量、玻璃转角与院落。以航拍、校图和同区域教学楼影像交叉核对。'})
NOTES.update(site10.NOTES)
for mod in site10.PARTS:
 for k,note in getattr(mod,'NOTES_APPEND',{}).items():NOTES[k]=NOTES.get(k,'')+note
for k,v in site9.IDS.items():
 if v=='innovation9' and k not in NOTES:NOTES[k]=site9.NAMES.get(k,'学创楼群')+'。按校图实景和屋面位置区分各翼，背面、开窗与设备为推算。'
def more():
 out=[]
 def put(k,title,note,parts=None,cat='校园地标',view=None,origin=None):
  out.append(dict(id=k,name=title,note=note,parts=parts or [k],category=cat,view=view or k,position=origin))
 put('sjtu300','思源门','桥拱、吊杆、主花台、校徽背架和桥侧步道。过广场的迎宾花坛单独编组。')
 put('n3268435577','凯旋门','东南门的拱顶、柱脚、侧向水池和车道。以周围道路对应内外方向。',origin=[1031.991,-46.524,0])
 put('siyuan_square','思源湖小广场','湖名石和临水台阶、平台与岸线。字体轮廓依工程重建，实际石材和字迹仍有差异。',['siyuan_square','siyuan_stone'],view='west')
 put('n2835240260','饮水思源碑','思源碑、基座和碑池。碑面与碑池的几何一起查看。',['n2835240260','siyuan_pool'])
 put('siyuan_lawn','仰思坪 · 百岁雄风','仰思坪、鹰雕及基座，方位按思源湖和思源门之间的轴线确定。',['siyuan_lawn','siyuan_eagle'],view='n2835240281')
 put('siyuan_sails','思源湖 · 湖心雕塑','雕塑叶片、支撑和水面基座。曲面及相对比例按地面视角估计。',view='w160630448')
 put('w197995457','胡法光体育场 · 田径场','圆弧跑道、内场草坪、球门及灯架，看台另列。',['w197995457','w375966621'],'运动场地',key(46))
 put('w130800152','胡法光体育场南侧网球场','南侧并排的网球场、底线与中网。数量和朝向依校图与方块交大比对。',cat='运动场地',view=key(46))
 import zhiyuan10 as z
 for uid in (z.B,z.G,z.S,z.I):SOURCE[uid]='zhiyuan10'
 put(z.B,'致远湖 · 双桥和沿岸步道','东西两块独立桥面、中间水道、边缘套方铺装和北侧弧形台阶。桥面高程、栏板间距和座椅位置是估算。',view=z.WEST)
 put(z.G,'电院大草坪 · 中轴花带','对照俯视航拍与方块交大，沿双桥南延铺设两侧方格树池、断开的中央花带和菱形绿篱。行道树另随整校场景显示。',view='zhiSpine')
 put(z.I,'大草坪 · I ♥ SJTU','参考 2023 年船建学院活动合影的白边深色字、红心和底脚。位置按方块交大东侧草坪估算，未核实目前是否仍在原位。',view='sjtuSign')
 put(z.S,'致远湖 · 湖名石','参考校图 218 号照片的红字、主石和两侧配石。根据钟楼、行政楼、桥与岸线推定所在岸段，位置、书体与石面细节有误差。',view=z.EAST)
 SOURCE['hanze10-terrace']='shore10'
 put('hanze10-terrace','涵泽湖 · 逸夫楼侧石栏','校图实拍 217 和新学服竣工照片可见白色石栏及台阶。三处小挑台和 T 形平台沿原岸线绘制，栏杆分格、踏步数量及高差按影像估算。',cat='校园地标',view='w130800051')
 SOURCE.update({'housing10-bridge52':'housing10','housing10-parking84':'housing10'})
 put('housing10-bridge52','西52 · 南洋北路桥','校图桥头所见的灰白栏杆、桥面和步道，桥下及基础结构未测绘。',cat='配楼与设施',view='house_bridge52')
 put('housing10-parking84','八期公寓 · 地库入口','西84与西85之间坡道的地面入口。按校图相片估算挡墙、柱距及顶棚，地下空间未复原。',cat='配楼与设施',view='house_parking84')
 for i,group in courts10.COURT_GROUPS.items():
  k=courts10.LOC[i][0]
  title,note=courts10.COURT_NAMES[i]
  SOURCE[k]='courts10'
  put(k,title,note,[courts10.LOC[j][0] for j in group],'运动场地','court'+str(i))
 import underpasses
 for c in underpasses.CROSSINGS:
  SOURCE[c.key]='underpasses'
  put(c.key,c.name,'含桥台、隔声屏、分隔设施及两侧路面。断面和坡度为估计。',cat='校园通道',origin=[*c.o,0])
 return out
EXTRA=more()
PARTS={row['id']:row['parts'] for row in EXTRA}
PARTS['w292024319']=['w292024319','siyuan_yanyun']
def merge(keys,objs):
 if len(keys)==1:return objs[keys[0]]
 v=[];f=defaultdict(list);n=0
 for k in keys:
  xy,fs=objs[k];v.append(xy)
  for m,ff in fs.items():f[m].append(ff+n)
  n+=len(xy)
 return np.concatenate(v),{m:np.concatenate(t) for m,t in f.items()}
def records():
 return site10.active_buildings(json.loads(Path('gis/buildings.json').read_text())['buildings'])+site10.RECORDS+EXTRA
def catalog():
 source,ins=scene()
 data=records()
 out={};orig={r['id'] for r in site10.active_buildings(site10.DB)}
 for j,row in enumerate(data):
  k=row['id'];assert k not in out
  parts=PARTS.get(k,[k])
  v,f=merge(parts,source);out[k]=(v,f)
  lo=v.min(0);hi=v.max(0);center=(lo+hi)/2
  if k not in orig or not row.get('position'):
   if row.get('position') is None:row['position']=[round(float(x),4) for x in center[:2]]+[0]
   if not row.get('points'):row['points']=[[float(x),float(y)] for x,y in [(lo[0],lo[1]),(hi[0],lo[1]),(hi[0],hi[1]),(lo[0],hi[1])]]
  row['parts']=parts;row['note']=NOTES.get(k,row.get('note',''))
  row['box']=[lo.tolist(),hi.tolist()]
  row['meshHeight10']=round(float(hi[2]),3)
  row['module10']=SOURCE[k]
  row['nTri']=sum(len(m) for m in f.values());row['ordinal']=j
 assert len(data)==len(out)==len(orig)+len(site10.RECORDS)+len(EXTRA)
 return data,out
if __name__=='__main__':
 rows,out=catalog()
 print(len(rows),[(r['ordinal'],r['id'],r['name'])for r in rows if not r.get('note')])
