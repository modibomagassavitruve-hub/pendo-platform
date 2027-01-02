import React, { useState, useEffect } from 'react';
import { X, TestTube, MessageCircle, Rocket, Gift, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const BetaBanner = ({ onFeedbackClick }) => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(() => {
    return localStorage.getItem('betaBannerDismissed') !== 'true';
  });
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setTimeout(() => setIsAnimated(true), 100);
    }
  }, [isVisible]);

  const handleDismiss = () => {
    setIsAnimated(false);
    setTimeout(() => {
      setIsVisible(false);
      localStorage.setItem('betaBannerDismissed', 'true');
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.5s ease-out',
        opacity: isAnimated ? 1 : 0,
        transform: isAnimated ? 'translateY(0)' : 'translateY(-100%)',
      }}
    >
      {/* Design 2027 : bandeau crème sobre, filet fin, couleur seulement en accent */}
      <div style={{ position: 'absolute', inset: 0, background: '#F4EADB', borderBottom: '1px solid rgba(26,20,16,0.1)' }} />

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0.6rem 1rem', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          {/* Left */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Beta badge */}
            <div style={{ position: 'relative' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                background: 'transparent',
                borderRadius: '999px',
                padding: '0.3rem 0.85rem',
                border: '1px solid rgba(176,63,16,0.5)',
                backdropFilter: 'blur(8px)',
              }}>
                <TestTube style={{ width: '14px', height: '14px', color: '#B03F10' }} />
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.75rem', color: '#B03F10', letterSpacing: '0.05em' }}>
                  {t('banner.beta')}
                </span>
              </div>
            </div>

            {/* Message */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Rocket style={{ width: '18px', height: '18px', color: '#B03F10' }} className="hidden sm:block" />
              <p style={{ fontFamily: 'var(--font-body)', fontWeight: 500, color: 'var(--ink)', margin: 0 }}>
                <strong>{t('banner.welcome')}</strong>
                <span style={{ opacity: 0.85, marginLeft: '0.5rem' }} className="hidden lg:inline">
                  {t('banner.freeAccess')}
                </span>
              </p>
            </div>

            {/* Early adopter badge */}
            <div
              style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                padding: '0.3rem 0.75rem',
                background: 'transparent',
                border: '1px solid rgba(26,20,16,0.15)',
                borderRadius: '8px',
              }}
              className="hidden xl:flex"
            >
              <Gift style={{ width: '14px', height: '14px', color: '#1E4D3A' }} />
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: '#1E4D3A', fontWeight: 500 }}>
                {t('banner.earlyAdopter')}
              </span>
            </div>
          </div>

          {/* Right */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={onFeedbackClick}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.55rem 1.1rem',
                background: 'var(--ink)',
                color: 'var(--cream)',
                border: 'none',
                borderRadius: '10px',
                fontFamily: 'var(--font-body)',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                transition: 'all 0.25s',
                boxShadow: '0 2px 12px rgba(26,20,16,0.15)',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(26,20,16,0.2)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(26,20,16,0.15)'; }}
            >
              <MessageCircle style={{ width: '15px', height: '15px' }} />
              <span>{t('banner.giveFeedback')}</span>
              <ChevronRight style={{ width: '14px', height: '14px' }} />
            </button>

            <button
              onClick={handleDismiss}
              aria-label={t('common.close')}
              style={{
                padding: '0.5rem',
                borderRadius: '10px',
                border: '1px solid transparent',
                background: 'rgba(255,255,255,0)',
                color: 'rgba(26,20,16,0.55)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(26,20,16,0.05)'; e.currentTarget.style.color = 'var(--ink)'; e.currentTarget.style.borderColor = 'rgba(26,20,16,0.15)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0)'; e.currentTarget.style.color = 'rgba(26,20,16,0.55)'; e.currentTarget.style.borderColor = 'transparent'; }}
            >
              <X style={{ width: '18px', height: '18px' }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BetaBanner;
