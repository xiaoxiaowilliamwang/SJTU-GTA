# 交大 GTA · 上海交通大学闵行校区

[**打开交大 GTA**](https://xiaoxiaowilliamwang.github.io/SJTU-GTA/)　·　[剧情存档](https://xiaoxiaowilliamwang.github.io/SJTU-GTA/?play=world)　·　[对战大厅](https://xiaoxiaowilliamwang.github.io/SJTU-GTA/?play=multi)　·　[单人练习](https://xiaoxiaowilliamwang.github.io/SJTU-GTA/?play=pulse)

交大 GTA 是以闵行校园为背景的非官方原创游戏，角色、委托和事件均为虚构。校园模型和基础引擎源自 [SJTU-Minhang](https://github.com/xiaoxiaowilliamwang/SJTU-Minhang)。本仓库独立维护剧情、任务、装备、射击与多人对战。想自由飞行、骑车、传送或单纯逛教室，请打开[漫游交大](https://xiaoxiaowilliamwang.github.io/SJTU-Minhang/)。

[**B 站实机演示 · 四个 NPC 任务与西装 Boss**](https://www.bilibili.com/video/BV1XcSYzsEDM/)

水源社区的讨论和朋友们的试玩反馈，给了我不少改进游戏的想法。如果你在校园里遇到了有趣的事，或在哪个任务里卡住了，欢迎在 [Issues](https://github.com/xiaoxiaowilliamwang/SJTU-GTA/issues) 里写下地点、经过和建议。

## 剧情模式

从主页选「剧情模式」→「新游戏」，在一餐南门找黄衣同学，按 **E** 接下第一单。按 **Tab** 打开背包、委托和校园地点，按 **M** 查地图。进楼收起装备，按提示与设施互动。**Esc** 可暂停、存档或退出。继续游戏需要同一浏览器和站点来源。

剧情中，步行时可用 **A / D** 横移，按 **← / →** 原地转身。坐下或手里拿着东西时也能拖动画面环顾四周。查看商品时拖动会旋转包装，按 **C** 放回后恢复转身。

东中院一楼玻璃连廊里，走到红沙发前，低头看白茶几上的《漫游交大》。按 **E** 或点互动提示，翻开立体书里的红砖中庭。再次操作可以合上它。

室外巡逻的 10 名敌人中最多有一名**精英射手**。按 **M** 找橙色标记。射手梳着油头，戴金丝眼镜，穿深蓝西装、系酒红领带。背对你时也能看见他袖子上的橙色臂带。预警箭头指向射手，举枪蓄力时可打断，脉冲飞出后可以横移躲避。墙体和车辆能挡住脉冲，进入室内后射手停止攻击。击败射手计入巡逻委托。

## 联机对战

主菜单选「联机对战」。按 **L** 创建房间或粘贴邀请链接，最多 6 人。关闭大厅可独自练习。先离开或解散房间，再从大厅退出对战。房主离开后房间关闭。仅与可信好友分享邀请。

[操作说明](web/README.md) · [从源码构建](BUILD.md) · [场景参考](docs/interiors/references.md)

## 许可和来源

代码采用 [MIT](LICENSE)，原创模型采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。地图 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，衍生数据库遵循 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。部分食堂题字改绘自 Jucember 的照片，沿用 CC BY-SA 3.0。校名、校徽、品牌标识等另有权利归属。详见[许可范围](NOTICE.md)及[参考资料](SOURCES.md)。

**English** · An unofficial, explorable 3D model of Shanghai Jiao Tong University’s Minhang campus. Download the offline walk above, unzip it and open SJTU-Walk.html in a WebGL 2 browser. Press 1–4 to walk, cycle, fly or drive. Source includes the Python scene generators, GIS data, WebGL renderer and navigation simulator.
