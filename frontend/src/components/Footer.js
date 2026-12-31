import React from 'react';
import { useTranslation } from 'react-i18next';
import { Instagram, Facebook, Mail } from 'lucide-react';
import SiteQrCode from './SiteQrCode';
import PendoLogo from './PendoLogo';
import { CONTACT_EMAIL, API_URL } from '../config';

// Logos X et Threads (absents de la bibliothèque d'icônes utilisée)
const XLogo = ({ style }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={style}><path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.3-8.3L1 2h6.3l4.4 5.9L18.9 2zm-1.1 18.1h1.7L6.3 3.8H4.5l13.3 16.3z"/></svg>
);
const ThreadsLogo = ({ style }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={style}><path d="M17.3 11.1c-.1 0-.2-.1-.3-.1-.2-3-1.8-4.7-4.6-4.7h-.1c-1.6 0-3 .7-3.8 2l1.5 1c.6-.9 1.6-1.1 2.3-1.1h.1c.9 0 1.6.3 2 .8.3.4.5.9.6 1.6-.8-.1-1.6-.2-2.5-.1-2.5.1-4.1 1.6-4 3.6.1 1 .6 1.9 1.4 2.5.7.5 1.6.7 2.6.7 1.3-.1 2.3-.6 3-1.5.5-.7.9-1.6 1-2.7.6.4 1.1.9 1.3 1.5.4 1 .4 2.6-.9 3.9-1.2 1.2-2.6 1.7-4.6 1.7-2.3 0-4-.7-5.1-2.2-1-1.3-1.6-3.2-1.6-5.6s.5-4.3 1.6-5.6c1.1-1.4 2.8-2.2 5.1-2.2 2.3 0 4 .7 5.2 2.2.6.7 1 1.6 1.3 2.6l1.8-.5c-.4-1.3-.9-2.4-1.7-3.3C17.6 2 15.3 1 12.4 1h-.1C9.3 1 7.1 2 5.6 3.9 4.3 5.6 3.6 7.9 3.6 10.9v.1c0 3 .7 5.3 2 7 1.5 1.9 3.7 2.9 6.7 2.9h.1c2.6 0 4.4-.7 5.9-2.2 2-2 1.9-4.4 1.3-5.9-.5-1.1-1.4-2-2.3-2.7zm-4.6 4.3c-1.1.1-2.2-.4-2.2-1.4 0-.7.5-1.6 2.3-1.7h.6c.7 0 1.3.1 1.9.2-.2 2.4-1.4 2.9-2.6 2.9z"/></svg>
);

const Footer = ({ apiStatus, onNavigate }) => {
  const { t } = useTranslation();
  // Ouvre l'onglet sans recharger la page ; un clic avec Ctrl ou Cmd garde le comportement du navigateur
  const go = (link) => (link.tab && onNavigate ? (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); onNavigate(link.tab); } : undefined);
  const currentYear = new Date().getFullYear();

  const [nlEmail, setNlEmail] = React.useState('');
  const [nlState, setNlState] = React.useState('idle'); // idle | sending | ok | error
  const subscribe = async (e) => {
    e.preventDefault();
    if (!nlEmail || nlState === 'sending') return;
    setNlState('sending');
    try {
      const r = await fetch(`${API_URL}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: nlEmail, category: 'newsletter', message: 'Inscription à la newsletter', page: 'footer' }),
      });
      setNlState(r.ok ? 'ok' : 'error');
      if (r.ok) setNlEmail('');
    } catch { setNlState('error'); }
  };

  const socialLinks = [
    { icon: Instagram, href: 'https://www.instagram.com/pendo.marches.africains/', label: 'Instagram' },
    { icon: Facebook, href: 'https://www.facebook.com/profile.php?id=61597591275338', label: 'Facebook' },
    { icon: XLogo, href: 'https://x.com/PENDOAFRIQUE', label: 'X' },
    { icon: ThreadsLogo, href: 'https://www.threads.com/@pendo.marches.africains', label: 'Threads' },
    { icon: Mail, href: `mailto:${CONTACT_EMAIL}`, label: 'Email' },
  ];

  const cols = [
    {
      title: t('footer.productTitle', 'Produit'),
      links: [
        { label: t('footer.markets', 'Marchés'), href: '#', tab: 'markets' },
        { label: t('footer.analytics', 'Analyses'), href: '#', tab: 'analytics' },
        { label: t('footer.news', 'Actualités'), href: '#', tab: 'news' },
        { label: t('footer.opportunities', 'Opportunités'), href: '#', tab: 'opportunities' },
      ],
    },
    {
      title: t('footer.learnTitle', 'Apprendre'),
      links: [
        { label: t('footer.community', 'Communauté'), href: '#', tab: 'forum' },
        { label: t('footer.calendar', 'Calendrier économique'), href: '#', tab: 'calendar' },
      ],
    },
    {
      title: t('footer.pendoColumn', 'PENDO'),
      links: [
        { label: t('footer.aboutUs', 'À propos'), href: '#', tab: 'about' },
        { label: t('footer.contact', 'Contact'), href: `mailto:${CONTACT_EMAIL}` },
      ],
    },
  ];

  return (
    <footer
      style={{
        marginTop: '4rem',
        borderTop: '1px solid rgba(26, 20, 16, 0.08)',
        background: 'var(--cream-deep)',
        position: 'relative',
        zIndex: 2,
      }}
    >
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '4rem 1rem 2rem' }}>

        {/* Grid principal */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '3rem',
            marginBottom: '3rem',
          }}
        >
          {/* Colonne brand */}
          <div style={{ gridColumn: 'span 1' }}>
            {/* Logo */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: '1.35rem',
                letterSpacing: '-0.02em',
                color: 'var(--ink)',
                marginBottom: '0.75rem',
              }}
            >
              <PendoLogo size={28} theme="light" />
              PENDO
            </div>

            <p
              style={{
                color: 'var(--ink-soft)',
                fontSize: '0.9rem',
                lineHeight: 1.6,
                maxWidth: '280px',
                marginBottom: '1.25rem',
              }}
            >
              {t('footer.description', 'La plateforme qui rend les marchés africains accessibles à tous.')}
            </p>

            {/* Statut API */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.4rem 0.85rem',
                borderRadius: '99px',
                fontSize: '0.75rem',
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.04em',
                background: apiStatus?.connected
                  ? 'rgba(30, 77, 58, 0.1)'
                  : 'rgba(232, 170, 11, 0.1)',
                color: apiStatus?.connected ? 'var(--forest)' : '#8A6200',
                border: apiStatus?.connected
                  ? '1px solid rgba(30, 77, 58, 0.2)'
                  : '1px solid rgba(232, 170, 11, 0.25)',
                marginBottom: '1.5rem',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: apiStatus?.connected ? 'var(--forest)' : 'var(--sun)',
                  animation: apiStatus?.connected ? 'pulse-dot 2s ease-in-out infinite' : 'none',
                }}
              />
              {apiStatus?.connected
                ? t('footer.backendConnected')
                : t('footer.demoMode', 'Mode démonstration')}
            </div>

            {/* Réseaux sociaux */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    {...(social.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      background: 'var(--cream-glow)',
                      color: 'var(--ink-soft)',
                      border: '1.5px solid rgba(26,20,16,0.1)',
                      transition: 'all 0.2s',
                      textDecoration: 'none',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'var(--ink)';
                      e.currentTarget.style.color = 'var(--cream)';
                      e.currentTarget.style.borderColor = 'var(--ink)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'var(--cream-glow)';
                      e.currentTarget.style.color = 'var(--ink-soft)';
                      e.currentTarget.style.borderColor = 'rgba(26,20,16,0.1)';
                      e.currentTarget.style.transform = 'none';
                    }}
                  >
                    <Icon style={{ width: '1rem', height: '1rem' }} />
                  </a>
                );
              })}
            </div>
            <SiteQrCode />
          </div>

          {/* Newsletter séparée sur desktop */}
          <div>
            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--ink-mute)',
                marginBottom: '1rem',
              }}
            >
              {t('footer.newsletter', 'Newsletter')}
            </p>
            <p style={{ color: 'var(--ink-soft)', fontSize: '0.875rem', marginBottom: '1rem', lineHeight: 1.5 }}>
              {t('footer.newsletterDesc', 'Les marchés africains chaque semaine, sans bruit.')}
            </p>
            <form
              onSubmit={subscribe}
              style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}
            >
              <input
                type="email"
                required
                value={nlEmail}
                onChange={(e) => { setNlEmail(e.target.value); if (nlState !== 'sending') setNlState('idle'); }}
                placeholder={t('footer.emailPlaceholder', 'votre@email.com')}
                aria-label={t('footer.newsletter', 'Newsletter')}
                style={{
                  flex: 1,
                  minWidth: '140px',
                  padding: '0.65rem 0.9rem',
                  background: 'var(--cream-glow)',
                  border: '1.5px solid rgba(26,20,16,0.2)',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.875rem',
                  color: 'var(--ink)',
                  outline: 'none',
                }}
                onFocus={e => {
                  e.target.style.borderColor = 'var(--terracotta)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(194,73,22,0.12)';
                }}
                onBlur={e => {
                  e.target.style.borderColor = 'rgba(26,20,16,0.2)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '0.65rem 1rem',
                  background: 'var(--ink)',
                  color: 'var(--cream)',
                  border: 'none',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--terracotta)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--ink)'; }}
              >
                {nlState === 'sending' ? '…' : t('footer.subscribe', "S'abonner")}
              </button>
            </form>
            {nlState === 'ok' && <p role="status" style={{ marginTop: '0.6rem', fontSize: '0.8rem', color: 'var(--forest)' }}>{t('footer.subscribed', 'Merci, votre adresse est bien enregistrée.')}</p>}
            {nlState === 'error' && <p role="alert" style={{ marginTop: '0.6rem', fontSize: '0.8rem', color: 'var(--terracotta)' }}>{t('footer.subscribeError', "L'inscription n'a pas abouti, réessayez plus tard.")}</p>}
          </div>

          {/* Colonnes de liens */}
          {cols.map((col) => (
            <div key={col.title}>
              <p
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--ink-mute)',
                  marginBottom: '1rem',
                }}
              >
                {col.title}
              </p>
              <ul style={{ listStyle: 'none' }}>
                {col.links.map((link) => (
                  <li key={link.label} style={{ marginBottom: '0.6rem' }}>
                    <a
                      href={link.href}
                      onClick={go(link)}
                      style={{
                        color: 'var(--ink-soft)',
                        textDecoration: 'none',
                        fontSize: '0.9rem',
                        transition: 'color 0.2s',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.color = 'var(--terracotta)'; }}
                      onMouseLeave={e => { e.currentTarget.style.color = 'var(--ink-soft)'; }}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Barre basse */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '2rem',
            borderTop: '1px solid rgba(26, 20, 16, 0.08)',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              color: 'var(--ink-mute)',
              letterSpacing: '0.02em',
            }}
          >
            {t('footer.copyright', { year: currentYear, defaultValue: `© ${currentYear} PENDO. Tous droits réservés.` })}
          </span>

          <div
            style={{
              display: 'flex',
              gap: '1rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              color: 'var(--ink-mute)',
            }}
          >
            {[
              { label: t('footer.conditions', 'Conditions'), href: '/?page=conditions', tab: 'conditions' },
              { label: t('footer.confidentiality', 'Confidentialité'), href: '/?page=confidentialite', tab: 'confidentialite' },
              { label: t('footer.legalNotice', 'Mentions légales'), href: '/?page=mentions', tab: 'mentions' },
            ].map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={go(link)}
                style={{
                  color: 'var(--ink-mute)',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--terracotta)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--ink-mute)'; }}
              >
                {link.label}
              </a>
            ))}
          </div>

          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              color: 'var(--ink-mute)',
              opacity: 0.6,
            }}
          >
            v1.0.0-beta · {t('footer.madeWith', 'Fait avec')} ♥ {t('footer.forAfrica', 'pour l\'Afrique')}
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
