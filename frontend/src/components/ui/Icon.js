import React from 'react';
import icons from '../../data/iconifyIcons.json';

// Icônes du catalogue Iconify (collection Material Design Icons, licence Apache 2.0).
// Copiées dans le site : elles s'affichent même si le service Iconify est en panne.
const Icon = ({ name, size = 18, color = 'currentColor' }) => {
  const icon = icons[name];
  if (!icon) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ color, flexShrink: 0 }}
      dangerouslySetInnerHTML={{ __html: icon.body }} />
  );
};

export default Icon;
