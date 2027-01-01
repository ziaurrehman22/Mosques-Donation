import { CheckCircle2, XCircle, FileText, MapPin, Phone, Mail, Landmark, Smartphone, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import { useMosques } from '../../hooks/useMosques';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDate } from '../../utils/currency';
import { ADMIN_NAV } from './adminNav';

export default function VerificationRequests() {
  const { mosques, updateMosqueStatus, deleteMosque } = useMosques();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const pending = mosques.filter((m) => m.status === 'Pending Verification');

  const handleApprove = async (m) => {
    const ok = await confirm({
      title: 'Approve Mosque?',
      message: `Mark "${m.name}" as Verified and allow it to accept donations?`,
      confirmText: 'Approve & Verify',
      variant: 'primary',
    });
    if (!ok) return;
    updateMosqueStatus(m.id, 'Verified');
    showToast(`${m.name} approved & verified!`, 'success');
  };

  const handleReject = async (m) => {
    const ok = await confirm({
      title: 'Reject Request?',
      message: `Reject the verification request for "${m.name}"?`,
      confirmText: 'Reject',
      variant: 'warning',
    });
    if (!ok) return;
    updateMosqueStatus(m.id, 'Rejected');
    showToast(`${m.name} rejected.`, 'warning');
  };

  const handleDelete = async (m) => {
    const ok = await confirm({
      title: 'Delete Verification Request?',
      message: `Permanently delete "${m.name}" and its verification request? This cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    deleteMosque(m.id);
    showToast('Verification request deleted.', 'info');
  };

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Verification Requests">
      <div className="mb-5"><p className="text-sm text-secondary">Pending: <strong>{pending.length}</strong> — Verify bank account &amp; registered mobile before approving.</p></div>
      {!pending.length ? <EmptyState icon={CheckCircle2} title="No pending requests" /> : (
        <div className="flex-col gap-4">
          {pending.map((m) => (
            <div key={m.id} className="card card-body">
              <div className="flex justify-between items-start flex-wrap gap-3 mb-3">
                <div>
                  <div className="flex items-center flex-wrap gap-2 mb-1"><h3 style={{ fontSize: '1.15rem' }}>{m.name}</h3><Badge variant="warning">Pending Verification</Badge></div>
                  <div className="flex items-center gap-3 flex-wrap text-xs text-secondary"><span className="flex items-center gap-1"><MapPin size={12} /> {m.area}, {m.city}</span><span>{formatDate(m.createdAt)}</span><span>Reg: {m.registrationNumber}</span></div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button variant="primary" size="sm" onClick={() => handleApprove(m)}><CheckCircle2 size={14} /> Approve</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleReject(m)}><XCircle size={14} /> Reject</Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(m)}><Trash2 size={14} /> Delete</Button>
                </div>
              </div>
              <p className="text-sm text-secondary mb-3">{m.description}</p>
              <div className="grid-3 text-xs mb-3" style={{ background: 'var(--color-bg)', padding: 12, borderRadius: 'var(--radius-sm)' }}>
                <div><div className="text-secondary">President / Rep</div><div className="font-medium">{m.presidentName} / {m.representativeName}</div></div>
                <div className="flex-col gap-1"><span className="flex items-center gap-1"><Phone size={12} className="text-primary" /> {m.contactNumber}</span><span className="flex items-center gap-1"><Mail size={12} className="text-primary" /> {m.contactEmail}</span></div>
                <div className="flex items-center gap-1 text-primary font-medium"><FileText size={14} /> <span>{m.certificateName || 'No certificate attached'}</span></div>
              </div>
              {m.bankAccount && (
                <div style={{ background: 'var(--color-light-green)', border: '1px solid rgba(7,91,70,0.16)', padding: 12, borderRadius: 'var(--radius-sm)' }}>
                  <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-2"><Landmark size={14} /> Bank Account Verification</div>
                  <div className="grid-3 text-xs" style={{ gap: '8px 14px' }}>
                    <div><div className="text-secondary">Bank / Wallet</div><div className="font-semibold">{m.bankAccount.bankName}</div></div>
                    <div><div className="text-secondary">Account Title</div><div className="font-semibold">{m.bankAccount.accountTitle}</div></div>
                    <div><div className="text-secondary">Account / IBAN</div><div className="font-semibold">{m.bankAccount.accountNumber}</div></div>
                    <div><div className="text-secondary">Registered Mobile</div><div className="font-semibold text-primary flex items-center gap-1"><Smartphone size={13} /> {m.bankAccount.registeredMobile}</div></div>
                    {m.bankAccount.branchName && <div><div className="text-secondary">Branch</div><div className="font-medium">{m.bankAccount.branchName}</div></div>}
                    {m.bankAccount.accountHolderCnic && <div><div className="text-secondary">Holder CNIC</div><div className="font-medium">{m.bankAccount.accountHolderCnic}</div></div>}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
