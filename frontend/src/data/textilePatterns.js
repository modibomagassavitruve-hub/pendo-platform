/* Motifs textiles par bourse, dessinés pour PENDO et inspirés des tissus et arts
   décoratifs du pays de chaque bourse. Chaque bourse garde sa couleur de fond ;
   le motif est tracé avec les couleurs de la charte. Ce sont des évocations
   stylisées, pas des reproductions de pièces existantes. */

const C = { creme: '#FAF3E8', sable: '#F2DDB4', encre: '#1A1410', terre: '#B03F10', vert: '#1E4D3A', or: '#E8AA0B', bordeaux: '#7E2B2B' };

// Couleur de bandeau de chaque bourse (celle que Modibo a validée le 31/12/2026)
export const EXCHANGE_COLORS = {
  jse: [C.terre, C.creme], masi: [C.vert, C.creme], nse_ng: [C.encre, C.sable], egx: [C.or, C.encre],
  nse_ke: [C.bordeaux, C.creme], brvm: [C.terre, C.creme], gse: [C.vert, C.creme], bse: [C.encre, C.sable],
  luse: [C.or, C.encre], zse: [C.bordeaux, C.creme], sem: [C.terre, C.creme], dse: [C.vert, C.creme],
  use: [C.encre, C.sable], rse: [C.or, C.encre], bvmt: [C.bordeaux, C.creme], nsx: [C.terre, C.creme],
  mse: [C.vert, C.creme],
};

// Trois couleurs de motif qui ressortent sur le fond donné
const inks = (bg) => {
  switch (bg) {
    case C.terre: return [C.encre, C.or, C.creme];
    case C.vert: return [C.or, C.creme, C.encre];
    case C.encre: return [C.or, C.terre, C.sable];
    case C.or: return [C.encre, C.terre, C.creme];
    case C.bordeaux: return [C.or, C.encre, C.sable];
    default: return [C.encre, C.terre, C.or];
  }
};

const T = {
  // Afrique du Sud — peinture murale ndebele : blocs géométriques cernés de noir
  jse: { name: 'Ndebele', where: 'Afrique du Sud', s: 96, svg: (a, b, c) => `
    <rect x="4" y="4" width="88" height="88" fill="none" stroke="${a}" stroke-width="8"/>
    <path d="M14 14h30v30H14zM52 52h30v30H52z" fill="${b}" stroke="${a}" stroke-width="6"/>
    <path d="M52 14h30l-15 30zM14 82V52l30 15z" fill="${c}" stroke="${a}" stroke-width="6"/>` },
  // Maroc — tapis amazigh : losanges et chevrons
  masi: { name: 'Tapis amazigh', where: 'Maroc', s: 80, svg: (a, b, c) => `
    <path d="M40 4L76 40 40 76 4 40z" fill="none" stroke="${a}" stroke-width="5"/>
    <path d="M40 22L58 40 40 58 22 40z" fill="${b}"/>
    <path d="M40 34l6 6-6 6-6-6z" fill="${c}"/>
    <path d="M0 0l8 8M80 0l-8 8M0 80l8-8M80 80l-8-8" stroke="${b}" stroke-width="4"/>` },
  // Nigeria — adire (indigo yoruba) : cercles et lignes réservés
  nse_ng: { name: 'Adire', where: 'Nigeria', s: 80, svg: (a, b, c) => `
    <circle cx="20" cy="20" r="13" fill="none" stroke="${a}" stroke-width="4"/>
    <circle cx="20" cy="20" r="5" fill="${a}"/>
    <path d="M44 8v24M52 8v24M60 8v24M68 8v24" stroke="${b}" stroke-width="3"/>
    <path d="M8 52h24M8 60h24M8 68h24" stroke="${b}" stroke-width="3"/>
    <circle cx="60" cy="60" r="13" fill="none" stroke="${a}" stroke-width="4"/>
    <circle cx="60" cy="60" r="2.5" fill="${c}"/>` },
  // Égypte — khayamiya (tenture du Caire) : étoile et frise de lotus
  egx: { name: 'Khayamiya', where: 'Égypte', s: 96, svg: (a, b, c) => `
    <path d="M48 10l9 21 23 2-17 15 5 22-20-12-20 12 5-22-17-15 23-2z" fill="${b}" stroke="${a}" stroke-width="4"/>
    <circle cx="48" cy="46" r="8" fill="${c}" stroke="${a}" stroke-width="3"/>
    <path d="M0 88h96" stroke="${a}" stroke-width="5"/>
    <path d="M12 88c0-8 8-8 8-14 0 6 8 6 8 14M60 88c0-8 8-8 8-14 0 6 8 6 8 14" fill="none" stroke="${a}" stroke-width="3"/>` },
  // Kenya — shuka maasaï : carreaux
  nse_ke: { name: 'Shuka maasaï', where: 'Kenya', s: 64, svg: (a, b, c) => `
    <rect x="0" y="0" width="32" height="32" fill="${a}" opacity=".55"/>
    <rect x="32" y="32" width="32" height="32" fill="${a}" opacity=".55"/>
    <path d="M0 16h64M16 0v64M0 48h64M48 0v64" stroke="${b}" stroke-width="3"/>
    <path d="M0 30h64M30 0v64" stroke="${c}" stroke-width="1.5"/>` },
  // Côte d'Ivoire / UEMOA — pagne baoulé : bandes tissées et petits blocs
  brvm: { name: 'Pagne baoulé', where: "Côte d'Ivoire", s: 72, svg: (a, b, c) => `
    <rect x="0" y="0" width="12" height="72" fill="${a}"/>
    <rect x="36" y="0" width="12" height="72" fill="${a}"/>
    <path d="M18 6h12v12H18zM18 42h12v12H18zM54 24h12v12H54zM54 60h12v12H54z" fill="${b}"/>
    <path d="M12 36h24M48 0v72" stroke="${c}" stroke-width="2"/>` },
  // Ghana — kente : bandes et damiers
  gse: { name: 'Kente', where: 'Ghana', s: 80, svg: (a, b, c) => `
    <rect x="0" y="0" width="40" height="40" fill="${a}"/>
    <rect x="40" y="40" width="40" height="40" fill="${a}"/>
    <path d="M0 8h40M0 16h40M0 24h40M0 32h40" stroke="${c}" stroke-width="3"/>
    <path d="M48 0v40M56 0v40M64 0v40M72 0v40" stroke="${b}" stroke-width="3"/>
    <path d="M8 40v40M20 40v40M32 40v40" stroke="${b}" stroke-width="4"/>
    <path d="M40 52h40M40 68h40" stroke="${c}" stroke-width="4"/>` },
  // Botswana — vannerie : triangles « dents de chien »
  bse: { name: 'Vannerie', where: 'Botswana', s: 64, svg: (a, b, c) => `
    <path d="M0 32L16 8 32 32 48 8 64 32z" fill="${a}"/>
    <path d="M0 64L16 40 32 64 48 40 64 64z" fill="${b}"/>
    <path d="M0 32h64" stroke="${c}" stroke-width="2"/>` },
  // Zambie — chitenge : cercles concentriques et feuilles
  luse: { name: 'Chitenge', where: 'Zambie', s: 88, svg: (a, b, c) => `
    <circle cx="26" cy="26" r="20" fill="${a}"/><circle cx="26" cy="26" r="12" fill="${c}"/><circle cx="26" cy="26" r="5" fill="${b}"/>
    <path d="M62 50c14 4 20 20 10 32-12-6-16-20-10-32z" fill="${b}"/>
    <path d="M64 54l8 24" stroke="${c}" stroke-width="2"/>` },
  // Zimbabwe — chevrons des murs du Grand Zimbabwe
  zse: { name: 'Chevrons du Grand Zimbabwe', where: 'Zimbabwe', s: 64, svg: (a, b, c) => `
    <path d="M0 16l16-12 16 12 16-12 16 12" fill="none" stroke="${a}" stroke-width="6"/>
    <path d="M0 40l16-12 16 12 16-12 16 12" fill="none" stroke="${b}" stroke-width="6"/>
    <path d="M0 60h64" stroke="${c}" stroke-width="3" stroke-dasharray="8 6"/>` },
  // Maurice — batik : vagues et fleurs
  sem: { name: 'Batik', where: 'Maurice', s: 80, svg: (a, b, c) => `
    <path d="M0 60c13-12 27 12 40 0s27 12 40 0" fill="none" stroke="${a}" stroke-width="5"/>
    <path d="M0 72c13-12 27 12 40 0s27 12 40 0" fill="none" stroke="${c}" stroke-width="3"/>
    <g fill="${b}"><circle cx="24" cy="22" r="6"/><circle cx="34" cy="22" r="6"/><circle cx="29" cy="13" r="6"/><circle cx="29" cy="30" r="6"/></g>
    <circle cx="29" cy="22" r="4" fill="${a}"/>` },
  // Tanzanie — kanga : bordure à pois et motif central
  dse: { name: 'Kanga', where: 'Tanzanie', s: 80, svg: (a, b, c) => `
    <rect x="6" y="6" width="68" height="68" fill="none" stroke="${a}" stroke-width="6"/>
    <g fill="${b}"><circle cx="16" cy="16" r="3"/><circle cx="64" cy="16" r="3"/><circle cx="16" cy="64" r="3"/><circle cx="64" cy="64" r="3"/></g>
    <path d="M40 22c10 0 18 8 18 18-10 0-18-8-18-18zM40 58c-10 0-18-8-18-18 10 0 18 8 18 18z" fill="${c}"/>` },
  // Ouganda — étoffe d'écorce (mutuba) : fibres et lignes battues
  use: { name: "Étoffe d'écorce", where: 'Ouganda', s: 72, svg: (a, b, c) => `
    <path d="M0 10c18 4 36-4 72 0M0 26c18-4 36 4 72 0M0 42c18 4 36-4 72 0M0 58c18-4 36 4 72 0" fill="none" stroke="${a}" stroke-width="4"/>
    <path d="M0 18c24 2 48-2 72 0M0 50c24-2 48 2 72 0" fill="none" stroke="${b}" stroke-width="2"/>
    <circle cx="36" cy="34" r="3" fill="${c}"/>` },
  // Rwanda — imigongo : zigzags et spirales en relief
  rse: { name: 'Imigongo', where: 'Rwanda', s: 72, svg: (a, b, c) => `
    <path d="M0 18l12-12 12 12 12-12 12 12 12-12 12 12" fill="none" stroke="${a}" stroke-width="6"/>
    <path d="M0 42l12-12 12 12 12-12 12 12 12-12 12 12" fill="none" stroke="${b}" stroke-width="6"/>
    <path d="M18 60h36" stroke="${a}" stroke-width="6"/><path d="M28 66h16" stroke="${c}" stroke-width="4"/>` },
  // Tunisie — mergoum : losanges à crochets
  bvmt: { name: 'Mergoum', where: 'Tunisie', s: 80, svg: (a, b, c) => `
    <path d="M40 8L72 40 40 72 8 40z" fill="${a}"/>
    <path d="M40 22L58 40 40 58 22 40z" fill="${c}"/>
    <path d="M40 32l8 8-8 8-8-8z" fill="${b}"/>
    <path d="M8 40H0M72 40h8M40 8V0M40 72v8" stroke="${b}" stroke-width="5"/>` },
  // Namibie — patchwork herero
  nsx: { name: 'Patchwork herero', where: 'Namibie', s: 72, svg: (a, b, c) => `
    <rect x="0" y="0" width="36" height="36" fill="${a}"/><rect x="36" y="36" width="36" height="36" fill="${b}"/>
    <path d="M36 0h36v36" fill="none" stroke="${c}" stroke-width="3"/>
    <path d="M0 54h36M18 36v36" stroke="${c}" stroke-width="3"/>` },
  // Malawi — chitenje : fleurs et pois
  mse: { name: 'Chitenje', where: 'Malawi', s: 80, svg: (a, b, c) => `
    <g fill="${a}"><ellipse cx="22" cy="12" rx="6" ry="10"/><ellipse cx="22" cy="32" rx="6" ry="10"/><ellipse cx="12" cy="22" rx="10" ry="6"/><ellipse cx="32" cy="22" rx="10" ry="6"/></g>
    <circle cx="22" cy="22" r="5" fill="${c}"/>
    <g fill="${b}"><circle cx="58" cy="58" r="5"/><circle cx="70" cy="46" r="3"/><circle cx="46" cy="70" r="3"/></g>` },
};

export function textileFor(id) {
  const t = T[id];
  const [bg, fg] = EXCHANGE_COLORS[id] || [C.terre, C.creme];
  if (!t) return { bg, fg, url: null, name: null, where: null, size: 0 };
  const [a, b, c] = inks(bg);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${t.s}" height="${t.s}" viewBox="0 0 ${t.s} ${t.s}">${t.svg(a, b, c)}</svg>`;
  return { bg, fg, url: `url("data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' '))}")`, name: t.name, where: t.where, size: t.s };
}
