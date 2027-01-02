import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, Printer, Building2 } from 'lucide-react';
import DonationForm from '../../components/donation/DonationForm';
import DonationSummary from '../../components/donation/DonationSummary';
import Alert from '../../components/common/Alert';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { validateDonationForm } from '../../utils/validation';
import { buildWhatsAppUrl, calculateRemaining, formatDate, formatPKR } from '../../utils/currency';
import { printDonationReceipt } from '../../utils/receipt';
import { ROLES } from '../../utils/constants';
import { ADMIN_WHATSAPP } from '../../config/adminConfig';

export default function Donate() {
  const [searchParams] = useSearchParams();
  const { mosques, requirements, getMosqueById, getRequirementById, getUserMosque } = useMosques();
  const { submitDonation } = useDonations();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const confirm = useConfirm();

  const isCommittee = currentUser?.role === ROLES.COMMITTEE || Boolean(getUserMosque(currentUser));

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

  // Committee accounts remain open for management, but CANNOT donate.
  if (isCommittee) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 560 }}>
          <div className="card card-body text-center" style={{ padding: '40px 28px' }}>
            <div className="empty-state-icon"><Building2 size={26} /></div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: 10 }}>Committee Account Notice</h1>
            <Alert variant="warning" className="mb-5" style={{ textAlign: 'left' }}>
              You are signed in with a <strong>Mosque Committee</strong> account. Committee accounts can stay active to manage their mosque and donation requests, but cannot submit donations.
            </Alert>
            <div className="flex justify-center flex-wrap gap-3">
              <Link to="/committee" className="btn btn-primary btn-sm">Open Mosque Dashboard</Link>
              <Link to="/mosques" className="btn btn-outline btn-sm">Explore Mosques</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const handleChange = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const selectedReq = getRequirementById(form.requirementId);
    const maxAmount = selectedReq ? calculateRemaining(selectedReq.collectedAmount, selectedReq.targetAmount) : null;
    const errs = validateDonationForm(form, maxAmount);
    if (Object.keys(errs).length) {
      setErrors(errs);
      showToast(errs.amount || 'Please fill required fields correctly.', 'error');
      return;
    }
    const mName = getMosqueById(form.mosqueId)?.name || 'this mosque';
    const rTitle = selectedReq?.title || 'this campaign';
    const ok = await confirm({
      title: 'Submit Donation Request?',
      message: `Send a request for ${formatPKR(form.amount)} toward "${rTitle}" (${mName})? Our team will approve it and contact you on WhatsApp (${form.phone}) with account details.`,
      confirmText: 'Send Request',
      variant: 'primary',
    });
    if (!ok) return;

    setSubmitting(true);
    const created = submitDonation({ ...form, donorId: currentUser?.id || null }, currentUser);
    setSubmitting(false);
    if (created?.blocked) {
      showToast(created.error, 'error');
      return;
    }
    setReceipt(created);
    showToast('Donation request submitted! Admin will contact you on WhatsApp.', 'success');
  };

  if (receipt) {
    const rMosque = getMosqueById(receipt.mosqueId);
    const rReq = getRequirementById(receipt.requirementId);
    return (
      <section className="section-sm">
        <div className="container" style={{ maxWidth: 560 }}>
          <div className="card card-body text-center" style={{ padding: '32px 24px' }}>
            <div className="empty-state-icon" style={{ background: 'var(--color-warning-bg)', color: 'var(--color-warning)' }}><Clock size={26} /></div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Request Submitted</h1>
            <p className="text-sm text-secondary mb-5">
              JazakAllah Khair! Our Admin team will review your request, contact you on WhatsApp with account details, and update the remaining balance once payment is confirmed by Admin or the Mosque Committee.
            </p>
            <div className="flex-col gap-2 text-sm mb-5" style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 14, textAlign: 'left' }}>
              <div className="flex justify-between"><span className="text-secondary">Request ID</span><strong>{receipt.id}</strong></div>
              <div className="flex justify-between"><span className="text-secondary">Status</span><strong style={{ color: 'var(--color-warning)' }}>{receipt.status}</strong></div>
              <div className="flex justify-between"><span className="text-secondary">Mosque</span><strong>{rMosque?.name}</strong></div>
              <div className="flex justify-between"><span className="text-secondary">Campaign</span><strong>{rReq?.title}</strong></div>
              <div className="flex justify-between"><span className="text-secondary">WhatsApp</span><strong>{receipt.phone || '—'}</strong></div>
              <div className="flex justify-between"><span className="text-secondary">Preferred Method</span><strong>{receipt.paymentMethod}</strong></div>
              <div className="flex justify-between"><span className="text-secondary">Date</span><strong>{formatDate(receipt.date)}</strong></div>
              <div className="flex justify-between" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 8 }}><span>Requested Amount</span><strong className="text-primary">{formatPKR(receipt.amount)}</strong></div>
            </div>
            <div className="flex justify-center gap-3 flex-wrap">
              <button type="button" onClick={() => printDonationReceipt({ donation: receipt, mosque: rMosque, requirement: rReq })} className="btn btn-primary btn-sm">
                <Printer size={15} /> Print / Save Summary
              </button>
              <Link to="/donor/my-donations" className="btn btn-soft btn-sm">Track Request</Link>
              <button type="button" onClick={() => setReceipt(null)} className="btn btn-outline btn-sm">New Request</button>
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
          <h1>Submit a Donation Request</h1>
          <p>Choose your amount, share your WhatsApp number, and receive verified account details after Admin approval.</p>
        </div>
      </section>
      <section className="section-sm">
        <div className="container">
          <div className="donate-layout">
            <DonationForm form={form} errors={errors} mosques={selectable} requirements={requirements} onChange={handleChange} onSelectAmount={(a) => handleChange('amount', a)} onSubmit={handleSubmit} submitting={submitting} />
            <div className="flex-col gap-4">
              <DonationSummary mosque={getMosqueById(form.mosqueId)} requirement={getRequirementById(form.requirementId)} amount={form.amount} />
              <div className="card card-body islamic-pattern-bg" style={{ borderColor: 'rgba(212,175,55,0.4)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <i className="fa-solid fa-hand-holding-heart text-gold" style={{ fontSize: '1.1rem' }} aria-hidden="true" />
                  <h3 style={{ fontSize: '1.02rem' }}>Bulk / Managed Donation Fund</h3>
                </div>
                <p className="text-xs text-secondary mb-4" style={{ lineHeight: 1.6 }}>
                  Want to donate a large amount together (e.g., <strong>Rs. 50,000 or Rs. 100,000+</strong>)? Hand it over to our Admin team via WhatsApp and we will distribute it across verified mosques <strong>in your name</strong>.
                </p>
                <a
                  href={buildWhatsAppUrl(
                    ADMIN_WHATSAPP,
                    `Assalamu Alaikum! My name is ${currentUser?.name || 'a donor'}. I would like to contribute a Bulk / Managed Donation Fund on AL-MINAR so Admin can distribute it across needy mosques in my name.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp btn-sm w-full"
                >
                  <i className="fa-brands fa-whatsapp" style={{ fontSize: '1rem' }} aria-hidden="true" />
                  Contact Admin for Bulk Fund
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
