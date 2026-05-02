import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useTranslation } from 'react-i18next';
import { Search, Volume2, Book } from 'lucide-react';

const Dictionary = () => {
  const { t } = useTranslation();
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('');

  const fetchWords = async (searchQuery = '', level = '') => {
    setLoading(true);
    try {
      let query = '?limit=50';
      if (searchQuery) query += `&search=${searchQuery}`;
      if (level) query += `&level=${level}`;
      
      const { data } = await api.get(`/dictionary${query}`);
      setWords(data.words);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWords();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchWords(search, levelFilter);
  };

  return (
    <div className="page-container animate-fade-in" style={{ maxWidth: '900px' }}>
      <h1>{t('dictionary.title')}</h1>
      <p>{t('dictionary.subtitle')}</p>

      <div className="card mb-4" style={{ backgroundColor: 'var(--primary-50)' }}>
        <form onSubmit={handleSearch} className="flex-row gap-4" style={{ flexWrap: 'wrap' }}>
          <div className="input-group" style={{ flex: 2, marginBottom: 0 }}>
            <div style={{ position: 'relative' }}>
              <input 
                type="text" 
                className="input" 
                placeholder={t('dictionary.searchPlaceholder')} 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
              <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            </div>
          </div>
          
          <select 
            className="input" 
            style={{ flex: 1, marginBottom: 0 }}
            value={levelFilter}
            onChange={(e) => {
              setLevelFilter(e.target.value);
              fetchWords(search, e.target.value);
            }}
          >
            <option value="">{t('dictionary.allLevels')}</option>
            <option value="A1">Level A1</option>
            <option value="A2">Level A2</option>
            <option value="B1">Level B1</option>
            <option value="B2">Level B2</option>
            <option value="C1">Level C1</option>
          </select>

          <button type="submit" className="btn btn-primary">{t('dictionary.search')}</button>
        </form>
      </div>

      {loading ? (
        <div className="flex-row justify-center mt-4"><div className="spinner"></div></div>
      ) : words.length === 0 ? (
        <div className="card text-center" style={{ padding: '3rem' }}>
          <Book size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 1rem auto' }} />
          <h3>{t('dictionary.noWords')}</h3>
          <p>{t('dictionary.tryAdjusting')}</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
          {words.map(word => (
            <div key={word._id} className="card" style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              <button className="btn-icon" style={{ backgroundColor: 'var(--primary-100)', color: 'var(--primary-600)', borderRadius: '50%', padding: '1rem' }}>
                <Volume2 size={24} />
              </button>
              <div style={{ flex: 1 }}>
                <div className="flex-row gap-2 mb-2">
                  <h2 style={{ margin: 0 }}>{word.word}</h2>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>{word.phonetic}</span>
                  <span className="badge" style={{ backgroundColor: 'var(--border-color)', marginLeft: '0.5rem' }}>{word.partOfSpeech}</span>
                  {word.level !== 'all' && (
                    <span className={`badge badge-${word.level.toLowerCase()}`}>{word.level}</span>
                  )}
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {word.definitions.map((def, idx) => (
                    <div key={idx}>
                      <p style={{ fontWeight: '500', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{idx + 1}. {def.meaning}</p>
                      {def.examples.map((ex, exIdx) => (
                        <p key={exIdx} style={{ fontStyle: 'italic', margin: 0, paddingLeft: '1rem', borderLeft: '2px solid var(--border-color)' }}>"{ex}"</p>
                      ))}
                    </div>
                  ))}
                </div>

                {(word.synonyms.length > 0 || word.antonyms.length > 0) && (
                  <div className="flex-row gap-4 mt-2" style={{ fontSize: '0.875rem' }}>
                    {word.synonyms.length > 0 && (
                      <div><span style={{ color: 'var(--text-secondary)' }}>{t('dictionary.synonyms')}: </span> {word.synonyms.join(', ')}</div>
                    )}
                    {word.antonyms.length > 0 && (
                      <div><span style={{ color: 'var(--text-secondary)' }}>{t('dictionary.antonyms')}: </span> {word.antonyms.join(', ')}</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dictionary;
