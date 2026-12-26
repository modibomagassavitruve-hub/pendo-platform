import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, ExternalLink } from 'lucide-react';
import { API_URL } from '../config';
import Flag from './ui/Flag';
import Icon from './ui/Icon';
import icons from '../data/iconifyIcons.json';

// Appels d'offres publics ouverts, par pays (source : FreeTender, via le backend PENDO)
const COUNTRIES = ('DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU MA MZ '
  + 'NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW').split(' ');
const PAGE = 4;

const PublicTenders = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language || 'fr';
  const [country, setCountry] = useState('SN');
  const [state, setState] = useState({ status: 'loading' });
  const [count, setCount] = useState(PAGE);

  const options = useMemo(() => {
    let names;
    try { names = new Intl.DisplayNames([locale, 'fr'], { type: 'region' }); } catch (e) { names = null; }
    return COUNTRIES.map((c) => ({ code: c, name: (names && names.of(c)) || c })).sort((a, b) => a.name.localeCompare(b.name));
  }, [locale]);

  useEffect(() => {
    let alive = true;
    setState({ status: 'loading' }); setCount(PAGE);
    fetch(`${API_URL}/tenders?country=${country}`)
      .then((r) => r.json())
      .then((d) => { if (alive) setState(d.success ? { status: 'ok', data: d.data } : { status: 'error' }); })
      .catch(() => alive && setState({ status: 'error' }));
    return () => { alive = false; };
  }, [country]);

  const tenders = state.status === 'ok' ? state.data.tenders : [];
  const note = { fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--ink-mute)', margin: 0 };

  return (
    <section style={{ background: 'var(--cream-glow)', border: '1.5px solid rgba(26,20,16,0.08)', borderRadius: 'var(--radius-lg)', padding: '1.1rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText style={{ width: 16, height: 16, color: 'var(--terracotta)' }} />
          <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '1.05rem', color: 'var(--ink)' }}>
            {t('tenders.title', 'Appels d’offres publics')}
          </h3>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '1.1rem' }}>
          <Flag code={country} />
          <select value={country} onChange={(e) => setCountry(e.target.value)} aria-label={t('tenders.country', 'Pays')}
            style={{ padding: '0.45rem 0.7rem', background: 'var(--cream-deep)', border: '1.5px solid rgba(26,20,16,0.1)', borderRadius: '10px', fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--ink)', cursor: 'pointer', maxWidth: '14rem' }}>
            {options.map((o) => <option key={o.code} value={o.code}>{o.name}</option>)}
          </select>
        </label>
      </div>

      {state.status === 'loading' && [0, 1, 2, 3].map((i) => (
        <div key={i} style={{ height: '2.6rem', margin: '0.45rem 0', borderRadius: '8px', background: 'var(--cream-deep)', opacity: 0.6 }} />
      ))}
      {state.status === 'error' && <p style={note}>{t('tenders.unavailable', 'Appels d’offres momentanément indisponibles.')}</p>}
      {state.status === 'ok' && !tenders.length && <p style={note}>{t('tenders.empty', 'Aucun appel d’offres ouvert pour ce pays en ce moment.')}</p>}

      {tenders.slice(0, count).map((x) => (
        <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0', borderTop: '1px solid rgba(26,20,16,0.06)', textDecoration: 'none' }}>
          <Icon name={icons[x.sector] ? x.sector : 'other'} size={20} color="var(--forest)" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div dir="auto" style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '0.86rem', color: 'var(--ink)', lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{x.title}</div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: 'var(--ink-mute)', marginTop: '0.15rem' }}>
              {x.buyer && x.buyer !== x.title ? `${x.buyer} · ` : ''}
              <span style={{ color: 'var(--terracotta)', fontWeight: 600 }}>
                {t('tenders.closes', 'Date limite : {{date}}', { date: new Date(x.closing).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }) })}
              </span>
            </div>
          </div>
          <ExternalLink style={{ width: 14, height: 14, color: 'var(--ink-mute)', flexShrink: 0 }} />
        </a>
      ))}

      {state.status === 'ok' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem', marginTop: '0.6rem' }}>
          {tenders.length > count ? (
            <button onClick={() => setCount((c) => c + 8)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--terracotta)', fontFamily: 'var(--font-body)', fontSize: '0.78rem', fontWeight: 600, padding: 0 }}>
              {t('tenders.more', 'Afficher plus')} ({count} / {tenders.length})
            </button>
          ) : <span />}
          <span style={{ ...note, fontSize: '0.68rem' }}>
            {t('tenders.source', 'Données :')} <a href="https://freetender.net" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>FreeTender (freetender.net)</a> · {t('tenders.check', 'vérifiez l’avis d’origine avant de répondre')}
          </span>
        </div>
      )}
    </section>
  );
};

export default PublicTenders;
