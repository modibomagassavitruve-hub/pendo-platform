import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { API_URL } from '../../config';
import PendoLogo from '../PendoLogo';
import { giantSize } from '../ui/motion';

/* Accueil : deux statues de Sekhmet (Égypte antique) encadrent le logo PENDO en 3D.
   Photos : Metropolitan Museum of Art, domaine public (CC0). */

const fmt = (v, locale) => {
  const n = parseFloat(v);
  return isNaN(n) ? '–' : n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
const pct = (v, locale) => {
  const n = parseFloat(v);
  if (isNaN(n)) return '';
  return `${n > 0 ? '▲ +' : n < 0 ? '▼ ' : ''}${n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`;
};

function Logo3D() {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let handle = null;
    let cancelled = false;
    import('./logo3dScene')
      .then(({ mountLogo3D }) => {
        if (cancelled || !ref.current) return;
        try { handle = mountLogo3D(ref.current); } catch (e) { setFailed(true); }
      })
      .catch(() => setFailed(true));
    return () => { cancelled = true; if (handle) handle.stop(); };
  }, []);
  if (failed) {
    return (
      <div style={{ height: 'clamp(200px, 30vw, 320px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <PendoLogo size={140} theme="light" />
      </div>
    );
  }
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="PENDO"
      style={{ width: '100%', height: 'clamp(200px, 30vw, 320px)', display: 'block' }}
    />
  );
}

function FloatCard({ label, value, change, style }) {
  const neg = String(change).includes('▼');
  return (
    <div className="pendo-card pendo-float" style={{ position: 'absolute', zIndex: 4, borderRadius: 20, padding: '14px 18px', minWidth: 190, ...style }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink-soft)' }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 600, marginTop: 4, color: 'var(--ink)' }}>{value}</div>
      {change && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: neg ? 'var(--terracotta)' : 'var(--forest)' }}>{change}</div>}
    </div>
  );
}

export default function HomeHero({ markets = [], setActiveTab }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en-US' : 'fr-FR';
  const [brent, setBrent] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch(`${API_URL}/commodities`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const c = d?.success && d.data?.commodities?.find((x) => x.code === 'BRENT');
        if (alive && c) setBrent(c);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const brvm = markets.find((m) => m.id === 'brvm');

  return (
    <section className="pendo-hero" aria-labelledby="pendo-hero-title">

      <img className="pendo-statue pendo-statue-left" src="/da/sekhmet_m.webp" alt={t('home.statueAlt', 'Statue de la déesse Sekhmet, Égypte antique')} />
      <img className="pendo-statue pendo-statue-right" src="/da/sekhmet.webp" alt="" aria-hidden="true" />

      {/* Design 2027, comme les posts : petit titre en haut, mot géant, le logo 3D et les statues passent devant */}
      <div className="pendo-hero-center pendo-hero-top">
        <p className="pendo-kicker">{t('home.kicker', '17 bourses · 54 pays · chaque jour')}</p>
        <h1 id="pendo-hero-title" className="pendo-hero-title">
          {t('home.titleA2027', 'les marchés africains,')} <em>{t('home.titleB2027', 'en clair')}</em>
        </h1>
      </div>
      <span className="pendo-giant pendo-hero-giant" style={{ fontSize: giantSize(t('home.giant', 'afrique'), 90, 400) }} aria-hidden="true">{t('home.giant', 'afrique')}</span>
      <div className="pendo-hero-center pendo-hero-bottom">
        <div className="pendo-hero-logo"><Logo3D /></div>
        <p className="pendo-hero-sub">
          {t('home.sub', "Cours des bourses, actualités économiques et opportunités d'investissement du continent, expliqués simplement.")}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 26 }}>
          <button type="button" className="pendo-btn pendo-btn-ink" onClick={() => setActiveTab && setActiveTab('markets')}>
            {t('home.ctaMarkets', 'Voir les marchés')}
          </button>
          <button type="button" className="pendo-btn pendo-btn-line" onClick={() => setActiveTab && setActiveTab('news')}>
            {t('home.ctaNews', 'Le brief du jour')}
          </button>
        </div>
      </div>

      {brvm && typeof brvm.rawValue === "number" && (
        <FloatCard
          label="BRVM Composite"
          value={fmt(brvm.rawValue, locale)}
          change={pct(brvm.changePercent, locale)}
          style={{ left: '3%', bottom: 32 }}
        />
      )}
      {brent && (
        <FloatCard
          label={`${brent.name || 'Brent'}${brent.date ? ` · ${new Date(brent.date).toLocaleDateString(locale, { day: '2-digit', month: '2-digit' })}` : ''}`}
          value={`${fmt(brent.value, locale)} $`}
          change={pct(brent.changePercent, locale)}
          style={{ right: '3%', top: 40, animationDelay: '-3s' }}
        />
      )}
      <p className="pendo-hero-credit">{t('home.credit', 'Statues de Sekhmet, déesse gardienne, Égypte antique (vers 1390–1352 av. J.-C.)')}</p>
    </section>
  );
}
