"""Assemble the self-contained, offline version from the current tile cache."""
import base64
import json
from pathlib import Path
import re
import tempfile

from meshpack10 import encode

web = Path("web")
output = Path('SJTU-GTA.html')


def data_uri(name, mime):
    data = base64.b64encode((web / name).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{data}"


def inline_script(match):
    name = match[1]
    source = (web / name).read_text()
    if name == "render.js":
        source = (source[:source.index(" window.tileData=")] +
                  (web / "packed.inc").read_text() +
                  source[source.index(" function pump()"):])
    return "<script>" + source + "</script>"


html = (web / "index.html").read_text()
splash = (web / "loading.html").read_text()
html = re.sub(r'<div id="loading">.*?</div>', lambda _: splash, html, count=1)
html = html.replace("</head>", "<style>" + (web / "online.css").read_text() + "</style></head>")
html = html.replace('src="lakeside.mp3"', 'src="' + data_uri("lakeside.mp3", "audio/mpeg") + '"')
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">',
              lambda m: "<style>" + (web / m[1]).read_text() + "</style>", html)
html = re.sub(r'<img src="([^"]+\.webp)"',
              lambda m: '<img src="' + data_uri(m[1], "image/webp") + '"', html)
front, marker, rest = html.partition('<script src="render.js"></script>')
if not marker:
    raise ValueError("No renderer in the game page")
scripts = re.compile(r'<script src="([^"]+)"></script>')
front = scripts.sub(inline_script, front)
rest = scripts.sub(inline_script, marker + rest)
manifest = (web / "tiles.js").read_text()
tiles = sorted(set(re.findall(r'"url":"(tiles/[atl]\d+\.js)"', manifest)))
if not tiles or len(tiles) != manifest.count('"url":'):
    raise ValueError("Unrecognized or duplicate geometry in web/tiles.js")

# Keep large payloads out of JS source. A non-executable data block has
# no dependency on file:// fetch permissions or external paths. Write each
# tile only once, replacing the last playable build after success.
with tempfile.TemporaryDirectory(dir=output.parent, prefix=".offline-") as folder:
    path = Path(folder) / output.name
    with path.open("w", encoding="utf-8") as page:
        page.write(front)
        for key in tiles:
            source = (web / key).read_text()
            url, payload = json.loads("[" + source.split("(", 1)[1].split(")", 1)[0] + "]")
            if url != key:
                raise ValueError(f"Expected {key}, got {url}")
            data = encode(base64.b64decode(payload, validate=True))
            page.write(f'<script type="application/octet-stream" data-mesh="{key}">')
            page.write(base64.b64encode(data).decode("ascii"))
            page.write("</script>\n")
        page.write(rest)
    path.replace(output)
print(f"{output} • {len(tiles)} models • {output.stat().st_size / 1048576:.2f} MiB")
