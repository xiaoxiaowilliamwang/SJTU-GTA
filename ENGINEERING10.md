# V10 工科、医学、理科及材料楼群核对记录

木兰船建大楼门廊、端墙、雕塑和机动转盘两侧的标牌已继续修订，现状见[实景校对记录](INSCRIPTIONS.md)。

本模块接续工程中的 59 个建筑编号，并提供 23 个地面视角。图鉴的每条说明与原始 ID 逐一关联。多翼连体楼按原数据共用 ID，同一个编号有时包含数栋建筑。初版核对日期为 2026 年 12 月 15 日。

## 12 月 17 日复核

- 软件学院正门位于两翼相接的东南转角。根据[交大电子地图](https://map.sjtu.edu.cn/)三维航拍，将圆厅采光顶、弧面玻璃、院名、雨棚和台阶对齐，汽车落点移到南洋南路。西端保留多边形厅。
- 对照理科楼[正面](https://map.sjtu.edu.cn/markerimages/155_zh.png)、[侧面](https://map.sjtu.edu.cn/markerimages/517_zh.png)及航拍区分南侧五孔拱门和北侧 5、6 号楼间的连廊。重建上层窗列、檐口和底层四根独立柱，中间与两侧均可穿行。
- [物天学院校友捐赠报道](https://mp.weixin.qq.com/s/ugi2Wlk7VruLNif2F470kw)记录了熵减景观椅与物理苹果树。草坪和树的位置参考活动影像。未找到椅子的完整近照，暂用两组弧形木条座椅。4 号楼旁的立式白罐参照视频背景与航拍，按同学反馈标注为液氮罐。设备型号未核实，外形、尺寸、标字和位置均为估计。
- 游戏中按 G 搜索“软院”“理科楼连廊”“熵减景观椅”“液氮罐”可直达。旧版 V10 单体图鉴记录的是当时导出的模型，当前场景以本节和 `engineering10.py` 为准。

## 如何理解模型精度

- 基准来自工程内的 [OpenStreetMap 数据](https://www.openstreetmap.org/copyright)。[校园电子地图](https://map.sjtu.edu.cn/) 的二维图用于确认楼号、改名和相邻关系，三维图用于观察院落和屋顶。较早的三维画面里仍有工地，竣工外形优先参照基建处和设计单位资料。
- 在[思源·交境](https://3d.sjtu.cn/)中查看了大电类群楼、机动、船建、生物药学、理科院落、中法学院等场景。只有画面实际出现的部位用作立面参考。部分切入点位于室内，无法据此推断完整外墙。
- [方块交大](https://mc.sjtu.cn/download/) 的[电院片区](https://map.sjtu.edu.cn/voxel#world;3d;978,64,1462;3)和[东北实验楼片区](https://map.sjtu.edu.cn/voxel#world;3d;1460,64,1025;3)用于辨别折翼、夹院和屋顶分区。砖色、标牌位置和层数另找校方资料。方块项目有简化和年代差异。
- 下面标明的公开层数、建筑高度与模型最高顶点有区别。屋顶设备、门楣和外挑构件会影响模型边界。其余标高、立面开间、玻璃格数、门洞、机房、植栽和铺地均含比例估计。未逐点测量，未复原室内，也没有把第三方照片、扫描模型或方块素材嵌入工程。

## 可按照片复核的位置

| 区域 | 主要依据与实际处理 |
| --- | --- |
| 新工程馆 268 | [久米设计竣工图](https://www.kumesekkei.co.jp/project/0575.html)明确为地上九层，按西侧正面和临河斜照拆分方向交替的体量、横百叶、竖肋及架空露台。[建设方项目资料](https://nxb.hebjs.com.cn/front/toArticle?id=112)公布建筑高度 47.85 米。二、三、四层一组的体量划分通过外观推读。[交大新闻](https://news.sjtu.edu.cn/zhxw/20261012/226605.html)可核对入口中英文院名。 |
| 海洋科学大楼 269 | [交大基建处](https://jjc.sjtu.edu.cn/info/1042/8881.htm)的航拍显示三段错位的波浪形阳台。东川路一面与校内一面分别处理，蓝白拼板及端部竖杆参考[药学院照片](https://map.sjtu.edu.cn/markerimages/161_zh.png)。海洋学院、药学院共用大楼。北侧拼板序列和入口位置估算。 |
| 智能大楼 58 | [基建处公示](https://jjc.sjtu.edu.cn/info/1024/1189.htm)给出地上四层、总高度 22.4 米和最高点 25.35 米，位置在软件与微电子大楼南侧。[启动会效果图](https://news.sjtu.edu.cn/jdyw/20200729/128845.html)用于估算遮阳带和屋顶空间，未确认竣工后的绿化覆盖。 |
| 医学区 57、66 | [转化医学研究院](https://transmed.sjtu.edu.cn/tang)公布地上五层和 23.8 米建筑高度。参照[正面框架](https://map.sjtu.edu.cn/markerimages/536_zh.png)、[斜侧门厅](https://map.sjtu.edu.cn/markerimages/202_zh.png)及[车库雨棚](https://map.sjtu.edu.cn/markerimages/1005_zh.png)分开建模。[文选医学楼](https://map.sjtu.edu.cn/markerimages/1623_zh.png)凹弧横格栅和院名靠近道路。 |
| 船建楼群 69、70、199 | [木兰船建西立面](https://map.sjtu.edu.cn/markerimages/10000634_zh.png)及[侧面](https://map.sjtu.edu.cn/markerimages/148_zh.png)可比对红墙、白色上段和楼翼高差。思源交境用于辨认西门英文和弧形雕塑。雕塑外形与字距为近似。[船海工程试验中心](https://oce.sjtu.edu.cn/zzjg_sys/12954.html)的 300 米为拖曳池本身的长度，外围建筑保留附房。 |
| 机动楼群 63–65、270–272 | [校图入口照](https://map.sjtu.edu.cn/markerimages/149_zh.png)与[机动学院楼群地图](https://me.sjtu.edu.cn/xydt.html)配合核对。A 楼原拆为三个轮廓，正面两侧的 B、C 字样归到先进制造楼与能源动力楼。D 楼为汽车楼。院名石、转盘花坛和棕榈按图估计。 |
| 电院 75–86 | [弧廊实景](https://map.sjtu.edu.cn/markerimages/150_zh.png)用于核实底部圆柱、两层开孔栏墙及出檐。四号楼半圆院按思源交境补蓝色地徽并开放两翼通道。交大家园的[咖啡厅介绍](https://ourhome.sjtu.edu.cn/article/908)与[学习场所实拍](https://ourhome.sjtu.edu.cn/article/1058)均将 e+ 定位在二、三号楼之间。参考[白框门脸近照](https://ourhome.sjtu.edu.cn/mmbiz_jpg/rUWnSHnVckoWmCx3nOxFCqy9lFGYicYykZKIX16Z9zfXjaBIokuWcYHm3320GWcw6wFuUUzdQ9jNh6q2afCw0fw/640?wx_fmt=jpeg)，在彩椅后方区分两级绿色仿草垫，外沿为粉褐色方砖。盆栽、收拢的遮阳伞和座椅按照片中的一刻模拟，不保证目前的摆位与营业情况。 |
| 理科群楼 257–263 | 校方[正面照片](https://map.sjtu.edu.cn/markerimages/155_zh.png)用于核对五孔拱门、层叠圆铺装与后方双楼竖肋。拱门在院南，北侧两楼之间另有可穿行的白色连廊。 |
| 材料楼群 108、225–230 | [材料院圆厅](https://map.sjtu.edu.cn/markerimages/151_zh.png)为徐祖耀楼东端。相邻材料创新大楼在旧轮廓中缺失，按[基建处竣工照片](https://jjc.sjtu.edu.cn/info/1042/8861.htm)及[材料学院公布的十层塔楼和四层裙房](https://smse.sjtu.edu.cn/post/detail/2928)补建。与 227 共用编号，碰撞分为三块。东侧裙房入口估计在工程平面坐标（−703.29，−96.60），塔楼最高点为模型推算。 |
| 中法学院 126、164 | [校方位置说明](https://speit.sjtu.edu.cn/about/contact_us)及[校图外景](https://map.sjtu.edu.cn/markerimages/171_zh.png)确认红楼在环境学院西侧。保留 126 南侧白楼，将 164 的旧小屋位置改为北侧巴黎卓越工程师学院及其实际占地范围的估计值，碰撞跟随新平面。按校图三维处理南侧长白墙和屋顶两排绿化。西侧竖牌使用中法两种文字，路边小树、支架、停车区、车库口分别参考校图照片与思源交境。停车巷道延伸至思源楼北墙。入口只模拟地上部分的外观，地下坡道不可进入。 |
| 农场东端 88 | 对照[农生院东区实验基地示意图](https://www.agri.sjtu.edu.cn/storage/agri/web/cn/article/2025/03/57ce701a65e14e8341a022bdefcfdc6b.jpg)、[农场实景](https://www.agri.sjtu.edu.cn/storage/agri/web/cn/page/2025/02/d278c0bd683c640f330087e0b1211db1.jpg)和校图航拍，旧编号对应玻璃温室东侧的红色坡顶生物实验楼。侧门和窗格按比例估计，另见 EAST_ADD10.md。 |
| 其余院楼 | [航空航天学院](https://map.sjtu.edu.cn/markerimages/154_zh.png)、[生物药学楼群](https://map.sjtu.edu.cn/markerimages/159_zh.png)、[农业与生物学院](https://map.sjtu.edu.cn/markerimages/160_zh.png)各自使用校图照片。其余实验楼以校园地图形状、航拍可见屋面以及同组立面为主。原 72–74 按现图合称综合实验楼，旧图的分析测试中心名称与新址有出入。 |

## 场景检查

在独立场景中逐栋生成并检查网格，再叠入既有道路、河道、树木和路灯试渲地面视角。清理旧实例时仅处理与新增建筑、入口、过道或铺地冲突的位置。窄廊、桥墩与圆柱仍按简化轮廓碰撞，斜向视线可能受季节树冠遮挡。
