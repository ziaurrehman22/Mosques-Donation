import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { isValidEmail } from '../../utils/validation';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <section className="auth-page islamic-pattern-bg">
      <div className="container" style={{ maxWidth: 440 }}>
        <div className="card card-body" style={{ padding: 28 }}>
          {sent ? (
            <div className="text-center">
              <div className="empty-state-icon"><MailCheck size={24} /></div>
              <h1 style={{ fontSize: '1.45rem', marginBottom: 8 }}>Request Received</h1>
              <p className="text-sm text-secondary mb-5">If an account exists for <strong>{email}</strong>, reset instructions will follow.</p>
              <Link to="/login" className="btn btn-primary w-full">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); if (!isValidEmail(email)) { setError('Valid email required.'); return; } setSent(true); }} className="flex-col gap-4" noValidate>
              <Link to="/login" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', paddingLeft: 0 }}><ArrowLeft size={15} /> Back</Link>
              <h1 style={{ fontSize: '1.45rem' }}>Forgot Password</h1>
              <Input label="Email" name="email" type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} error={error} />
              <Button type="submit" variant="primary" size="lg" className="w-full">Send Instructions</Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
