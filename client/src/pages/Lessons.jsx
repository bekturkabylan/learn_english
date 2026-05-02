import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useTranslation } from 'react-i18next';
import { Clock, Star } from 'lucide-react';

const Lessons = () => {
  const { t, i18n } = useTranslation();
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('');
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1'];

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const query = activeFilter ? `?level=${activeFilter}` : '';
        const { data } = await api.get(`/lessons${query}`);
        setLessons(data.lessons);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLessons();
  }, [activeFilter]);

  const getLocalizedText = (obj) => {
    if (!obj) return '';
    const lang = i18n.language.split('-')[0];
    return obj[lang] || obj.en || '';
  };

  return (
    <div className="page-container animate-fade-in">
      <h1>{t('lessons.title')}</h1>
      <p>{t('lessons.subtitle')}</p>

      <div className="flex-row gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
        <button 
          className={`btn ${activeFilter === '' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveFilter('')}
        >
          {t('lessons.allLevels')}
        </button>
        {levels.map(lvl => (
          <button 
            key={lvl}
            className={`btn ${activeFilter === lvl ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveFilter(lvl)}
          >
            {t('dashboard.level')} {lvl}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex-row justify-center mt-4"><div className="spinner"></div></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {lessons.map(lesson => (
            <Link to={`/lessons/${lesson._id}`} key={lesson._id} className="card" style={{ display: 'flex', flexDirection: 'column', color: 'inherit' }}>
              <div className="flex-row justify-between mb-2">
                <span className={`badge badge-${lesson.level.toLowerCase()}`}>{lesson.level}</span>
                <span className="flex-row gap-2" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <Clock size={14} /> {lesson.estimatedMinutes}m
                </span>
              </div>
              <h3 style={{ margin: '0.5rem 0' }}>{getLocalizedText(lesson.title)}</h3>
              <p style={{ flex: 1, fontSize: '0.875rem' }}>{getLocalizedText(lesson.description)}</p>
              
              <div className="flex-row justify-between" style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <span className="flex-row gap-2" style={{ fontSize: '0.875rem', color: 'var(--warning-500)', fontWeight: '600' }}>
                  <Star size={16} fill="currentColor" /> {lesson.totalPoints} pts
                </span>
                <span style={{ fontSize: '0.875rem', color: 'var(--primary-600)', fontWeight: '500' }}>
                  {t('lessons.startLesson')} →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Lessons;
