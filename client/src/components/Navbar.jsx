import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Home, MessageCircle, Library, LogOut, Globe, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  const navLinks = [
    { name: t('nav.dashboard'), path: '/dashboard', icon: <Home size={18} /> },
    { name: t('nav.lessons'), path: '/lessons', icon: <BookOpen size={18} /> },
    { name: t('nav.chat'), path: '/chat', icon: <MessageCircle size={18} /> },
    { name: t('nav.dictionary'), path: '/dictionary', icon: <Library size={18} /> },
  ];

  if (user && user.role === 'admin') {
    navLinks.push({ name: 'Admin', path: '/admin', icon: <Shield size={18} /> });
  }

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="brand-logo">🌍</span>
        <span className="brand-text">EngMaster</span>
      </div>
      
      <div className="nav-links">
        {navLinks.map((link) => (
          <Link 
            key={link.path} 
            to={link.path} 
            className={`nav-link ${location.pathname.startsWith(link.path) ? 'active' : ''}`}
          >
            {link.icon}
            <span>{link.name}</span>
          </Link>
        ))}
      </div>

      <div className="nav-user">
        <div className="lang-switcher" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginRight: '1rem', backgroundColor: 'var(--primary-50)', padding: '0.25rem', borderRadius: 'var(--radius-md)' }}>
          <Globe size={16} style={{ color: 'var(--primary-600)', marginLeft: '0.25rem' }} />
          <button className={`btn-lang ${i18n.language.startsWith('en') ? 'active' : ''}`} onClick={() => changeLanguage('en')}>EN</button>
          <span style={{ color: 'var(--border-color)' }}>|</span>
          <button className={`btn-lang ${i18n.language.startsWith('ru') ? 'active' : ''}`} onClick={() => changeLanguage('ru')}>RU</button>
          <span style={{ color: 'var(--border-color)' }}>|</span>
          <button className={`btn-lang ${i18n.language.startsWith('kg') ? 'active' : ''}`} onClick={() => changeLanguage('kg')}>KG</button>
        </div>

        {user && (
          <>
            <div className="user-info">
              <span className="username">{user.username}</span>
              <span className={`badge badge-${user.level.toLowerCase()}`}>{user.level}</span>
            </div>
            <button className="btn-icon" onClick={handleLogout} title={t('nav.logout')}>
              <LogOut size={18} />
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
