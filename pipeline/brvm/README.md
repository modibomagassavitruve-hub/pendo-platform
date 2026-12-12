# Pipeline BRVM — PENDO

Phase 2 du plan de consolidation PENDO. Pipeline d'ingestion BRVM
(bronze/silver/gold), aucun secret dans le dépôt. Le schéma Supabase
est **appliqué** depuis le 12 décembre 2026 (schéma `brvm` exposé dans
l'API, RLS activée, lecture publique silver/gold, bronze non lisible
en anon) et le pipeline peut y écrire avec `--push-supabase`.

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

`schema.sql` reflète l'état PostgreSQL/Supabase **appliqué**
(`brvm.bronze_ingestions`, `brvm.silver_quotes`, `brvm.gold_summaries`,
clés, index, RLS, policies de lecture publique silver/gold, grants).

## Commandes exactes

```bash
cd pipeline/brvm
python3 -m unittest discover -s tests -v   # tests, échantillon figé, sans réseau
python3 pipeline.py run                    # ingestion réelle du jour
python3 pipeline.py run --input tests/fixtures/sample.csv   # rejeu local
python3 pipeline.py run --push-supabase   # run + upsert Supabase (voir ci-dessous)
```

## Ingestion Supabase (`--push-supabase`)

Après un run local dont les contrôles qualité passent, le pipeline
upsert les trois couches dans Supabase via PostgREST (idempotent :
`bronze_ingestions` sur `sha256`, `silver_quotes` sur
`symbol,session_date`, `gold_summaries` sur `session_date`). Si la
qualité échoue ou si la clé est absente, **rien n'est envoyé** et le
code de sortie est non nul.

Variables d'environnement :

- `SUPABASE_SERVICE_ROLE_KEY` (**obligatoire**, secrète) : clé
  `service_role` du projet, à récupérer dans le dashboard Supabase,
  **Settings > API**. Elle contourne la RLS : ne jamais la committer,
  ne jamais l'exposer côté navigateur, ne jamais la coller dans un chat.
- `SUPABASE_URL` (optionnelle) : défaut
  `https://wocokkiumjyjiaahdkph.supabase.co` (URL publique du projet).

Pour l'exécution planifiée dans GitHub Actions, créer le secret du
dépôt `SUPABASE_SERVICE_ROLE_KEY` dans **Settings > Secrets and
variables > Actions > New repository secret**, puis le passer en
variable d'environnement du job. Le workflow planifié d'ingestion
reste à déposer manuellement par Modibo dans
`.github/workflows/` (l'app GitHub de Muse n'a pas la permission
Workflows en écriture).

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

1. Créer le secret GitHub `SUPABASE_SERVICE_ROLE_KEY`, déposer
   manuellement le workflow planifié d'ingestion (après la clôture,
   avec alerte si la séance ne change pas), puis vérifier le premier
   run et les lignes dans Supabase.
2. Exposer le gold via l'API backend de `pendo-platform` (route datée et
   sourcée), puis brancher l'écran BRVM dessus en supprimant les prix
   codés en dur et en affichant date de séance + citation brvmdata.com.
3. Ajouter l'historique par symbole pour les graphiques, avec les mêmes
   contrôles qualité.
