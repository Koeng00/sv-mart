import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, User, ArrowRight, Store } from 'lucide-react';
import './Login.css';
import loginBg from '../assets/login-bg.jpg';
import khFlag from '../assets/kh-flag.png';
import enFlag from '../assets/en-flag.png';

function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true); // លំនាំដើមពណ៌ខ្មៅទំនើប
  const [language, setLanguage] = useState('en');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const translations = {
    en: {
      brandSub: "POS & Mart Management System",
      title: "Sign in to Workspace",
      subtitle: "Enter your staff credentials to continue",
      username: "Username or Staff ID",
      usernamePlaceholder: "e.g. admin or CSH-01",
      password: "Password",
      passwordPlaceholder: "Enter your password",
      loginBtn: "Sign In",
      forgotPass: "Forgot password?",
      rememberMe: "Remember me",
      footerNote: "Authorized SV Mart personnel only",
      error: "Incorrect username or password. Please try again."
    },
    kh: {
      brandSub: "ប្រព័ន្ធគ្រប់គ្រងការលក់ និងស្តុកទំនិញ",
      title: "ចូលទៅកាន់ប្រព័ន្ធការងារ",
      subtitle: "សូមបញ្ចូលគណនីបុគ្គលិករបស់អ្នក ដើម្បីបន្ត",
      username: "ឈ្មោះគណនី ឬលេខសម្គាល់បុគ្គលិក",
      usernamePlaceholder: "ឧទាហរណ៍៖ admin ឬ CSH-01",
      password: "ពាក្យសម្ងាត់",
      passwordPlaceholder: "បញ្ចូលពាក្យសម្ងាត់របស់អ្នក",
      loginBtn: "ចូលប្រើប្រាស់",
      forgotPass: "ភ្លេចពាក្យសម្ងាត់?",
      rememberMe: "ចងចាំការចូលប្រើ",
      footerNote: "សម្រាប់តែបុគ្គលិក SV Mart ដែលមានសិទ្ធិប៉ុណ្ណោះ",
      error: "ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ សូមព្យាយាមម្តងទៀត!"
    }
  };

  const t = translations[language];

  useEffect(() => {
    document.body.classList.toggle('dark-mode', isDarkMode);
  }, [isDarkMode]);

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      if (username === 'admin' && password === '123456') {
        navigate('/admin');
      } else {
        setErrorMsg(t.error);
      }
    }, 700);
  };

  return (
    <div className={`login-page ${isDarkMode ? 'dark' : 'light'}`} data-lang={language}>
      {/* រូបភាពផ្ទៃខាងក្រោយព្រាលៗ (Blurred Background) */}
      <div className="bg-layer">
        <img src={loginBg} alt="SV Mart Background" className="bg-photo" />
        <div className="bg-tint"></div>
        <div className="orange-glow"></div>
      </div>

      {/* ប៊ូតុងប្តូរភាសា និងពណ៌នៅជ្រុងខាងស្តាំលើ */}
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
          {isDarkMode ? 'light' : 'night'}
        </button>
      </div>

      {/* ប្រអប់ Login នៅកណ្តាល */}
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
            <input type="checkbox" />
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

        <div className="box-footer">{t.footerNote}</div>
      </div>
    </div>
  );
}

export default Login;