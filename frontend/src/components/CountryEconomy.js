import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Landmark } from 'lucide-react';
import { API_URL } from '../config';

// Indicateurs économiques du ou des pays d'une bourse (source : Banque mondiale, via le backend PENDO)
const compact = (n, locale) => new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const pct = (n, locale) => `${n > 0 ? '+' : ''}${n.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
// Nom du pays dans la langue du site (repli sur le nom fourni par la Banque mondiale)
const countryName = (code, fallback, locale) => {
  try { return new Intl.DisplayNames([locale], { type: 'region' }).of(code) || fallback; } catch (e) { return fallback; }
};

const CountryEconomy = ({ exchangeId, countryCode }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language || 'fr';
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [forecast, setForecast] = useState(null); // prévisions du FMI (facultatives)

  const target = exchangeId === 'brvm' ? 'brvm' : countryCode;

  useEffect(() => {
    if (!target) return undefined;
    let alive = true;
    setData(null); setError(false); setForecast(null);
    fetch(`${API_URL}/macro/${encodeURIComponent(target)}`)
      .then((r) => r.json())
      .then((d) => { if (alive) { if (d.success && d.data.countries.length) setData(d.data); else setError(true); } })
      .catch(() => alive && setError(true));
    fetch(`${API_URL}/forecast/${encodeURIComponent(target)}`)
      .then((r) => r.json())
      .then((d) => { if (alive && d.success) setForecast(d.data); })
      .catch(() => { /* le tableau reste affiché sans prévisions */ });
    return () => { alive = false; };
  }, [target]);

  if (!target || error) return null; // section masquée si la donnée manque

  const cols = [
    { key: 'gdpGrowth', label: t('economy.gdpGrowth', 'Croissance du PIB'), render: (v) => pct(v, locale) },
    { key: 'inflation', label: t('economy.inflation', 'Inflation'), render: (v) => pct(v, locale) },
    { key: 'gdpUsd', label: t('economy.gdp', 'PIB'), render: (v) => `${compact(v, locale)} $` },
    { key: 'gdpPerCapita', label: t('economy.gdpPerCapita', 'PIB / habitant'), render: (v) => `${Math.round(v).toLocaleString(locale)} $` },
    { key: 'population', label: t('economy.population', 'Population'), render: (v) => compact(v, locale) },
  ];

  const fcCols = forecast ? ['gdpGrowth', 'inflation'].map((k) => ({ k, y: forecast.years[forecast.years.length - 1] }))
    .filter(({ k, y }) => forecast.countries.some((c) => c[k][y] != null)) : [];
  const fcFor = (code, k, y) => { const c = forecast.countries.find((x) => x.code === code); return c ? c[k][y] : null; };

  const cell = { padding: '0.5rem 0.6rem', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--ink)', textAlign: 'right', whiteSpace: 'nowrap' };
  const head = { ...cell, fontFamily: 'var(--font-body)', fontSize: '0.7rem', fontWeight: 600, color: 'var(--ink-mute)' };

  const years = data ? [...new Set(data.countries.flatMap((c) => cols.map((k) => c[k.key] && c[k.key].year)).filter(Boolean))].sort() : [];

  return (
    <div style={{ background: 'var(--cream)', border: '1.5px solid rgba(26,20,16,0.07)', borderRadius: '14px', padding: '1rem', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <Landmark style={{ width: 16, height: 16, color: 'var(--terracotta)' }} />
        <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '1rem', color: 'var(--ink)' }}>
          {exchangeId === 'brvm' ? t('economy.titleUemoa', 'Économie des pays de l\u2019UEMOA') : t('economy.title', 'Économie du pays')}
        </h3>
      </div>

      {!data ? (
        <div style={{ height: '3rem', borderRadius: '8px', background: 'var(--cream-deep)', opacity: 0.6 }} />
      ) : (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ ...head, textAlign: 'left' }}>{t('economy.country', 'Pays')}</th>
                  {cols.map((c) => <th key={c.key} style={head}>{c.label}</th>)}
                  {fcCols.map(({ k, y }) => (
                    <th key={k + y} style={{ ...head, color: 'var(--terracotta)' }}>
                      {k === 'gdpGrowth' ? t('economy.growthForecast', 'Croissance {{year}} (FMI)', { year: y }) : t('economy.inflationForecast', 'Inflation {{year}} (FMI)', { year: y })}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.countries.map((c) => (
                  <tr key={c.code} style={{ borderTop: '1px solid rgba(26,20,16,0.06)' }}>
                    <td style={{ ...cell, textAlign: 'left', fontFamily: 'var(--font-body)' }}>{countryName(c.code, c.name, locale)}</td>
                    {cols.map((k) => (
                      <td key={k.key} style={{ ...cell, color: k.key === 'gdpGrowth' && c[k.key] ? (c[k.key].value >= 0 ? 'var(--forest)' : 'var(--terracotta)') : cell.color }}>
                        {c[k.key] ? k.render(c[k.key].value) : '—'}
                      </td>
                    ))}
                    {fcCols.map(({ k, y }) => {
                      const v = fcFor(c.code, k, y);
                      return <td key={k + y} style={cell}>{v == null ? '—' : pct(v, locale)}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.68rem', color: 'var(--ink-mute)', margin: '0.6rem 0 0' }}>
            {t('economy.source', 'Source : Banque mondiale · dernière année disponible ({{years}})', { years: years.join(', ') })}
            {fcCols.length > 0 && <> · {t('economy.imfSource', 'Estimations et prévisions : FMI, World Economic Outlook')}</>}
          </p>
        </>
      )}
    </div>
  );
};

export default CountryEconomy;
