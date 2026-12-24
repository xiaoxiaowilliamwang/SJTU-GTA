# 构建交大 GTA

[在线游玩](https://xiaoxiaowilliamwang.github.io/SJTU-GTA/)　·　[操作说明](web/README.md)

## 已有模型缓存

在仓库根目录运行下面的命令。网页和单文件构建需要 Python 和 NumPy，两者共用本仓库的 web/tiles.js 和 web/tiles/。初次克隆请先按下一节重建瓦片。

```sh
python build_pages.py
python bundle.py
python -m http.server 8081 --bind 127.0.0.1 --directory build/pages
```

[本机预览](http://127.0.0.1:8081/) 使用 build/pages。单文件名为 SJTU-GTA.html。在线版先加载建筑和地面轮廓，再逐步替换为完整细节。发布 gh-pages 时复制整个 build/pages（含 .nojekyll）。保留上次部署的哈希文件直到旧首页缓存失效。

## 完整生成校园模型和网页

先从 [Noto CJK](https://github.com/notofonts/noto-cjk/tree/main/Sans/OTF/SimplifiedChinese) 取得 NotoSansCJKsc-Medium.otf，修改下方字体路径。Windows PowerShell 可用 `$env:SJTU_FONT` 设置字体文件。字体仅供生成普通文字，专门校对的题字采用仓库内的轮廓。

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
export SJTU_FONT="/path/to/NotoSansCJKsc-Medium.otf"
python generate.py base buildings environment export
python -c "from shutil import copyfile; copyfile('build/instances.json','gis/instances.json')"
python web/prepare.py
python database.py
python bundle.py
```

在新目录中构建。上述命令将重写生成的瓦片、路网和导出文件。请仅使用本地生成的 build 缓存，里面有 Python pickle 文件。打开根目录的 SJTU-GTA.html 即可使用。调试时也可用 `python -m http.server 8081 --bind 127.0.0.1 --directory web` 后访问 http://127.0.0.1:8081/ 。

## 浏览器验证

安装 Chrome、Node.js，并用 `python -m pip install playwright` 安装测试驱动。构建网页后执行以下命令。

```sh
python qa/interior_directions.py directions
python qa/interior_turn.py turn
python qa/courtyard_book.py east-book
node qa/elite.cjs
node qa/elite_model.cjs
python qa/elite.py elite
python qa/pulse.py
node qa/progress.cjs
```

## 可选的模型导出

生成网页之后，在同一环境中运行下面的命令。Blender 导出单独需要 bpy，本版检查使用 bpy 5.3.1。

```sh
python gltf.py base
python gltf.py
python sites_glb.py
python library_glb.py
python third_glb.py
python lake_glb.py
python -m pip install bpy==5.3.1
python blender_scene.py
```

整校工程使用 ENU 米制坐标。glTF 采用东、上、南三轴。场景几何从 generate.py 进入，站牌和迎宾牌见 welcome11.py，南体与东转见 south13.py、east13.py。修改地标后需要检查 web/prepare.py 的路网、web/app.js 的碰撞和 closeups12.py 的近景机位。

## 检查

安装 Node.js 后可执行以下控制器和路网测试。最后两项用 Python 检查车辆与禁停区域。

```sh
node qa/driving.cjs
node qa/underpasses.cjs
node qa/site10.cjs
node qa/places13.cjs
node qa/closeups12.cjs
node qa/routes.cjs
node qa/tiles.cjs
python qa/check_parking12.py
python qa/check_cycles12.py
```

本版重建环境使用 Python 3.13、NumPy 2.5.5、Shapely 2.2.0、SciPy 1.18.1、pyproj 3.8.0、Pillow 13.0.0、fonttools 4.69.1。历史校对文档中的旧版对照图和中间文件未随源码分发。
