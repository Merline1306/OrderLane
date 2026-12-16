"""Run the local dashboard with Python 3. No packages, cloud credentials or database setup."""
import argparse
import csv
import json
import os
import tempfile
import threading
import time
import webbrowser
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

import dashboard

lock = threading.RLock()
cache = None
cached_until = 0


def lookup():
    keys = dashboard.ids()
    url = "https://itunes.apple.com/lookup?id=" + ",".join(map(str, keys)) + "&country=in&entity=software"
    with urlopen(Request(url, headers={"Accept": "application/json"}), timeout=17) as res:
        data = json.load(res)["results"]
    return clean(data, keys)


def clean(data, keys):
    rows = {}
    for item in data:
        app = item.get("trackId")
        count = item.get("userRatingCount")
        stars = item.get("averageUserRating")
        if (item.get("kind") != "software" or app not in keys
                or type(count) is not int or count < 1
                or type(stars) not in (int, float) or not 1 <= stars <= 5):
            continue
        if app in rows:
            raise ValueError("Duplicate listing")
        rows[app] = {"id": app, "count": count, "stars": int(stars * 100 + .5) / 100}
    if not rows:
        raise ValueError("No usable India listings")
    return [rows[k] for k in sorted(rows)]


def current():
    global cache, cached_until
    with lock:
        if cache and time.monotonic() < cached_until:
            return cache
        rows = lookup()
        now = datetime.now(timezone.utc)
        when = now.isoformat(timespec="milliseconds").replace("+00:00", "Z")
        day = now.astimezone(dashboard.IST).date().isoformat()
        path = dashboard.DATA / "ratings" / (day + ".csv")
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
            tmp = f.name
        try:
            with open(tmp, "w", encoding="utf-8", newline="") as stream:
                writer = csv.writer(stream, lineterminator="\n")
                writer.writerow(["checked_utc", "track_id", "rating_count", "stars"])
                for r in rows:
                    writer.writerow([when, r["id"], r["count"], format(r["stars"], ".2f")])
            os.replace(tmp, path)
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)
        # Regenerate the local offline copy. The runtime lookup is independent of pandas.
        dashboard.build()
        cache = {"country": "IN", "checked": when, "rows": rows, **dashboard.history()}
        cached_until = time.monotonic() + 60
        return cache


class LocalHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        expected = "127.0.0.1:" + str(self.server.server_port)
        if self.headers.get("Host") != expected:
            self.send_error(403)
            return
        path = urlsplit(self.path).path
        if path in ("/", "/index.html"):
            content_type = "text/html; charset=utf-8"
            with lock:
                body = dashboard.render(served=True).encode("utf-8")
        elif path == "/api/india" and self.headers.get("X-OrderLane") == "lookup":
            content_type = "application/json"
            try:
                body = json.dumps(current(), allow_nan=False).encode("utf-8")
            except (OSError, ValueError, TypeError, KeyError) as exc:
                print("Refresh unavailable. Keeping the last saved data.", type(exc).__name__)
                self.send_error(503)
                return
        else:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), LocalHandler)
    except OSError:
        server = ThreadingHTTPServer(("127.0.0.1", 0), LocalHandler)
    with server:
        link = f"http://127.0.0.1:{server.server_port}/"
        print("Open OrderLane at", link, flush=True)
        print("Keep this terminal open. Press Ctrl+C to stop.", flush=True)
        if not args.no_browser:
            threading.Timer(0.4, webbrowser.open, args=(link,)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nDashboard stopped.")


if __name__ == "__main__":
    main()
