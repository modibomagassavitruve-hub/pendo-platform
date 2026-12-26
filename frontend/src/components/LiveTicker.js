import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { getTVLocale } from '../utils/tradingView';

// Uniquement des symboles diffusés en direct et gratuitement par les widgets TradingView
const SYMBOLS = [
  { proName: 'TVC:GOLD', title: 'Or' }, { proName: 'TVC:UKOIL', title: 'Brent' },
  { proName: 'PEPPERSTONE:COCOA', title: 'Cacao' }, { proName: 'PEPPERSTONE:COFFEE', title: 'Café' },
  { proName: 'FX_IDC:USDXOF', title: 'USD/XOF' }, { proName: 'FX_IDC:USDZAR', title: 'USD/ZAR' },
  { proName: 'FX_IDC:USDNGN', title: 'USD/NGN' }, { proName: 'FX_IDC:USDEGP', title: 'USD/EGP' },
  { proName: 'FX_IDC:USDMAD', title: 'USD/MAD' }, { proName: 'FX_IDC:USDKES', title: 'USD/KES' },
  { proName: 'FX_IDC:EURUSD', title: 'EUR/USD' }, { proName: 'BINANCE:BTCUSDT', title: 'Bitcoin' },
];

/** Bandeau de cotations en direct (devises, matières premières, bitcoin) : flux gratuit de TradingView. */
const LiveTicker = () => {
  const { t, i18n } = useTranslation();
  const ref = useRef(null);
  const lang = i18n.language;

  useEffect(() => {
    const host = ref.current;
    if (!host) return undefined;
    host.innerHTML = '<div class="tradingview-widget-container__widget"></div>';
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';
    script.async = true;
    script.textContent = JSON.stringify({
      symbols: SYMBOLS.map(s => ({ ...s, title: t(`liveTicker.${s.title}`, s.title) })),
      showSymbolLogo: false, isTransparent: true, displayMode: 'regular', colorTheme: 'light', locale: getTVLocale(lang),
    });
    host.appendChild(script);
    return () => { host.innerHTML = ''; };
  }, [lang, t]);

  return (
    <div role="region" aria-label={t("liveTicker.label")} style={{ background: 'var(--cream-glow)', border: '1.5px solid rgba(26,20,16,0.08)', borderRadius: '14px', overflow: 'hidden', marginBottom: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', padding: '0.45rem 0.9rem 0', fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--ink-mute)' }}>
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--forest)', animation: 'pulse-dot 2s ease-in-out infinite' }} />
        {t('liveTicker.label')} · <a href="https://fr.tradingview.com/" target="_blank" rel="noopener nofollow noreferrer" style={{ color: 'inherit' }}>TradingView</a>
      </div>
      <div ref={ref} className="tradingview-widget-container" style={{ minHeight: 46 }} />
    </div>
  );
};

export default LiveTicker;
