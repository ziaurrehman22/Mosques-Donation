import { useState } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function AdminLogin() {
  const { loginAdminWithPasskey } = useAuth();
  const { showToast } = useToast();
  const [passkey, setPasskey] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!passkey.trim()) { setError('Enter your passkey.'); return; }
    const result = loginAdminWithPasskey(passkey);
    if (!result.success) { setError(result.error); return; }
    showToast('Admin panel unlocked.', 'success');
  };

  return (
    <section className="islamic-pattern-dark" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', padding: '24px 16px' }}>
      <div className="container" style={{ maxWidth: 400 }}>
        <div className="text-center mb-6">
          <div style={{ display: 'inline-flex' }}><BrandLogo variant="light" to="/" /></div>
          <div className="text-xs font-semibold mt-3" style={{ color: '#E7CE99', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Admin Access</div>
        </div>
        <div className="card card-body" style={{ padding: 28, color: 'var(--color-text)' }}>
          <div className="flex items-center gap-2 mb-1"><ShieldCheck size={20} className="text-primary" /><h1 style={{ fontSize: '1.35rem' }}>Enter Passkey</h1></div>
          <p className="text-xs text-secondary mb-5">Enter your admin passkey to open the management panel.</p>
          <form onSubmit={handleSubmit} className="flex-col gap-4" noValidate>
            <Input label="Passkey" name="passkey" type="password" required autoFocus placeholder="Enter passkey" value={passkey} onChange={(e) => { setPasskey(e.target.value); setError(''); }} error={error} />
            <Button type="submit" variant="primary" size="lg" className="w-full"><KeyRound size={17} /> Open Admin Panel</Button>
          </form>
        </div>
      </div>
    </section>
  );
}
