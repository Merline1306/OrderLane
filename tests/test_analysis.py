"""Regression checks on the supplied snapshot, plus adversarial input tests."""
import json
import re
import sqlite3
import tempfile
import unittest
from pathlib import Path

import pandas as pd

import run


class OrderLaneTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.source = run.read_source()
        db = sqlite3.connect(":memory:")
        cls.bills, cls.pairs, cls.metrics = run.analyse(cls.source, db)
        db.close()

    def test_coverage_and_missing_distances(self):
        d = self.bills
        self.assertEqual((len(d), d.comparison_id.nunique(), d.platform.nunique(),
                          d.city.nunique()), (57, 27, 4, 5))
        self.assertEqual(d.distance_km.isna().sum(), 2)
        self.assertEqual(self.pairs.shape[0], 25)
        self.assertTrue(self.pairs.comparison_id.str.startswith("JM").all())

    def test_reconciliation_and_ranking(self):
        flagged = self.bills.loc[self.bills.needs_review.eq(1)]
        self.assertEqual(sorted(flagged.residual.tolist()), [-40, -1, 10, 51, 90])
        self.assertEqual(set(flagged.comparison_id), {"BLR26", "DEL26"})
        self.assertEqual(self.bills.query("price_rank == 1").shape[0], 27)
        self.assertTrue((self.bills.premium >= 0).all())
        self.assertEqual(self.bills.query("comparison_id == 'DEL26' and price_rank == 1")
                         .checkout.item(), 28643)

    def test_full_sample_against_pandas(self):
        x = self.bills.query("source == 'JM Financial Exhibit 9'").pivot(
            index="comparison_id", columns="platform", values="checkout")
        k = self.metrics.set_index("scope").loc["All cities"]
        self.assertEqual(x.min(axis=1).sum(), k.basket_total)
        self.assertEqual(x.sum().min(), k.single_total)
        self.assertEqual((k.swiggy_wins, k.zomato_wins, k.ties), (13, 12, 0))
        self.assertEqual((k.swiggy_total, k.zomato_total, k.basket_total),
                         (1175900, 1174500, 1101400))
        self.assertEqual((k.saving, k.saving_pct), (73100, 6.22))
        self.assertEqual(self.pairs.gap.abs().median(), 4900)

    def test_scope_is_not_additive(self):
        by_city = self.metrics.query("scope != 'All cities'")
        self.assertEqual(by_city.single_total.sum(), 1121200)
        self.assertEqual(by_city.saving.sum(), 19800)
        self.assertEqual(by_city.loc[by_city.scope.eq("Chennai"), "saving"].item(), 0)

    def test_sensitivity(self):
        p = self.pairs
        self.assertEqual(p.gap.sum(), 1400)
        self.assertEqual(p.discount_effect.sum(), -18500)
        self.assertEqual((p.swiggy_addback - p.zomato_addback).sum(), 19900)
        self.assertEqual(p.loc[p.gap * (p.swiggy_addback-p.zomato_addback) < 0,
                               "comparison_id"].tolist(), ["JM09"])

    def test_reject_duplicates(self):
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            run.validate(pd.concat([self.source, self.source.iloc[[0]]]))

    def test_reject_mixed_outlets(self):
        x = self.source.copy()
        x.loc[0, "outlet"] = "New outlet"
        with self.assertRaisesRegex(ValueError, "Inconsistent"):
            run.validate(x)

    def test_reject_bad_amounts(self):
        for value in ["", "-1.00", "1.001", "abc", "NaN"]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                x = self.source.copy()
                x.loc[0, "tax_inr"] = value
                run.validate(x)

    def test_supplied_derivatives_are_checks_only(self):
        x = self.source.copy()
        x.loc[0, "calculated_inr"] = "0.00"
        with sqlite3.connect(":memory:") as db, self.assertRaisesRegex(ValueError, "Mismatch"):
            run.analyse(x, db)

    def test_tied_prices_keep_both_winners(self):
        x = self.source.copy()
        cols = list(run.MONEY)
        ix = x.index[x.comparison_id == "JM01"]
        x.loc[ix[1], cols] = x.loc[ix[0], cols].values
        x.loc[ix, "above_lowest_inr"] = "0"
        with sqlite3.connect(":memory:") as db:
            a, _, k = run.analyse(x, db)
        self.assertEqual(a.query("comparison_id == 'JM01'").price_rank.tolist(), [1, 1])
        self.assertEqual(k.query("scope == 'All cities'").ties.item(), 1)

    def test_growth_keeps_missing_observations_unranked(self):
        with sqlite3.connect(":memory:") as db:
            growth, coverage = run.market(db)
        self.assertEqual(len(coverage), 16)
        self.assertEqual(coverage.fy26_m.isna().sum(), 14)
        self.assertEqual(growth.yoy_pct.isna().sum(), 2)
        self.assertTrue(growth.query("fiscal_end == 2022").yoy_pct.isna().all())
        self.assertEqual(growth.query("fiscal_end == 2026").set_index("platform")
                         .yoy_pct.to_dict(), {"Swiggy": 13.58, "Zomato": 14.77})

    def test_export_matches_database(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            run.build(root)
            primary = (root / "index.html").read_text(encoding="utf-8")
            self.assertIn("const pages=['Overview','Market','Battle','Reviews','Cities','Prices','Forecast','Monitor']", primary)
            self.assertIn("let ratings=snapshot,view='orders'", primary)
            self.assertIn("let selected=0,yi=4;", primary)
            self.assertIn('id="rider"', primary)
            self.assertIn('id="board"', primary)
            self.assertIn('const OL_SERVER=false;', primary)
            self.assertNotIn('src="board.js"', primary)
            html = (root / "outputs/price_analysis.html").read_text(encoding="utf-8")
            data = json.loads(re.search(r'application/json">(.+?)</script>', html)[1])
            self.assertEqual(len(data["bills"]), 57)
            file = root / "outputs/orderlane.sqlite"
            con = sqlite3.connect(file)
            n = con.execute("SELECT SUM(needs_review) FROM audit").fetchone()[0]
            con.close()
            self.assertEqual(n, len(pd.read_csv(root / "outputs/exceptions.csv")))


if __name__ == "__main__":
    unittest.main()
