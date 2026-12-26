import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Gem } from 'lucide-react';
import { API_URL } from '../config';
import Icon from './ui/Icon';

// Or, argent, platine, palladium (source : currency-api, via le backend PENDO)
const PreciousMetals = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language || 'fr';
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`${API_URL}/metals`)
      .then((r) => r.json())
      .then((d) => { if (alive) { if (d.success) setData(d.data); else setError(true); } })
      .catch(() => alive && setError(true));
    return () => { alive = false; };
  }, []);

  const small = { fontFamily: 'var(--font-body)', fontSize: '0.68rem', color: 'var(--ink-mute)' };
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
        <Gem style={{ width: 16, height: 16, color: 'var(--terracotta)' }} />
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '1rem', color: 'var(--ink)' }}>
          {t('metals.title', 'Métaux précieux')}
        </span>
      </div>
      {error && <p style={{ ...small, fontSize: '0.8rem', margin: 0 }}>{t('metals.unavailable', 'Cours momentanément indisponibles.')}</p>}
      {!error && !data && [0, 1, 2, 3].map((i) => (
        <div key={i} style={{ height: '1.9rem', margin: '0.3rem 0', borderRadius: '8px', background: 'var(--cream-deep)', opacity: 0.6 }} />
      ))}
      {data && data.metals.map((m) => {
        const ch = m.changePercent;
        const color = !ch ? 'var(--ink-mute)' : ch > 0 ? 'var(--forest)' : 'var(--terracotta)';
        return (
          <div key={m.code} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.45rem 0', borderBottom: '1px solid rgba(26,20,16,0.05)' }}>
            <Icon name={m.code} color="var(--terracotta)" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink)' }}>{t(`metals.names.${m.code}`, m.name)}</div>
              <div style={{ ...small, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.why}</div>
            </div>
            <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink)' }}>
                {m.usdPerOunce.toLocaleString(locale, { maximumFractionDigits: m.usdPerOunce >= 100 ? 0 : 2 })} $
              </div>
              {m.xofPerGram != null && (
                <div style={{ fontSize: '0.62rem', color: 'var(--ink-mute)' }}>{m.xofPerGram.toLocaleString(locale)} FCFA/g</div>
              )}
              <div style={{ fontSize: '0.66rem', color }}>
                {ch == null ? '—' : `${ch > 0 ? '+' : ''}${ch.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`}
              </div>
            </div>
          </div>
        );
      })}
      {data && (
        <p style={{ ...small, margin: '0.6rem 0 0', lineHeight: 1.5 }}>
          {t('metals.legend', 'Prix de l’once en dollars · variation sur 1 jour · cours indicatifs du {{date}}', {
            date: new Date(`${data.date}T12:00:00Z`).toLocaleDateString(locale),
          })}
        </p>
      )}
    </div>
  );
};

export default PreciousMetals;
