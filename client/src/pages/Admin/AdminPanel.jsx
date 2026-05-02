import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LessonForm from './LessonForm';
import WordForm from './WordForm';
import { Plus, Edit2, Trash2, Book, FileText, ChevronRight } from 'lucide-react';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('lessons');
  const [lessons, setLessons] = useState([]);
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [showWordForm, setShowWordForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [lessonsRes, wordsRes] = await Promise.all([
        api.get('/admin/lessons'),
        api.get('/admin/words')
      ]);
      setLessons(lessonsRes.data);
      setWords(wordsRes.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteLesson = async (id) => {
    if (window.confirm('Are you sure you want to delete this lesson?')) {
      try {
        await api.delete(`/admin/lessons/${id}`);
        fetchData();
      } catch (err) {
        alert('Failed to delete lesson');
      }
    }
  };

  const handleDeleteWord = async (id) => {
    if (window.confirm('Are you sure you want to delete this word?')) {
      try {
        await api.delete(`/admin/words/${id}`);
        fetchData();
      } catch (err) {
        alert('Failed to delete word');
      }
    }
  };

  const handleEditLesson = (lesson) => {
    setEditingItem(lesson);
    setShowLessonForm(true);
  };

  const handleEditWord = (word) => {
    setEditingItem(word);
    setShowWordForm(true);
  };

  if (loading) return <div className="page-container flex-row justify-center"><div className="spinner"></div></div>;

  return (
    <div className="page-container animate-fade-in">
      <div className="flex-row justify-between align-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <p className="text-secondary">Manage lessons and vocabulary</p>
        </div>
        <div className="flex-row gap-2">
          {activeTab === 'lessons' ? (
            <button className="btn btn-primary" onClick={() => { setEditingItem(null); setShowLessonForm(true); }}>
              <Plus size={18} /> Add Lesson
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => { setEditingItem(null); setShowWordForm(true); }}>
              <Plus size={18} /> Add Word
            </button>
          )}
        </div>
      </div>

      <div className="card mb-6 p-0" style={{ overflow: 'hidden' }}>
        <div className="flex-row border-b">
          <button 
            className={`px-6 py-3 font-medium transition-all ${activeTab === 'lessons' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50' : 'text-secondary hover:bg-gray-50'}`}
            onClick={() => setActiveTab('lessons')}
          >
            <div className="flex-row gap-2 align-center">
              <FileText size={18} /> Lessons
            </div>
          </button>
          <button 
            className={`px-6 py-3 font-medium transition-all ${activeTab === 'words' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50' : 'text-secondary hover:bg-gray-50'}`}
            onClick={() => setActiveTab('words')}
          >
            <div className="flex-row gap-2 align-center">
              <Book size={18} /> Vocabulary
            </div>
          </button>
        </div>

        <div className="p-4">
          {activeTab === 'lessons' ? (
            <div className="grid gap-4">
              {lessons.length === 0 ? (
                <div className="text-center py-8 text-secondary">No lessons found. Create your first lesson!</div>
              ) : (
                lessons.map(lesson => (
                  <div key={lesson._id} className="card hover-scale flex-row justify-between align-center p-4">
                    <div>
                      <div className="flex-row gap-2 align-center mb-1">
                        <span className={`badge badge-${lesson.level.toLowerCase()}`}>{lesson.level}</span>
                        <h3 className="m-0">{lesson.title.en}</h3>
                      </div>
                      <p className="text-secondary text-sm m-0 line-clamp-1">{lesson.content.en}</p>
                    </div>
                    <div className="flex-row gap-2">
                      <button className="btn-icon text-primary-600" onClick={() => handleEditLesson(lesson)}>
                        <Edit2 size={18} />
                      </button>
                      <button className="btn-icon text-red-500" onClick={() => handleDeleteLesson(lesson._id)}>
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {words.length === 0 ? (
                <div className="text-center py-8 text-secondary">No words found. Build your dictionary!</div>
              ) : (
                words.map(word => (
                  <div key={word._id} className="card hover-scale flex-row justify-between align-center p-4">
                    <div>
                      <h3 className="m-0 text-primary-700">{word.word.en}</h3>
                      <div className="flex-row gap-2 text-sm text-secondary mt-1">
                        <span>RU: {word.word.ru}</span>
                        <span>•</span>
                        <span>KG: {word.word.kg}</span>
                      </div>
                    </div>
                    <div className="flex-row gap-2">
                      <button className="btn-icon text-primary-600" onClick={() => handleEditWord(word)}>
                        <Edit2 size={18} />
                      </button>
                      <button className="btn-icon text-red-500" onClick={() => handleDeleteWord(word._id)}>
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {showLessonForm && (
        <LessonForm 
          onClose={() => setShowLessonForm(false)} 
          onSave={() => { setShowLessonForm(false); fetchData(); }} 
          lesson={editingItem}
          availableWords={words}
        />
      )}

      {showWordForm && (
        <WordForm 
          onClose={() => setShowWordForm(false)} 
          onSave={() => { setShowWordForm(false); fetchData(); }} 
          word={editingItem}
        />
      )}
    </div>
  );
};

export default AdminPanel;
