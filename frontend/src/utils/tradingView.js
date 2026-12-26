// Langues de PENDO reconnues par TradingView (« ar » et « de » ont un code particulier) ; sinon anglais
const LOCALES = { fr: 'fr', en: 'en', es: 'es', ar: 'ar_AE', de: 'de_DE', pt: 'br' };
export const getTVLocale = (lang) => LOCALES[(lang || 'fr').slice(0, 2).toLowerCase()] || 'en';

/** Retard des cotations gratuites, en minutes : 0 = en direct (devises, matières premières), sinon bourses. */
export const quoteDelay = (symbol) => {
  const exchange = String(symbol || '').split(':')[0];
  if (['FX_IDC', 'TVC', 'OANDA', 'PEPPERSTONE', 'BINANCE'].includes(exchange)) return 0;
  return exchange === 'NSENG' ? 30 : 15;
};
