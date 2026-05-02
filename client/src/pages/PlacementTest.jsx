import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Award, ArrowRight, CheckCircle } from 'lucide-react';

const levelDescriptions = {
  en: {
    A1: 'Beginner — You are just starting. We will teach you the basics!',
    A2: 'Elementary — You know some English. Let\'s build on that!',
    B1: 'Intermediate — You can handle everyday conversations. Great job!',
    B2: 'Upper Intermediate — You\'re very confident. Time for advanced topics!',
    C1: 'Advanced — Excellent! You have a strong command of English.',
  },
  ru: {
    A1: 'Начинающий — Вы только начинаете. Мы научим вас основам!',
    A2: 'Элементарный — Вы знаете некоторые основы. Давайте продолжим!',
    B1: 'Средний — Вы справляетесь с повседневными разговорами. Отлично!',
    B2: 'Выше среднего — Вы очень уверены. Пора для продвинутых тем!',
    C1: 'Продвинутый — Отлично! У вас сильное владение английским.',
  },
  kg: {
    A1: 'Башталгыч — Сиз жаңы баштап жатасыз. Биз негиздерди үйрөтөбүз!',
    A2: 'Элементардык — Сиз бир аз англисче билесиз. Улантабыз!',
    B1: 'Орточо — Сиз күнүмдүк сүйлөшүүлөрдү аткара аласыз. Жакшы!',
    B2: 'Ортодон жогору — Сиз абдан ишенимдүүсүз. Татаал темаларга өтөбүз!',
    C1: 'Өнүккөн — Эң сонун! Сиздин англис тилиңиз абдан жакшы.',
  },
};

const PlacementTest = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const { t, i18n } = useTranslation();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const { data } = await api.get('/placement-test/questions');
        setQuestions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  const getLocalizedText = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    const lang = i18n.language.split('-')[0];
    return obj[lang] || obj.en || '';
  };

  const handleSelect = (option) => {
    setSelectedOption(option);
    setAnswers({ ...answers, [questions[currentIndex].id]: option });
  };

  const handleNext = () => {
    if (!selectedOption) return;

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(answers[questions[currentIndex + 1]?.id] || null);
    } else {
      submitTest();
    }
  };

  const submitTest = async () => {
    setSubmitting(true);
    const formattedAnswers = Object.entries(answers).map(([id, userAnswer]) => ({
      id: Number(id),
      userAnswer,
    }));

    try {
      const { data } = await api.post('/placement-test/submit', { answers: formattedAnswers });
      setResult(data);
      if (data.user) setUser(data.user);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-container flex-row justify-center"><div className="spinner"></div></div>;

  // ─── RESULT SCREEN ────────────────────────────────────────────────────────
  if (result) {
    const lang = i18n.language.split('-')[0];
    const descs = levelDescriptions[lang] || levelDescriptions.en;

    return (
      <div className="page-container animate-fade-in" style={{ maxWidth: '550px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '3rem 2rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, #6366f1, #a855f7)',
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem auto',
            color: 'white',
          }}>
            <Award size={48} />
          </div>

          <h1 style={{ color: 'var(--primary-700)', marginBottom: '0.25rem', fontSize: '2.5rem' }}>
            {result.level}
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            {t('placement.yourLevel')}
          </p>

          <p style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '2rem', lineHeight: '1.6' }}>
            {descs[result.level]}
          </p>

          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '3rem',
            marginBottom: '2rem',
            backgroundColor: 'var(--bg-main)',
            padding: '1.5rem',
            borderRadius: 'var(--radius-lg)',
          }}>
            <div>
              <h2 style={{ margin: 0, color: 'var(--success-600)', fontSize: '2rem' }}>{result.score}</h2>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t('placement.correct')}</p>
            </div>
            <div style={{ width: '1px', backgroundColor: 'var(--border-color)' }}></div>
            <div>
              <h2 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '2rem' }}>{result.total}</h2>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t('placement.total')}</p>
            </div>
          </div>

          <button
            className="btn btn-primary"
            style={{ padding: '1rem 3rem', fontSize: '1.1rem', width: '100%' }}
            onClick={() => navigate('/dashboard')}
          >
            {t('placement.startLearning')} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  // ─── QUESTION SCREEN ──────────────────────────────────────────────────────
  const currentQ = questions[currentIndex];
  const progress = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className="page-container animate-fade-in" style={{ maxWidth: '650px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ marginBottom: '0.25rem' }}>{t('placement.title')}</h1>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{t('placement.subtitle')}</p>
      </div>

      {/* Progress Bar */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: '1rem 1.5rem',
        marginBottom: '1.5rem',
      }}>
        <div className="flex-row justify-between" style={{ marginBottom: '0.5rem' }}>
          <span style={{ fontWeight: '600', color: 'var(--primary-600)', fontSize: '0.95rem' }}>
            {t('exercise.question')} {currentIndex + 1} {t('exercise.of')} {questions.length}
          </span>
          <span style={{ fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{progress}%</span>
        </div>
        <div style={{ width: '100%', backgroundColor: 'var(--border-color)', borderRadius: 'var(--radius-full)', height: '10px', overflow: 'hidden' }}>
          <div style={{
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #6366f1, #a855f7)',
            height: '100%',
            transition: 'width 0.4s ease',
            borderRadius: 'var(--radius-full)',
          }}></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="card" style={{ padding: '2rem' }}>
        <h2 style={{ marginBottom: '2rem', textAlign: 'center', lineHeight: '1.6', fontSize: '1.4rem' }}>
          {getLocalizedText(currentQ.question)}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {currentQ.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(opt)}
              style={{
                padding: '1rem',
                fontSize: '1.05rem',
                justifyContent: 'center',
                textAlign: 'center',
                borderRadius: 'var(--radius-lg)',
                border: selectedOption === opt ? '2px solid var(--primary-600)' : '2px solid var(--border-color)',
                backgroundColor: selectedOption === opt ? 'var(--primary-50)' : 'var(--bg-card)',
                color: selectedOption === opt ? 'var(--primary-700)' : 'var(--text-primary)',
                fontWeight: selectedOption === opt ? '700' : '500',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              {selectedOption === opt && <CheckCircle size={18} />}
              {opt}
            </button>
          ))}
        </div>

        <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            className="btn btn-primary"
            onClick={handleNext}
            disabled={!selectedOption || submitting}
            style={{ padding: '0.75rem 2.5rem', fontSize: '1.05rem' }}
          >
            {submitting
              ? <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
              : (currentIndex === questions.length - 1 ? t('placement.finish') : t('exercise.next'))
            }
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlacementTest;
