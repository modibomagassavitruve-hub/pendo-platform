import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Coins } from 'lucide-react';
import { API_URL } from '../config';
import Flag from './ui/Flag';

// Taux de change des devises africaines (source : currency-api, via le backend PENDO)
const fmt = (n, locale) => {
  const digits = n >= 100 ? 2 : n >= 10 ? 3 : 4;
  return n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: digits });
};

const AfricanCurrencies = ({ compact = false }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language || 'fr';
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [base, setBase] = useState('EUR');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`${API_URL}/fx/african`)
      .then((r) => r.json())
      .then((d) => { if (alive) { if (d.success) setData(d.data); else setError(true); } })
      .catch(() => alive && setError(true));
    return () => { alive = false; };
  }, []);

  const rates = data ? data.rates : [];
  const visible = showAll || !compact ? rates : rates.slice(0, 7);

  const toggleBtn = (b) => ({
    padding: '0.2rem 0.55rem', borderRadius: '7px', border: 'none', cursor: 'pointer',
    fontFamily: 'var(--font-mono)', fontSize: '0.7rem', fontWeight: 700,
    background: base === b ? 'var(--ink)' : 'transparent',
    color: base === b ? 'var(--cream)' : 'var(--ink-mute)',
  });

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Coins style={{ width: 16, height: 16, color: 'var(--terracotta)' }} />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '1rem', color: 'var(--ink)' }}>
            {t('fx.title', 'Devises africaines')}
          </span>
        </div>
        <div role="group" aria-label={t('fx.base', 'Devise de référence')} style={{ display: 'flex', gap: '0.15rem', background: 'var(--cream-deep)', borderRadius: '9px', padding: '0.15rem' }}>
          <button style={toggleBtn('EUR')} onClick={() => setBase('EUR')}>1 €</button>
          <button style={toggleBtn('USD')} onClick={() => setBase('USD')}>1 $</button>
        </div>
      </div>

      {error && (
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--ink-mute)', margin: 0 }}>
          {t('fx.unavailable', 'Taux de change momentanément indisponibles.')}
        </p>
      )}

      {!error && !data && Array.from({ length: 5 }).map((_, i) => (
        <div key={i} style={{ height: '1.9rem', margin: '0.3rem 0', borderRadius: '8px', background: 'var(--cream-deep)', opacity: 0.6 }} />
      ))}

      {data && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {visible.map((c) => {
              const value = base === 'EUR' ? c.perEur : c.perUsd;
              const ch = c.changePercent;
              const color = ch == null || ch === 0 ? 'var(--ink-mute)' : ch > 0 ? 'var(--forest)' : 'var(--terracotta)';
              return (
                <div key={c.code} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.45rem 0', borderBottom: '1px solid rgba(26,20,16,0.05)' }}>
                  <span style={{ fontSize: '1rem' }} aria-hidden="true"><Flag emoji={c.flag} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)' }}>{c.code}</div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', color: 'var(--ink-mute)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {t(`fx.names.${c.code}`, c.name)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--ink)' }}>{fmt(value, locale)}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color }}>
                      {ch == null ? '—' : `${ch > 0 ? '+' : ''}${ch.toFixed(2)} %`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {compact && rates.length > 7 && (
            <button onClick={() => setShowAll(!showAll)}
              style={{ marginTop: '0.6rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--terracotta)', fontFamily: 'var(--font-body)', fontSize: '0.78rem', fontWeight: 600, padding: 0 }}>
              {showAll ? t('fx.showLess', 'Afficher moins') : t('fx.showAll', 'Toutes les devises ({{n}})', { n: rates.length })}
            </button>
          )}

          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.68rem', color: 'var(--ink-mute)', margin: '0.6rem 0 0', lineHeight: 1.5 }}>
            {t('fx.legend', 'Montant en devise locale pour 1 {{base}} · variation de la devise sur 1 jour · taux du {{date}}', {
              base: base === 'EUR' ? '€' : '$',
              date: new Date(`${data.date}T12:00:00Z`).toLocaleDateString(locale),
            })}
          </p>
        </>
      )}
    </div>
  );
};

export default AfricanCurrencies;
