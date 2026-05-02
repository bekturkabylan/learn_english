import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { X, Save, Search } from 'lucide-react';

const LessonForm = ({ onClose, onSave, lesson, availableWords }) => {
  const [formData, setFormData] = useState({
    title: { en: '', ru: '', kg: '' },
    content: { en: '', ru: '', kg: '' },
    description: { en: '', ru: '', kg: '' }, // For backward compatibility
    level: 'A1',
    order: 1,
    vocabulary: []
  });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (lesson) {
      setFormData({
        title: { ...lesson.title },
        content: { ...lesson.content },
        description: { ...lesson.description || lesson.content },
        level: lesson.level,
        order: lesson.order || 1,
        vocabulary: lesson.vocabulary.map(v => typeof v === 'string' ? v : v._id)
      });
    }
  }, [lesson]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Ensure description matches content for compatibility
    const submissionData = {
      ...formData,
      description: formData.content
    };

    try {
      if (lesson) {
        await api.put(`/admin/lessons/${lesson._id}`, submissionData);
      } else {
        await api.post('/admin/lessons', submissionData);
      }
      onSave();
    } catch (err) {
      console.error('Error saving lesson:', err);
      alert('Error saving lesson');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, lang, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: { ...prev[field], [lang]: value }
    }));
  };

  const toggleWord = (wordId) => {
    setFormData(prev => ({
      ...prev,
      vocabulary: prev.vocabulary.includes(wordId)
        ? prev.vocabulary.filter(id => id !== wordId)
        : [...prev.vocabulary, wordId]
    }));
  };

  const filteredWords = availableWords.filter(w => 
    w.word.en.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.word.ru.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.word.kg.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="modal-overlay" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="card animate-scale-in" style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="flex-row justify-between align-center mb-4 border-b pb-4">
          <h2 className="m-0">{lesson ? 'Edit Lesson' : 'Add New Lesson'}</h2>
          <button className="btn-icon" onClick={onClose}><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="form-group">
              <label>Level</label>
              <select 
                value={formData.level} 
                onChange={(e) => setFormData(p => ({...p, level: e.target.value}))}
                className="w-full"
              >
                {['A1', 'A2', 'B1', 'B2', 'C1'].map(lvl => <option key={lvl} value={lvl}>{lvl}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Order (Numerical)</label>
              <input 
                type="number" 
                value={formData.order} 
                onChange={(e) => setFormData(p => ({...p, order: parseInt(e.target.value)}))} 
                required 
              />
            </div>
          </div>

          <div className="mb-6">
            <h4 className="mb-2 text-primary-700">Title</h4>
            <div className="grid gap-4">
              <div className="form-group">
                <label>English Title</label>
                <input type="text" value={formData.title.en} onChange={(e) => handleInputChange('title', 'en', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Russian Title</label>
                <input type="text" value={formData.title.ru} onChange={(e) => handleInputChange('title', 'ru', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Kyrgyz Title</label>
                <input type="text" value={formData.title.kg} onChange={(e) => handleInputChange('title', 'kg', e.target.value)} required />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="mb-2 text-primary-700">Content / Description</h4>
            <div className="grid gap-4">
              <div className="form-group">
                <label>English Content</label>
                <textarea rows="3" value={formData.content.en} onChange={(e) => handleInputChange('content', 'en', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Russian Content</label>
                <textarea rows="3" value={formData.content.ru} onChange={(e) => handleInputChange('content', 'ru', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Kyrgyz Content</label>
                <textarea rows="3" value={formData.content.kg} onChange={(e) => handleInputChange('content', 'kg', e.target.value)} required />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="mb-2 text-primary-700">Vocabulary Selection</h4>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={16} />
              <input 
                type="text" 
                placeholder="Search words..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto', padding: '0.5rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
              {filteredWords.map(word => (
                <label key={word._id} className="flex-row gap-2 align-center p-2 hover:bg-gray-50 rounded cursor-pointer border">
                  <input 
                    type="checkbox" 
                    checked={formData.vocabulary.includes(word._id)} 
                    onChange={() => toggleWord(word._id)}
                  />
                  <span className="text-sm truncate">{word.word.en}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex-row justify-end gap-2 mt-6 pt-4 border-t">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <div className="spinner-sm"></div> : <><Save size={18} /> Save Lesson</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LessonForm;
