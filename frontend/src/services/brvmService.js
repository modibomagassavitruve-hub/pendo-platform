import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config';

/**
 * Lecture des cours BRVM réels ingérés par le pipeline (pipeline/brvm)
 * dans Supabase, schéma `brvm`, en lecture anon (RLS lecture publique
 * sur silver_quotes / gold_summaries, bronze non exposée).
 *
 * Données de fin de séance datées, parfois provisoires par titre,
 * jamais du temps réel. Source : brvmdata.com.
 */

const headers = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  // PostgREST : sélectionner le schéma non-public `brvm`
  'Accept-Profile': 'brvm',
};

const fetchTable = async (table, query) => {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, { headers });
  if (!response.ok) throw new Error(`Supabase ${table}: HTTP ${response.status}`);
  return response.json();
};

/**
 * Dernière cotation connue par titre (les séances peuvent être mixtes :
 * un titre non coté le jour même garde sa séance précédente, affichée telle quelle).
 * Retourne { quotes, sessionDate, summary } ; quotes vide si aucune ingestion.
 */
export const fetchBrvmQuotes = async () => {
  const [rows, summaries] = await Promise.all([
    fetchTable(
      'silver_quotes',
      'select=symbol,session_date,name,close_xof,day_change_pct,volume,basis,country,sector_fr,source' +
        '&order=session_date.desc,symbol.asc&limit=500'
    ),
    fetchTable('gold_summaries', 'select=session_date,retrieved_at,payload&order=session_date.desc&limit=1'),
  ]);

  const bySymbol = new Map();
  for (const row of rows) {
    if (!bySymbol.has(row.symbol)) bySymbol.set(row.symbol, row);
  }
  const quotes = [...bySymbol.values()].sort((a, b) => a.symbol.localeCompare(b.symbol));
  const sessionDate = quotes.reduce(
    (max, q) => (q.session_date > max ? q.session_date : max),
    ''
  ) || null;

  return { quotes, sessionDate, summary: summaries[0] || null };
};
