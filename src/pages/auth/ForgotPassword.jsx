import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';
import { isValidEmail } from '../../utils/validation';

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) { setError('Please enter a valid email address.'); return; }
    setError('');
    setSending(true);
    const res = await resetPassword(email);
    setSending(false);
    if (!res.success) {
      setError(res.error);
      return;
    }
    setSent(true);
  };

  return (
    <section className="auth-page islamic-pattern-bg">
      <div className="container" style={{ maxWidth: 440 }}>
        <div className="card card-body" style={{ padding: 28 }}>
          {sent ? (
            <div className="text-center">
              <div className="empty-state-icon"><MailCheck size={24} /></div>
              <h1 style={{ fontSize: '1.45rem', marginBottom: 8 }}>Reset Email Sent</h1>
              <p className="text-sm text-secondary mb-5">
                We sent a password reset link to <strong>{email}</strong>. Check your inbox or spam folder.
              </p>
              <Link to="/login" className="btn btn-primary w-full">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex-col gap-4" noValidate>
              <Link to="/login" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', paddingLeft: 0 }}>
                <ArrowLeft size={15} /> Back
              </Link>
              <h1 style={{ fontSize: '1.45rem' }}>Forgot Password</h1>
              <p className="text-xs text-secondary">Enter your registered email to receive a Firebase reset link.</p>
              <Input label="Email" name="email" type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} error={error} />
              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={sending}>
                {sending ? 'Sending...' : 'Send Reset Link'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
