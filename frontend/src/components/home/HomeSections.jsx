import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { API_URL } from '../../config';
import { getExchange } from '../../data/africanExchanges';
import { getTranslation, countryTranslations } from '../../utils/contentTranslations';
import { giantSize } from '../ui/motion';

/* Sections de l'accueil validées sur la maquette du 31/12/2026 :
   places du jour, matières premières (poids akan), opportunités (cimier Chi Wara). */

/* Design 2027 : plus de grands aplats de couleur, la couleur ne sert qu'à souligner un chiffre. */
const UP = '#1E4D3A';
const DOWN = '#B03F10';
const tone = (v) => { const n = parseFloat(v); return n > 0 ? UP : n < 0 ? DOWN : '#766659'; };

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
            <h2 className="pendo-h2">{t('home.placesA2027', "aujourd'hui")}<br /><em>{t('home.placesB2027', 'sur les places')}</em></h2>
            <button type="button" className="pendo-link" onClick={() => setActiveTab && setActiveTab('markets')}>
              {t('home.allMarkets', 'Toutes les bourses')} →
            </button>
          </div>
          <div className="pendo-place-grid">
            {cards.map((m, i) => {
              const ex = getExchange(m.id) || {};
              return (
                <button
                  type="button"
                  key={m.id}
                  className="pendo-place"
                  style={{ animationDelay: `${i * 0.08}s` }}
                  onClick={() => setActiveTab && setActiveTab('markets')}
                >
                  <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 600, gap: 8 }}>
                    <span>{ex.country ? getTranslation(ex.country, countryTranslations, i18n.language) : m.name}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-mute)' }}>{ex.code || m.id.toUpperCase()}</span>
                  </span>
                  <span>
                    <span className="pendo-place-value">{num(m.rawValue, locale)}</span>
                    <span style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 700, marginTop: 4, color: tone(m.changePercent) }}>{pct(m.changePercent, locale)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {mp.length > 0 && (
        <section className="pendo-home-wrap pendo-duo">
          <div className="pendo-stage">
            <span className="pendo-giant pendo-stage-giant" style={{ fontSize: giantSize(t('home.commoditiesGiant', 'or'), 90, 340) }} aria-hidden="true">{t('home.commoditiesGiant', 'or')}</span>
            <img src="/da/poids1.webp" alt={t('home.goldWeightAlt', "Poids akan en laiton pour peser la poudre d'or")} className="pendo-stage-obj" style={{ left: '10%', height: '58%' }} />
            <img src="/da/poids2.webp" alt="" aria-hidden="true" className="pendo-stage-obj" style={{ right: '12%', height: '38%' }} />
            <img src="/da/poids3.webp" alt="" aria-hidden="true" className="pendo-stage-obj" style={{ left: '48%', height: '28%' }} />
            <p className="pendo-stage-note">
              {t('home.goldWeightNote', "Poids à peser l'or akan (Ghana, Côte d'Ivoire) : la mesure de la valeur, en Afrique, ne date pas d'hier.")}
            </p>
          </div>
          <div style={{ flex: '1 1 440px' }}>
            <p className="pendo-kicker">{t('commodities.title', 'Matières premières')}</p>
            <h2 className="pendo-h2">
              {t('home.commoditiesA2027', 'ce que le continent')}<br /><em>{t('home.commoditiesB2027', 'vend au monde')}</em>
            </h2>
            <div style={{ marginTop: 28 }}>
              {mp.map((c) => {
                const n = parseFloat(c.changePercent);
                return (
                  <div key={c.code} className="pendo-mp-row">
                    <span style={{ flex: 1, fontWeight: 600 }}>
                      {c.name}
                      {c.date && <span style={{ display: 'block', fontSize: 11, fontWeight: 400, color: 'var(--ink-mute)' }}>{c.interval === 'monthly' ? t('home.monthAvg', 'moyenne de') + ' ' + new Date(c.date).toLocaleDateString(locale, { month: 'long', year: 'numeric' }) : new Date(c.date).toLocaleDateString(locale, { day: '2-digit', month: 'short' })}</span>}
                    </span>
                    <span style={{ fontSize: 17, fontWeight: 600 }}>{num(c.value, locale, c.value >= 1000 ? 0 : 2)}</span>
                    <span style={{ fontSize: 12, color: 'var(--ink-mute)', width: 84 }}>{c.unit}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, width: 76, textAlign: 'right', color: tone(n) }}>
                      {isNaN(n) ? '' : `${n > 0 ? '+' : ''}${n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="pendo-home-wrap pendo-duo pendo-duo-rev" style={{ paddingBottom: 96 }}>
        <div style={{ flex: '1 1 440px' }}>
          <p className="pendo-kicker">{t('navigation.opportunities', 'Opportunités')}</p>
          <h2 className="pendo-h2">
            {t('home.oppA2027', 'investir en afrique,')}<br /><em>{t('home.oppB2027', 'secteur par secteur')}</em>
          </h2>
          <p style={{ fontSize: 18, lineHeight: 1.6, maxWidth: 540, color: 'var(--ink-soft)', margin: '18px 0 28px' }}>
            {t('home.oppText', "Chi Wara, l'antilope des Bamana, enseigne le travail de la terre et la patience. C'est l'esprit de la rubrique : des projets concrets, des chiffres vérifiés, aucune promesse de gain.")}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, maxWidth: 600 }}>
            {sectors.map((s) => (
              <button key={s} type="button" className="pendo-pill" onClick={() => setActiveTab && setActiveTab('opportunities')}>{s}</button>
            ))}
          </div>
        </div>
        <div className="pendo-stage">
          <span className="pendo-giant pendo-stage-giant" style={{ fontSize: giantSize(t('home.oppGiant', 'investir'), 96, 340) }} aria-hidden="true">{t('home.oppGiant', 'investir')}</span>
          <img src="/da/chiwara.webp" alt={t('home.chiwaraAlt', 'Cimier Chi Wara, antilope sculptée des Bamana du Mali')} className="pendo-stage-obj" style={{ left: '50%', transform: 'translateX(-50%)', height: '74%' }} />
        </div>
      </section>
    </div>
  );
}
