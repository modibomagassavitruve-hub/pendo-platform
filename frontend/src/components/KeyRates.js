import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Landmark } from 'lucide-react';
import { API_URL } from '../config';

// Taux de la BCE, de la Fed, emprunt américain, inflation, dollar (sources : BCE et FRED, via le backend PENDO)
const FRED_TERMS = 'https://fred.stlouisfed.org/docs/api/terms_of_use.html';

const KeyRates = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language || 'fr';
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`${API_URL}/rates`)
      .then((r) => r.json())
      .then((d) => { if (alive) { if (d.success) setData(d.data); else setError(true); } })
      .catch(() => alive && setError(true));
    return () => { alive = false; };
  }, []);

  const small = { fontFamily: 'var(--font-body)', fontSize: '0.68rem', color: 'var(--ink-mute)' };
  const num = (v) => v.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const day = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale);
  const month = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  const why = (r) => t(`rates.why.${r.code}`);
  const change = (r) => {
    if (r.change == null) return null;
    const v = `${r.change > 0 ? '+' : ''}${num(r.change)} ${r.kind === 'index' ? '%' : t('rates.points')}`;
    return r.since ? t('rates.since', { change: v, date: day(r.since) }) : v;
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
        <Landmark style={{ width: 16, height: 16, color: 'var(--terracotta)' }} />
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '1rem', color: 'var(--ink)' }}>
          {t('rates.title')}
        </span>
      </div>
      {error && <p style={{ ...small, fontSize: '0.8rem', margin: 0 }}>{t('rates.unavailable')}</p>}
      {!error && !data && [0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ height: '1.9rem', margin: '0.3rem 0', borderRadius: '8px', background: 'var(--cream-deep)', opacity: 0.6 }} />
      ))}
      {data && data.rates.map((r) => (
        <div key={r.code} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0', borderBottom: '1px solid rgba(26,20,16,0.05)' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink)' }}>{t(`rates.names.${r.code}`)}</div>
            <div style={{ ...small, lineHeight: 1.4 }}>{why(r)}</div>
          </div>
          <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink)', whiteSpace: 'nowrap' }}>{num(r.value)}{r.unit ? ` ${r.unit}` : ''}</div>
            {change(r) && <div style={{ fontSize: '0.62rem', color: 'var(--ink-soft)' }}>{change(r)}</div>}
            <div style={{ fontSize: '0.62rem', color: 'var(--ink-mute)' }}>{r.kind === 'monthly' ? month(r.date) : day(r.date)} · {r.source}</div>
          </div>
        </div>
      ))}
      {data && data.usesFred && (
        <p style={{ ...small, margin: '0.6rem 0 0', lineHeight: 1.5 }}>
          <span lang="en">This product uses the FRED® API but is not endorsed or certified by the Federal Reserve Bank of St. Louis.</span>{' '}
          <a href={FRED_TERMS} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--terracotta)' }}>{t('rates.terms')}</a>
        </p>
      )}
    </div>
  );
};

export default KeyRates;
