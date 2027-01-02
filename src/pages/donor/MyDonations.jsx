import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Printer, Eye } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDate, formatPKR, isDonationConfirmed } from '../../utils/currency';
import { printDonationReceipt } from '../../utils/receipt';
import { DONOR_NAV } from './donorNav';

export default function MyDonations() {
  const { currentUser } = useAuth();
  const { mosques, requirements } = useMosques();
  const { donations, deleteDonation } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [viewing, setViewing] = useState(null);

  const mine = donations.filter((d) => d.donorId === currentUser?.id || d.email?.toLowerCase() === currentUser?.email?.toLowerCase());

  const handleRemove = async (d) => {
    const ok = await confirm({
      title: 'Remove Request?',
      message: `Remove donation request ${d.id} (${formatPKR(d.amount)})?`,
      confirmText: 'Remove',
      variant: 'danger',
    });
    if (!ok) return;
    deleteDonation(d.id);
    showToast('Donation request removed.', 'info');
  };

  const columns = [
    { key: 'id', label: 'Request ID', render: (d) => <div><strong>{d.id}</strong>{d.referenceId && <div className="text-xs text-secondary">{d.referenceId}</div>}</div> },
    { key: 'mosque', label: 'Mosque', render: (d) => mosques.find((m) => m.id === d.mosqueId)?.name || '—' },
    { key: 'req', label: 'Campaign', render: (d) => requirements.find((r) => r.id === d.requirementId)?.title || '—' },
    { key: 'amount', label: 'Amount', render: (d) => <strong className="text-primary">{formatPKR(d.amount)}</strong> },
    { key: 'date', label: 'Date', render: (d) => formatDate(d.date) },
    { key: 'status', label: 'Status', render: (d) => <Badge variant={getStatusBadgeVariant(d.status)}>{d.status}</Badge> },
    {
      key: 'act',
      label: 'Actions',
      render: (d) => (
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => setViewing(d)} title="View details"><Eye size={14} /></button>
          <button type="button" className="btn btn-soft btn-sm btn-icon" onClick={() => printDonationReceipt({ donation: d, mosque: mosques.find((m) => m.id === d.mosqueId), requirement: requirements.find((r) => r.id === d.requirementId) })} title="Print / Download Receipt"><Printer size={14} /></button>
          {!isDonationConfirmed(d.status) && <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => handleRemove(d)} title="Remove"><Trash2 size={14} /></button>}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout roleLabel="Donor Account" navItems={DONOR_NAV} pageTitle="My Donations">
      <div className="flex justify-between items-center flex-wrap gap-3 mb-5">
        <p className="text-xs text-secondary">Track request approvals, print PDF receipts, or remove unconfirmed requests.</p>
        <Link to="/donate" className="btn btn-primary btn-sm">New Donation</Link>
      </div>
      <DataTable columns={columns} rows={mine} emptyTitle="No donations yet" />

      <Modal
        isOpen={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={`Donation ${viewing?.id || ''}`}
        footer={
          viewing && (
            <Button variant="primary" onClick={() => printDonationReceipt({ donation: viewing, mosque: mosques.find((m) => m.id === viewing.mosqueId), requirement: requirements.find((r) => r.id === viewing.requirementId) })}>
              <Printer size={15} /> Print / Save PDF
            </Button>
          )
        }
      >
        {viewing && (
          <div className="flex-col gap-3 text-sm">
            {viewing.status === 'Pending Approval' && (
              <div className="ui-alert ui-alert-warning"><span className="ui-alert-text">Waiting for Admin to approve your request and contact you on WhatsApp with payment account details.</span></div>
            )}
            {viewing.status === 'Awaiting Payment' && (
              <div className="ui-alert ui-alert-info"><span className="ui-alert-text">Approved! Please complete the transfer using the details shared on WhatsApp ({viewing.phone || 'your WhatsApp'}). Admin or the Mosque Committee will confirm once received.</span></div>
            )}
            <div className="flex justify-between"><span className="text-secondary">Amount</span><strong className="text-primary">{formatPKR(viewing.amount)}</strong></div>
            <div className="flex justify-between"><span className="text-secondary">Status</span><Badge variant={getStatusBadgeVariant(viewing.status)}>{viewing.status}</Badge></div>
            <div className="flex justify-between"><span className="text-secondary">Mosque</span><strong>{mosques.find((m) => m.id === viewing.mosqueId)?.name || '—'}</strong></div>
            <div className="flex justify-between"><span className="text-secondary">Campaign</span><strong>{requirements.find((r) => r.id === viewing.requirementId)?.title || '—'}</strong></div>
            {viewing.phone && <div className="flex justify-between"><span className="text-secondary">WhatsApp</span><span>{viewing.phone}</span></div>}
            <div className="flex justify-between"><span className="text-secondary">Method</span><span>{viewing.paymentMethod || '—'}</span></div>
            {viewing.referenceId && <div className="flex justify-between"><span className="text-secondary">Reference</span><code>{viewing.referenceId}</code></div>}
            {viewing.confirmedBy && <div className="flex justify-between"><span className="text-secondary">Confirmed By</span><strong>{viewing.confirmedBy}</strong></div>}
            <div className="flex justify-between"><span className="text-secondary">Date</span><span>{formatDate(viewing.date)}</span></div>
            {viewing.message && <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 10 }}><div className="text-xs text-secondary mb-1">Message</div><p className="text-sm">“{viewing.message}”</p></div>}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
