"""Create a static site from the same tile inputs as bundle.py. Run from repo root."""
from pathlib import Path
from base64 import b64decode
from hashlib import sha256
import json, re, shutil, tempfile
from meshpack10 import encode

web = Path("web")
# Keep the running local preview readable while meshes are being packed.
# Each hashed asset is replaced atomically. Publish the new index last.
live = Path("build/pages")
live.parent.mkdir(exist_ok=True)
stage = tempfile.TemporaryDirectory(dir=live.parent, prefix=".pages-")
out = Path(stage.name)
(out / "mesh").mkdir(parents=True)
(out / ".nojekyll").touch()
for name in ("LICENSE", "NOTICE.md", "SHOPS12.md"):
    shutil.copy(name, out / name)

def emit(name, data):
    path = Path(name)
    dest = path.with_name(f"{path.stem}-{sha256(data).hexdigest()[:12]}{path.suffix}")
    (out / dest).parent.mkdir(parents=True, exist_ok=True)
    (out / dest).write_bytes(data)
    return dest.as_posix()

# Many small objects always appear together. Keep their gzip streams separate
# inside a few shared responses, so each model can be decoded independently.
mesh = {}
group = []
def flush():
    if not group:
        return
    file = emit("mesh/group.bin", b"".join(data for _, data in group))
    offset = 0
    for key, data in group:
        mesh[key] = [file, offset, len(data)]
        offset += len(data)
    group.clear()

manifest = (web / "tiles.js").read_text()
# The generator sorts triangles by decreasing extent. An independent first
# pass shows the actual campus skyline, roofs, roads and large surfaces while
# the full-detail files are still in flight. Keep the original data intact.
tiles = json.loads(manifest.split("window.TILES=")[1].split(";", 1)[0])
coarse = {t["url"]: t["counts"][0] for t in tiles}
previews = []
for key in sorted(set(re.findall(r'"url":"(tiles/[atl]\d+\.js)"', manifest))):
    source = (web / key).read_text()
    url, payload = json.loads("[" + source.split("(",1)[1].split(")",1)[0] + "]")
    assert url == key
    raw = b64decode(payload, validate=True)
    data = encode(raw)
    count = coarse.get(key, 0)
    if count and len(data) > 120000 and count * 40 < len(raw):
        previews.append(("base/" + key, encode(raw[:count * 20])))
    if key.startswith("tiles/t") or len(data) > 350000:
        mesh[key] = [emit(f"mesh/{Path(key).stem}.bin", data), 0, len(data)]
    else:
        group.append((key, data))
        if sum(len(b) for _,b in group) > 430000:
            flush()
flush()
assert len(mesh) == manifest.count('"url":') and mesh
for name, data in sorted(previews, key=lambda kv: int(re.search(r"t(\d+)", kv[0])[1])):
    group.append((name, data))
    if sum(len(b) for _, b in group) >= 350000:
        flush()
flush()
manifest += '\nwindow.MESH_FILES=' + json.dumps(mesh,separators=(',',':')) + ';\n'
renderer = (web / "render.js").read_text()
offline = (web / "packed.inc").read_text()
decoder = offline[:offline.index(' const jobs=')]
stream = (web / "stream.inc").read_text()
renderer = renderer[:renderer.index(" window.tileData=")] + decoder + stream + renderer[renderer.index(" function pump()"):]
html = (web / "index.html").read_text()
music = emit("lakeside.mp3", (web / "lakeside.mp3").read_bytes())
html = html.replace('"lakeside.mp3"', f'"{music}"')
# Ship the interior modules together, preserving their explicit dependency order.
parts = re.findall(r'<script src="(interiors/[^"]+\.js)"></script>', html)
assert parts
source = "\n;\n".join((web / file).read_text() for file in parts)
name = emit("interiors.js", source.encode())
first = '<script src="' + parts[0] + '"></script>'
last = '<script src="' + parts[-1] + '"></script>'
block = html[html.index(first):html.index(last) + len(last)]
assert not re.sub(r'<script src="interiors/[^"]+\.js"></script>', "", block).strip()
html = html.replace(block, '<script src="' + name + '"></script>')
for name in re.findall(r'<(?:script src|link rel="stylesheet" href)="([^"]+)"', html):
    if (out / name).is_file():
        continue
    contents = {"render.js":renderer, "tiles.js":manifest}.get(name) or (web / name).read_text()
    if name=="style.css":
        contents += '\n'+(web/'online.css').read_text()
    html = html.replace('"'+name+'"', '"'+emit(name,contents.encode())+'"')
for name in re.findall(r'<img src="([^"]+\.webp)"', html):
    html = html.replace('"'+name+'"', '"'+emit(name, (web/name).read_bytes())+'"')
splash = (web / 'loading.html').read_text()
html = re.sub(r'<div id="loading">.*?</div>', lambda _:splash, html, count=1)
html = html.replace('<title>交大 GTA · 闵行校区</title>', '''<title>交大 GTA · 闵行校区</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23932332'/%3E%3Cpath d='M4 25H28M8 25V12L16 6L24 12V25M13 25V16H19V25' fill='none' stroke='white' stroke-width='2'/%3E%3C/svg%3E">
<meta name="description" content="从一餐南门出发，接下第一单失物委托。单人校园开放世界，人物与故事均为虚构。">''')
(out/'index.html').write_text(html)
files = {f.relative_to(out) for f in out.rglob('*') if f.is_file()}
for name in sorted(files, key=lambda f: f.name == 'index.html'):
    target = live / name
    target.parent.mkdir(parents=True, exist_ok=True)
    (out / name).replace(target)
for file in list(live.rglob('*')):
    if file.is_file() and file.relative_to(live) not in files:
        file.unlink()
stage.cleanup()
out = live
print(len(mesh) - len(previews),'models •',len(list((out/'mesh').glob('*.bin'))),'bundles •',round(sum(p.stat().st_size for p in out.rglob('*') if p.is_file())/1e6,2),'MB')
