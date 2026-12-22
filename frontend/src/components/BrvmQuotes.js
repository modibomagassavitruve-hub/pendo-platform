import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, ExternalLink, Loader2 } from 'lucide-react';
import { fetchBrvmQuotes } from '../services/brvmService';
import { getLocale } from '../utils/locale';
import logger from '../utils/logger';

/**
 * Cours BRVM réels (Supabase, schéma brvm) : fin de séance datée,
 * caractère provisoire affiché par titre, source citée.
 * Aucune donnée statique de secours présentée comme réelle :
 * en cas d'échec ou de base vide, un message explicite s'affiche.
 */
const BrvmQuotes = () => {
  const { t } = useTranslation();
  const [state, setState] = useState({ status: 'loading', quotes: [], sessionDate: null });
  const [filter, setFilter] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchBrvmQuotes()
      .then(({ quotes, sessionDate }) => {
        if (!cancelled) setState({ status: quotes.length ? 'ok' : 'empty', quotes, sessionDate });
      })
      .catch((err) => {
        logger.error('Erreur chargement cours BRVM:', err);
        if (!cancelled) setState({ status: 'error', quotes: [], sessionDate: null });
      });
    return () => { cancelled = true; };
  }, []);

  const visible = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    if (!needle) return state.quotes;
    return state.quotes.filter(
      (q) => q.symbol.toLowerCase().includes(needle) || (q.name || '').toLowerCase().includes(needle)
    );
  }, [state.quotes, filter]);

  const provisionalCount = state.quotes.filter((q) => q.basis === 'provisional').length;
  const formatNumber = (value, digits = 0) =>
    value === null || value === undefined
      ? '—'
      : Number(value).toLocaleString(getLocale(), {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        });
  const formatDate = (iso) =>
    iso ? new Date(`${iso}T00:00:00`).toLocaleDateString(getLocale()) : '—';

  const box = {
    background: 'var(--cream-deep)',
    borderRadius: 'var(--radius-md)',
    padding: '1rem',
    marginBottom: '1rem',
  };
  const mono = { fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' };

  if (state.status === 'loading') {
    return (
      <div style={{ ...box, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Loader2 style={{ width: '1rem', height: '1rem' }} />
        <span style={{ ...mono, fontSize: '0.8rem', color: 'var(--ink-mute)' }}>
          {t('brvm.loading', 'Chargement des cours BRVM…')}
        </span>
      </div>
    );
  }

  if (state.status !== 'ok') {
    return (
      <div style={{ ...box, display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
        <AlertCircle style={{ width: '1rem', height: '1rem', color: 'var(--terracotta)', flexShrink: 0, marginTop: '0.1rem' }} />
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--ink-soft)' }}>
          {state.status === 'empty'
            ? t('brvm.empty', "Aucune séance BRVM n'a encore été ingérée. Les cours apparaîtront après la première ingestion du pipeline.")
            : t('brvm.error', 'Cours BRVM momentanément injoignables. Aucune donnée de substitution n\'est affichée.')}
        </p>
      </div>
    );
  }

  return (
    <div style={box}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
        <div>
          <p style={{ ...mono, fontSize: '0.7rem', color: 'var(--ink-mute)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {t('brvm.title', 'Cours BRVM — fin de séance')}
          </p>
          <p style={{ ...mono, fontSize: '0.8rem', color: 'var(--ink-soft)', marginTop: '0.25rem' }}>
            {t('brvm.session', 'Séance du {{date}}', { date: formatDate(state.sessionDate) })}
            {' · '}{state.quotes.length} {t('brvm.titles', 'titres')}
            {provisionalCount > 0 && (
              <> {' · '}{provisionalCount} {t('brvm.provisional', 'provisoires')}</>
            )}
          </p>
          <p style={{ ...mono, fontSize: '0.7rem', color: 'var(--ink-mute)', marginTop: '0.2rem' }}>
            {t('brvm.notice', 'Données de fin de séance datées, pas du temps réel. Source :')}{' '}
            <a href="https://brvmdata.com/actions/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--terracotta)' }}>
              brvmdata.com <ExternalLink style={{ width: '0.65rem', height: '0.65rem', verticalAlign: 'middle' }} />
            </a>
          </p>
        </div>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={t('brvm.filter', 'Filtrer un titre…')}
          aria-label={t('brvm.filter', 'Filtrer un titre…')}
          style={{
            ...mono, fontSize: '0.75rem', padding: '0.45rem 0.75rem',
            borderRadius: '99px', border: '1.5px solid rgba(26,20,16,0.12)',
            background: 'var(--cream-glow)', color: 'var(--ink-soft)', outline: 'none',
          }}
        />
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', ...mono, fontSize: '0.78rem' }}>
          <thead>
            <tr style={{ color: 'var(--ink-mute)', textAlign: 'left', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              <th style={{ padding: '0.4rem 0.5rem' }}>{t('brvm.symbol', 'Symbole')}</th>
              <th style={{ padding: '0.4rem 0.5rem' }}>{t('brvm.name', 'Titre')}</th>
              <th style={{ padding: '0.4rem 0.5rem', textAlign: 'right' }}>{t('brvm.close', 'Clôture (FCFA)')}</th>
              <th style={{ padding: '0.4rem 0.5rem', textAlign: 'right' }}>{t('brvm.change', 'Var. jour')}</th>
              <th style={{ padding: '0.4rem 0.5rem', textAlign: 'right' }}>{t('brvm.volume', 'Volume')}</th>
              <th style={{ padding: '0.4rem 0.5rem', textAlign: 'right' }}>{t('brvm.sessionDate', 'Séance')}</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((q) => {
              const change = q.day_change_pct === null || q.day_change_pct === undefined ? null : Number(q.day_change_pct);
              return (
                <tr key={q.symbol} style={{ borderTop: '1px solid rgba(26,20,16,0.06)', color: 'var(--ink-soft)' }}>
                  <td style={{ padding: '0.45rem 0.5rem', fontWeight: 600, color: 'var(--ink)' }}>
                    {q.symbol}
                    {q.basis === 'provisional' && (
                      <span
                        title={t('brvm.provisionalTitle', 'Donnée provisoire, en attente du bulletin officiel')}
                        style={{
                          marginLeft: '0.4rem', padding: '0.05rem 0.4rem', borderRadius: '99px',
                          background: 'rgba(232,170,11,0.15)', color: '#8A6200', fontSize: '0.6rem', fontWeight: 500,
                        }}
                      >
                        {t('brvm.provisionalBadge', 'provisoire')}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '0.45rem 0.5rem' }}>{q.name || '—'}</td>
                  <td style={{ padding: '0.45rem 0.5rem', textAlign: 'right' }}>{formatNumber(q.close_xof)}</td>
                  <td style={{
                    padding: '0.45rem 0.5rem', textAlign: 'right',
                    color: change === null ? 'var(--ink-mute)' : change >= 0 ? 'var(--forest)' : 'var(--terracotta)',
                  }}>
                    {change === null ? '—' : `${change >= 0 ? '+' : ''}${formatNumber(change, 2)} %`}
                  </td>
                  <td style={{ padding: '0.45rem 0.5rem', textAlign: 'right' }}>{formatNumber(q.volume)}</td>
                  <td style={{ padding: '0.45rem 0.5rem', textAlign: 'right', color: 'var(--ink-mute)' }}>{formatDate(q.session_date)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {visible.length === 0 && (
          <p style={{ ...mono, fontSize: '0.75rem', color: 'var(--ink-mute)', padding: '0.75rem 0.5rem' }}>
            {t('brvm.noMatch', 'Aucun titre ne correspond au filtre.')}
          </p>
        )}
      </div>
    </div>
  );
};

export default BrvmQuotes;
