import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Trophy, Flame, Star, ArrowRight, Play, ClipboardList, RefreshCw } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const { data } = await api.get('/progress');
        setProgress(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, []);

  if (loading) return <div className="page-container flex-row justify-center"><div className="spinner"></div></div>;

  const testDone = user?.placementTestCompleted;

  return (
    <div className="page-container animate-fade-in">
      <div className="flex-row justify-between mb-4">
        <div>
          <h1>{t('dashboard.welcome')}, {user?.username}!</h1>
          <p>{t('dashboard.subtitle')}</p>
        </div>
      </div>

      {/* ─── PLACEMENT TEST CARD (always visible) ─── */}
      <div className="card mb-4" style={{
        background: testDone
          ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
          : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)',
        color: 'white',
        border: 'none',
        padding: '2rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{
            backgroundColor: 'rgba(255,255,255,0.2)',
            padding: '1rem',
            borderRadius: '50%',
            flexShrink: 0,
          }}>
            {testDone ? <RefreshCw size={36} /> : <ClipboardList size={36} />}
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <h2 style={{ color: 'white', margin: '0 0 0.5rem 0', fontSize: '1.5rem' }}>
              {testDone ? t('placement.retakeTitle') : t('placement.dashboardTitle')}
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.85)', margin: 0, fontSize: '1rem' }}>
              {testDone
                ? t('placement.retakeDesc', { level: user?.level })
                : t('placement.dashboardDesc')
              }
            </p>
          </div>
          <Link
            to="/placement-test"
            className="btn"
            style={{
              backgroundColor: 'white',
              color: testDone ? '#059669' : '#6366f1',
              fontWeight: '700',
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              borderRadius: 'var(--radius-lg)',
              flexShrink: 0,
            }}
          >
            {testDone ? t('placement.retakeBtn') : t('placement.startBtn')} →
          </Link>
        </div>
      </div>

      {/* ─── STATS CARDS ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card flex-row gap-4" style={{ backgroundColor: 'var(--primary-50)' }}>
          <div style={{ backgroundColor: 'var(--primary-100)', padding: '1rem', borderRadius: '50%', color: 'var(--primary-600)' }}>
            <Star size={32} />
          </div>
          <div>
            <h3 style={{ margin: 0 }}>{progress?.user?.points || 0}</h3>
            <p style={{ margin: 0 }}>{t('dashboard.totalPoints')}</p>
          </div>
        </div>
        
        <div className="card flex-row gap-4" style={{ backgroundColor: 'var(--warning-100)' }}>
          <div style={{ backgroundColor: '#fef08a', padding: '1rem', borderRadius: '50%', color: 'var(--warning-500)' }}>
            <Flame size={32} />
          </div>
          <div>
            <h3 style={{ margin: 0 }}>{progress?.user?.streak || 0}</h3>
            <p style={{ margin: 0 }}>{t('dashboard.currentStreak')}</p>
          </div>
        </div>

        <div className="card flex-row gap-4" style={{ backgroundColor: 'var(--success-100)' }}>
          <div style={{ backgroundColor: '#bbf7d0', padding: '1rem', borderRadius: '50%', color: 'var(--success-600)' }}>
            <Trophy size={32} />
          </div>
          <div>
            <h3 style={{ margin: 0 }}>{progress?.completedCount || 0}</h3>
            <p style={{ margin: 0 }}>{t('dashboard.lessonsCompleted')}</p>
          </div>
        </div>
      </div>

      {/* ─── PROGRESS + NEXT UP ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div>
          <h2>{t('dashboard.yourProgress')}</h2>
          <div className="card mb-4">
            <div className="flex-row justify-between mb-2">
              <span style={{ fontWeight: '600' }}>{t('dashboard.overallCompletion')}</span>
              <span>{progress?.overallProgress}%</span>
            </div>
            <div style={{ width: '100%', backgroundColor: 'var(--border-color)', borderRadius: 'var(--radius-full)', height: '10px', overflow: 'hidden' }}>
              <div style={{ width: `${progress?.overallProgress}%`, backgroundColor: 'var(--primary-500)', height: '100%', transition: 'width 1s' }}></div>
            </div>

            <div className="mt-4" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {progress?.levelProgress?.map(lp => (
                <div key={lp.level}>
                  <div className="flex-row justify-between" style={{ fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    <span>{t('dashboard.level')} {lp.level}</span>
                    <span>{lp.completed} / {lp.total}</span>
                  </div>
                  <div style={{ width: '100%', backgroundColor: 'var(--border-color)', borderRadius: 'var(--radius-full)', height: '6px' }}>
                    <div style={{ width: `${lp.percentage}%`, backgroundColor: 'var(--secondary-500)', height: '100%' }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="flex-row justify-between" style={{ marginBottom: '0.75rem' }}>
            <h2>{t('dashboard.nextUp')}</h2>
            <Link to="/lessons" className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>{t('dashboard.viewAll')} <ArrowRight size={14}/></Link>
          </div>
          
          <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
            <div style={{ backgroundColor: 'var(--primary-100)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto', color: 'var(--primary-600)' }}>
              <Play size={24} fill="currentColor" />
            </div>
            <h3>{t('dashboard.continueTitle')}</h3>
            <p style={{ fontSize: '0.875rem' }}>{t('dashboard.continueDesc')}</p>
            <Link to="/lessons" className="btn btn-primary w-full mt-4">{t('dashboard.browseLessons')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
