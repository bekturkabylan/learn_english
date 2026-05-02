import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Landing = () => {
  const { t } = useTranslation();

  return (
    <div className="page-container text-center animate-fade-in" style={{ maxWidth: '800px', marginTop: '10vh' }}>
      <h1 style={{ fontSize: '3.5rem', color: 'var(--primary-700)' }}>{t('landing.title')}</h1>
      <p style={{ fontSize: '1.25rem', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
        {t('landing.subtitle')}
      </p>
      <div className="flex-row justify-center gap-4">
        <Link to="/register" className="btn btn-primary" style={{ fontSize: '1.1rem', padding: '0.75rem 2rem' }}>
          {t('landing.startFree')}
        </Link>
        <Link to="/login" className="btn btn-outline" style={{ fontSize: '1.1rem', padding: '0.75rem 2rem' }}>
          {t('landing.haveAccount')}
        </Link>
      </div>

      <div className="mt-4" style={{ marginTop: '4rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
        <div className="card">
          <h3 style={{ fontSize: '2rem' }}>📚</h3>
          <h3>{t('landing.structuredTitle')}</h3>
          <p>{t('landing.structuredDesc')}</p>
        </div>
        <div className="card">
          <h3 style={{ fontSize: '2rem' }}>🎮</h3>
          <h3>{t('landing.gamifiedTitle')}</h3>
          <p>{t('landing.gamifiedDesc')}</p>
        </div>
        <div className="card">
          <h3 style={{ fontSize: '2rem' }}>💬</h3>
          <h3>{t('landing.liveTitle')}</h3>
          <p>{t('landing.liveDesc')}</p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
