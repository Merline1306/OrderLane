"""Rebuild OrderLane with Python, pandas and the standard SQLite driver."""
import argparse
import json
import re
import sqlite3
from decimal import Decimal
from pathlib import Path

import pandas as pd

import ratings as app_store
import dashboard

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data" / "OrderLane_Published_Prices.csv"
MONEY = {
    "subtotal_inr": "food", "delivery_inr": "delivery",
    "packing_and_other_fees_inr": "fees", "tax_inr": "tax",
    "discount_inr": "discount", "reported_checkout_inr": "checkout",
    "calculated_inr": "check_total", "reported_minus_calculated_inr": "check_residual",
    "above_lowest_inr": "check_premium",
}
META = ["comparison_id", "date", "date_basis", "city", "outlet", "basket",
        "distance_km", "platform", "conditions", "source", "source_url"]
PAIR_MONEY = ["swiggy", "zomato", "best", "gap", "delta_food", "delta_delivery",
              "delta_fees", "delta_tax", "discount_effect", "delta_residual",
              "swiggy_addback", "zomato_addback"]
KPI_MONEY = ["swiggy_total", "zomato_total", "basket_total", "gap", "food", "delivery",
             "fees", "tax", "discounts", "residual", "single_total", "saving"]


def paise(value):
    if not re.fullmatch(r"-?[0-9]+(?:\.[0-9]{1,2})?", value):
        raise ValueError(f"Expected a rupee amount with at most two decimals, got {value!r}")
    return int(Decimal(value) * 100)


def read_source(path=DATA):
    frame = pd.read_csv(path, dtype=str, encoding="utf-8-sig", keep_default_na=False)
    if set(frame.columns) != set(META + list(MONEY)):
        raise ValueError("Unexpected input columns")
    return frame.apply(lambda s: s.str.strip())


def validate(frame):
    d = frame.copy()
    if d.empty or d.drop(columns="distance_km").replace("", pd.NA).isna().any().any():
        raise ValueError("An input value is missing")
    if d.duplicated(["comparison_id", "platform"]).any():
        raise ValueError("Duplicate quote within a comparison")
    groups = d.groupby("comparison_id")
    fixed = ["city", "date", "date_basis", "outlet", "basket", "source", "source_url"]
    if groups[fixed].nunique().gt(1).any().any() or groups.size().lt(2).any():
        raise ValueError("Inconsistent or incomplete comparison")
    pd.to_datetime(d.date, format="%Y-%m-%d", errors="raise")
    distances = pd.to_numeric(d.distance_km.replace("", None), errors="raise")
    if distances.lt(0).any() or distances.isin([float("inf")]).any():
        raise ValueError("Invalid distance")
    d["distance_km"] = distances
    for original, normalized in MONEY.items():
        d[normalized] = d.pop(original).map(paise)
        if normalized != "check_residual" and d[normalized].lt(0).any():
            raise ValueError(f"Negative amount in {original}")
    return d


def analyse(frame, db):
    validate(frame).to_sql("raw", db, index=False, if_exists="fail")
    db.executescript((ROOT / "sql/analysis.sql").read_text(encoding="utf-8"))
    audit = pd.read_sql_query("SELECT * FROM audit ORDER BY comparison_id, price_rank, platform", db)
    # Cross-check supplied columns only after independently deriving the three amounts.
    for calc, supplied in [("recomputed", "check_total"), ("residual", "check_residual"),
                           ("premium", "check_premium")]:
        if not audit[calc].equals(audit[supplied]):
            raise ValueError(f"Mismatch with source check field {supplied}")
    pairs = pd.read_sql_query("SELECT * FROM pairs ORDER BY city, comparison_id", db)
    if pairs.empty:
        raise ValueError("No eligible survey pairs")
    bridge = ["delta_food", "delta_delivery", "delta_fees", "delta_tax",
              "discount_effect", "delta_residual"]
    if not pairs[bridge].sum(axis=1).equals(pairs.gap):
        raise ValueError("Price decomposition did not reconcile")
    kpis = pd.read_sql_query("SELECT * FROM scorecard ORDER BY scope", db)
    return audit.drop(columns=["check_total", "check_residual", "check_premium"]), pairs, kpis


def as_inr(frame, columns):
    out = frame.copy()
    for c in columns:
        out[c] = out[c].map(lambda p: format(Decimal(int(p)) / 100, ".2f"))
    return out.rename(columns={k: k + "_inr" for k in columns})


def market(db):
    """Use the two existing OrderLane public-report extracts as separate source tables."""
    apps = pd.read_csv(ROOT / "data/platform_coverage.csv")
    annual = pd.read_csv(ROOT / "data/annual_orders.csv")
    if apps.isna().any().any() or annual.isna().any().any():
        raise ValueError("Source metadata is missing")
    if not annual.platform.isin(apps.platform).all() or annual.orders_m.le(0).any():
        raise ValueError("Invalid platform or volume")
    if annual.groupby("platform").basis.nunique().gt(1).any():
        raise ValueError("Split the series at a change in order definition")
    apps.to_sql("platforms", db, index=False)
    annual.to_sql("annual", db, index=False)
    db.executescript((ROOT / "sql/market.sql").read_text(encoding="utf-8"))
    growth = pd.read_sql_query("SELECT * FROM growth ORDER BY fiscal_end, platform", db)
    coverage = pd.read_sql_query(
        "SELECT * FROM coverage ORDER BY years_available DESC, platform COLLATE NOCASE", db)
    return growth, coverage


def build(destination=ROOT):
    destination = Path(destination)
    out = destination / "outputs"
    out.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(":memory:")
    try:
        audit, pairs, kpis = analyse(read_source(), con)
        growth, coverage = market(con)
        ratings = app_store.report(con)
        strategies = pd.read_sql_query("SELECT * FROM strategies", con)
        disk = sqlite3.connect(out / "orderlane.sqlite")
        try:
            con.backup(disk)
        finally:
            disk.close()
    finally:
        con.close()
    columns = ["food", "delivery", "fees", "tax", "discount", "checkout",
               "recomputed", "lowest", "residual", "premium"]
    exports = {"ratings": ratings, "order_growth": growth, "coverage": coverage,
               "checkout_audit": as_inr(audit, columns), "pairs": as_inr(pairs, PAIR_MONEY),
               "scorecard": as_inr(kpis, KPI_MONEY)}
    for col in ["total", "saving", "incremental_saving"]:
        strategies[col + "_inr"] = strategies.pop(col).map(
            lambda v: "" if pd.isna(v) else format(Decimal(int(v)) / 100, ".2f"))
    exports["strategies"] = strategies[["strategy", "total_inr", "saving_inr",
                                        "saving_pct", "incremental_saving_inr"]]
    exports["exceptions"] = exports["checkout_audit"].loc[audit.needs_review.eq(1)]
    for name, table in exports.items():
        table.to_csv(out / f"{name}.csv", index=False, encoding="utf-8-sig", lineterminator="\n")
    payload = {name: json.loads(df.to_json(orient="records")) for name, df in
               [("pairs", pairs), ("bills", audit), ("summary", kpis),
                ("growth", growth), ("coverage", coverage), ("ratings", ratings)]}
    encoded = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    tpl = (ROOT / "web/price_analysis.html").read_text(encoding="utf-8")
    (out / "price_analysis.html").write_text(tpl.replace("__ORDERS__", encoded), encoding="utf-8")
    dashboard.build(destination)
    print(f"{len(audit)} bills | {len(pairs)} survey pairs | {int(audit.needs_review.sum())} exceptions")
    print(exports["scorecard"][["scope", "single_total_inr", "basket_total_inr",
                                "saving_inr", "saving_pct"]].to_string(index=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh-ratings", action="store_true",
                        help="Request current India iOS ratings before rebuilding locally")
    if parser.parse_args().refresh_ratings:
        app_store.refresh()
    build()
