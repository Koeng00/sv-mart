import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, User, ArrowRight, Store } from 'lucide-react';
import {
  setStaffSession, getStaffSession,
  saveUserPreferences, getUserPreferences
} from '../utils/cookieHelper';
import './Login.css';
import loginBg from '../assets/login-bg.jpg';
import khFlag from '../assets/kh-flag.png';
import enFlag from '../assets/en-flag.png';

function Login() {
  const navigate = useNavigate();
  const savedPrefs = getUserPreferences();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(savedPrefs.darkMode);
  const [language, setLanguage] = useState(savedPrefs.lang);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const translations = {
    en: {
      brandSub: "POS & Mart Management System",
      title: "Sign in to Workspace",
      subtitle: "Use admin / 123456 or cashier / 123456",
      username: "Username or Staff ID",
      usernamePlaceholder: "e.g. admin or cashier",
      password: "Password",
      passwordPlaceholder: "Enter your password",
      loginBtn: "Sign In",
      forgotPass: "Forgot password?",
      rememberMe: "Keep me signed in (Cookie)",
      guestStoreLink: "Open Public Customer Store →",
      footerNote: "Authorized SV Mart personnel only",
      error: "Incorrect username or password. Please try again."
    },
    kh: {
      brandSub: "ប្រព័ន្ធគ្រប់គ្រងការលក់ និងស្តុកទំនិញ",
      title: "ចូលទៅកាន់ប្រព័ន្ធការងារ",
      subtitle: "ប្រើ admin / 123456 ឬ cashier / 123456",
      username: "ឈ្មោះគណនី ឬលេខសម្គាល់បុគ្គលិក",
      usernamePlaceholder: "ឧទាហរណ៍៖ admin ឬ cashier",
      password: "ពាក្យសម្ងាត់",
      passwordPlaceholder: "បញ្ចូលពាក្យសម្ងាត់របស់អ្នក",
      loginBtn: "ចូលប្រើប្រាស់",
      forgotPass: "ភ្លេចពាក្យសម្ងាត់?",
      rememberMe: "រក្សាការចូលប្រើប្រាស់ (Cookie)",
      guestStoreLink: "បើកមើលហាងអនឡាញ Customer →",
      footerNote: "សម្រាប់តែបុគ្គលិក SV Mart ដែលមានសិទ្ធិប៉ុណ្ណោះ",
      error: "ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ សូមព្យាយាមម្តងទៀត!"
    }
  };

  const t = translations[language];

  useEffect(() => {
    const activeStaff = getStaffSession();
    if (activeStaff) {
      if (activeStaff.role === 'ADMIN') navigate('/admin');
      if (activeStaff.role === 'CASHIER') navigate('/pos');
    }
  }, [navigate]);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', isDarkMode);
    saveUserPreferences({ darkMode: isDarkMode, lang: language });
  }, [isDarkMode, language]);

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      if (username === 'admin' && password === '123456') {
        setStaffSession(
          { username: 'admin', name: 'Central Admin', role: 'ADMIN', branch: 'Phnom Penh (HQ)' },
          rememberMe
        );
        navigate('/admin');
      } else if (username === 'cashier' && password === '123456') {
        setStaffSession(
          { username: 'cashier', name: 'Sokha Lim', role: 'CASHIER', branch: 'Phnom Penh (HQ)' },
          rememberMe
        );
        navigate('/pos');
      } else {
        setErrorMsg(t.error);
      }
    }, 600);
  };

  return (
    <div className={`login-page ${isDarkMode ? 'dark' : 'light'}`} data-lang={language}>
      <div className="bg-layer">
        <img src={loginBg} alt="SV Mart Background" className="bg-photo" />
        <div className="bg-tint"></div>
        <div className="orange-glow"></div>
      </div>

      <div className="floating-controls">
        <button
          type="button"
          className="ctrl-pill"
          onClick={() => setLanguage(language === 'en' ? 'kh' : 'en')}
        >
          <img src={language === 'en' ? khFlag : enFlag} alt="Flag" className="flag-dot" />
          <span>{language === 'en' ? 'ភាសាខ្មែរ' : 'English'}</span>
        </button>

        <button
          type="button"
          className="ctrl-circle"
          onClick={() => setIsDarkMode(!isDarkMode)}
          title="Switch Theme"
        >
          {isDarkMode ? '☀️' : '🌙'}
        </button>
      </div>

      <div className="glass-box">
        <div className="brand-header">
          <div className="brand-badge">
            <Store size={22} />
          </div>
          <h1>SV <span>MART</span></h1>
          <p className="brand-sub">{t.brandSub}</p>
        </div>

        <div className="box-title">
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>

        {errorMsg && <div className="error-msg">{errorMsg}</div>}

        <form onSubmit={handleLogin}>
          <div className="input-wrap">
            <label htmlFor="username">{t.username}</label>
            <div className="field-box">
              <User size={18} className="icon-left" />
              <input
                id="username"
                type="text"
                placeholder={t.usernamePlaceholder}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-wrap">
            <div className="label-split">
              <label htmlFor="password">{t.password}</label>
              <a href="#forgot" className="forgot-text">{t.forgotPass}</a>
            </div>
            <div className="field-box">
              <Lock size={18} className="icon-left" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={t.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="eye-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <label className="remember-check">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>{t.rememberMe}</span>
          </label>

          <button type="submit" className="btn-submit" disabled={isLoading}>
            {isLoading ? (
              <span className="spin-ring"></span>
            ) : (
              <>
                <span>{t.loginBtn}</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="guest-jump-wrap">
          <button
            type="button"
            className="guest-jump-btn"
            onClick={() => navigate('/customer')}
          >
            {t.guestStoreLink}
          </button>
        </div>

        <div className="box-footer">{t.footerNote}</div>
      </div>
    </div>
  );
}

export default Login;