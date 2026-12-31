import React, { useId } from 'react';

/**
 * PendoLogo — logo actuel : deux boucles pleines et une tige verticale, en vert laqué
 * (même dessin que le logo 3D de l'accueil et que l'avatar Instagram).
 *
 * @param {number} size   hauteur en px (défaut 36)
 * @param {string} theme  'light' → vert PENDO (sur fond clair)
 *                        'dark'  → crème (sur fond sombre)
 */
const PendoLogo = ({ size = 36, theme = 'light' }) => {
  const uid = useId().replace(/:/g, '');
  const gid = `pendo-laque-${uid}`;

  // Géométrie de la maquette 3D : boucles de rayon 32 centrées en (60,48) et (124,48), tige en x = 92
  const vw = 184;
  const vh = 150;
  const sw = 11;

  const dark = theme === 'dark';
  const stroke = dark ? '#FAF3E8' : `url(#${gid})`;

  return (
    <svg
      width={size * (vw / vh)}
      height={size}
      viewBox={`0 0 ${vw} ${vh}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="PENDO"
      style={{ display: 'block', flexShrink: 0 }}
    >
      {!dark && (
        <defs>
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="170" y2="140">
            <stop offset="0%" stopColor="#3FA57C" />
            <stop offset="45%" stopColor="#1E4D3A" />
            <stop offset="100%" stopColor="#2C8A66" />
          </linearGradient>
        </defs>
      )}
      <g stroke={stroke} strokeWidth={sw} strokeLinecap="round">
        <circle cx="60" cy="48" r="32" />
        <circle cx="124" cy="48" r="32" />
        <path d="M92 16 V136" />
      </g>
    </svg>
  );
};

export default PendoLogo;
