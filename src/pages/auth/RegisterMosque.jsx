import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import MosqueRegistrationForm from '../../components/mosque/MosqueRegistrationForm';
import { useMosques } from '../../hooks/useMosques';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLES } from '../../utils/constants';

export default function RegisterMosque() {
  const { registerMosque } = useMosques();
  const { registerUser } = useAuth();
  const { showToast } = useToast();
  const [submitted, setSubmitted] = useState(null);

  const handleSuccess = (formData) => {
    const newMosque = registerMosque(formData);
    registerUser({ name: formData.representativeName, email: formData.accountEmail, password: formData.password, role: ROLES.COMMITTEE, mosqueId: newMosque.id, phone: formData.contactNumber, city: formData.city });
    setSubmitted(newMosque);
    showToast('Verification request submitted!', 'success');
  };

  if (submitted) {
    return (
      <section className="section-sm">
        <div className="container" style={{ maxWidth: 540 }}>
          <div className="card card-body text-center" style={{ padding: '32px 24px' }}>
            <div className="empty-state-icon"><CheckCircle2 size={28} /></div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Request Submitted</h1>
            <p className="text-sm text-secondary mb-4"><strong>{submitted.name}</strong> ({submitted.city}) is awaiting verification.</p>
            <div className="mb-5"><span className="badge badge-warning">Pending Verification</span></div>
            <div className="flex justify-center gap-3"><Link to="/login" className="btn btn-primary btn-sm">Login</Link><Link to="/" className="btn btn-outline btn-sm">Home</Link></div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-banner islamic-pattern-bg"><div className="container"><h1>Register Your Mosque</h1><p>Submit mosque, committee, bank account, and registered mobile details.</p></div></section>
      <section className="section-sm"><div className="container" style={{ maxWidth: 820 }}><MosqueRegistrationForm onSuccess={handleSuccess} /></div></section>
    </>
  );
}
