import json
import shutil
from pathlib import Path
from string import Template

root = Path(__file__).resolve().parent
src = root / "src"
private = root / "privat"
output = root / "dist"


def read(path):
    return path.read_text(encoding="utf-8")


if not (private / "data.json").is_file():
    raise SystemExit("pakk ut den private innhaldspakka i rotmappa først.")

data = json.loads(read(private / "data.json"))
cover = data.pop("cover")
script = read(src / "app.js") + "\n" + read(private / "innhald.js")
html = Template(read(src / "index.html")).substitute(
    cover,
    style=read(src / "style.css"),
    data=json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c"),
    script=script,
)

shutil.copytree(private / "ressursar", output, dirs_exist_ok=True)
(output / "index.html").write_text(html, encoding="utf-8")
print(output / "index.html")
