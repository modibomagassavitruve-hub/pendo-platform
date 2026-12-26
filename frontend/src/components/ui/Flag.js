import React, { useState } from 'react';

// Drapeau en image SVG. Windows n'affiche pas les drapeaux emoji (il montre « SN » au lieu de 🇸🇳).
// Images : circle-flags (licence MIT), hébergées avec le site dans public/flags.
const emojiToCode = (emoji) => {
  const letters = Array.from(emoji || '')
    .map((c) => c.codePointAt(0) - 0x1f1e6)
    .filter((n) => n >= 0 && n < 26)
    .map((n) => String.fromCharCode(97 + n));
  return letters.length === 2 ? letters.join('') : null;
};

const Flag = ({ emoji, code, size = '1.15em' }) => {
  const iso = code ? code.toLowerCase() : emojiToCode(emoji);
  const [failed, setFailed] = useState(null);
  if (!iso || failed === iso) return <>{emoji || null}</>; // 🌍, 📊… ou image absente
  return (
    <img
      src={`${process.env.PUBLIC_URL || ''}/flags/${iso}.svg`}
      alt="" aria-hidden="true" onError={() => setFailed(iso)}
      style={{ width: size, height: size, display: 'inline-block', verticalAlign: '-0.2em', borderRadius: '50%', flexShrink: 0 }}
    />
  );
};

export default Flag;
