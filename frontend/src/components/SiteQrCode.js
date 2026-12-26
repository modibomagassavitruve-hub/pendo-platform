import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from './ui/Icon';
import { qrCodeUrl } from '../utils/imageApis';

// QR code pour ouvrir PENDO sur un téléphone. L'image n'est demandée qu'au clic.
const SiteQrCode = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const url = window.location.origin;
  const toggle = () => { setOpen(!open); setFailed(false); };
  return (
    <div style={{ marginTop: '1rem' }}>
      <button onClick={toggle} aria-expanded={open}
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.5rem 0.85rem', borderRadius: '8px', background: 'var(--cream-glow)', border: '1.5px solid rgba(26,20,16,0.1)', color: 'var(--ink-soft)', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
        <Icon name="qr" size={16} /> {t('qr.open', 'Ouvrir sur mon téléphone')}
      </button>
      {open && !failed && (
        <img src={qrCodeUrl(url)} alt={t('qr.alt', 'QR code vers {{url}}', { url })} width="148" height="148" onError={() => setFailed(true)}
          style={{ display: 'block', marginTop: '0.75rem', borderRadius: '10px', border: '1.5px solid rgba(26,20,16,0.1)', background: 'var(--cream-glow)' }} />
      )}
      {open && failed && <p style={{ margin: '0.6rem 0 0', fontSize: '0.8rem', color: 'var(--ink-mute)' }}>{t('qr.error', 'QR code indisponible pour le moment.')}</p>}
    </div>
  );
};

export default SiteQrCode;
