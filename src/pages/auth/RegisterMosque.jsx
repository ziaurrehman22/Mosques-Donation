import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, UserCheck } from 'lucide-react';
import MosqueRegistrationForm from '../../components/mosque/MosqueRegistrationForm';
import { useMosques } from '../../hooks/useMosques';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLES } from '../../utils/constants';

export default function RegisterMosque() {
  const { registerMosque, getUserMosque } = useMosques();
  const { currentUser, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [submitted, setSubmitted] = useState(null);

  const existingMosque = getUserMosque(currentUser);

  if (existingMosque && !submitted) {
    return (
      <section className="section-sm">
        <div className="container" style={{ maxWidth: 540 }}>
          <div className="card card-body text-center" style={{ padding: '32px 24px' }}>
            <div className="empty-state-icon"><UserCheck size={28} /></div>
            <h1 style={{ fontSize: '1.45rem', marginBottom: 8 }}>Mosque Already Registered</h1>
            <p className="text-sm text-secondary mb-4">
              Your account is responsible for <strong>{existingMosque.name}</strong> ({existingMosque.city}). Only you can manage its details and submit donation requests.
            </p>
            <div className="flex justify-center gap-3 flex-wrap">
              <Link to="/committee/add-requirement" className="btn btn-primary btn-sm">Request Donation</Link>
              <Link to="/committee" className="btn btn-outline btn-sm">Open Dashboard</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const handleSuccess = async (formData) => {
    const newMosque = registerMosque(formData, currentUser?.id);
    updateProfile({
      role: ROLES.COMMITTEE,
      mosqueId: newMosque.id,
      phone: currentUser?.phone || formData.contactNumber,
      city: currentUser?.city || formData.city,
    });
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
            <p className="text-sm text-secondary mb-4">
              <strong>{submitted.name}</strong> ({submitted.city}) is saved and awaiting verification.
            </p>
            <div className="mb-5"><span className="badge badge-warning">Pending Verification</span></div>
            <div className="flex justify-center gap-3 flex-wrap">
              <Link to="/committee" className="btn btn-primary btn-sm">Open Dashboard</Link>
              <Link to="/" className="btn btn-outline btn-sm">Home</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-banner islamic-pattern-bg">
        <div className="container">
          <h1>Register Your Mosque</h1>
          <p>Submit mosque, committee, bank account, and registered mobile details.</p>
          {currentUser && (
            <div className="flex items-center gap-2 text-xs font-medium text-primary mt-3" style={{ background: 'rgba(255,255,255,0.75)', display: 'inline-flex', padding: '6px 12px', borderRadius: '9999px', border: '1px solid rgba(7,91,70,0.14)' }}>
              <UserCheck size={14} />
              <span>Submitting as <strong>{currentUser.name}</strong> ({currentUser.email})</span>
            </div>
          )}
        </div>
      </section>
      <section className="section-sm">
        <div className="container" style={{ maxWidth: 820 }}>
          <MosqueRegistrationForm onSuccess={handleSuccess} />
        </div>
      </section>
    </>
  );
}
