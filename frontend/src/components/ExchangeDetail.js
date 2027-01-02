import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { X, ChevronLeft, ChevronRight, Globe, Clock, Building2, ExternalLink, DollarSign, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';
import { getExchange } from '../data/africanExchanges';
import { translateMarketSector } from '../utils/contentTranslations';
import StockChart from './StockChart';
import BrvmQuotes from './BrvmQuotes';
import CountryEconomy from './CountryEconomy';
import Flag from './ui/Flag';
import { SwapReveal, SplitTitle, FlickerCard, giantSize } from './ui/motion';
import { cityPhotoFor } from '../data/cityPhotos';

import { textileFor, EXCHANGE_COLORS } from '../data/textilePatterns';

// Images qui défilent dans la carte centrale quand on change de bourse
const FLICKER = Object.keys(EXCHANGE_COLORS).map((id) => { const x = textileFor(id); return { bg: x.bg, pattern: x.url, size: x.size }; });

const ExchangeDetail = ({ exchangeId, onClose, marketData, order = [], onNavigate }) => {
  const { t, i18n } = useTranslation();
  const exchange = getExchange(exchangeId);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  // Fermeture au clavier Escape
  const idx = order.indexOf(exchangeId);
  const go = (step) => {
    if (!onNavigate || order.length < 2 || idx < 0) return;
    onNavigate(order[(idx + step + order.length) % order.length]);
  };
  const goRef = React.useRef(go);
  goRef.current = go;

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') goRef.current(1);
      else if (e.key === 'ArrowLeft') goRef.current(-1);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!exchange) return null;

  const positive = marketData?.positive ?? true;
  const tex = textileFor(exchangeId);
  const cph = cityPhotoFor(exchangeId);

  return createPortal(
    /* Overlay */
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(26, 20, 16, 0.5)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      {/* Panel modal */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--cream-glow)',
          borderRadius: 'var(--radius-xl)',
          maxWidth: '960px',
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: 'var(--shadow-deep)',
          border: '1.5px solid rgba(26,20,16,0.08)',
          animation: 'scale-in 0.2s ease-out',
        }}
      >
        {/* Bandeau de la bourse : nom coupé en deux autour du drapeau, couleur qui change d'une bourse à l'autre */}
        <div
          className={`pendo-ex-band${cph ? ' has-photo' : ''}`}
          style={{ background: tex.bg, color: tex.fg, '--ex': tex.bg }}
        >
          {cph && (
            <div key={`ph-${exchangeId}`} className="pendo-ex-photo" aria-hidden="true">
              <img className="pendo-ex-photo-img" src={cph.src} alt="" style={{ objectPosition: cph.cadre }} />
              <span className="pendo-giant pendo-ex-photo-giant" style={{ top: `${cph.mot}%`, fontSize: giantSize(exchange.code, cph.taille || 62, 240) }}>{exchange.code}</span>
              <img className="pendo-ex-photo-img pendo-ex-photo-front" src={cph.devant} alt="" style={{ objectPosition: cph.cadre }} />
              <span className="pendo-ex-photo-veil" />
            </div>
          )}
          {tex.url && <div key={`tex-${exchangeId}`} className="pendo-ex-textile" style={{ backgroundImage: tex.url, backgroundSize: `${tex.size}px ${tex.size}px` }} aria-hidden="true" />}
          <div className="pendo-ex-top" style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
            <p className="pendo-ex-kicker">
              {exchange.city} · #{exchange.rankAfrica} {t('exchange.africa')}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {onNavigate && order.length > 1 && (
                <>
                  <button type="button" className="pendo-ex-btn" onClick={() => go(-1)} aria-label={t('common.previous', 'Bourse précédente')}><ChevronLeft size={18} /></button>
                  <button type="button" className="pendo-ex-btn" onClick={() => go(1)} aria-label={t('common.next', 'Bourse suivante')}><ChevronRight size={18} /></button>
                </>
              )}
              <button type="button" className="pendo-ex-btn" onClick={onClose} aria-label={t('common.close')}><X size={18} /></button>
            </div>
          </div>
          <div style={{ position: 'relative', textAlign: 'center', padding: '0.5rem 0 0.25rem' }}>
            {!cph && <SplitTitle text={exchange.code} gap={18} className="pendo-ex-title">
              <FlickerCard swapKey={exchangeId} frames={FLICKER} count={8} interval={55} className="pendo-ex-flag" finalNode={<Flag emoji={exchange.flag} size="100%" />} />
            </SplitTitle>}
            <SwapReveal swapKey={exchangeId} index={idx}><h2 className="pendo-ex-name">{exchange.fullName}</h2></SwapReveal>
            {tex.name && <p className="pendo-ex-motif">{t('exchange.motif', 'Motif')} : {tex.name} · {tex.where}</p>}
            {cph && <p className="pendo-ex-motif pendo-ex-credit">{t('exchange.photo', 'Photo')} : {cph.credit}</p>}
            {marketData && (
              <SwapReveal swapKey={exchangeId} index={idx} className="pendo-ex-figures">
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontVariantNumeric: 'tabular-nums' }}>
                  {marketData.indexValue ?? marketData.value ?? '—'}
                </span>
                {marketData.change !== '—' && (
                  <span className="pendo-ex-chip" style={{ background: '#FAF3E8', color: positive ? 'var(--forest)' : 'var(--terracotta)' }}>
                    {positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {marketData.change}
                  </span>
                )}
              </SwapReveal>
            )}
          </div>
          {onNavigate && order.length > 1 && (
            <div className="pendo-ex-strip" role="tablist" aria-label={t('navigation.markets', 'Marchés')}>
              {order.map((id, i) => {
                const ex = getExchange(id);
                return (
                  <button key={id} type="button" role="tab" aria-selected={id === exchangeId} className={`pendo-ex-tab${id === exchangeId ? ' is-on' : ''}`} onClick={() => onNavigate(id)}>
                    {ex?.code || id}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Corps */}
        <SwapReveal swapKey={exchangeId} index={idx} style={{ padding: '1.5rem' }}>
          {/* BRVM : cours réels datés (Supabase). Autres bourses : graphique historique. */}
          {exchangeId === 'brvm' ? (
            <BrvmQuotes />
          ) : (
            <div style={{ marginBottom: '1.5rem' }}>
              <StockChart marketId={exchangeId} />
            </div>
          )}

          {/* Stats principales */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
            <StatCard icon={DollarSign} label={t('exchange.capitalization')} value={exchange.marketCap?.usdDisplay || 'N/A'} sub={exchange.marketCap?.display ? `${exchange.marketCap.display} · ${t('chart.estimate')}` : undefined} />
            <StatCard icon={Building2} label={t('exchange.listedCompanies')} value={exchange.listedCompanies || 'N/A'} sub={t('exchange.companiesListed')} />
            <StatCard icon={Clock} label={t('exchange.tradingHours')} value={`${exchange.tradingHours?.open} – ${exchange.tradingHours?.close}`} sub={exchange.tradingHours?.timezone} />
          </div>

          {/* Indices */}
          {exchange.indices && exchange.indices.length > 0 && (
            <div style={{
              background: 'var(--cream-deep)',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              marginBottom: '1rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <BarChart3 style={{ width: '1rem', height: '1rem', color: 'var(--ink-mute)' }} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--ink-mute)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  {t('exchange.mainIndices')}
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {exchange.indices.map((index, i) => (
                  <span
                    key={i}
                    style={{
                      padding: '0.35rem 0.75rem',
                      borderRadius: '99px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      background: index.primary ? 'rgba(194,73,22,0.1)' : 'var(--cream-glow)',
                      color: index.primary ? 'var(--terracotta)' : 'var(--ink-soft)',
                      border: index.primary ? '1px solid rgba(194,73,22,0.25)' : '1px solid rgba(26,20,16,0.1)',
                    }}
                  >
                    {index.name} ({index.code})
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Secteurs & entreprises */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
            {exchange.topSectors && (
              <div style={{ background: 'var(--cream-deep)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--ink-mute)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.6rem' }}>
                  🏭 {t('exchange.topSectors')}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {exchange.topSectors.map((sector, i) => (
                    <span key={i} style={{
                      padding: '0.25rem 0.6rem',
                      borderRadius: '99px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      background: 'rgba(30,77,58,0.08)',
                      color: 'var(--forest)',
                      border: '1px solid rgba(30,77,58,0.15)',
                    }}>
                      {translateMarketSector(sector, i18n.language)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {exchange.topCompanies && (
              <div style={{ background: 'var(--cream-deep)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--ink-mute)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.6rem' }}>
                  🏢 {t('exchange.largeCapitalizations')}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {exchange.topCompanies.map((company, i) => (
                    <span key={i} style={{
                      padding: '0.25rem 0.6rem',
                      borderRadius: '99px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      background: 'rgba(232,170,11,0.1)',
                      color: '#8A6200',
                      border: '1px solid rgba(232,170,11,0.2)',
                    }}>
                      {company}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Économie du pays (Banque mondiale) */}
          <CountryEconomy exchangeId={exchange.id} countryCode={exchange.countryCode} />

          {/* Lien site officiel */}
          {exchange.website && (
            <a
              href={exchange.website}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                padding: '0.85rem',
                background: 'var(--ink)',
                color: 'var(--cream)',
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-body)',
                fontWeight: 600,
                fontSize: '0.9rem',
                textDecoration: 'none',
                transition: 'all 0.2s',
                boxShadow: 'var(--shadow-warm)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'var(--terracotta)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'var(--ink)';
                e.currentTarget.style.transform = 'none';
              }}
            >
              <Globe style={{ width: '1rem', height: '1rem' }} />
              {t('exchange.visitOfficialSite')}
              <ExternalLink style={{ width: '0.875rem', height: '0.875rem' }} />
            </a>
          )}
        </SwapReveal>
      </div>
    </div>,
    document.body
  );
};

const StatCard = ({ icon: Icon, label, value, sub }) => (
  <div style={{
    background: 'var(--cream-deep)',
    borderRadius: 'var(--radius-md)',
    padding: '0.85rem',
    border: '1.5px solid rgba(26,20,16,0.06)',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
      <Icon style={{ width: '0.875rem', height: '0.875rem', color: 'var(--ink-mute)' }} />
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--ink-mute)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        {label}
      </span>
    </div>
    <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '1.1rem', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>
      {value}
    </p>
    {sub && (
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--ink-mute)', marginTop: '0.15rem' }}>
        {sub}
      </p>
    )}
  </div>
);

export default ExchangeDetail;
