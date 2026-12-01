import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ADMIN_ACCESS_CODE,
  loginUser,
  logoutUser,
  registerUser,
} from '../data/authStorage.js';

const INITIAL_ADMIN_FORM = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  adminCode: '',
};

export default function AdminAuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(INITIAL_ADMIN_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    setMode('login');
    setForm(INITIAL_ADMIN_FORM);
    setErrors({});
    setFormError('');
    setShowPassword(false);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) setFormError('');
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setFormError('');
  };

  const validateLogin = () => {
    const nextErrors = {};
    if (!form.email.trim()) {
      nextErrors.email = 'Admin email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateRegister = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Administrator name is required.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Admin email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    const digitsOnly = form.phone.replace(/\D/g, '');
    if (!digitsOnly || digitsOnly.length < 10 || digitsOnly.length > 13) {
      nextErrors.phone = 'Enter a valid 10–13 digit phone number.';
    }
    if (!form.password || form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!form.adminCode.trim()) {
      nextErrors.adminCode = 'Admin authorization code is required.';
    } else if (form.adminCode.trim() !== ADMIN_ACCESS_CODE) {
      nextErrors.adminCode = 'Invalid authorization code.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (mode === 'login') {
      if (!validateLogin()) return;
      const result = loginUser({ email: form.email, password: form.password });
      if (!result.ok) {
        setFormError(result.error);
        return;
      }
      if (result.user.role !== 'admin') {
        logoutUser();
        setFormError(
          'Access denied: this account does not have Administrator privileges.'
        );
        return;
      }
      onAuthSuccess(result.user, 'login');
      return;
    }

    if (!validateRegister()) return;
    const result = registerUser({ ...form, role: 'admin' });
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    onAuthSuccess(result.user, 'register');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-heading"
      onClick={onClose}
    >
      <div
        className="modal-card auth-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gateway-header">
          <div>
            <div className="gateway-brand-row">
              <ShieldCheck size={16} />
              <span>Restricted Portal • Administrators Only</span>
            </div>
            <h3
              id="admin-auth-heading"
              className="modal-title"
              style={{ color: 'var(--color-white)', fontSize: '1.3rem' }}
            >
              {mode === 'login' ? 'BiteBox Admin Sign In' : 'Admin Account Setup'}
            </h3>
          </div>
          <button
            type="button"
            className="modal-close"
            aria-label="Close admin portal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body auth-modal-body">
          <div className="auth-tabs" role="tablist" aria-label="Admin auth mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              <LogIn size={16} />
              Admin Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              <UserPlus size={16} />
              Admin Registration
            </button>
          </div>

          {formError && (
            <div className="auth-alert-error" role="alert">
              <AlertCircle size={17} />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="auth-form">
            {mode === 'register' && (
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="admin-fullName" className="form-label">
                    Administrator Name
                  </label>
                  <input
                    id="admin-fullName"
                    type="text"
                    className={`form-input ${errors.fullName ? 'has-error' : ''}`}
                    placeholder="e.g. System Admin"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                  />
                  {errors.fullName && (
                    <span className="form-error">{errors.fullName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="admin-phone" className="form-label">
                    Phone Number
                  </label>
                  <input
                    id="admin-phone"
                    type="tel"
                    className={`form-input ${errors.phone ? 'has-error' : ''}`}
                    placeholder="e.g. 9876543210"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                  />
                  {errors.phone && (
                    <span className="form-error">{errors.phone}</span>
                  )}
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="admin-email" className="form-label">
                Admin Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                className={`form-input ${errors.email ? 'has-error' : ''}`}
                placeholder="admin@bitebox.local"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="admin-code" className="form-label">
                  Admin Authorization Code
                </label>
                <div className="input-with-toggle">
                  <input
                    id="admin-code"
                    type="text"
                    className={`form-input ${errors.adminCode ? 'has-error' : ''}`}
                    placeholder="Enter authorization key"
                    value={form.adminCode}
                    onChange={(e) => updateField('adminCode', e.target.value)}
                  />
                  <span
                    className="password-toggle-btn"
                    style={{ pointerEvents: 'none' }}
                  >
                    <KeyRound size={15} />
                  </span>
                </div>
                {errors.adminCode ? (
                  <span className="form-error">{errors.adminCode}</span>
                ) : (
                  <span className="admin-code-hint">
                    Required passkey: <code>{ADMIN_ACCESS_CODE}</code>
                  </span>
                )}
              </div>
            )}

            <div className={mode === 'register' ? 'form-grid-2' : 'form-group'}>
              <div className="form-group">
                <label htmlFor="admin-password" className="form-label">
                  Password
                </label>
                <div className="input-with-toggle">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input ${errors.password ? 'has-error' : ''}`}
                    placeholder={
                      mode === 'register'
                        ? 'Min. 6 characters'
                        : 'Enter admin password'
                    }
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <span className="form-error">{errors.password}</span>
                )}
              </div>

              {mode === 'register' && (
                <div className="form-group">
                  <label htmlFor="admin-confirmPassword" className="form-label">
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input ${
                      errors.confirmPassword ? 'has-error' : ''
                    }`}
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={(e) =>
                      updateField('confirmPassword', e.target.value)
                    }
                  />
                  {errors.confirmPassword && (
                    <span className="form-error">{errors.confirmPassword}</span>
                  )}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary auth-submit-btn">
              {mode === 'login' ? (
                <>
                  <LogIn size={17} />
                  Sign In to Admin Panel
                </>
              ) : (
                <>
                  <ShieldCheck size={17} />
                  Register Administrator
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
