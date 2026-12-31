import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { API_URL } from '../../config';
import { getExchange } from '../../data/africanExchanges';
import { getTranslation, countryTranslations } from '../../utils/contentTranslations';

/* Sections de l'accueil validées sur la maquette du 31/12/2026 :
   places du jour, matières premières (poids akan), opportunités (cimier Chi Wara). */

const CARD_STYLES = [
  { bg: '#B03F10', fg: '#FAF3E8' },
  { bg: '#F2DDB4', fg: '#1A1410' },
  { bg: '#1A1410', fg: '#FAF3E8' },
  { bg: '#E8AA0B', fg: '#1A1410' },
];

const num = (v, locale, d = 2) => {
  const n = parseFloat(v);
  return isNaN(n) ? '–' : n.toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d });
};
const pct = (v, locale) => {
  const n = parseFloat(v);
  if (isNaN(n)) return '';
  return `${n > 0 ? '▲ +' : n < 0 ? '▼ ' : '■ '}${n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`;
};

export default function HomeSections({ markets = [], setActiveTab }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en-US' : 'fr-FR';
  const [commodities, setCommodities] = useState([]);

  useEffect(() => {
    let alive = true;
    fetch(`${API_URL}/commodities`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (alive && d?.success) setCommodities(d.data.commodities || []); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  // BRVM, NGX, JSE, puis la plus forte hausse du jour parmi les autres
  const byId = (id) => markets.find((m) => m.id === id);
  const hasValue = (m) => m && typeof m.rawValue === "number" && !isNaN(m.rawValue);
  const fixed = ['brvm', 'nse_ng', 'jse'].map(byId).filter(hasValue);
  const mover = markets
      .filter((m) => hasValue(m) && !['brvm', 'nse_ng', 'jse'].includes(m.id) && m.changePercent != null && !isNaN(parseFloat(m.changePercent)))
    .sort((a, b) => parseFloat(b.changePercent) - parseFloat(a.changePercent))[0];
  const cards = mover ? [...fixed, mover] : fixed;

  const order = ['BRENT', 'COPPER', 'COFFEE', 'COTTON', 'ALUMINUM', 'NATURAL_GAS'];
  const mp = order.map((c) => commodities.find((x) => x.code === c)).filter(Boolean);

  const sectors = [
    t('sectors.realEstate', 'Immobilier'), t('sectors.finance', 'Finance'), t('sectors.health', 'Santé'),
    t('sectors.tech', 'Technologie'), t('sectors.energy', 'Énergie'), t('sectors.mining', 'Mines'),
    t('sectors.tourism', 'Tourisme'), t('sectors.agriculture', 'Agriculture'), t('sectors.commerce', 'Commerce'),
  ];

  return (
    <div>
      {cards.length > 0 && (
        <section className="pendo-home-wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
            <h2 className="pendo-h2">{t('home.placesA', "Aujourd'hui")} <em>{t('home.placesB', 'sur les places')}</em></h2>
            <button type="button" className="pendo-link" onClick={() => setActiveTab && setActiveTab('markets')}>
              {t('home.allMarkets', 'Toutes les bourses')} →
            </button>
          </div>
          <div className="pendo-place-grid">
            {cards.map((m, i) => {
              const ex = getExchange(m.id) || {};
              const s = CARD_STYLES[i % CARD_STYLES.length];
              return (
                <button
                  type="button"
                  key={m.id}
                  className="pendo-place"
                  style={{ background: s.bg, color: s.fg, animationDelay: `${i * 0.08}s` }}
                  onClick={() => setActiveTab && setActiveTab('markets')}
                >
                  <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 600, gap: 8 }}>
                    <span>{ex.country ? getTranslation(ex.country, countryTranslations, i18n.language) : m.name}</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{ex.code || m.id.toUpperCase()}</span>
                  </span>
                  <span>
                    <span style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 'clamp(26px, 3vw, 36px)', fontWeight: 600 }}>{num(m.rawValue, locale)}</span>
                    <span style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 700, marginTop: 4 }}>{pct(m.changePercent, locale)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <div className="pendo-wax" style={{ height: 56, marginTop: 48 }} aria-hidden="true" />

      {mp.length > 0 && (
        <section className="pendo-band pendo-band-forest">
          <div className="pendo-grain" style={{ opacity: 0.45 }} aria-hidden="true" />
          <div className="pendo-home-wrap pendo-band-inner">
            <div className="pendo-objects">
              <img src="/da/poids1.webp" alt={t('home.goldWeightAlt', "Poids akan en laiton pour peser la poudre d'or")} style={{ left: '4%', top: 0, height: '72%' }} />
              <img src="/da/poids2.webp" alt="" aria-hidden="true" style={{ right: '6%', top: '8%', height: '40%' }} />
              <img src="/da/poids3.webp" alt="" aria-hidden="true" style={{ right: '18%', bottom: '2%', height: '36%' }} />
              <p className="pendo-glass-dark pendo-objects-note">
                {t('home.goldWeightNote', "Poids à peser l'or akan (Ghana, Côte d'Ivoire) : la mesure de la valeur, en Afrique, ne date pas d'hier.")}
              </p>
            </div>
            <div style={{ flex: '1 1 480px' }}>
              <p className="pendo-kicker" style={{ color: 'var(--sun)' }}>{t('commodities.title', 'Matières premières')}</p>
              <h2 className="pendo-h2" style={{ color: 'var(--cream)' }}>
                {t('home.commoditiesA', 'Ce que le continent')} <em style={{ color: '#F2DDB4' }}>{t('home.commoditiesB', 'vend au monde')}</em>
              </h2>
              <div className="pendo-glass-dark" style={{ borderRadius: 28, padding: '6px 24px', marginTop: 28 }}>
                {mp.map((c) => {
                  const n = parseFloat(c.changePercent);
                  return (
                    <div key={c.code} className="pendo-mp-row">
                      <span style={{ flex: 1, fontWeight: 600 }}>
                        {c.name}
                        {c.date && <span style={{ display: 'block', fontSize: 11, fontWeight: 400, color: '#d8c8b0', fontFamily: 'var(--font-mono)' }}>{c.interval === 'monthly' ? t('home.monthAvg', 'moyenne de') + ' ' + new Date(c.date).toLocaleDateString(locale, { month: 'long', year: 'numeric' }) : new Date(c.date).toLocaleDateString(locale, { day: '2-digit', month: 'short' })}</span>}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 17 }}>{num(c.value, locale, c.value >= 1000 ? 0 : 2)}</span>
                      <span style={{ fontSize: 12, color: '#d8c8b0', width: 84 }}>{c.unit}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, width: 76, textAlign: 'right', color: n > 0 ? '#7fd1a8' : n < 0 ? '#f08a6a' : '#d8c8b0' }}>
                        {isNaN(n) ? '' : `${n > 0 ? '+' : ''}${n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="pendo-band pendo-band-ink" style={{ marginBottom: 48 }}>
        <div className="pendo-band-glow" aria-hidden="true" />
        <img className="pendo-chiwara" src="/da/chiwara.webp" alt={t('home.chiwaraAlt', 'Cimier Chi Wara, antilope sculptée des Bamana du Mali')} />
        <div className="pendo-home-wrap" style={{ position: 'relative', padding: '96px 24px' }}>
          <p className="pendo-kicker" style={{ color: 'var(--sun)' }}>{t('navigation.opportunities', 'Opportunités')}</p>
          <h2 className="pendo-h2" style={{ color: 'var(--cream)', maxWidth: 680, fontSize: 'clamp(36px, 5vw, 64px)' }}>
            {t('home.oppA', 'Investir en Afrique,')} <em style={{ color: '#F2DDB4' }}>{t('home.oppB', 'secteur par secteur')}</em>
          </h2>
          <p style={{ fontSize: 18, lineHeight: 1.6, maxWidth: 560, color: '#e6d8c4', margin: '18px 0 32px' }}>
            {t('home.oppText', "Chi Wara, l'antilope des Bamana, enseigne le travail de la terre et la patience. C'est l'esprit de la rubrique : des projets concrets, des chiffres vérifiés, aucune promesse de gain.")}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, maxWidth: 640 }}>
            {sectors.map((s) => (
              <button key={s} type="button" className="pendo-pill-dark" onClick={() => setActiveTab && setActiveTab('opportunities')}>{s}</button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
