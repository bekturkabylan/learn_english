import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useTranslation } from 'react-i18next';
import { Volume2, Play } from 'lucide-react';

const LessonDetail = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const { data } = await api.get(`/lessons/${id}`);
        setLesson(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLesson();
  }, [id]);

  const getLocalizedText = (obj) => {
    if (!obj) return '';
    const lang = i18n.language.split('-')[0];
    return obj[lang] || obj.en || '';
  };

  const getLocalizedArray = (obj) => {
    if (!obj) return [];
    if (Array.isArray(obj)) return obj; // Old format fallback
    const lang = i18n.language.split('-')[0];
    return obj[lang] || obj.en || [];
  };

  if (loading) return <div className="page-container flex-row justify-center"><div className="spinner"></div></div>;
  if (!lesson) return <div className="page-container">Lesson not found</div>;

  return (
    <div className="page-container animate-fade-in" style={{ maxWidth: '800px' }}>
      <div className="mb-4">
        <span className={`badge badge-${lesson.level.toLowerCase()}`}>{lesson.level}</span>
        <h1 style={{ marginTop: '0.5rem', marginBottom: '0.5rem' }}>{getLocalizedText(lesson.title)}</h1>
        <p>{getLocalizedText(lesson.description)}</p>
      </div>

      <div className="card mb-4" style={{ backgroundColor: 'var(--primary-50)', borderColor: 'var(--primary-100)' }}>
        <div className="flex-row justify-between">
          <div>
            <h3>{t('lessonDetail.readyTitle')}</h3>
            <p style={{ margin: 0 }}>{t('lessonDetail.readyDesc', { points: lesson.totalPoints })}</p>
          </div>
          <Link to={`/exercise/${lesson._id}`} className="btn btn-primary">
            <Play size={18} fill="currentColor" /> {t('lessonDetail.startExercises')}
          </Link>
        </div>
      </div>

      <div className="mb-4">
        <h2>{t('lessonDetail.vocabulary')}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {lesson.vocabulary.map((vocab, index) => (
            <div key={index} className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <button className="btn-icon" style={{ backgroundColor: 'var(--primary-100)', color: 'var(--primary-600)', borderRadius: '50%', padding: '0.75rem' }}>
                <Volume2 size={20} />
              </button>
              <div>
                <div className="flex-row gap-2">
                  <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{vocab.word}</h3>
                  <span style={{ color: 'var(--text-secondary)' }}>{vocab.phonetic}</span>
                  <span className="badge" style={{ backgroundColor: 'var(--border-color)' }}>{vocab.partOfSpeech}</span>
                </div>
                <p style={{ color: 'var(--primary-700)', fontWeight: '500', margin: '0.25rem 0' }}>{getLocalizedText(vocab.translation)}</p>
                {vocab.example && <p style={{ margin: 0, fontStyle: 'italic', fontSize: '0.875rem' }}>"{vocab.example}"</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {lesson.grammar && getLocalizedText(lesson.grammar.title) && (
        <div className="mb-4">
          <h2>{t('lessonDetail.grammar')}: {getLocalizedText(lesson.grammar.title)}</h2>
          <div className="card">
            <p>{getLocalizedText(lesson.grammar.explanation)}</p>
            
            <h4 style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>Rules / Правила</h4>
            <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem', marginBottom: '1rem' }}>
              {getLocalizedArray(lesson.grammar.rules).map((rule, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{rule}</li>
              ))}
            </ul>

            <h4 style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>Examples / Примеры</h4>
            <div style={{ backgroundColor: 'var(--bg-main)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              {lesson.grammar.examples.map((ex, idx) => (
                <div key={idx} style={{ padding: '0.5rem 0', borderBottom: idx !== lesson.grammar.examples.length -1 ? '1px solid var(--border-color)' : 'none' }}>
                  {ex}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LessonDetail;
