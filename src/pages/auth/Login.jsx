import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLE_HOME_ROUTE, ROLES } from '../../utils/constants';
import { isValidEmail, validateLoginForm } from '../../utils/validation';

export default function Login() {
  const { login, registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    if (mode === 'signup') {
      const errs = {};
      if (!name.trim()) errs.name = 'Name is required.';
      if (!isValidEmail(email)) errs.email = 'Valid email required.';
      if (!password || password.length < 6) errs.password = 'Min 6 characters.';
      if (Object.keys(errs).length) { setErrors(errs); return; }
      const res = registerUser({ name, email, password, phone, role: ROLES.DONOR });
      if (!res.success) { setAuthError(res.error); return; }
      if (login(email, password).success) {
        showToast('Account created!', 'success');
        navigate(ROLE_HOME_ROUTE[ROLES.DONOR]);
      }
      return;
    }
    const errs = validateLoginForm({ email, password });
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const result = login(email, password);
    if (!result.success) { setAuthError(result.error); return; }
    showToast(`Welcome, ${result.user.name}!`, 'success');
    navigate(ROLE_HOME_ROUTE[result.user.role] || '/');
  };

  return (
    <section className="auth-page islamic-pattern-bg">
      <div className="container" style={{ maxWidth: 460 }}>
        <div className="card card-body" style={{ padding: 28 }}>
          <div className="tabs mb-5">
            <button type="button" className={`tab-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); setErrors({}); setAuthError(''); }} style={{ flex: 1 }}>Sign In</button>
            <button type="button" className={`tab-btn ${mode === 'signup' ? 'active' : ''}`} onClick={() => { setMode('signup'); setErrors({}); setAuthError(''); }} style={{ flex: 1 }}>Create Account</button>
          </div>
          {authError && <div className="mb-4 text-sm" style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)', padding: '10px 12px', borderRadius: 'var(--radius-sm)' }}>{authError}</div>}
          <form onSubmit={handleSubmit} className="flex-col gap-4" noValidate>
            {mode === 'signup' && <Input label="Full Name" name="name" required value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />}
            <Input label="Email" name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
            {mode === 'signup' && <Input label="Phone (Optional)" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />}
            <Input label="Password" name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
            {mode === 'login' && <div className="text-sm" style={{ textAlign: 'right' }}><Link to="/forgot-password" className="text-primary font-medium">Forgot Password?</Link></div>}
            <Button type="submit" variant="primary" size="lg" className="w-full">{mode === 'signup' ? 'Create Account' : 'Login'}</Button>
          </form>
          <div className="text-center text-xs text-secondary mt-5">
            Mosque committee? <Link to="/register-mosque" className="text-primary font-semibold">Register Mosque</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
