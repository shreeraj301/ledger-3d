"""Create disposable QA pages adjacent to the standalone file."""
from pathlib import Path
from uuid import uuid4
base = Path(__file__).resolve().parent
html = (base.parent / "index.html").read_text()
for name in ("browser", "gallery"):
    page = html.replace("ledger.habitat.5a.v1", "qa." + str(uuid4())).replace("ledger.habitat.mehta.4ab", "qa.legacy")
    if name == "browser":
        page = page.replace("hydrate();navigate()", "route='reviews';draw()")
    js = (base / (name + ".test.js")).read_text()
    (base.parent / (name + "-test.html")).write_text(page.replace("</script></body>", js + "\n</script></body>"))
