import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Fuel } from 'lucide-react';
import { API_URL } from '../config';
import Icon from './ui/Icon';
import { commodityChartUrl } from '../utils/imageApis';

// Matières premières (source : Alpha Vantage, stockées par le backend PENDO). Bloc masqué tant qu'il n'y a pas de données.
const Spark = ({ series, up }) => {
  if (!series || series.length < 2) return null;
  const vals = series.map((p) => p.value);
  const min = Math.min(...vals); const max = Math.max(...vals); const span = max - min || 1;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * 60},${18 - ((v - min) / span) * 16}`).join(' ');
  return (
    <svg width="60" height="20" viewBox="0 0 60 20" aria-hidden="true" style={{ flexShrink: 0 }}>
      <polyline points={pts} fill="none" stroke={up ? 'var(--forest)' : 'var(--terracotta)'} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
};

const Commodities = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language || 'fr';
  const [items, setItems] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch(`${API_URL}/commodities`)
      .then((r) => r.json())
      .then((d) => { if (alive) setItems(d.success ? d.data.commodities : []); })
      .catch(() => alive && setItems([]));
    return () => { alive = false; };
  }, []);

  if (!items || !items.length) return null;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
        <Fuel style={{ width: 16, height: 16, color: 'var(--terracotta)' }} />
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '1rem', color: 'var(--ink)' }}>
          {t('commodities.title', 'Matières premières')}
        </span>
      </div>
      {items.map((c) => {
        const ch = c.changePercent;
        const color = ch == null || ch === 0 ? 'var(--ink-mute)' : ch > 0 ? 'var(--forest)' : 'var(--terracotta)';
        return (
          <div key={c.code} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.45rem 0', borderBottom: '1px solid rgba(26,20,16,0.05)' }}>
            <Icon name={c.code} color="var(--terracotta)" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink)' }}>{t(`commodities.names.${c.code}`, c.name)}</div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.68rem', color: 'var(--ink-mute)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {c.why}
              </div>
            </div>
            <Spark series={c.series} up={(ch || 0) >= 0} />
            <div style={{ textAlign: 'right', minWidth: '4.5rem' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink)' }}>
                {c.value.toLocaleString(locale, { maximumFractionDigits: c.value >= 100 ? 0 : 2 })}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--ink-mute)', whiteSpace: 'nowrap' }}>{c.unit}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.66rem', color }}>
                {ch == null ? '—' : `${ch > 0 ? '+' : ''}${ch.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`}
                <span style={{ color: 'var(--ink-mute)' }}> · {c.interval === 'daily' ? t('commodities.daily', '1 j') : t('commodities.monthly', '1 mois')}</span>
              </div>
            </div>
            {c.series && c.series.length > 1 && (
              <a href={commodityChartUrl({ title: t(`commodities.names.${c.code}`, c.name), unit: c.unit, series: c.series, source: 'Alpha Vantage', locale })}
                target="_blank" rel="noopener noreferrer" title={t('commodities.chartImage', 'Graphique en image')}
                aria-label={`${t('commodities.chartImage', 'Graphique en image')} : ${t(`commodities.names.${c.code}`, c.name)}`}
                style={{ display: 'flex', padding: '0.35rem', color: 'var(--ink-mute)' }}>
                <Icon name="chart" size={16} />
              </a>
            )}
          </div>
        );
      })}
      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.68rem', color: 'var(--ink-mute)', margin: '0.6rem 0 0' }}>
        {t('commodities.source', 'Source : Alpha Vantage · pétrole et gaz quotidiens, autres matières premières mensuelles')}
      </p>
    </div>
  );
};

export default Commodities;
