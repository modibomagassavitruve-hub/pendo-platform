import React, { useEffect, useRef, useState } from 'react';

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

export function SectionCurtain({ sectionId, label }) {
  const first = useRef(true);
  const [run, setRun] = useState(null);
  useEffect(() => {
    if (first.current) { first.current = false; return undefined; }
    if (prefersReduced() || !label) return undefined;
    setRun({ id: sectionId, label, n: Date.now() });
    const t = setTimeout(() => setRun(null), 900);
    return () => clearTimeout(t);
  }, [sectionId, label]);
  if (!run) return null;
  const [bg, fg] = CURTAIN_COLORS[run.id] || ['#1A1410', '#FAF3E8'];
  return (
    <div key={run.n} className="pendo-curtain" style={{ background: bg, color: fg }} aria-hidden="true">
      <div className="pendo-wax pendo-curtain-wax" />
      <SplitTitle text={run.label} className="pendo-curtain-title" />
    </div>
  );
}
