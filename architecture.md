# 闵行校区外立面核查记录

本轮把地图面转为外墙与屋顶，学校照片只用作人工观察。没有用摄影测量重建三维点云，没有对照片相机作标定，也没有对楼体做测绘级配准。图中的开间尺寸、柱距、门窗位置、设备、入口和台阶均为推定。采用程序生成细节，不把几何复杂度等同于核验精度。仅南大门最高点直接采用校方给出的 18.96 米。GIS 中保留的建筑高度及层数可另查原始标签。

## 第二轮沿途建筑

建筑外墙基线、方向与道路连接点沿用 GIS 数据。西 9、一餐和东上院对外入口位置沿用数据库中的估计值，未根据照片擅自移动建筑或路网。地标朝向、改造状态及题字还需要现场复核。程序 `buildings.py` 中的 route_wall 和 route_entry 可独立调整窗格、门框和入口构件。

| 地点 | 对照依据与本轮更新 | 仍需核实 |
|---|---|---|
| 西 9 及西 8 至西 24 | [校方西 15 修缮前照片](https://welcome.sjtu.edu.cn/info/1024/1191.htm)可辨认红色坡顶、米色墙、露台栏板、窗下空调与侧墙编号。按同区建筑语言分栋生成坡顶、空调格栅、窗框、竖向管道、端墙编号与入口标志。 | 照片摄于西 15 维修前，不能直接证明西 9 现状。西 9 的六层、屋顶、门禁、窗格、公告栏及阳台方向均为推定。屋脊由建筑轮廓内点至檐线距离乘 0.325 生成，另留 0.12 米檐口偏移。未采用西三区照片替代西一区。 |
| 第一餐饮大楼 | [入口近照](https://commons.wikimedia.org/wiki/File:SJTU_1st_Cafeteria.JPG)可见红色双柱、接合横梁、吊拉杆、透明雨篷与通高玻璃。西侧门廊按这组特征重建，保留网格立面、把手和门楣文字。 | [校方地图](https://map.sjtu.edu.cn/)可确认楼名。旧照片原始机位及翻修后外观未证实，红框宽度与幕墙分格按照片比例推定。 |
| 东上院 | 保留 r17362243 四层外轮廓和中庭内环，按原估计入口制作双层高柱廊、遮阳构件、题字、门扇和扶手。 | 没有找到可靠的正面照片。红砖色、檐带、窗式、题字和入口位置属于类型推断。暂不能将该模型视为东上院外观的精确复原。 |
| 东中院 | 校对原图发现题字为“东中院”，按照片补做西侧金属饰面、栏杆、连廊与窗带。 | 照片 EXIF 方位约 68°，水平定位误差约 21 米，无法唯一确定具体开间。该处按推定朝向设置为外观件，未将其加入可穿行导航。 |

本轮对上述 20 栋单独运行几何生成并进行六视角离线检查，覆盖西 9 入口与坡屋顶、一餐玻璃门面、东上院门廊及整体、东中院连廊。独立渲染用于检验几何，不能证明树木遮挡、真实视线和门口通行条件。以下图示为上一阶段的空间与建筑对照，第二轮变化以实际工程和本节记录为准。

## 现场照片与同方向试渲染

下图来自本项目几何的光线追踪试渲染。生成 build/film 和 build/film.bin 后，在项目根目录运行 `python qa/architecture.py` 可重做对照图。每行自左向右依次对应表格两项。表中链接可打开实景参照，历史照片的年份请以来源页为准。拍摄年代与视角各有不同，不适合做逐像素误差计算。

地标模型试渲染

| 对象与外部照片 | 已表达的特征 | 仍存在的差异 |
|---|---|---|
| 1 南大门，俗称凯旋门 · [校方正面](https://www.sjtu.edu.cn/resource/assets/img/building/new-door.png) · [夜间斜视](https://commons.wikimedia.org/wiki/File:SJTU_%22Arc_de_triomphe%22.JPG) | 花岗岩分缝、带斜肩的门洞、凹板、格栅天花、石碑题字、侧柱廊。对照照片后增加铺地。 | 柱廊半径与支柱序列估算，未雕刻石狮，未模拟伸缩门。中央石碑按文治大道两幅道路中心线的中间位置推定。|
| 2 思源门 · [校方发布照片](https://pbs.twimg.com/media/FMwYCIPVgAcwfas?format=jpg&name=large) · [含菁菁堂的侧视](https://commons.wikimedia.org/wiki/File:SJTU_Gate_1%28No.800_DongChuan_Road%29and_JingJing_Hall_20140502.jpg) | 双白色弧带、细索和中央圆形标志。 | 弧形跨度和高度根据照片比例估计，校徽用文字与同心圆替代。门外仅保留 OSM 道路短段。 |
| 3 东大门 · [夜景斜视](https://commons.wikimedia.org/wiki/File:Sjtu_east_gate.jpg) · [远景](https://commons.wikimedia.org/wiki/File:交大东门_-_East_Gate_of_SJTU_-_2011.12_-_panoramio.jpg) | 红砖门墩、石材基座、起翘深色瓦檐、梁架彩饰和竖匾。试渲染后将副檐从中间通道移至两侧。 | 屋脊走兽、面砖纹样、侧门细部未复原。沿地图轮廓长轴定位，采用独立门楼结构。GIS 标记的单层高度不能代表屋脊高度。|
| 4 主图书馆及图书信息大楼 · [实景](https://commons.wikimedia.org/wiki/File:SJTU_Library.JPG) · [校方读者手册](https://www.lib.sjtu.edu.cn/fresh/files/新生手册2025.pdf) | 塔楼和裙房分体，裙房加红色竖肋和浅色横向框架。 | 塔楼沿地图折线表现，曲面玻璃、实墙与开窗比例未准确复原。|
| 5 包玉刚图书馆 · [湖边鸟瞰](https://news.sjtu.edu.cn/resource/upload/202304/20230424_100419_834.jpg) · [入口](https://commons.wikimedia.org/wiki/File:Bao_Yugang_Library_SJTU.JPG) · [另一视角](https://commons.wikimedia.org/wiki/File:Baoyugang_Library@SJTU.jpg) | 红色墙身、横向窗带、柱列、悬挑与竖排题字。首轮玻璃面积过大，后续缩低窗带。 | 真实南侧入口需补做深凹廊与整组大台阶。地图推定的交互门点在北侧，不能作为实地入口。|
| 6 东中院 · [近景](https://commons.wikimedia.org/wiki/File:东中院1.jpg) | 红砖色外立面、浅色腰线、部分开敞栏板。 | 未按照片逐栋划分组团编号。图中只展示一面，门点及门牌朝向待核。 |
| 7 陈瑞球楼 · [实景](https://commons.wikimedia.org/wiki/File:SJTU_Chan_Sui-kau_Building.jpg) · [校方建筑介绍](https://foundation.sjtu.edu.cn/news/view/493) | 红灰分色、竖向玻璃窗、塔顶和题字。 | 立面存在重复开窗，通高玻璃塔与相邻实体楼段的衔接为近似。 |
| 8 菁菁堂 · [入口斜视](https://commons.wikimedia.org/wiki/File:Jing_Jing_Tang,_Shanghai_Jiao_Tong_University.jpg) · [与校门同框](https://commons.wikimedia.org/wiki/File:SJTU_Gate_1%28No.800_DongChuan_Road%29and_JingJing_Hall_20140502.jpg) | 浅色墙体、深色玻璃及横向挑檐。 | 舞台上部实体体量、楼高、前场大台阶与侧面洞口仍需独立重建。 |

## 其他对照与命名

- [学校地图](https://map.sjtu.edu.cn/)把东川路 600 号、东川路 800 号、莲花路 5000 号分别列为南大门、思源门和东大门。[南大门资料](https://www.sjtu.edu.cn/resource/assets/upload/dbcylj.html)明确给出最高点、石材和柱廊。
- [东中院门厅原图](https://aos-comment.amap.com/B0FFFWUX4F/comment/E1ABF340_3DC0_401B_8C8D_C0534A11CFFC_L0_001_2000_150_1763037655437_21415564.jpg)在地图网站被归入东上院；放大门楣可确认题字为“东中院”。校核后仅用它辅助东中院门廊建模。[上院内庭](https://commons.wikimedia.org/wiki/File:Shang_Yuan.JPG)可见砖红色挑廊，模型依据朝向选择挑廊位置，未核对每条走道。
- [第一餐饮大楼](https://commons.wikimedia.org/wiki/File:SJTU_1st_Cafeteria.JPG)照片可见通高幕墙、红色钢框和雨篷，第二轮按该照片补做。[第二餐饮大楼](https://commons.wikimedia.org/wiki/File:SJTU_2cafeteria.JPG)照片可见绿色斜挑面，模型仅用浅墙与通用立面。餐厅装修可能已经改变。
- [电信群楼](https://commons.wikimedia.org/wiki/File:SEIEE,_SJTU.JPG)的成对圆端及[机动楼俯瞰方向](https://commons.wikimedia.org/wiki/File:机动楼上的交大东区全景_-_Panorama_of_Eastern_Part_of_SJTU_from_Mechanical_Engineering_Building_-_2010.06_-_panoramio.jpg)中的组团仍需核对建筑部件。宿舍外观按类别生成，不能从[远景](https://commons.wikimedia.org/wiki/File:SJTU_Graduates_dorm.JPG)确认每幢楼的空调和阳台位置。
- [致远学院](https://zhiyuan.sjtu.edu.cn/)使用“光彪楼”名称。[人工智能学院](https://soai.sjtu.edu.cn/)公布闵行办公地址为老行政楼四、五层，不宜在闵行另设一栋独立学院大楼。
- 霍英东体育中心使用地图外轮廓加估算弧顶。其他普通楼宇采用统一的楼层、窗框、檐口和屋面设备生成器，未取得足够的当期多视角照片验证。上表不代表其余建筑外观已经核实。

## 建模复现与边界

`buildings.generate(data, mesh)` 逐个读取建筑外轮廓和内环，按边切分立面。传入底面坐标使用米制东、北方向，Z 为正高方向的局部模型高度。采用 Shapely 2.1 及以上的约束三角剖分保留中庭。建筑主体与屋顶机组、女儿墙共用对象编号。女儿墙可比标高高 0.665 米，设备间高 2.57 米。陈瑞球楼入口塔和体育中心顶部另行抬升 4.3 和 6 米。这些都是几何参数，不宜反写成实测建筑高度。

入口仅当推定点所在外墙边长度足够时生成。普通入口含四级 0.12 米踏步与雨棚。门扇为不可交互外观件。建筑碰撞仍使用 GIS 外轮廓，未逐件覆盖飞檐、设备、装饰柱等。标字用 fontTools 读取 Noto Serif CJK SC Bold 并生成轮廓网格，非原迹临摹。重建时可设置 SJTU_FONT 指向本机字库；缺字库时跳过题字。字库来源见 [Noto CJK](https://github.com/notofonts/noto-cjk)，字库采用 SIL OFL 1.1，未分发字体文件。校外图片只列链接，未拷贝进模型、纹理或报告。建筑轮廓 © OpenStreetMap contributors，数据条款见 [ODbL](https://www.openstreetmap.org/copyright)。
