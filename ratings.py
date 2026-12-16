"""India App Store snapshots. The default offline build never contacts Apple."""
import json
import os
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import urlopen

import pandas as pd

ROOT = Path(__file__).resolve().parent
FILES = ROOT / "data/ratings"
FIELDS = ["checked_utc", "track_id", "rating_count", "stars"]


def listings():
    apps = pd.read_csv(ROOT / "data/listings.csv")
    if (len(apps) != 16 or apps.track_id.nunique() != 16 or apps.platform.nunique() != 16
            or not apps.url.str.startswith("https://apps.apple.com/in/app/").all()
            or not apps.url.str.split("/id").str[-1].eq(apps.track_id.astype(str)).all()):
        raise ValueError("Check the 16 India storefront IDs and links")
    return apps


def load_apple(ids):
    url = ("https://itunes.apple.com/lookup?id=" + ",".join(map(str, ids))
           + "&country=in&entity=software")
    with urlopen(url, timeout=32) as response:
        return json.load(response)["results"]


def clean(rows, ids, checked):
    observed = []
    for row in rows:
        app_id = row.get("trackId")
        if row.get("kind") != "software" or app_id not in ids:
            continue
        number, stars = row.get("userRatingCount"), row.get("averageUserRating")
        if (type(number) is int and number > 0 and type(stars) in (float, int)
                and 1 <= stars <= 5):
            observed.append([checked, app_id, number, round(stars, 2)])
    frame = pd.DataFrame(observed, columns=FIELDS)
    if frame.empty or frame.track_id.duplicated().any():
        raise ValueError("No usable listings or duplicate IDs. Previous files preserved.")
    return frame.sort_values("track_id")


def validate_snapshot(frame, day, universe):
    if list(frame) != FIELDS or frame.empty or frame.isna().any().any():
        raise ValueError("Incomplete ratings snapshot")
    dates = pd.to_datetime(frame.checked_utc, utc=True, errors="raise")
    if (not dates.dt.tz_convert("Asia/Kolkata").dt.strftime("%Y-%m-%d").eq(day).all()
            or frame.track_id.duplicated().any() or not frame.track_id.isin(universe).all()
            or not frame.stars.between(1, 5).all() or not frame.rating_count.gt(0).all()
            or not pd.api.types.is_integer_dtype(frame.rating_count)):
        raise ValueError(f"Invalid rating fields for {day}")


def refresh(folder=FILES):
    ids = listings().track_id.tolist()
    results = load_apple(ids)
    now = datetime.now(timezone.utc)
    day = pd.Timestamp(now).tz_convert("Asia/Kolkata").strftime("%Y-%m-%d")
    checked = now.isoformat(timespec="milliseconds").replace("+00:00", "Z")
    frame = clean(results, ids, checked)
    validate_snapshot(frame, day, ids)
    folder.mkdir(parents=True, exist_ok=True)
    dest = folder / f"{day}.csv"
    # Replace the whole day atomically. Never coalesce an absent app with old values.
    with tempfile.NamedTemporaryFile(dir=folder, delete=False) as f:
        tmp = Path(f.name)
    try:
        frame.to_csv(tmp, index=False, float_format="%.2f", lineterminator="\n")
        validate_snapshot(pd.read_csv(tmp), day, ids)
        os.replace(tmp, dest)
    finally:
        tmp.unlink(missing_ok=True)
    print(f"Apple India | {day} | {len(frame)} of {len(ids)} listings with a rating")


def report(db):
    apps = listings()
    snapshots = []
    for path in sorted(FILES.glob("????-??-??.csv")):
        df = pd.read_csv(path)
        validate_snapshot(df, path.stem, apps.track_id)
        snapshots.append(df.assign(day=path.stem))
    if not snapshots:
        raise ValueError("No saved ratings. Use --refresh-ratings to collect a snapshot.")
    apps.to_sql("listings", db, index=False)
    pd.concat(snapshots).to_sql("observations", db, index=False)
    db.executescript((ROOT / "sql/ratings.sql").read_text(encoding="utf-8"))
    return pd.read_sql_query(
        "SELECT * FROM rating_report ORDER BY day DESC, volume_rank IS NULL, volume_rank, platform",
        db).astype({k: "Int64" for k in ["rating_count", "volume_rank", "star_rank", "change_count"]})
