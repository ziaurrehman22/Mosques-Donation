import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock } from 'lucide-react';
import DonationForm from '../../components/donation/DonationForm';
import DonationSummary from '../../components/donation/DonationSummary';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { validateDonationForm } from '../../utils/validation';
import { formatDate, formatPKR } from '../../utils/currency';

export default function Donate() {
  const [searchParams] = useSearchParams();
  const { mosques, requirements, getMosqueById, getRequirementById } = useMosques();
  const { submitDonation } = useDonations();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const confirm = useConfirm();

  const verifiedMosques = mosques.filter((m) => m.verified);
  const selectable = verifiedMosques.length ? verifiedMosques : mosques;
  const initMosque = searchParams.get('mosqueId') || selectable[0]?.id || '';
  const initReq = searchParams.get('requirementId') || requirements.find((r) => r.mosqueId === initMosque && r.status === 'Active')?.id || '';

  const [form, setForm] = useState({
    mosqueId: initMosque, requirementId: initReq, amount: '', paymentMethod: 'Bank Transfer',
    referenceId: '', donorName: currentUser?.name || '', email: currentUser?.email || '',
    phone: currentUser?.phone || '', anonymous: false, message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (form.mosqueId && !requirements.some((r) => r.id === form.requirementId && r.mosqueId === form.mosqueId)) {
      const first = requirements.find((r) => r.mosqueId === form.mosqueId && r.status === 'Active');
      setForm((p) => ({ ...p, requirementId: first?.id || '' }));
    }
  }, [form.mosqueId, form.requirementId, requirements]);

  useEffect(() => {
    if (!currentUser) return;
    setForm((p) => ({
      ...p,
      donorName: p.donorName || currentUser.name || '',
      email: p.email || currentUser.email || '',
      phone: p.phone || currentUser.phone || '',
    }));
  }, [currentUser]);

  const handleChange = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateDonationForm(form);
    if (Object.keys(errs).length) { setErrors(errs); showToast('Please fill required fields.', 'error'); return; }
    const mName = getMosqueById(form.mosqueId)?.name || 'this mosque';
    const rTitle = getRequirementById(form.requirementId)?.title || 'this need';
    const ok = await confirm({
      title: 'Confirm Donation Submission?',
      message: `Submit ${formatPKR(form.amount)} for "${rTitle}" (${mName})? It will remain Pending Approval until verified.`,
      confirmText: 'Submit Donation',
      variant: 'primary',
    });
    if (!ok) return;
    setSubmitting(true);
    window.setTimeout(() => {
      setReceipt(submitDonation({ ...form, donorId: currentUser?.id || null }));
      setSubmitting(false);
      showToast('Submitted for approval!', 'success');
    }, 200);
  };

  if (receipt) {
    return (
      <section className="section-sm">
        <div className="container" style={{ maxWidth: 540 }}>
          <div className="card card-body text-center" style={{ padding: '32px 24px' }}>
            <div className="empty-state-icon" style={{ background: 'var(--color-warning-bg)', color: 'var(--color-warning)' }}><Clock size={26} /></div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Pending Approval</h1>
            <p className="text-sm text-secondary mb-5">JazakAllah Khair. Progress updates once verified and approved.</p>
            <div className="flex-col gap-2 text-sm mb-5" style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 14, textAlign: 'left' }}>
              <div className="flex justify-between"><span className="text-secondary">Receipt</span><strong>{receipt.id}</strong></div>
              <div className="flex justify-between"><span className="text-secondary">Mosque</span><strong>{getMosqueById(receipt.mosqueId)?.name}</strong></div>
              <div className="flex justify-between"><span className="text-secondary">Need</span><strong>{getRequirementById(receipt.requirementId)?.title}</strong></div>
              <div className="flex justify-between"><span className="text-secondary">Date</span><strong>{formatDate(receipt.date)}</strong></div>
              <div className="flex justify-between" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 8 }}><span>Amount</span><strong className="text-primary">{formatPKR(receipt.amount)}</strong></div>
            </div>
            <div className="flex justify-center gap-3 flex-wrap">
              <Link to="/requirements" className="btn btn-primary btn-sm">Browse Needs</Link>
              <button type="button" onClick={() => setReceipt(null)} className="btn btn-outline btn-sm">New Donation</button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-banner islamic-pattern-bg"><div className="container"><h1>Support a Mosque</h1><p>Submit your donation for verification and approval.</p></div></section>
      <section className="section-sm">
        <div className="container">
          <div className="donate-layout">
            <DonationForm form={form} errors={errors} mosques={selectable} requirements={requirements} onChange={handleChange} onSelectAmount={(a) => handleChange('amount', a)} onSubmit={handleSubmit} submitting={submitting} />
            <DonationSummary mosque={getMosqueById(form.mosqueId)} requirement={getRequirementById(form.requirementId)} amount={form.amount} />
          </div>
        </div>
      </section>
    </>
  );
}
