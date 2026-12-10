# Pipeline BRVM — PENDO

Phase 2 du plan de consolidation PENDO. Pipeline d'ingestion BRVM
(bronze/silver/gold), aucun secret dans le dépôt ; le schéma Supabase
est préparé mais **non appliqué** à ce stade.

## Source

- Page des données : https://brvmdata.com/donnees/
- Fichier ingéré (vérifié sur la page le 10 décembre 2026) :
  https://brvmdata.com/telechargements/actions-derniere-seance.csv
  (équivalent JSON : https://brvmdata.com/telechargements/actions-derniere-seance.json)
- **Citation requise** : brvmdata.com — https://brvmdata.com/actions/
- Données de **fin de séance datées**, parfois **provisoires**
  (`basis=provisional`) : jamais présentées comme du temps réel ni comme le
  bulletin officiel final. La date de séance de chaque titre est conservée et
  affichée dans la sortie gold ; un même fichier peut mélanger plusieurs
  dates (titres non cotés le jour même).

## Architecture

```
brvmdata.com CSV
      │  pipeline.py run (téléchargement, User-Agent explicite)
      ▼
bronze  data/bronze/actions-derniere-seance_<date>_<hash>.csv (+ .meta.json)
        brut horodaté, idempotent par hash SHA-256 du contenu
      ▼
silver  SQLite data/pendo_brvm.sqlite, table silver_quotes
        nettoyage, typage, dédoublonnage (symbole+date), upsert idempotent
        + contrôles qualité -> data/quality/quality_<séance>.json
      ▼
gold    data/gold/brvm_gold_<séance>.json (+ table gold_summaries)
        agrégats prêts pour une API de lecture : nombre de titres,
        top hausses/baisses de la séance la plus récente, volumes,
        citation de la source et dates dans la sortie
```

`schema.sql` contient l'équivalent PostgreSQL/Supabase
(`brvm.bronze_ingestions`, `brvm.silver_quotes`, `brvm.gold_summaries`,
clés, index, pistes RLS en commentaire), **non appliqué**.

## Commandes exactes

```bash
cd pipeline/brvm
python3 -m unittest discover -s tests -v   # tests, échantillon figé, sans réseau
python3 pipeline.py run                    # ingestion réelle du jour
python3 pipeline.py run --input tests/fixtures/sample.csv   # rejeu local
```

Python 3.12, bibliothèque standard uniquement (sqlite3 inclus).
Relancer `run` le même jour ne crée ni doublon bronze (hash) ni doublon
silver (clé symbole+date).

## Contrôles qualité

Erreurs bloquantes : symbole/cours/date manquants, cours ≤ 0, doublons
symbole+date restants, date future. Avertissements : données anciennes
(> 4 jours), séances mixtes, variations/volumes manquants, lignes
provisoires. Le rapport est écrit en JSON à chaque run ; le code de sortie
est non nul si un contrôle bloquant échoue.

## Limites

- brvmdata.com n'est **pas la source officielle** BRVM : pour un usage
  commercial, vérifier les droits auprès de la BRVM. Réutilisation sous la
  responsabilité de l'utilisateur, y compris d'éventuels droits de tiers.
- Données fournies « en l'état », sans garantie d'exactitude ni d'actualité.
- Dépendance à un tiers : journaliser `retrieved_at` et la fraîcheur, échouer
  proprement si le fichier ne bouge plus (contrôle d'ancienneté inclus).
- Prototype mono-séance : pas encore d'historique par symbole
  (`/telechargements/actions/{symbol_lower}.csv`, vérifié sur la page),
  pas d'orchestration, pas d'API servie.

## Prochaines étapes

1. Appliquer `schema.sql` dans Supabase, activer et **vérifier la RLS**
   avant toute lecture depuis le navigateur ; ingestion via un rôle de
   service, jamais de clé d'écriture côté client.
2. Planifier l'ingestion (GitHub Actions ou cron) après la clôture, avec
   alerte si la séance ne change pas.
3. Exposer le gold via l'API backend de `pendo-platform` (route datée et
   sourcée), puis brancher l'écran BRVM dessus en supprimant les prix
   codés en dur et en affichant date de séance + citation brvmdata.com.
4. Ajouter l'historique par symbole pour les graphiques, avec les mêmes
   contrôles qualité.
