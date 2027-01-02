import React from "react";
import { useTranslation } from "react-i18next";
import { AFRICAN_EXCHANGES } from "../data/africanExchanges";
import PhotoHead from "./ui/PhotoHead";
import { SECTION_PHOTOS } from "../data/sectionPhotos";

// En-tête de la page Marchés, dans la direction validée le 31/12/2026 :
// design 2027 : fond crème, petit titre en minuscules, mot géant en accent.
const EXCHANGE_COUNT = Object.keys(AFRICAN_EXCHANGES).length;
// Un pays par bourse, sauf la BRVM (8 pays de l'UEMOA)
const COUNTRY_COUNT = Object.values(AFRICAN_EXCHANGES).reduce((n, e) => n + (e.id === 'brvm' ? 8 : 1), 0);

export default function HeroSection({ onExplore }) {
  const { t } = useTranslation();
  return (
    <PhotoHead
      id="markets-title"
      photo={SECTION_PHOTOS.markets}
      kicker={t('home.marketsKicker', { exchanges: EXCHANGE_COUNT, countries: COUNTRY_COUNT, defaultValue: `${EXCHANGE_COUNT} bourses · ${COUNTRY_COUNT} pays · cours datés et sourcés` })}
      titleA={t('home.marketsTitleA2027', 'les bourses')}
      titleB={t('home.marketsTitleB2027', 'du continent')}
      giant={t('home.marketsGiant', 'bourses')}
      sub={t('hero.description', 'La plateforme de référence pour suivre les marchés financiers africains. Indices, actions, devises et matières premières, avec des cours réels et datés.')}
    >
      <button type="button" className="pendo-photohead-cta" onClick={onExplore} aria-label={t('hero.cta', 'Explorer les marchés')}>↓</button>
    </PhotoHead>
  );
}
