"""Offline checks for app availability, day boundaries and refresh safety."""
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import pandas as pd

import ratings


class RatingTests(unittest.TestCase):
    def test_no_imputation(self):
        with sqlite3.connect(":memory:") as con:
            report = ratings.report(con)
        self.assertTrue(report.groupby("day").size().eq(16).all())
        missing = report.loc[report.rating_count.isna()]
        self.assertTrue(missing[["volume_rank", "star_rank", "stars", "change_count"]]
                        .isna().all().all())
        self.assertTrue(report[report.day.eq(report.day.min())].change_count.isna().all())

    def test_reject_empty_or_duplicate_results(self):
        row = {"kind": "software", "trackId": 12, "userRatingCount": 6, "averageUserRating": 4}
        for rows in [[], [row, row], [dict(row, kind="song")],
                     [dict(row, userRatingCount=0)], [dict(row, averageUserRating=7)]]:
            with self.assertRaises(ValueError):
                ratings.clean(rows, [12], "2026-12-15T20:00:00Z")

    def test_ist_day(self):
        frame = pd.DataFrame([["2026-12-15T20:00:00Z", 123, 42, 4.2]], columns=ratings.FIELDS)
        ratings.validate_snapshot(frame, "2026-12-16", [123])
        with self.assertRaises(ValueError):
            ratings.validate_snapshot(frame, "2026-12-15", [123])

    def test_failed_lookup_preserves_good_data(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            row = {"kind": "software", "trackId": 434613896, "userRatingCount": 2,
                   "averageUserRating": 4.6}
            with patch("ratings.load_apple", return_value=[row]):
                ratings.refresh(folder)
            saved = next(folder.glob("*.csv"))
            original = saved.read_bytes()
            with patch("ratings.load_apple", return_value=[]), self.assertRaises(ValueError):
                ratings.refresh(folder)
            self.assertEqual(original, saved.read_bytes())


if __name__ == "__main__":
    unittest.main()
