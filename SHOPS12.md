# 闵行校区门面与招牌复核

## 如何看这些字

先看入口方向、门洞、窗格和招牌位置，再对照字形。蓝玻璃上的校医院金字偏左，学创楼顶的红字有笔锋，广场上的六个白字则接近方体。两块“智慧能源创新学院”也有不同的字重、字距和组合方式。同一地点保留实拍所见的差异。

`shopletters12.json` 记录每个轮廓的外环和镂空，坐标单位为墨迹高度的千分之一。实拍能看清的先校正墙面透视，再按色差和亮度测边，删掉投影、断开的反光点等干扰。过小或有遮挡的部分参考同一品牌清晰字样，用线段和曲线重画。图案和字面由 `shopletters12.py` 生成三角网，招牌按可见厚度加侧边和背面，玻璃上的印字和雨篷上的印刷图案保留薄面。数据里未打包原照片、视频或字体文件。

## 现场依据和推断

| 地点 | 复核内容 |
| --- | --- |
| [一餐](https://map.sjtu.edu.cn/markerimages/1_zh.png)、[二餐](https://map.sjtu.edu.cn/markerimages/2_zh.png)、[三餐](https://map.sjtu.edu.cn/markerimages/3_zh.png)、[四餐](https://map.sjtu.edu.cn/markerimages/4_zh.png)、[五餐](https://map.sjtu.edu.cn/markerimages/5_zh.png) | 按二餐清晰近照量取共用的行书字样。一、三采用各自照片，四、五另参照[家园网餐饮介绍](https://ourhome.sjtu.edu.cn/article/1057)。保留不同字的大小和上下错位，以及各楼题字的倾角、悬挑和横竖排差别。五餐的英文和吉姆丽德中文有手工重画，咖啡馆英文依据同一张照片。 |
| [六餐](https://map.sjtu.edu.cn/markerimages/6_zh.png)、[校园饼屋](https://map.sjtu.edu.cn/markerimages/20_zh.png) | 六餐只做树前可以确认的“第六餐”，其中“餐”下部被挡，用相近笔画补足。饼屋保留反白圆牌、蓝字和下排英文。 |
| 三餐瑞幸、四餐中行 | [思源·交境](https://3d.sjtu.cn/)选“第三餐厅&捭阖塘”和“第四餐厅”核对两面文字、门头和转角。鹿标和英文保留工程已有的[瑞幸标志轮廓](https://web.luckincdn.com/default/assets/logo2-9d412147.svg)，中文在巡游里仅约十余像素高，按方正字架、粗细和字距重画。中行字面参考[银行公开标志](https://www.boc.cn/images/boc2013_logo.png)，安装尺寸为估算。 |
| [麦当劳](https://map.sjtu.edu.cn/markerimages/30_zh.png)、[全家](https://map.sjtu.edu.cn/markerimages/35_zh.png)、[东杰](https://map.sjtu.edu.cn/markerimages/45_zh.png) | 分别处理金色双拱和 McCafé 连笔字、绿白蓝灯箱上的中英文和杯盘及 24h 标记、造型店的繁体“東”和窗楣描边。图形有手绘补笔。 |
| [玉兰苑罗森](https://map.sjtu.edu.cn/markerimages/34_zh.png)、[西 87 罗森](https://map.sjtu.edu.cn/markerimages/1122_zh.png)、[兰猫洗衣](https://map.sjtu.edu.cn/markerimages/1123_zh.png) | 按较清晰的西 87 横牌量取 LAWSON 和竖排中文，调整中央柱墩旁的入口。洗衣店牌上方的校名与下排英文分开描摹。DQ 转角标志和斜体字据[家园网西五区照片](https://ourhome.sjtu.edu.cn/article/1033)重画。 |
| 一餐西侧与街角店面 | [校园咖啡](https://map.sjtu.edu.cn/markerimages/13_zh.png)、TIMO COFFEE、[蔬果每日](https://map.sjtu.edu.cn/markerimages/38_zh.png)依实景顺序排布，去掉未经核实的中间招牌。[洱源特产](https://map.sjtu.edu.cn/markerimages/448_zh.png)、[交椒菜篮与玉兰面包房](https://map.sjtu.edu.cn/markerimages/252_zh.png)按两组照片的不同前景分辨，面包房末字出画，按同排笔画补“房”。 |
| [玉兰苑摊面](https://map.sjtu.edu.cn/markerimages/7_zh.png)、[哈乐餐厅](https://map.sjtu.edu.cn/markerimages/12_zh.png)、[交大二店](https://map.sjtu.edu.cn/markerimages/32_zh.png)、[东 10](https://map.sjtu.edu.cn/markerimages/36_zh.png) | 分开处理串府、饼家、餐堡、巴比的横牌和小招牌，哈乐的竖牌和带白边的 Hallo House，教育超市和中国移动的中英文、分店号、带瓶形图案的绿篷和红篷。细字和广告图案按照片可辨部分简化。 |
| [校医院](https://map.sjtu.edu.cn/markerimages/254_zh.png) | [交大校园电子地图](https://map.sjtu.edu.cn/)三维视图可见门前台阶在院内黄色交叉线东边，南侧为停车位。门诊移至连接翼西立面，圆角楼梯间、侧边扶手、两组门、八列五行外挑玻璃和错位院名依近照校正，机位、行走停点及圆形阻挡同步移动。无独立眼科门头依据。 |
| [文俊路老学服](https://map.sjtu.edu.cn/markerimages/238_zh.png)、[西 65 菜鸟柜](https://map.sjtu.edu.cn/markerimages/452_zh.png) | 按门面与弧墙分别处理学生服务中心的中英文和月牙图案。柜体复原菜鸟驿站、标记和竖纹，照片能辨认 03，其余沿用工程顺序推算。 |
| 自行车维修点 | [各点位和照片索引](NEIGHBORHOOD10.md)。屋顶车轮廓、BIKE REPAIR SHOP 和编号按多家共用外观复核。1 号小站的蓝白竖面、4 号的永久牌和凤凰牌、[5 号篷沿](https://map.sjtu.edu.cn/markerimages/130_zh.png)的“交大自行车销售维修中心”、8 号的厂家直销牌分别描摹。3 号保留[家园网绿箱时期](https://ourhome.sjtu.edu.cn/article/920)的外观。 |
| [智慧能源剑川路入口](https://map.sjtu.edu.cn/markerimages/720_zh.png)及[交慧桥另一侧的实习工场](https://news.sjtu.edu.cn/resource/upload/202302/20230218_143357_909.jpg) | 校徽与书法校名使用工程的校名轮廓，另做国家电投红绿带。入口白墙斜切外挑，双排深蓝院名依据校图，英文按细长大写重画。工场采用较粗的[学院官网字样](https://www.senergy.sjtu.edu.cn/web/images/logo.png)，楼上组合牌向右错开，楼下为深蓝底学院咖啡，右端小字不清未添。 |
| 学生创新中心 | [思源·交境](https://3d.sjtu.cn/)的第四餐厅巡游和[计算机学院图册第 15 页](https://www.cs.sjtu.edu.cn/upload/file/20260114/20260114094737.pdf#page=15)显示两处不同字体。楼顶红字按照片逐笔重画，广场白字和标志参照[中心官网标志](https://www.si.sjtu.edu.cn/media/backend/cover/843a76193ea8021f3661b5366a082778.png)及合影中的独立落地字。合影还可见底座交叉纹、英文和“科技领军人才练武堂　和工业界的握手区”。[早期校图](https://map.sjtu.edu.cn/markerimages/203_zh.png)的楼顶旧字没有并置。 |

## 来源说明和边界

“行第、行二、行餐、行饮、行大、行楼”部分轮廓改绘自 Jucember 拍摄的 [SJTU 2cafeteria.JPG](https://commons.wikimedia.org/wiki/File:SJTU_2cafeteria.JPG)，经过透视校正、轮廓简化和局部修笔。这六项改绘轮廓按原作的 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 条款共享。品牌文字和校徽仅用于标识现场位置。

不同实景的拍摄时间不一，店铺及雨篷表示取景时外观，不能据此判断今天的经营状态。未量测真实厚度、幕墙构造和坡度，背面和遮挡处仍有估计。模型中的字形条目既包括整行，也包括单字、图形和多层标牌的各个零件，不能直接当作门店数量。

## 门诊步行复核

在[校图三维视图](https://map.sjtu.edu.cn/)沿校医院西翼北侧看，树下的浅色通道从西侧道路进入内院，接到门前台阶北边的空地。按图中可见走向补出步道，西段有树冠遮挡，宽度和线位为估计。原有路网的最近步行节点距门前停点约 62 米，两点直连会穿过西翼。现从原路 `w541662122` 上的节点接入 12 段双向步行边，单独记作 `clinic-court-estimate`，在门前停点结束。骑行仍沿原路。

校正后用漫游网页的寻路和碰撞算法检查了思源门到门诊的步行线。此次图数据下全程约 498 米，最后的院内支路约 68 米。停点距第一级台阶约 1 米，路径离南侧车位线至少约 5.4 米。沿线按每米约 12 个点采样，未出现阻挡。停车线、步道、高程和阻挡各由相应模块生成。

## 模型复核

147 个招牌轮廓条目均在局部装配检查中使用。检查了正面的三角形方向和凹槽留空，立体件的侧壁和背面闭合，坐标转为单精度后复查字面。另在门面视点核对覆盖关系，修正了学院咖啡楼上窗格、学创落地字的基线和校医院侧坡道底部。教育超市英文按 [36 号近照](https://map.sjtu.edu.cn/markerimages/36_zh.png)的大小写字形和字距重画。其余未列出的微小文字仍有沿用原工程字样的情况。
