import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { X, Save } from 'lucide-react';

const WordForm = ({ onClose, onSave, word }) => {
  const [formData, setFormData] = useState({
    word: { en: '', ru: '', kg: '' },
    example: { en: '', ru: '', kg: '' }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (word) {
      setFormData({
        word: { ...word.word },
        example: { ...word.example }
      });
    }
  }, [word]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (word) {
        await api.put(`/admin/words/${word._id}`, formData);
      } else {
        await api.post('/admin/words', formData);
      }
      onSave();
    } catch (err) {
      console.error('Error saving word:', err);
      alert('Error saving word');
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

  return (
    <div className="modal-overlay" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="card animate-scale-in" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="flex-row justify-between align-center mb-4 border-b pb-4">
          <h2 className="m-0">{word ? 'Edit Word' : 'Add New Word'}</h2>
          <button className="btn-icon" onClick={onClose}><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <h4 className="mb-2 text-primary-700">Word</h4>
            <div className="grid gap-4">
              <div className="form-group">
                <label>English</label>
                <input 
                  type="text" 
                  value={formData.word.en} 
                  onChange={(e) => handleInputChange('word', 'en', e.target.value)} 
                  required 
                  placeholder="e.g. Apple"
                />
              </div>
              <div className="form-group">
                <label>Russian</label>
                <input 
                  type="text" 
                  value={formData.word.ru} 
                  onChange={(e) => handleInputChange('word', 'ru', e.target.value)} 
                  required 
                  placeholder="e.g. Яблоко"
                />
              </div>
              <div className="form-group">
                <label>Kyrgyz</label>
                <input 
                  type="text" 
                  value={formData.word.kg} 
                  onChange={(e) => handleInputChange('word', 'kg', e.target.value)} 
                  required 
                  placeholder="e.g. Алма"
                />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="mb-2 text-primary-700">Example Sentence</h4>
            <div className="grid gap-4">
              <div className="form-group">
                <label>English</label>
                <input 
                  type="text" 
                  value={formData.example.en} 
                  onChange={(e) => handleInputChange('example', 'en', e.target.value)} 
                  placeholder="e.g. I eat an apple every day."
                />
              </div>
              <div className="form-group">
                <label>Russian</label>
                <input 
                  type="text" 
                  value={formData.example.ru} 
                  onChange={(e) => handleInputChange('example', 'ru', e.target.value)} 
                  placeholder="e.g. Я ем яблоко каждый день."
                />
              </div>
              <div className="form-group">
                <label>Kyrgyz</label>
                <input 
                  type="text" 
                  value={formData.example.kg} 
                  onChange={(e) => handleInputChange('example', 'kg', e.target.value)} 
                  placeholder="e.g. Мен күн сайын алма жейм."
                />
              </div>
            </div>
          </div>

          <div className="flex-row justify-end gap-2 mt-6 pt-4 border-t">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <div className="spinner-sm"></div> : <><Save size={18} /> Save Word</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WordForm;
