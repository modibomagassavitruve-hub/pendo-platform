-- Schéma PostgreSQL / Supabase équivalent du prototype BRVM (à appliquer plus tard,
-- aucun accès Supabase réel dans ce prototype local).
-- Source : brvmdata.com — données de fin de séance datées, citation requise.

create schema if not exists brvm;

-- Bronze : une ligne par fichier brut récupéré (idempotence par hash du contenu)
create table if not exists brvm.bronze_ingestions (
    sha256        text primary key,
    source_url    text not null,
    retrieved_at  timestamptz not null,
    bytes         integer not null,
    file          text not null
);

-- Silver : cours nettoyés/typés, une ligne par titre et par séance
create table if not exists brvm.silver_quotes (
    symbol          text not null,
    session_date    date not null,
    name            text,
    close_xof       numeric,
    day_change_pct  numeric,
    volume          bigint,
    basis           text,          -- ex. 'provisional' : à afficher comme tel
    price_source    text,          -- ex. 'bfin', 'intraday'
    country         text,
    sector_fr       text,
    isin            text,
    value_xof       numeric,
    market_cap_xof  numeric,
    source          text not null default 'brvmdata.com — https://brvmdata.com/actions/',
    primary key (symbol, session_date)
);
create index if not exists idx_brvm_silver_session
    on brvm.silver_quotes (session_date desc);
create index if not exists idx_brvm_silver_symbol
    on brvm.silver_quotes (symbol, session_date desc);

-- Gold : agrégats prêts pour l'API de lecture (payload JSON daté et sourcé)
create table if not exists brvm.gold_summaries (
    session_date  date primary key,
    retrieved_at  timestamptz not null,
    payload       jsonb not null
);

-- RLS (à activer et vérifier dans Supabase avant toute lecture navigateur) :
-- alter table brvm.silver_quotes enable row level security;
-- alter table brvm.gold_summaries enable row level security;
-- create policy "lecture publique des cours datés"
--   on brvm.silver_quotes for select using (true);
-- create policy "lecture publique des agrégats"
--   on brvm.gold_summaries for select using (true);
-- Aucune policy d'écriture publique : l'ingestion passe par un rôle de service.
