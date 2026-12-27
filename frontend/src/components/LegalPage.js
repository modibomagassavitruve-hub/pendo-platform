import React from 'react';
import { useTranslation } from 'react-i18next';
import fr from '../data/legal/fr';
import en from '../data/legal/en';
import { CONTACT_EMAIL } from '../config';

// Rend cliquables l'adresse de contact et les conditions de FRED
const FRED = 'fred.stlouisfed.org/docs/api/terms_of_use.html';
const link = { color: 'var(--terracotta)', overflowWrap: 'anywhere' };
const rich = (s) => s.split(new RegExp(`(${CONTACT_EMAIL.replace(/\./g, '\\.')}|${FRED.replace(/\./g, '\\.')})`)).map((part, i) => {
  if (part === CONTACT_EMAIL) return <a key={i} href={`mailto:${part}`} style={link}>{part}</a>;
  if (part === FRED) return <a key={i} href={`https://${part}`} target="_blank" rel="noopener noreferrer" style={link}>{part}</a>;
  return part;
});

const LegalPage = ({ page }) => {
  const { i18n } = useTranslation();
  const french = (i18n.language || 'fr').startsWith('fr');
  const doc = (french ? fr : en)[page];
  const text = { fontFamily: 'var(--font-body)', fontSize: '1rem', lineHeight: 1.7, color: 'var(--ink-soft)' };
  return (
    <article lang={french ? 'fr' : 'en'} dir="ltr" style={{ maxWidth: '720px', margin: '0 auto', padding: '2rem 0 1rem' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'clamp(1.8rem,4vw,2.6rem)', letterSpacing: '-0.025em', color: 'var(--ink)', margin: '0 0 0.5rem' }}>{doc.title}</h1>
      <p style={{ ...text, fontSize: '0.85rem', color: 'var(--ink-mute)', margin: '0 0 1.25rem' }}>{french ? 'Mise à jour : 27 décembre 2026' : 'Updated: 27 December 2026'}</p>
      {doc.intro && <p style={{ ...text, margin: '0 0 1rem' }}>{doc.intro}</p>}
      {doc.sections.map((s) => (
        <section key={s.h} style={{ padding: 0, margin: '1.75rem 0 0' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '1.25rem', color: 'var(--ink)', margin: '0 0 0.5rem' }}>{s.h}</h2>
          {(s.p || []).map((p) => <p key={p} style={{ ...text, margin: '0 0 0.6rem' }}>{rich(p)}</p>)}
          {s.list && <ul style={{ ...text, listStyle: 'disc', paddingLeft: '1.25rem', margin: 0 }}>{s.list.map((l) => <li key={l} style={{ marginBottom: '0.4rem' }}>{rich(l)}</li>)}</ul>}
        </section>
      ))}
    </article>
  );
};

export default LegalPage;
