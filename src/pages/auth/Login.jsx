import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Building2, ShieldCheck } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import { IMAGES } from '../../assets/images';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useToast } from '../../hooks/useToast';
import { ROLE_HOME_ROUTE, ROLES } from '../../utils/constants';
import { isValidEmail, validateLoginForm } from '../../utils/validation';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export default function Login() {
  const { login, registerUser, signInWithGoogle } = useAuth();
  const { getUserMosque } = useMosques();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const isFromRegister = location.state?.from === '/register-mosque';
  const isFromDonate = location.state?.from?.startsWith('/donate');
  const [mode, setMode] = useState(isFromRegister ? 'signup' : 'login');
  const [accountType, setAccountType] = useState(isFromRegister ? ROLES.COMMITTEE : ROLES.DONOR);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const getRedirectPath = (userObj) => {
    const from = location.state?.from;
    if (from && !from.startsWith('/admin') && from !== '/login') {
      if (from === '/donate' && userObj?.role === ROLES.COMMITTEE) return '/committee';
      return from;
    }
    if (getUserMosque(userObj) || userObj?.role === ROLES.COMMITTEE) return '/committee';
    return ROLE_HOME_ROUTE[userObj?.role] || '/';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (mode === 'signup') {
      const errs = {};
      if (!name.trim()) errs.name = 'Name is required.';
      if (!isValidEmail(email)) errs.email = 'Valid email required.';
      if (!password || password.length < 6) errs.password = 'Min 6 characters.';
      if (Object.keys(errs).length) { setErrors(errs); return; }

      setSubmitting(true);
      const res = await registerUser({ name, email, password, phone, role: accountType });
      setSubmitting(false);
      if (!res.success) { setAuthError(res.error); return; }
      if (accountType === ROLES.COMMITTEE) {
        showToast('Committee account created! Pending Admin approval.', 'warning');
      } else {
        showToast('Donor account created & active!', 'success');
      }
      navigate(getRedirectPath(res.user));
      return;
    }

    const errs = validateLoginForm({ email, password });
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.success) { setAuthError(result.error); return; }
    showToast(`Welcome, ${result.user.name}!`, 'success');
    navigate(getRedirectPath(result.user));
  };

  const handleGoogleAuth = async () => {
    setAuthError('');
    setGoogleLoading(true);
    const result = await signInWithGoogle(mode === 'signup' ? accountType : ROLES.DONOR);
    setGoogleLoading(false);
    if (!result.success) { setAuthError(result.error); return; }
    if (result.user.role === ROLES.COMMITTEE && result.user.accountStatus === 'Pending Approval') {
      showToast('Committee account awaiting Admin approval.', 'warning');
    } else {
      showToast(`Welcome, ${result.user.name}!`, 'success');
    }
    navigate(getRedirectPath(result.user));
  };

  return (
    <section className="auth-page islamic-pattern-bg">
      <div className="container">
        <div className="auth-split">
          <div className="auth-split-media">
            <img src={IMAGES.mosqueIslamabad} alt="Peaceful mosque architecture" />
            <div>
              <span className="font-arabic text-gold" style={{ fontSize: '1.25rem', display: 'block', marginBottom: 10 }}>
                السَّلَامُ عَلَيْكُمْ
              </span>
              <h1 style={{ color: '#FFFFFF', fontSize: '1.9rem', marginBottom: 10 }}>
                <i className="fa-solid fa-mosque" style={{ color: '#D4AF37', marginRight: 10 }} aria-hidden="true" />
                AL-MINAR
              </h1>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.82)', lineHeight: 1.65 }}>
                Donors get instant access to support verified mosques. Mosque Committees can manage their mosque and publish campaigns after Admin approval.
              </p>
              <div className="flex items-center gap-2 text-xs mt-4" style={{ color: '#F5E2A3' }}>
                <ShieldCheck size={15} />
                <span>Verified &amp; Transparent Charity Platform</span>
              </div>
            </div>
          </div>

          <div className="auth-split-form">
            {isFromRegister && (
              <Alert variant="warning" title="Login Required" className="mb-4">
                Please sign in or create a Mosque Committee account first to register your mosque.
              </Alert>
            )}
            {isFromDonate && (
              <Alert variant="info" title="Login Required to Donate" className="mb-4">
                Please sign in or create a Donor account first before submitting a donation request.
              </Alert>
            )}

            <div className="tabs mb-4">
              <button
                type="button"
                className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
                onClick={() => { setMode('login'); setErrors({}); setAuthError(''); }}
                style={{ flex: 1 }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`tab-btn ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => { setMode('signup'); setErrors({}); setAuthError(''); }}
                style={{ flex: 1 }}
              >
                Create Account
              </button>
            </div>

            {mode === 'signup' && (
              <div className="mb-4">
                <div className="form-label mb-2">Choose Account Type <span className="required">*</span></div>
                <div className="role-picker">
                  <button
                    type="button"
                    className={`role-option ${accountType === ROLES.DONOR ? 'active' : ''}`}
                    onClick={() => setAccountType(ROLES.DONOR)}
                  >
                    <span className="role-option-title"><Heart size={15} className="text-primary" /> Donor</span>
                    <span className="role-option-desc">Instant access to browse &amp; donate right away.</span>
                  </button>
                  <button
                    type="button"
                    className={`role-option ${accountType === ROLES.COMMITTEE ? 'active' : ''}`}
                    onClick={() => setAccountType(ROLES.COMMITTEE)}
                  >
                    <span className="role-option-title"><Building2 size={15} className="text-primary" /> Mosque Committee</span>
                    <span className="role-option-desc">Needs Admin approval. Cannot donate.</span>
                  </button>
                </div>
                {accountType === ROLES.COMMITTEE && (
                  <Alert variant="info" className="mt-3">
                    Committee accounts stay open so you can register your mosque and track approval, but cannot submit donations.
                  </Alert>
                )}
              </div>
            )}

            {authError && (
              <Alert variant="error" className="mb-4" onClose={() => setAuthError('')}>
                {authError}
              </Alert>
            )}

            <button
              type="button"
              className="btn-google"
              onClick={handleGoogleAuth}
              disabled={googleLoading || submitting}
            >
              <GoogleIcon />
              <span>
                {googleLoading
                  ? 'Connecting Google...'
                  : mode === 'signup'
                    ? `Sign up with Google (${accountType === ROLES.COMMITTEE ? 'Committee' : 'Donor'})`
                    : 'Continue with Google'}
              </span>
            </button>

            <div className="auth-divider">or with email</div>

            <form onSubmit={handleSubmit} className="flex-col gap-3" noValidate>
              {mode === 'signup' && (
                <Input label="Full Name" name="name" required value={name} onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: '' })); }} error={errors.name} />
              )}
              <Input label="Email" name="email" type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: '' })); }} error={errors.email} />
              {mode === 'signup' && (
                <Input label="Phone (Optional)" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              )}
              <Input label="Password" name="password" type="password" required value={password} onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: '' })); }} error={errors.password} />
              {mode === 'login' && (
                <div className="text-xs" style={{ textAlign: 'right' }}>
                  <Link to="/forgot-password" className="text-primary font-medium">Forgot Password?</Link>
                </div>
              )}
              <Button type="submit" variant="primary" size="lg" className="w-full mt-2" disabled={submitting || googleLoading}>
                {submitting
                  ? (mode === 'signup' ? 'Creating Account...' : 'Signing In...')
                  : mode === 'signup'
                    ? (accountType === ROLES.COMMITTEE ? 'Request Committee Account' : 'Create Donor Account')
                    : 'Login'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
