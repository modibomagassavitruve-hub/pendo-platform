#!/usr/bin/env python3
"""Prototype de pipeline BRVM pour PENDO (phase 2 du plan de consolidation).

Source : brvmdata.com — dernière séance BRVM en CSV libre.
Données de fin de séance datées (parfois provisoires), jamais du temps réel.
Citation de la source requise : brvmdata.com.

Couches :
  bronze : fichier CSV brut horodaté + métadonnées de récupération (idempotent par hash)
  silver : lignes nettoyées/typées/dédoublonnées dans SQLite + contrôles qualité
  gold   : agrégats JSON prêts pour une API de lecture, avec citation et dates

Aucun secret dans le code : l'ingestion Supabase optionnelle
(--push-supabase) lit la clé de service dans l'environnement
(SUPABASE_SERVICE_ROLE_KEY), jamais journalisée. Stdlib uniquement.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import os
import sqlite3
import sys
import urllib.request
from collections import Counter
from datetime import date, datetime, timezone
from pathlib import Path

SOURCE_URL = "https://brvmdata.com/telechargements/actions-derniere-seance.csv"
SOURCE_PAGE = "https://brvmdata.com/donnees/"
ATTRIBUTION = "brvmdata.com — https://brvmdata.com/actions/"
USER_AGENT = "pendo-brvm-pipeline-prototype/0.1 (portfolio, contact via brvmdata citation)"
# URL publique du projet Supabase PENDO (pas un secret ; la clé, elle, vient de l'env)
DEFAULT_SUPABASE_URL = "https://wocokkiumjyjiaahdkph.supabase.co"

ROOT = Path(__file__).resolve().parent
DEFAULT_DATA_DIR = ROOT / "data"

# Correspondance colonnes source -> champs silver (tolérante aux variantes)
ALIASES = {
    "symbol": ("symbol", "symbole", "ticker"),
    "name": ("name", "nom", "listing_title"),
    "close_xof": ("close_xof", "close", "cours", "dernier_cours"),
    "day_change_pct": ("day_change_pct", "variation", "variation_pct"),
    "volume": ("volume",),
    "session_date": ("session_date", "date", "date_seance"),
    "basis": ("basis",),
    "price_source": ("price_source",),
    "country": ("country", "pays"),
    "sector_fr": ("sector_fr", "secteur"),
    "isin": ("isin",),
    "value_xof": ("value_xof",),
    "market_cap_xof": ("market_cap_xof",),
}


def _pick(row: dict, field: str):
    for key in ALIASES[field]:
        if key in row and row[key] not in (None, ""):
            return row[key]
    return None


def _to_float(value):
    if value is None or value == "":
        return None
    if isinstance(value, (int, float)):
        return float(value)
    text = str(value).strip().replace("\u202f", "").replace(" ", "").replace(",", ".").rstrip("%")
    if text in ("", "-", "null", "None"):
        return None
    return float(text)


def _to_int(value):
    number = _to_float(value)
    return None if number is None else int(number)


def parse_csv_bytes(raw: bytes) -> list[dict]:
    """Parse le CSV brvmdata en lignes brutes (dicts de chaînes)."""
    text = raw.decode("utf-8-sig")
    # Détection simple du délimiteur sur l'en-tête
    header = text.splitlines()[0] if text.splitlines() else ""
    delimiter = ";" if header.count(";") > header.count(",") else ","
    reader = csv.DictReader(io.StringIO(text), delimiter=delimiter)
    return [dict(row) for row in reader]


def to_silver(rows: list[dict]) -> tuple[list[dict], dict]:
    """Nettoyage, typage, dédoublonnage (symbole+date, dernière occurrence gagne)."""
    silver_by_key: dict[tuple[str, str], dict] = {}
    duplicates = 0
    for row in rows:
        symbol = (_pick(row, "symbol") or "").strip().upper() or None
        session = (_pick(row, "session_date") or "").strip() or None
        record = {
            "symbol": symbol,
            "name": ((_pick(row, "name") or "").strip() or None),
            "close_xof": _to_float(_pick(row, "close_xof")),
            "day_change_pct": _to_float(_pick(row, "day_change_pct")),
            "volume": _to_int(_pick(row, "volume")),
            "session_date": session,
            "basis": ((_pick(row, "basis") or "").strip() or None),
            "price_source": ((_pick(row, "price_source") or "").strip() or None),
            "country": ((_pick(row, "country") or "").strip() or None),
            "sector_fr": ((_pick(row, "sector_fr") or "").strip() or None),
            "isin": ((_pick(row, "isin") or "").strip() or None),
            "value_xof": _to_float(_pick(row, "value_xof")),
            "market_cap_xof": _to_float(_pick(row, "market_cap_xof")),
        }
        key = (symbol or "", session or "")
        if key in silver_by_key:
            duplicates += 1
        silver_by_key[key] = record
    silver = sorted(silver_by_key.values(), key=lambda r: (r["session_date"] or "", r["symbol"] or ""))
    return silver, {"duplicates_removed": duplicates}


def quality_checks(silver: list[dict], run_date: date | None = None) -> dict:
    """Contrôles qualité explicites. Erreurs = bloquantes, avertissements = à signaler."""
    run_date = run_date or datetime.now(timezone.utc).date()
    errors: list[str] = []
    warnings: list[str] = []

    missing_symbol = [r for r in silver if not r["symbol"]]
    missing_name = [r for r in silver if not r["name"]]
    missing_close = [r for r in silver if r["close_xof"] is None]
    missing_date = [r for r in silver if not r["session_date"]]
    bad_close = [r for r in silver if r["close_xof"] is not None and r["close_xof"] <= 0]
    null_change = [r for r in silver if r["day_change_pct"] is None]
    null_volume = [r for r in silver if r["volume"] is None]

    keys = [(r["symbol"], r["session_date"]) for r in silver]
    dup_keys = [k for k, n in Counter(keys).items() if n > 1]

    dates = sorted({r["session_date"] for r in silver if r["session_date"]})
    max_date = dates[-1] if dates else None
    freshness_days = None
    if max_date:
        try:
            freshness_days = (run_date - date.fromisoformat(max_date)).days
        except ValueError:
            errors.append(f"date de séance illisible: {max_date}")

    if missing_symbol:
        errors.append(f"{len(missing_symbol)} ligne(s) sans symbole")
    if missing_close:
        errors.append(f"{len(missing_close)} ligne(s) sans cours de clôture")
    if missing_date:
        errors.append(f"{len(missing_date)} ligne(s) sans date de séance")
    if bad_close:
        errors.append(f"{len(bad_close)} cours <= 0: {[r['symbol'] for r in bad_close]}")
    if dup_keys:
        errors.append(f"doublons symbole+date restants: {dup_keys}")
    if freshness_days is not None and freshness_days < 0:
        errors.append(f"date de séance future: {max_date}")
    if freshness_days is not None and freshness_days > 4:
        warnings.append(f"données anciennes: dernière séance {max_date} ({freshness_days} jours)")
    if len(dates) > 1:
        warnings.append(f"séances mixtes dans le fichier: {dates} (titres non cotés le jour même)")
    if missing_name:
        warnings.append(f"{len(missing_name)} ligne(s) sans nom")
    if null_change:
        warnings.append(f"{len(null_change)} variation(s) du jour manquante(s)")
    if null_volume:
        warnings.append(f"{len(null_volume)} volume(s) manquant(s)")
    provisional = [r for r in silver if (r["basis"] or "").lower() == "provisional"]
    if provisional:
        warnings.append(
            f"{len(provisional)} ligne(s) en base 'provisional' : données provisoires, "
            "à présenter comme fin de séance datée, pas comme temps réel ni comme bulletin officiel final"
        )

    return {
        "run_date": run_date.isoformat(),
        "rows": len(silver),
        "session_dates": dates,
        "latest_session_date": max_date,
        "freshness_days": freshness_days,
        "counts": {
            "missing_symbol": len(missing_symbol),
            "missing_name": len(missing_name),
            "missing_close": len(missing_close),
            "missing_date": len(missing_date),
            "close_lte_zero": len(bad_close),
            "duplicate_symbol_date": len(dup_keys),
            "null_day_change_pct": len(null_change),
            "null_volume": len(null_volume),
            "provisional_rows": len(provisional),
        },
        "errors": errors,
        "warnings": warnings,
        "passed": not errors,
    }


def build_gold(silver: list[dict], quality: dict, retrieved_at: str) -> dict:
    latest = quality["latest_session_date"]
    latest_rows = [r for r in silver if r["session_date"] == latest]
    with_change = [r for r in latest_rows if r["day_change_pct"] is not None]
    gainers = sorted(with_change, key=lambda r: r["day_change_pct"], reverse=True)[:5]
    losers = sorted(with_change, key=lambda r: r["day_change_pct"])[:5]

    def brief(r: dict) -> dict:
        return {
            "symbol": r["symbol"],
            "name": r["name"],
            "close_xof": r["close_xof"],
            "day_change_pct": r["day_change_pct"],
            "volume": r["volume"],
            "session_date": r["session_date"],
        }

    return {
        "market": "BRVM",
        "session_date": latest,
        "session_dates_in_file": quality["session_dates"],
        "data_nature": "Données de fin de séance datées (provisoires si basis=provisional), pas du temps réel",
        "source": ATTRIBUTION,
        "source_url": SOURCE_URL,
        "retrieved_at": retrieved_at,
        "titles_total": len(silver),
        "titles_latest_session": len(latest_rows),
        "titles_with_day_change": len(with_change),
        "total_volume_latest_session": sum(r["volume"] or 0 for r in latest_rows),
        "top_gainers": [brief(r) for r in gainers],
        "top_losers": [brief(r) for r in losers],
        "quotes_latest_session": [brief(r) for r in sorted(latest_rows, key=lambda r: r["symbol"] or "")],
        "quality": {
            "passed": quality["passed"],
            "errors": quality["errors"],
            "warnings": quality["warnings"],
            "counts": quality["counts"],
        },
    }


def download(url: str = SOURCE_URL) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=30) as response:
        if response.status != 200:
            raise RuntimeError(f"HTTP {response.status} sur {url}")
        return response.read()


def save_bronze(raw: bytes, data_dir: Path, retrieved_at: datetime) -> tuple[Path, dict, bool]:
    """Sauvegarde brute idempotente : même contenu (hash) = même fichier, pas de doublon."""
    digest = hashlib.sha256(raw).hexdigest()
    bronze_dir = data_dir / "bronze"
    bronze_dir.mkdir(parents=True, exist_ok=True)
    filename = f"actions-derniere-seance_{retrieved_at.date().isoformat()}_{digest[:12]}.csv"
    path = bronze_dir / filename
    already = path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() == digest
    if not already:
        path.write_bytes(raw)
    metadata = {
        "source_url": SOURCE_URL,
        "source_page": SOURCE_PAGE,
        "attribution": ATTRIBUTION,
        "retrieved_at": retrieved_at.isoformat(),
        "sha256": digest,
        "bytes": len(raw),
        "file": filename,
        "already_present": already,
    }
    meta_path = bronze_dir / (filename + ".meta.json")
    if not meta_path.exists():
        meta_path.write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
    return path, metadata, already


def init_db(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path)
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS bronze_ingestions (
            sha256 TEXT PRIMARY KEY,
            source_url TEXT NOT NULL,
            retrieved_at TEXT NOT NULL,
            bytes INTEGER NOT NULL,
            file TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS silver_quotes (
            symbol TEXT NOT NULL,
            session_date TEXT NOT NULL,
            name TEXT,
            close_xof REAL,
            day_change_pct REAL,
            volume INTEGER,
            basis TEXT,
            price_source TEXT,
            country TEXT,
            sector_fr TEXT,
            isin TEXT,
            value_xof REAL,
            market_cap_xof REAL,
            source TEXT NOT NULL,
            PRIMARY KEY (symbol, session_date)
        );
        CREATE INDEX IF NOT EXISTS idx_silver_session ON silver_quotes(session_date);
        CREATE TABLE IF NOT EXISTS gold_summaries (
            session_date TEXT PRIMARY KEY,
            retrieved_at TEXT NOT NULL,
            payload_json TEXT NOT NULL
        );
        """
    )
    return conn


def store(conn: sqlite3.Connection, metadata: dict, silver: list[dict], gold: dict) -> None:
    conn.execute(
        "INSERT OR IGNORE INTO bronze_ingestions VALUES (?,?,?,?,?)",
        (metadata["sha256"], metadata["source_url"], metadata["retrieved_at"],
         metadata["bytes"], metadata["file"]),
    )
    conn.executemany(
        """INSERT INTO silver_quotes VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
           ON CONFLICT(symbol, session_date) DO UPDATE SET
             name=excluded.name, close_xof=excluded.close_xof,
             day_change_pct=excluded.day_change_pct, volume=excluded.volume,
             basis=excluded.basis, price_source=excluded.price_source,
             country=excluded.country, sector_fr=excluded.sector_fr,
             isin=excluded.isin, value_xof=excluded.value_xof,
             market_cap_xof=excluded.market_cap_xof, source=excluded.source""",
        [
            (r["symbol"], r["session_date"], r["name"], r["close_xof"], r["day_change_pct"],
             r["volume"], r["basis"], r["price_source"], r["country"], r["sector_fr"],
             r["isin"], r["value_xof"], r["market_cap_xof"], ATTRIBUTION)
            for r in silver if r["symbol"] and r["session_date"]
        ],
    )
    if gold["session_date"]:
        conn.execute(
            "INSERT INTO gold_summaries VALUES (?,?,?) "
            "ON CONFLICT(session_date) DO UPDATE SET retrieved_at=excluded.retrieved_at, "
            "payload_json=excluded.payload_json",
            (gold["session_date"], gold["retrieved_at"],
             json.dumps(gold, ensure_ascii=False)),
        )
    conn.commit()


def run(data_dir: Path, input_path: Path | None = None) -> dict:
    retrieved_at = datetime.now(timezone.utc)
    raw = input_path.read_bytes() if input_path else download()
    bronze_path, metadata, already = save_bronze(raw, data_dir, retrieved_at)

    rows = parse_csv_bytes(raw)
    silver, dedupe_info = to_silver(rows)
    quality = quality_checks(silver, run_date=retrieved_at.date())
    quality["duplicates_removed"] = dedupe_info["duplicates_removed"]
    gold = build_gold(silver, quality, retrieved_at.isoformat())

    quality_dir = data_dir / "quality"
    gold_dir = data_dir / "gold"
    quality_dir.mkdir(parents=True, exist_ok=True)
    gold_dir.mkdir(parents=True, exist_ok=True)
    stamp = gold["session_date"] or retrieved_at.date().isoformat()
    quality_path = quality_dir / f"quality_{stamp}.json"
    gold_path = gold_dir / f"brvm_gold_{stamp}.json"
    quality_path.write_text(json.dumps(quality, ensure_ascii=False, indent=2), encoding="utf-8")
    gold_path.write_text(json.dumps(gold, ensure_ascii=False, indent=2), encoding="utf-8")

    db_path = data_dir / "pendo_brvm.sqlite"
    conn = init_db(db_path)
    try:
        store(conn, metadata, silver, gold)
        silver_in_db = conn.execute("SELECT COUNT(*) FROM silver_quotes").fetchone()[0]
    finally:
        conn.close()

    return {
        "bronze_file": str(bronze_path),
        "bronze_already_present": already,
        "sha256": metadata["sha256"],
        "rows_raw": len(rows),
        "rows_silver": len(silver),
        "silver_rows_in_db": silver_in_db,
        "quality": quality,
        "gold_file": str(gold_path),
        "quality_file": str(quality_path),
        "db_file": str(db_path),
        "gold": gold,
        "silver": silver,
        "bronze_metadata": metadata,
    }


def build_supabase_payloads(metadata: dict, silver: list[dict], gold: dict) -> dict:
    """Payloads PostgREST des 3 couches, alignés sur schema.sql (schéma brvm)."""
    bronze = [{
        "sha256": metadata["sha256"],
        "source_url": metadata["source_url"],
        "retrieved_at": metadata["retrieved_at"],
        "bytes": metadata["bytes"],
        "file": metadata["file"],
    }]
    silver_rows = [
        {**r, "source": ATTRIBUTION}
        for r in silver if r["symbol"] and r["session_date"]
    ]
    gold_rows = []
    if gold["session_date"]:
        gold_rows = [{
            "session_date": gold["session_date"],
            "retrieved_at": gold["retrieved_at"],
            "payload": gold,
        }]
    return {"bronze_ingestions": bronze, "silver_quotes": silver_rows,
            "gold_summaries": gold_rows}


# table -> colonnes de conflit pour l'upsert PostgREST
SUPABASE_ON_CONFLICT = {
    "bronze_ingestions": "sha256",
    "silver_quotes": "symbol,session_date",
    "gold_summaries": "session_date",
}


def build_supabase_requests(base_url: str, service_key: str, payloads: dict) -> list[dict]:
    """Construit les requêtes d'upsert (sans les envoyer) — testable hors réseau."""
    base = base_url.rstrip("/")
    requests = []
    for table, on_conflict in SUPABASE_ON_CONFLICT.items():
        rows = payloads.get(table) or []
        if not rows:
            continue
        requests.append({
            "table": table,
            "url": f"{base}/rest/v1/{table}?on_conflict={on_conflict}",
            "headers": {
                "apikey": service_key,
                "Authorization": f"Bearer {service_key}",
                "Content-Profile": "brvm",
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates",
            },
            "body": json.dumps(rows, ensure_ascii=False).encode("utf-8"),
            "rows": len(rows),
        })
    return requests


def push_supabase(result: dict, env: dict | None = None, opener=None) -> dict:
    """Upsert bronze/silver/gold dans Supabase. Lève RuntimeError sans envoi
    si les contrôles qualité échouent ou si la clé de service est absente.
    La clé n'est jamais journalisée ni incluse dans les messages d'erreur."""
    env = os.environ if env is None else env
    if not result["quality"]["passed"]:
        raise RuntimeError(
            "contrôles qualité en échec, ingestion Supabase annulée: "
            f"{result['quality']['errors']}")
    service_key = (env.get("SUPABASE_SERVICE_ROLE_KEY") or "").strip()
    if not service_key:
        raise RuntimeError(
            "SUPABASE_SERVICE_ROLE_KEY absente de l'environnement : "
            "aucune donnée envoyée à Supabase")
    base_url = (env.get("SUPABASE_URL") or DEFAULT_SUPABASE_URL).strip()
    payloads = build_supabase_payloads(
        result["bronze_metadata"], result["silver"], result["gold"])
    requests = build_supabase_requests(base_url, service_key, payloads)
    opener = opener or urllib.request.urlopen
    sent = {}
    for req in requests:
        http_request = urllib.request.Request(
            req["url"], data=req["body"], headers=req["headers"], method="POST")
        try:
            with opener(http_request, timeout=30) as response:
                status = response.status
        except urllib.error.HTTPError as exc:
            raise RuntimeError(
                f"Supabase a refusé l'upsert {req['table']} (HTTP {exc.code})") from None
        if status not in (200, 201, 204):
            raise RuntimeError(
                f"Supabase a refusé l'upsert {req['table']} (HTTP {status})")
        sent[req["table"]] = req["rows"]
    return sent


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["run"], help="exécuter le pipeline")
    parser.add_argument("--data-dir", type=Path, default=DEFAULT_DATA_DIR)
    parser.add_argument("--input", type=Path, default=None,
                        help="fichier CSV local au lieu du téléchargement (tests/rejeu)")
    parser.add_argument("--push-supabase", action="store_true",
                        help="après un run local réussi (qualité OK), upsert "
                             "bronze/silver/gold dans Supabase (clé de service "
                             "lue dans SUPABASE_SERVICE_ROLE_KEY)")
    args = parser.parse_args(argv)
    result = run(args.data_dir, args.input)
    q = result["quality"]
    print(f"Bronze : {result['bronze_file']} (déjà présent: {result['bronze_already_present']})")
    print(f"Lignes brutes: {result['rows_raw']} | silver: {result['rows_silver']} "
          f"| en base: {result['silver_rows_in_db']}")
    print(f"Séance la plus récente: {q['latest_session_date']} "
          f"(dates dans le fichier: {q['session_dates']})")
    print(f"Qualité: {'OK' if q['passed'] else 'ÉCHEC'} | erreurs: {q['errors']} "
          f"| avertissements: {len(q['warnings'])}")
    for warning in q["warnings"]:
        print(f"  - {warning}")
    print(f"Gold: {result['gold_file']}")
    print(f"Source: {ATTRIBUTION} — données de fin de séance datées, pas du temps réel")
    if args.push_supabase:
        try:
            sent = push_supabase(result)
        except RuntimeError as exc:
            print(f"Ingestion Supabase: ÉCHEC — {exc}", file=sys.stderr)
            return 1
        print(f"Ingestion Supabase: OK — lignes upsertées: {sent}")
    return 0 if q["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
