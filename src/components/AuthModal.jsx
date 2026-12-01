import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  LogIn,
  Store,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import {
  VENDOR_BUSINESS_TYPES,
  loginUser,
  registerUser,
} from '../data/authStorage.js';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  businessName: '',
  vendorType: 'Bakery',
  vendorLocation: '',
  vendorBio: '',
};

export default function AuthModal({ modalState, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('customer');
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!modalState) return;
    setMode(modalState.mode || 'login');
    setRole(modalState.role || 'customer');
    setForm(INITIAL_FORM);
    setErrors({});
    setFormError('');
    setShowPassword(false);
  }, [modalState]);

  useEffect(() => {
    if (!modalState) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalState, onClose]);

  if (!modalState) return null;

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
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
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
      nextErrors.fullName =
        role === 'partner' ? 'Owner / contact name is required.' : 'Full name is required.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const digitsOnly = form.phone.replace(/\D/g, '');
    if (!digitsOnly) {
      nextErrors.phone = 'Phone number is required.';
    } else if (digitsOnly.length < 10 || digitsOnly.length > 13) {
      nextErrors.phone = 'Enter a valid 10–13 digit phone number.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (role === 'partner') {
      if (!form.businessName.trim()) {
        nextErrors.businessName = 'Food business name is required.';
      }
      if (!form.vendorLocation.trim()) {
        nextErrors.vendorLocation = 'Business area / address is required.';
      }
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
      onAuthSuccess(result.user, 'login');
      return;
    }

    if (!validateRegister()) return;
    const result = registerUser({ ...form, role });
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
      aria-labelledby="auth-modal-heading"
      onClick={onClose}
    >
      <div className="modal-card auth-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id="auth-modal-heading" className="modal-title">
              {mode === 'login' ? 'Welcome Back to BiteBox' : 'Create Your BiteBox Account'}
            </h3>
            <p className="auth-modal-subtitle">
              {mode === 'login'
                ? 'Sign in to your Customer or Food Partner account.'
                : 'Join BiteBox to save surplus food or list your food business.'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            aria-label="Close authentication modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body auth-modal-body">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              <LogIn size={16} />
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              <UserPlus size={16} />
              Register
            </button>
          </div>

          {mode === 'register' && (
            <div className="role-selector-wrap">
              <span className="form-label">Select Account Type</span>
              <div className="role-selector">
                <button
                  type="button"
                  className={`role-option ${role === 'customer' ? 'active' : ''}`}
                  onClick={() => {
                    setRole('customer');
                    setErrors({});
                  }}
                >
                  <User size={17} />
                  <div>
                    <div className="role-option-title">Customer</div>
                    <div className="role-option-sub">Browse &amp; self-pickup surplus</div>
                  </div>
                </button>
                <button
                  type="button"
                  className={`role-option ${role === 'partner' ? 'active' : ''}`}
                  onClick={() => {
                    setRole('partner');
                    setErrors({});
                  }}
                >
                  <Store size={17} />
                  <div>
                    <div className="role-option-title">Food Partner</div>
                    <div className="role-option-sub">Bakery, Restaurant, Café &amp; more</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {formError && (
            <div className="auth-alert-error" role="alert">
              <AlertCircle size={17} />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="auth-form">
            {mode === 'register' && (
              <>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="auth-fullName" className="form-label">
                      {role === 'partner' ? 'Owner / Contact Name' : 'Full Name'}
                    </label>
                    <input
                      id="auth-fullName"
                      type="text"
                      className={`form-input ${errors.fullName ? 'has-error' : ''}`}
                      placeholder={role === 'partner' ? 'e.g. Priya Sharma' : 'e.g. Aarav Menon'}
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                    />
                    {errors.fullName && <span className="form-error">{errors.fullName}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="auth-phone" className="form-label">
                      Phone Number
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      className={`form-input ${errors.phone ? 'has-error' : ''}`}
                      placeholder="e.g. 9876543210"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                    />
                    {errors.phone && <span className="form-error">{errors.phone}</span>}
                  </div>
                </div>

                {role === 'partner' && (
                  <div className="partner-fields-box">
                    <div className="partner-fields-heading">
                      <Store size={14} />
                      Food Business Profile Details
                    </div>
                    <div className="form-grid-2">
                      <div className="form-group">
                        <label htmlFor="auth-businessName" className="form-label">
                          Food Business Name
                        </label>
                        <input
                          id="auth-businessName"
                          type="text"
                          className={`form-input ${errors.businessName ? 'has-error' : ''}`}
                          placeholder="e.g. Spice Route Kitchen"
                          value={form.businessName}
                          onChange={(e) => updateField('businessName', e.target.value)}
                        />
                        {errors.businessName && (
                          <span className="form-error">{errors.businessName}</span>
                        )}
                      </div>

                      <div className="form-group">
                        <label htmlFor="auth-vendorType" className="form-label">
                          Vendor Category
                        </label>
                        <select
                          id="auth-vendorType"
                          className="form-select"
                          value={form.vendorType}
                          onChange={(e) => updateField('vendorType', e.target.value)}
                        >
                          {VENDOR_BUSINESS_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="auth-vendorLocation" className="form-label">
                        Pickup Area / Street Address
                      </label>
                      <input
                        id="auth-vendorLocation"
                        type="text"
                        className={`form-input ${errors.vendorLocation ? 'has-error' : ''}`}
                        placeholder="e.g. Residency Road, Near Metro Gate 2"
                        value={form.vendorLocation}
                        onChange={(e) => updateField('vendorLocation', e.target.value)}
                      />
                      {errors.vendorLocation && (
                        <span className="form-error">{errors.vendorLocation}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="auth-vendorBio" className="form-label">
                        Short Business Description{' '}
                        <span className="optional-tag">(Optional)</span>
                      </label>
                      <textarea
                        id="auth-vendorBio"
                        rows={2}
                        className="form-textarea"
                        placeholder="Describe your specialty items and typical surplus pickup hours..."
                        value={form.vendorBio}
                        onChange={(e) => updateField('vendorBio', e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="form-group">
              <label htmlFor="auth-email" className="form-label">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                className={`form-input ${errors.email ? 'has-error' : ''}`}
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className={mode === 'register' ? 'form-grid-2' : ''}>
              <div className="form-group">
                <label htmlFor="auth-password" className="form-label">
                  Password
                </label>
                <div className="input-with-toggle">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input ${errors.password ? 'has-error' : ''}`}
                    placeholder={mode === 'register' ? 'Min. 6 characters' : 'Enter your password'}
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
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              {mode === 'register' && (
                <div className="form-group">
                  <label htmlFor="auth-confirmPassword" className="form-label">
                    Confirm Password
                  </label>
                  <input
                    id="auth-confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input ${errors.confirmPassword ? 'has-error' : ''}`}
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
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
                  Sign In
                </>
              ) : role === 'partner' ? (
                <>
                  <Store size={17} />
                  Register Food Business
                </>
              ) : (
                <>
                  <UserPlus size={17} />
                  Create Customer Account
                </>
              )}
            </button>
          </form>

          {mode === 'login' ? (
            <p className="auth-switch-hint">
              New to BiteBox?{' '}
              <button
                type="button"
                className="auth-inline-link"
                onClick={() => switchMode('register')}
              >
                Register here
              </button>
            </p>
          ) : (
            <p className="auth-switch-hint">
              Already have an account?{' '}
              <button
                type="button"
                className="auth-inline-link"
                onClick={() => switchMode('login')}
              >
                Sign in instead
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
