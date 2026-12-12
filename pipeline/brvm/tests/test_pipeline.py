"""Tests du prototype BRVM — échantillon figé, aucune dépendance réseau."""
import json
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


class TestSupabasePush(unittest.TestCase):
    """Construction des payloads/requêtes PostgREST — envoi HTTP mocké."""

    def setUp(self):
        rows = pipeline.parse_csv_bytes(FIXTURE.read_bytes())
        self.silver, _ = pipeline.to_silver(rows)
        q = pipeline.quality_checks(self.silver, run_date=date(2026, 12, 10))
        self.gold = pipeline.build_gold(self.silver, q, "2026-12-10T18:00:00+00:00")
        self.metadata = {
            "sha256": "abc123", "source_url": pipeline.SOURCE_URL,
            "retrieved_at": "2026-12-10T18:00:00+00:00", "bytes": 42,
            "file": "actions-derniere-seance_2026-12-10_abc123.csv",
        }
        self.result = {"quality": q, "silver": self.silver,
                       "gold": self.gold, "bronze_metadata": self.metadata}

    def test_payloads(self):
        payloads = pipeline.build_supabase_payloads(
            self.metadata, self.silver, self.gold)
        self.assertEqual(payloads["bronze_ingestions"][0]["sha256"], "abc123")
        self.assertEqual(len(payloads["silver_quotes"]), 3)
        self.assertIn("brvmdata.com", payloads["silver_quotes"][0]["source"])
        self.assertEqual(payloads["gold_summaries"][0]["session_date"], "2026-12-10")
        self.assertEqual(payloads["gold_summaries"][0]["payload"], self.gold)

    def test_requests(self):
        payloads = pipeline.build_supabase_payloads(
            self.metadata, self.silver, self.gold)
        requests = pipeline.build_supabase_requests(
            "https://example.supabase.co/", "fake-key", payloads)
        by_table = {r["table"]: r for r in requests}
        self.assertEqual(
            by_table["silver_quotes"]["url"],
            "https://example.supabase.co/rest/v1/silver_quotes"
            "?on_conflict=symbol,session_date")
        self.assertIn("on_conflict=sha256", by_table["bronze_ingestions"]["url"])
        self.assertIn("on_conflict=session_date", by_table["gold_summaries"]["url"])
        headers = by_table["silver_quotes"]["headers"]
        self.assertEqual(headers["apikey"], "fake-key")
        self.assertEqual(headers["Authorization"], "Bearer fake-key")
        self.assertEqual(headers["Content-Profile"], "brvm")
        self.assertEqual(headers["Prefer"], "resolution=merge-duplicates")
        body = json.loads(by_table["silver_quotes"]["body"])
        self.assertEqual(len(body), 3)

    def test_push_with_mocked_http(self):
        captured = []

        class FakeResponse:
            status = 201

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

        def fake_opener(request, timeout=None):
            captured.append(request)
            return FakeResponse()

        sent = pipeline.push_supabase(
            self.result,
            env={"SUPABASE_SERVICE_ROLE_KEY": "fake-key",
                 "SUPABASE_URL": "https://example.supabase.co"},
            opener=fake_opener)
        self.assertEqual(sent, {"bronze_ingestions": 1, "silver_quotes": 3,
                                "gold_summaries": 1})
        self.assertEqual(len(captured), 3)
        for request in captured:
            self.assertEqual(request.get_method(), "POST")
            self.assertEqual(request.headers["Content-profile"], "brvm")

    def test_push_without_key_sends_nothing(self):
        def forbidden_opener(request, timeout=None):
            raise AssertionError("aucun envoi ne doit avoir lieu sans clé")

        with self.assertRaises(RuntimeError) as ctx:
            pipeline.push_supabase(self.result, env={}, opener=forbidden_opener)
        self.assertIn("SUPABASE_SERVICE_ROLE_KEY", str(ctx.exception))

    def test_push_blocked_when_quality_fails(self):
        bad = dict(self.result, quality={"passed": False, "errors": ["boom"]})
        with self.assertRaises(RuntimeError):
            pipeline.push_supabase(
                bad, env={"SUPABASE_SERVICE_ROLE_KEY": "fake-key"},
                opener=lambda *a, **k: self.fail("aucun envoi si qualité KO"))


if __name__ == "__main__":
    unittest.main()
