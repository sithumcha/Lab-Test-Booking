import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeLanguageContext = createContext();

export const ThemeLanguageProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('labflow-theme') || 'light';
  });

  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('labflow-lang') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('labflow-theme', theme);
    const body = document.body;
    if (theme === 'dark') {
      body.classList.add('dark-theme');
      body.classList.remove('light-theme');
    } else {
      body.classList.add('light-theme');
      body.classList.remove('dark-theme');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('labflow-lang', language);
  }, [language]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const changeLanguage = (lang) => {
    if (['en', 'si', 'ta'].includes(lang)) {
      setLanguage(lang);
    }
  };

  return (
    <ThemeLanguageContext.Provider value={{ theme, toggleTheme, language, changeLanguage }}>
      {children}
    </ThemeLanguageContext.Provider>
  );
};

export const useThemeLanguage = () => {
  const context = useContext(ThemeLanguageContext);
  if (!context) {
    throw new Error('useThemeLanguage must be used within a ThemeLanguageProvider');
  }
  return context;
};
