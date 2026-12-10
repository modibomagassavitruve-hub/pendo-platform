"""Tests du prototype BRVM — échantillon figé, aucune dépendance réseau."""
import sys
import unittest
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pipeline  # noqa: E402

FIXTURE = Path(__file__).parent / "fixtures" / "sample.csv"


class TestParsing(unittest.TestCase):
    def setUp(self):
        self.rows = pipeline.parse_csv_bytes(FIXTURE.read_bytes())
        self.silver, self.dedupe = pipeline.to_silver(self.rows)

    def test_parse_rows(self):
        self.assertEqual(len(self.rows), 4)
        self.assertEqual(self.rows[0]["symbol"], "AAA")

    def test_typing(self):
        aaa = [r for r in self.silver if r["symbol"] == "AAA"][0]
        self.assertEqual(aaa["close_xof"], 1010.0)  # dernière occurrence gagne
        self.assertEqual(aaa["volume"], 120)
        ccc = [r for r in self.silver if r["symbol"] == "CCC"][0]
        self.assertIsNone(ccc["day_change_pct"])
        self.assertIsNone(ccc["volume"])

    def test_dedupe(self):
        self.assertEqual(self.dedupe["duplicates_removed"], 1)
        self.assertEqual(len(self.silver), 3)


class TestQuality(unittest.TestCase):
    def test_quality_ok_with_warnings(self):
        rows = pipeline.parse_csv_bytes(FIXTURE.read_bytes())
        silver, _ = pipeline.to_silver(rows)
        q = pipeline.quality_checks(silver, run_date=date(2026, 12, 10))
        self.assertTrue(q["passed"], q["errors"])
        self.assertEqual(q["latest_session_date"], "2026-12-10")
        self.assertEqual(q["counts"]["null_day_change_pct"], 1)
        self.assertEqual(q["counts"]["provisional_rows"], 3)
        self.assertTrue(any("séances mixtes" in w for w in q["warnings"]))

    def test_quality_rejects_bad_close_and_missing(self):
        silver = [
            {"symbol": "XXX", "name": "X", "close_xof": 0.0, "day_change_pct": 0.0,
             "volume": 1, "session_date": "2026-12-10", "basis": None},
            {"symbol": None, "name": None, "close_xof": None, "day_change_pct": None,
             "volume": None, "session_date": None, "basis": None},
        ]
        q = pipeline.quality_checks(silver, run_date=date(2026, 12, 10))
        self.assertFalse(q["passed"])
        self.assertEqual(q["counts"]["close_lte_zero"], 1)
        self.assertEqual(q["counts"]["missing_symbol"], 1)

    def test_quality_freshness_warning(self):
        silver = [{"symbol": "AAA", "name": "A", "close_xof": 10.0,
                   "day_change_pct": 0.0, "volume": 1,
                   "session_date": "2026-12-01", "basis": None}]
        q = pipeline.quality_checks(silver, run_date=date(2026, 12, 10))
        self.assertTrue(any("anciennes" in w for w in q["warnings"]))


class TestGold(unittest.TestCase):
    def test_gold_aggregates_and_attribution(self):
        rows = pipeline.parse_csv_bytes(FIXTURE.read_bytes())
        silver, _ = pipeline.to_silver(rows)
        q = pipeline.quality_checks(silver, run_date=date(2026, 12, 10))
        gold = pipeline.build_gold(silver, q, "2026-12-10T18:00:00+00:00")
        self.assertEqual(gold["session_date"], "2026-12-10")
        self.assertEqual(gold["titles_total"], 3)
        self.assertEqual(gold["titles_latest_session"], 2)
        self.assertEqual(gold["top_gainers"][0]["symbol"], "AAA")
        self.assertEqual(gold["top_losers"][0]["symbol"], "BBB")
        self.assertIn("brvmdata.com", gold["source"])
        self.assertIn("pas du temps réel", gold["data_nature"])


if __name__ == "__main__":
    unittest.main()
