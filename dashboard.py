"""Package the original eight-view OrderLane interface as a portable HTML file."""
import base64
import csv
import html
import json
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "web"
DATA = ROOT / "data"
IST = timezone(timedelta(hours=5, minutes=30))


def source(name):
    return (WEB / name).read_text(encoding="utf-8")


def read_csv(path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def ids():
    rows = read_csv(DATA / "listings.csv")
    keys = [int(r["track_id"]) for r in rows]
    if len(keys) != 16 or len(set(keys)) != 16:
        raise ValueError("Expected 16 distinct India App Store IDs")
    return keys


def history():
    """Only measured, dated ratings are eligible for the default ranking."""
    keys = set(ids())
    records = []
    checks = []
    for path in sorted((DATA / "ratings").glob("????-??-??.csv"))[-90:]:
        rows = read_csv(path)
        if not rows:
            raise ValueError(f"Empty ratings file {path.name}")
        day = path.stem
        seen = set()
        for row in rows:
            checked = row["checked_utc"]
            when = datetime.fromisoformat(checked.replace("Z", "+00:00"))
            app = int(row["track_id"])
            stars, n = float(row["stars"]), int(row["rating_count"])
            if (app in seen or app not in keys or not 1 <= stars <= 5 or n < 1
                    or when.tzinfo is None or when.astimezone(IST).date().isoformat() != day):
                raise ValueError(f"Invalid observation in {path.name}")
            seen.add(app)
            records.append(dict(day=day, id=app, count=n, stars=stars,
                                checked=checked, origin="India iOS"))
        checks.append(dict(checked=max(r["checked_utc"] for r in rows),
                           listings=len(rows), origin="India iOS"))
    if not records:
        raise ValueError("No saved India ratings found")
    return {"history": records, "refreshes": checks[::-1][:40]}


def media(path):
    file = WEB / path
    mime = {".svg": "image/svg+xml", ".ttf": "font/ttf"}[file.suffix]
    return f"data:{mime};base64," + base64.b64encode(file.read_bytes()).decode("ascii")


def render(served=False):
    """Inline all assets so the dashboard also runs via file:// on Windows."""
    template = source("report.html")
    code = re.findall(r'<script defer src="([^"]+)"></script>', template)
    template = re.sub(r'<script defer src="[^"]+"></script>', '', template)
    template = template.replace('"logo.svg"', '"' + media("logo.svg") + '"')

    def style(match):
        css = re.sub(r'url\(([^)]+)\)', lambda k: 'url("' + media(k[1]) + '")',
                     source(match[1]))
        return "<style>\n" + css + "\n</style>"

    template = re.sub(r'<link rel="stylesheet" href="([^"]+)">', style, template)
    payload = json.dumps(history(), separators=(",", ":"), allow_nan=False).replace("<", "\\u003c")
    blocks = ["const OL_SERVER=" + json.dumps(served) + ";\nconst OL_DATA=" + payload + ";"]
    # Retain the original script order. The checkout records come from the project's CSV.
    for name in code:
        if name == "published.js":
            text = (DATA / "OrderLane_Published_Prices.csv").read_text(encoding="utf-8-sig")
            blocks.append("const billCSV=" + json.dumps(text).replace("<", "\\u003c") + ";")
        else:
            blocks.append(source(name))
    blocks.extend([source("bundles/pdf-lib.min.js"), source("bundles/exceljs.bare.min.js")])
    if any("</script" in b.lower() for b in blocks):
        raise ValueError("Invalid inline script boundary")
    js = "\n".join("<script>\n" + block + "\n</script>" for block in blocks)
    notices = [WEB / "OFL.txt", *sorted((WEB / "bundles").glob("*.txt"))]
    credits = "\n".join(f.name + "\n" + f.read_text(encoding="utf-8") for f in notices)
    footer = '<template id="third-party-notices">' + html.escape(credits) + '</template>'
    return template.replace("</body>", js + "\n" + footer + "\n</body>")


def build(destination=ROOT):
    path = Path(destination) / "index.html"
    path.write_bytes(render().encode("utf-8"))
    return path


if __name__ == "__main__":
    print(build())
