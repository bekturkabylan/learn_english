import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useTranslation } from 'react-i18next';
import { CheckCircle, XCircle } from 'lucide-react';

const Exercise = () => {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [exercises, setExercises] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [startTime, setStartTime] = useState(Date.now());

  useEffect(() => {
    const fetchExercises = async () => {
      try {
        const { data } = await api.get(`/exercises/lesson/${lessonId}`);
        setExercises(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchExercises();
  }, [lessonId]);

  const getLocalizedText = (obj) => {
    if (!obj) return '';
    const lang = i18n.language.split('-')[0];
    return obj[lang] || obj.en || '';
  };

  const handleAnswerSelect = (answer) => {
    setAnswers({ ...answers, [exercises[currentIndex]._id]: answer });
  };

  const handleNext = () => {
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      submitAll();
    }
  };

  const submitAll = async () => {
    setSubmitting(true);
    const timeSpentSeconds = Math.floor((Date.now() - startTime) / 1000);
    const formattedAnswers = Object.entries(answers).map(([exerciseId, userAnswer]) => ({
      exerciseId,
      userAnswer,
    }));

    try {
      const { data } = await api.post('/exercises/submit', {
        lessonId,
        answers: formattedAnswers,
        timeSpentSeconds,
      });
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-container flex-row justify-center"><div className="spinner"></div></div>;
  if (!exercises.length) return <div className="page-container">No exercises available for this lesson.</div>;

  if (result) {
    return (
      <div className="page-container animate-fade-in" style={{ maxWidth: '600px', textAlign: 'center' }}>
        <div className="card">
          <h1 style={{ color: result.score >= 70 ? 'var(--success-600)' : 'var(--warning-500)' }}>
            {t('exercise.score')}: {result.score}%
          </h1>
          <p style={{ fontSize: '1.25rem' }}>{t('exercise.earnedPoints', { points: result.earnedPoints })}</p>
          
          {result.badges && result.badges.length > 0 && (
            <div className="mt-4 p-4" style={{ backgroundColor: 'var(--warning-100)', borderRadius: 'var(--radius-md)' }}>
              <h3>🎉 {t('exercise.newBadges')}</h3>
              <div className="flex-row justify-center gap-4 mt-2">
                {result.badges.map(b => (
                  <div key={b.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: '2rem' }}>{b.icon}</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>{b.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4" style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button className="btn btn-outline" onClick={() => navigate('/dashboard')}>{t('exercise.goDashboard')}</button>
            <button className="btn btn-primary" onClick={() => navigate('/lessons')}>{t('exercise.moreLessons')}</button>
          </div>
        </div>
      </div>
    );
  }

  const currentEx = exercises[currentIndex];
  const progress = Math.round((currentIndex / exercises.length) * 100);
  const currentAnswer = answers[currentEx._id] || '';

  return (
    <div className="page-container animate-fade-in" style={{ maxWidth: '800px' }}>
      <div className="flex-row justify-between mb-2">
        <span style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>{t('exercise.question')} {currentIndex + 1} {t('exercise.of')} {exercises.length}</span>
        <span style={{ fontWeight: '600', color: 'var(--primary-600)' }}>{progress}%</span>
      </div>
      <div style={{ width: '100%', backgroundColor: 'var(--border-color)', borderRadius: 'var(--radius-full)', height: '8px', marginBottom: '2rem' }}>
        <div style={{ width: `${progress}%`, backgroundColor: 'var(--primary-500)', height: '100%', transition: 'width 0.3s' }}></div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>{getLocalizedText(currentEx.question)}</h2>

        {currentEx.type === 'multiple-choice' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
            {currentEx.options.map((opt, idx) => (
              <button
                key={idx}
                className={`btn ${currentAnswer === opt ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '1rem', fontSize: '1.1rem', justifyContent: 'flex-start' }}
                onClick={() => handleAnswerSelect(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {currentEx.type === 'fill-blank' && (
          <div className="flex-row justify-center">
            <input 
              type="text" 
              className="input" 
              style={{ fontSize: '1.25rem', textAlign: 'center', maxWidth: '300px' }}
              placeholder={t('exercise.typeAnswer')}
              value={currentAnswer}
              onChange={(e) => handleAnswerSelect(e.target.value)}
              onKeyDown={(e) => { if(e.key === 'Enter') handleNext(); }}
            />
          </div>
        )}

        {currentEx.type === 'flashcard' && (
          <div className="flex-row justify-center">
             <input 
              type="text" 
              className="input" 
              style={{ fontSize: '1.25rem', textAlign: 'center', maxWidth: '300px' }}
              placeholder={t('exercise.translate')}
              value={currentAnswer}
              onChange={(e) => handleAnswerSelect(e.target.value)}
              onKeyDown={(e) => { if(e.key === 'Enter') handleNext(); }}
            />
          </div>
        )}

        <div className="flex-row justify-end mt-4 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
          <button 
            className="btn btn-primary" 
            onClick={handleNext}
            disabled={!currentAnswer || submitting}
            style={{ padding: '0.75rem 2rem', fontSize: '1.1rem' }}
          >
            {submitting ? <div className="spinner"></div> : (currentIndex === exercises.length - 1 ? t('exercise.submit') : t('exercise.next'))}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Exercise;
