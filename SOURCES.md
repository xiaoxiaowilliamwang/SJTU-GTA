# 来源、授权与署名

S4 五处桥洞根据现场照片和既有道路轴线绘制，估算范围见[街景记录](street.md)。二餐北侧的旧小卖部按现场反馈移除。原始照片和个人文档未随项目分发。

仰思坪「百岁雄风」的展翅轮廓、基座和题字布局参考[交大新闻网](https://news.sjtu.edu.cn/jdyw/20180404/8530.html)及[校园雕塑报道](https://news.sina.com.cn/c/2021-08-05/doc-ikqciyzk9608926.shtml)。鹰羽、爪、石狮鬃毛和底座纹饰用程序建模。六处石狮沿用各自的原位置和尺度，采用统一的绣球与幼狮造型，局部雕饰为创作性补充。

南体和东转的实景来源、影像年代及估计范围见[南体核对记录](SOUTH13.md)和[东转核对记录](EAST13.md)。

题字与停车的照片、文字及复原范围见[实景校对记录](INSCRIPTIONS.md)。[校门与思源湖](GATELETTERS12.md)、[餐饮和店面](SHOPS12.md)、[教学楼](COURTS12.md)、[铁生馆等](HALLLETTERS12.md)以及[停车资料](PARKING12.md)分别列明依据。食堂共用的六个行书轮廓改绘自 Jucember 的[二餐照片](https://commons.wikimedia.org/wiki/File:SJTU_2cafeteria.JPG)，改绘项沿用 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)，具体条目和修改见[店面记录](SHOPS12.md)。早期章节中的通用字体说明适用于各章原有模型。

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。原始及衍生 GIS、路网和建筑数据库按 ODbL 1.0 提供。发布模型、截图和视频等制图结果时应随附清晰署名及许可链接，保留可获得的派生数据库。项目是独立制作的非官方预览。

技术参考为 [Geezer565 / 云游华园](https://github.com/Geezer565/scut-campus-walk)，提交 0e796a4a4c69b315fa5c21674d2ed2f26dc110ed。[在线版](https://scut.bbroot.com/) 在检索时未能直接打开，实际取得 Git 仓库。按 README，参考项目程序为 GPL-3.0-only，原创模型和预览图 CC BY 4.0，部分照片和碑文另有许可。本项目未移植华工模型、地图、题字、图片或源码。

技术核查覆盖 README、建模说明、脚本结构、地图格式、打包、主要渲染和交互逻辑。所有脚本、网页和数据文件已作程序扫描并建立清单，未逐行人工审阅全部源码。参考项目五山校区以南门为轴，分模块生成特制地标和树木，用三角面大小和位置分组渲染。其网页版采用压缩几何、视锥剔除、实例批绘、深度图阴影和水面反射。本工程保持真北，另建 20 字节顶点流、按区域异步加载、多模式有向路网与路面碰撞测试。不能据此声称已超越参考作品。

位置资料见 [交大电子地图](https://map.sjtu.edu.cn/)、[GIS 说明](gis/README.md) 和 [27 个标记](gis/verification.csv)。[全景校园](https://3dcampus.sjtu.edu.cn/)、[视觉交大](https://vs.sjtu.edu.cn/) 与 [方块交大](https://mc.sjtu.cn/2022/02/03/voxel-sjtu/) 作为检索入口，不使用其受限图片、模型或底图。具体采用的建筑与植被观察资料分别见 [建筑](architecture.md) 和 [环境](environment.md)。没有取得授权航拍或全校测绘图纸。

中文题字使用 Noto Serif CJK，视频字幕使用 Noto Sans CJK 及 DejaVu Sans。见 [Noto CJK 项目和 SIL OFL 许可](https://github.com/notofonts/noto-cjk) 与 [DejaVu](https://dejavu-fonts.github.io/)。不分发字体二进制。图中题字是近似排版。校名、标志、建筑设计及外链照片权利归原权利人。Blender、Embree、Open Image Denoise、FFmpeg 等作为制作工具调用，不在包内分发其可执行文件。第三方许可各自适用，未替权利人授予商用或校方背书。

## 第二轮补充依据

沿途建筑和校园照片链接见 [建筑](architecture.md)、[街景](street.md)、[思源湖](lake-v2.md)、[地标](landmarks.md)。未打包实拍图像，Blender、Embree 和网页中的场景由参数化网格生成。课前路线是当前路网的计算结果，不代表学校推荐的通行路线。

## V3

新增实景与方法见 [思源湖](lake.md) 和 [思源门](SIYUAN.md)。本轮题字用 Noto Sans CJK SC 字形生成网格，不附原始字体文件。

## V4

主图书馆、教学楼和美术馆的实景来源与局限见 [本版记录](MAIN.md)。

## V5

[三餐与九曲桥](THIRD.md) 列出了各机位使用的实景、地图和估算部分。瑞幸的英文与鹿标取自[品牌官网标志](https://web.luckincdn.com/default/assets/logo2-9d412147.svg)，经简化用于原址还原。标志权利归原权利人所有。

## V6

[本轮说明](V6.md) 列出参考的清华项目镜头、脚本、交大实景来源和材质处理范围。清华工程只作方法参考。V6 未引入清华楼体、图像、声音或人物。

## V7

本轮对照[思源·交境](https://3d.sjtu.cn/)、[交大校园电子地图](https://map.sjtu.edu.cn/)和学校公开照片。各角度证据及估计范围见[西岸小广场](LAKE7.md)、[包图广场](NORTH7.md)、[包图和信息楼](BAO7.md)、[上中下院](COURTS7.md)。参考[水木清华项目](https://github.com/FangWHao/Shuimu-Tsinghua)的逐处观察方法。全部预览均来自本工程的三维模型，未打包第三方实景素材。校园数据来自前版 OSM 底图与本轮局部修正。湖名石笔画按照片近似绘制。

## V8 建筑与街景

本版引用的校园巡游、地图、校史照片、设计图纸、学校教室楼层图和餐厅近景分列于 [总记录](CAMPUS8.md)、[李政道图书馆](LEE8.md)、[东区三院](EAST8.md)、[第一和第二餐饮大楼](FOOD8.md)及[第四餐饮大楼](FOUR8.md)。建模采用自行生成的网格与程序材质。建模文字以 Noto Sans CJK 简体字形转换为几何。新旧对比均用本地场景同机位渲染，未将外部影像打包。

## V9 校门、行政楼、学创和餐厅

校门重点比照[方块交大建筑笔记](https://mc.sjtu.cn/2024/09/13/architecture-notes-02-gates/)、[思源·交境](https://3d.sjtu.cn/)、[校园电子地图](https://map.sjtu.edu.cn/)、[东大门落成报道](https://news.sjtu.edu.cn/jdyw/20180405/2.html)和[南大门介绍](https://www.sjtu.edu.cn/resource/assets/upload/dbcylj.html)。图片、方块地图、巡游视图用于目视核对，未提取分发外部平台模型。逐处实景链接、角度与估算说明见 [V9 记录](CAMPUS9.md)、[行政楼](ADMIN9.md)、[学生创新中心](INNOVATION9.md)及[五至七餐](FOOD9.md)。

## V10

本轮沿用原工程及其开放地图数据。实景、学院资料与图纸只作外观对照，方块交大用于判断建筑和路径的邻接关系。独立制作的建筑、沿街设施、全景、图鉴和对照渲染由本工程的三维几何生成。没有把外部校图贴图、方块存档或校园全景拷贝到分发版里。商户标识按参考照片重绘并近似排版，归各自权利人，不能据此判断店面仍在营业。

详见 [建模记录](CAMPUS10.md) 和 [重点机位](DETAIL10.md)，含 [思源·交境](https://3d.sjtu.cn/)、[电子地图](https://map.sjtu.edu.cn/)、[方块交大](https://mc.sjtu.cn/download/) 及各校方报道、照片与图纸。单体索引中的 ref 字段为核对入口。图鉴单独导出的 GLB 使用简化材质。

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。
