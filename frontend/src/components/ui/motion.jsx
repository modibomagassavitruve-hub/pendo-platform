import React, { useEffect, useRef, useState } from 'react';
import { textileFor, EXCHANGE_COLORS } from '../../data/textilePatterns';

/* Langage de mouvement PENDO (inspiré du template Rico Supply validé le 31/12/2026).
   - SwapReveal : quand `swapKey` change, le contenu réapparaît par un rideau (clip-path)
     qui monte ou descend selon le sens (`index` plus grand → vers le haut).
   - SplitTitle : un mot coupé en deux qui s'écarte autour d'un élément central.
   - SectionCurtain : volet plein écran avec le nom de la rubrique coupé en deux,
     joué à chaque changement d'onglet.
   Tout est coupé si le système demande moins d'animations (voir index.css). */

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function SwapReveal({ swapKey, index, children, className = '', style, as: Tag = 'div' }) {
  // On ne remonte pas les enfants (leurs données restent) : on relance juste l'animation
  // en alternant entre deux noms d'animation identiques.
  const prev = useRef({ key: swapKey, index });
  const [anim, setAnim] = useState(null);
  useEffect(() => {
    if (prev.current.key === swapKey) return;
    const d = typeof index === 'number' && typeof prev.current.index === 'number' && index < prev.current.index ? 'down' : 'up';
    prev.current = { key: swapKey, index };
    setAnim((a) => ({ dir: d, flip: !(a && a.flip) }));
  }, [swapKey, index]);
  const cls = anim ? `pendo-swap pendo-swap-${anim.dir}${anim.flip ? '-b' : ''}` : '';
  return (
    <Tag className={`${cls} ${className}`.trim()} style={style}>
      {children}
    </Tag>
  );
}

/* Carte qui fait défiler très vite plusieurs images avant de se poser
   (comme le template Rico Supply validé par Modibo). Une image = { src } ou { bg, pattern, size }. */
const FALLBACK_FRAMES = [
  { src: '/da/sekhmet.webp' }, { src: '/da/poids1.webp' }, { src: '/da/nok.webp' }, { src: '/da/chiwara.webp' },
  { src: '/da/poids2.webp' }, { src: '/da/akan.webp' }, { src: '/da/poids3.webp' },
];

export function FlickerCard({ swapKey, frames = FALLBACK_FRAMES, finalNode, count = 7, interval = 65, className = '', style, playOnMount = false }) {
  const [frame, setFrame] = useState(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current && !playOnMount) { first.current = false; return undefined; }
    first.current = false;
    if (prefersReduced() || !frames.length) return undefined;
    let n = 0;
    const start = Math.floor(Math.random() * frames.length);
    setFrame(frames[start % frames.length]);
    const id = setInterval(() => {
      n += 1;
      if (n >= count) { clearInterval(id); setFrame(null); return; }
      setFrame(frames[(start + n * 3) % frames.length]);
    }, interval);
    return () => clearInterval(id);
  }, [swapKey]);
  const f = frame;
  return (
    <span className={`pendo-flicker ${className}`} style={style}>
      {f ? (
        f.src
          ? <img src={f.src} alt="" aria-hidden="true" className="pendo-flicker-img" />
          : <span className="pendo-flicker-fill" style={{ background: f.bg, backgroundImage: f.pattern || undefined, backgroundSize: f.size ? `${f.size}px ${f.size}px` : undefined }} />
      ) : finalNode}
    </span>
  );
}

export function SplitTitle({ text = '', children, gap = 0, className = '', style }) {
  const chars = Array.from(text);
  const cut = Math.max(1, Math.ceil(chars.length / 2));
  const a = chars.slice(0, cut).join('');
  const b = chars.slice(cut).join('');
  return (
    <span className={`pendo-split ${className}`} style={style} aria-label={text}>
      <span className="pendo-split-a" aria-hidden="true">{a}</span>
      {children ? <span className="pendo-split-mid" style={{ margin: `0 ${gap}px` }}>{children}</span> : null}
      <span className="pendo-split-b" aria-hidden="true">{b}</span>
    </span>
  );
}

const CURTAIN_COLORS = {
  dashboard: ['#B03F10', '#FAF3E8'],
  markets: ['#1E4D3A', '#FAF3E8'],
  trading: ['#1A1410', '#F2DDB4'],
  opportunities: ['#E8AA0B', '#1A1410'],
  news: ['#7E2B2B', '#FAF3E8'],
  portfolio: ['#1A1410', '#FAF3E8'],
  analytics: ['#1E4D3A', '#F2DDB4'],
  calendar: ['#B03F10', '#FAF3E8'],
  notifications: ['#F2DDB4', '#1A1410'],
  forum: ['#1E4D3A', '#FAF3E8'],
  chat: ['#1A1410', '#FAF3E8'],
  about: ['#B03F10', '#FAF3E8'],
};

const CURTAIN_IMAGES = {
  dashboard: '/da/sekhmet.webp', markets: '/da/poids1.webp', trading: '/da/poids3.webp', opportunities: '/da/chiwara.webp',
  news: '/da/poids2.webp', portfolio: '/da/akan.webp', analytics: '/da/nok.webp', calendar: '/da/sekhmet_m.webp',
  notifications: '/da/poids1.webp', forum: '/da/nok.webp', chat: '/da/akan.webp', about: '/da/chiwara.webp',
};

export function SectionCurtain({ sectionId, label }) {
  const first = useRef(true);
  const [run, setRun] = useState(null);
  useEffect(() => {
    if (first.current) { first.current = false; return undefined; }
    if (prefersReduced() || !label) return undefined;
    setRun({ id: sectionId, label, n: Date.now() });
    const t = setTimeout(() => setRun(null), 1250);
    return () => clearTimeout(t);
  }, [sectionId, label]);
  if (!run) return null;
  const [bg, fg] = CURTAIN_COLORS[run.id] || ['#1A1410', '#FAF3E8'];
  return (
    <div key={run.n} className="pendo-curtain" style={{ background: bg, color: fg }} aria-hidden="true">
      <div className="pendo-wax pendo-curtain-wax" />
      <SplitTitle text={run.label} className="pendo-curtain-title" gap={24}>
        <FlickerCard swapKey={run.n} playOnMount count={9} interval={60} className="pendo-curtain-card" finalNode={<img src={CURTAIN_IMAGES[run.id] || '/da/sekhmet.webp'} alt="" aria-hidden="true" className="pendo-flicker-img" />} />
      </SplitTitle>
    </div>
  );
}

/* Petite carte textile pour l'en-tête d'un article ou d'une opportunité :
   elle défile au changement d'élément puis se pose sur un motif. */
const TEXTILE_IDS = Object.keys(EXCHANGE_COLORS);
export const TEXTILE_FRAMES = TEXTILE_IDS.map((id) => { const x = textileFor(id); return { bg: x.bg, pattern: x.url, size: x.size }; });
export function TextileBadge({ swapKey, index = 0, size = 64 }) {
  const f = TEXTILE_FRAMES[Math.abs(index) % TEXTILE_FRAMES.length];
  return (
    <FlickerCard
      swapKey={swapKey}
      frames={TEXTILE_FRAMES}
      count={8}
      interval={55}
      className="pendo-textile-badge"
      style={{ width: size, height: size }}
      finalNode={<span className="pendo-flicker-fill" style={{ background: f.bg, backgroundImage: f.pattern, backgroundSize: `${f.size / 2}px ${f.size / 2}px` }} />}
    />
  );
}
