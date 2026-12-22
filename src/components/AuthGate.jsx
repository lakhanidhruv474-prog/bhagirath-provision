import React, { useState } from 'react';
import { Store, Lock, User, LogIn, UserPlus, Eye, EyeOff, MapPin } from 'lucide-react';

export function AuthGate({ t, lang, setLang, onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (error) setError('');
  };

  const validateClient = () => {
    const errs = {};
    const cleanUser = username.trim();
    const cleanPhone = phone.trim().replace(/\s+/g, '');

    if (mode === 'register') {
      if (!fullName.trim()) errs.fullName = t.errFullName;
      if (cleanPhone && !/^\d{10}$/.test(cleanPhone)) errs.phone = t.errPhone;
      if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(cleanUser)) errs.username = t.errUsername;
      if (password.length < 4) errs.password = t.errPassword;
    } else {
      if (!cleanUser) errs.username = t.errUsernameEmpty;
      if (!password) errs.password = t.errPasswordEmpty;
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateClient()) return;

    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { username, password }
          : { username, password, fullName, phone };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error('Server API returned invalid response. Please ensure backend is running.');
      }
      if (!res.ok) {
        const msg = data.error || 'Authentication failed';
        if (data.field === 'both') {
          setFieldErrors({ username: msg, password: msg });
        } else if (data.field) {
          setFieldErrors({ [data.field]: msg });
        } else {
          setFieldErrors({ username: msg, password: msg });
        }
        setError(msg);
        return;
      }
      onAuthenticated(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setFieldErrors({});
  };

  const fillDemo = (u, p) => {
    setMode('login');
    setUsername(u);
    setPassword(p);
    setError('');
    setFieldErrors({});
  };

  return (
    <div className="auth-screen">
      <div className="promo-strip">{t.deliveryBadge}</div>

      <div className="container" style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 14 }}>
        <div className="lang-pill" role="group" aria-label="Language switch">
          <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>
            EN
          </button>
          <button type="button" className={lang === 'gu' ? 'active' : ''} onClick={() => setLang('gu')}>
            ગુજ
          </button>
        </div>
      </div>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-brand">
            <div className="brand-logo">
              <Store size={22} />
            </div>
            <div>
              <div className="brand-title">{t.storeName}</div>
              <div className="brand-location">
                <MapPin size={12} />
                <span>{t.storeAddress}</span>
              </div>
              <div className="brand-sub">{t.storeTagline}</div>
            </div>
          </div>

          <h1 style={{ margin: '0 0 6px', fontSize: 21, fontWeight: 800, color: '#1b241d' }}>{t.authTitle}</h1>
          <p style={{ margin: 0, fontSize: 13.5, color: '#556157', lineHeight: 1.45 }}>{t.authSub}</p>

          <div className="auth-tabs" role="tablist">
            <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>
              {t.loginTab}
            </button>
            <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>
              {t.registerTab}
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="form-grid">
            {mode === 'register' && (
              <>
                <div>
                  <label className={`field-label ${fieldErrors.fullName ? 'field-label-error' : ''}`}>
                    {t.fullNameLabel}
                  </label>
                  <input
                    type="text"
                    className={`input-field ${fieldErrors.fullName ? 'input-error' : ''}`}
                    placeholder="e.g. Maheshbhai Patel"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearFieldError('fullName');
                    }}
                  />
                  {fieldErrors.fullName && <div className="field-error-text">{fieldErrors.fullName}</div>}
                </div>

                <div>
                  <label className={`field-label ${fieldErrors.phone ? 'field-label-error' : ''}`}>
                    {t.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    className={`input-field ${fieldErrors.phone ? 'input-error' : ''}`}
                    placeholder="98XXXXXXXX"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearFieldError('phone');
                    }}
                  />
                  {fieldErrors.phone && <div className="field-error-text">{fieldErrors.phone}</div>}
                </div>
              </>
            )}

            <div>
              <label className={`field-label ${fieldErrors.username ? 'field-label-error' : ''}`}>
                <User size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                {t.usernameLabel}
              </label>
              <input
                type="text"
                autoFocus
                autoComplete="username"
                className={`input-field ${fieldErrors.username ? 'input-error' : ''}`}
                placeholder="e.g. demo or kiran_patel"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  clearFieldError('username');
                }}
              />
              {fieldErrors.username && <div className="field-error-text">{fieldErrors.username}</div>}
            </div>

            <div>
              <label className={`field-label ${fieldErrors.password ? 'field-label-error' : ''}`}>
                <Lock size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                {t.passwordLabel}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className={`input-field ${fieldErrors.password ? 'input-error' : ''}`}
                  style={{ paddingRight: 40 }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: fieldErrors.password ? '#b91c1c' : '#556157',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && <div className="field-error-text">{fieldErrors.password}</div>}
            </div>

            {error && Object.keys(fieldErrors).length === 0 && (
              <div
                style={{
                  background: '#fee2e2',
                  color: '#991b1b',
                  padding: '10px 12px',
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 16px', fontSize: 15, marginTop: 4 }}
              disabled={loading}
            >
              {mode === 'login' ? <LogIn size={17} /> : <UserPlus size={17} />}
              <span>{loading ? t.signingIn : mode === 'login' ? t.signInBtn : t.registerBtn}</span>
            </button>
          </form>

          <div className="auth-demo-box">
            <div style={{ fontWeight: 700 }}>{t.demoHintTitle}</div>
            <div className="auth-demo-actions">
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '5px 10px', fontSize: 12 }}
                onClick={() => fillDemo('demo', '1234')}
              >
                {t.demoCustomer}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '5px 10px', fontSize: 12 }}
                onClick={() => fillDemo('admin', 'admin123')}
              >
                {t.demoAdmin}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
