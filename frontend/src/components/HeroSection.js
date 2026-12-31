import React from "react";
import { useTranslation } from "react-i18next";
import { AFRICAN_EXCHANGES } from "../data/africanExchanges";

// En-tête de la page Marchés, dans la direction validée le 31/12/2026 :
// fond chaud granuleux, titre en deux tons, bandeau wax.
const EXCHANGE_COUNT = Object.keys(AFRICAN_EXCHANGES).length;
// Un pays par bourse, sauf la BRVM (8 pays de l'UEMOA)
const COUNTRY_COUNT = Object.values(AFRICAN_EXCHANGES).reduce((n, e) => n + (e.id === 'brvm' ? 8 : 1), 0);

export default function HeroSection({ onExplore }) {
  const { t } = useTranslation();
  return (
    <section className="pendo-page-head" aria-labelledby="markets-title">
      <div className="pendo-grain" aria-hidden="true" />
      <div style={{ position: 'relative', maxWidth: 820, margin: '0 auto', textAlign: 'center' }}>
        <p className="pendo-kicker">
          {t('home.marketsKicker', { exchanges: EXCHANGE_COUNT, countries: COUNTRY_COUNT, defaultValue: `${EXCHANGE_COUNT} bourses · ${COUNTRY_COUNT} pays · cours datés et sourcés` })}
        </p>
        <h1 id="markets-title" className="pendo-hero-title" style={{ fontSize: 'clamp(40px, 6vw, 84px)' }}>
          {t('home.marketsTitleA', 'Les bourses')} <em>{t('home.marketsTitleB', 'du continent')}</em>
        </h1>
        <p className="pendo-hero-sub">
          {t('hero.description', 'La plateforme de référence pour suivre les marchés financiers africains. Indices, actions, devises et matières premières, avec des cours réels et datés.')}
        </p>
        <div style={{ marginTop: 24 }}>
          <button type="button" className="pendo-btn pendo-btn-forest" onClick={onExplore}>
            {t('hero.cta', 'Explorer les marchés')} ↓
          </button>
        </div>
      </div>
      <div className="pendo-wax pendo-page-head-wax" aria-hidden="true" />
    </section>
  );
}
