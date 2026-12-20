"""Build the self-contained Ledger Habitat preview with Python 3."""
from pathlib import Path
import base64
import json

src = Path(__file__).resolve().parent


def read(path):
    return (src / path).read_text(encoding="utf-8")


def data(path, mime):
    encoded = base64.b64encode((src / path).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def build():
    images = {
        name: data(f"img/mehta-{name}.webp", "image/webp")
        for name in ["kitchen-early", "stair", "living", "court", "house", "opening", "kitchen"]
    }
    fonts = ""
    licenses = read("LICENSE")
    for family, directory in [("bodyFace", "manrope"), ("displayFace", "dm-sans")]:
        folder = src / "fonts" / directory
        for file in sorted(folder.glob("*[rd].ttf")):
            weight = 700 if "Bold" in file.name else 400
            fonts += f"@font-face{{font-family:{family};font-weight:{weight};src:url({data(file, 'font/ttf')})}}"
        licenses += read(folder / "OFL.txt")

    modules = ["art", "plates", "records", "architecture", "raster", "engine", "habitat", "core", "assets", "workflows", "desk", "record", "exports", "atmosphere", "app"]
    code = "".join(read(name + ".js") for name in modules)
    html = f'''<!doctype html><html lang=en><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ledger · Habitat — Mehta residence</title><style>{fonts}{read('style.css')}{read('ui.css')}{read('finish.css')}
</style><!--{licenses}--><body class="C"><main></main><dialog aria-label="Ledger panel"></dialog><script>{read('three.min.js')}</script><script>
const pdfSources=["{data('vendor/pdf.min.mjs','text/javascript')}","{data('vendor/pdf.worker.min.mjs','text/javascript')}"];
const images={json.dumps(images)};
{code}
</script></body></html>'''
    (src.parent / "index.html").write_bytes(html.encode("utf-8"))


if __name__ == "__main__":
    build()
