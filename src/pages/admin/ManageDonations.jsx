import { useState } from 'react';
import { Check, CheckCircle2, X, Trash2, Printer } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { buildWhatsAppUrl, formatDate, formatPKR, isDonationConfirmed } from '../../utils/currency';
import { printDonationReceipt } from '../../utils/receipt';
import { ADMIN_NAV } from './adminNav';

const TABS = ['All', 'Pending Approval', 'Awaiting Payment', 'Confirmed', 'Rejected'];

export default function ManageDonations() {
  const { mosques, requirements } = useMosques();
  const {
    donations,
    totalDonatedAll,
    pendingDonationsCount,
    awaitingPaymentCount,
    approveDonationRequest,
    confirmDonationPayment,
    rejectDonation,
    deleteDonation,
  } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [activeTab, setActiveTab] = useState('Pending Approval');

  const rows = donations.filter((d) => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Confirmed') return isDonationConfirmed(d.status);
    return d.status === activeTab;
  });

  const getWhatsAppLink = (d) => {
    const mosque = mosques.find((m) => m.id === d.mosqueId);
    const req = requirements.find((r) => r.id === d.requirementId);
    const bankInfo = mosque?.bankAccount
      ? `\n\n*Bank Account Details:*\nBank: ${mosque.bankAccount.bankName}\nTitle: ${mosque.bankAccount.accountTitle}\nAccount/IBAN: ${mosque.bankAccount.accountNumber}`
      : '';
    const msg = `Assalamu Alaikum ${d.actualDonorName || d.donorName},\n\nThank you for your donation request (*${d.id}*) on *AL-MINAR*.\nMosque: ${mosque?.name || '—'}\nCampaign: ${req?.title || '—'}\nAmount: *${formatPKR(d.amount)}*${bankInfo}\n\nPlease share your payment screenshot here once transferred so we can confirm it and update the remaining balance. JazakAllah Khair!`;
    return buildWhatsAppUrl(d.phone, msg);
  };

  const handleApproveRequest = async (d) => {
    const ok = await confirm({
      title: 'Approve Donation Request?',
      message: `Approve ${d.id} (${formatPKR(d.amount)}) and move to Awaiting Payment so you can send account details on WhatsApp?`,
      confirmText: 'Approve Request',
      variant: 'primary',
    });
    if (!ok) return;
    approveDonationRequest(d.id);
    showToast(`Request ${d.id} approved! Now contact donor on WhatsApp.`, 'success');
  };

  const handleConfirmPayment = async (d) => {
    const ok = await confirm({
      title: 'Confirm Payment Received?',
      message: `Confirm that ${formatPKR(d.amount)} for ${d.id} has been received? This amount will be added to the campaign total and subtracted from the remaining balance.`,
      confirmText: 'Confirm Payment',
      variant: 'primary',
    });
    if (!ok) return;
    confirmDonationPayment(d.id, 'Admin');
    showToast(`Payment confirmed for ${d.id}! Campaign balance updated.`, 'success');
  };

  const handleReject = async (d) => {
    const ok = await confirm({
      title: 'Reject Donation?',
      message: `Reject ${d.id} (${formatPKR(d.amount)})?`,
      confirmText: 'Reject',
      variant: 'warning',
    });
    if (!ok) return;
    rejectDonation(d.id);
    showToast(`Donation ${d.id} rejected.`, 'warning');
  };

  const handleDelete = async (d) => {
    const ok = await confirm({
      title: 'Delete Donation?',
      message: `Permanently delete ${d.id} (${formatPKR(d.amount)})?${isDonationConfirmed(d.status) ? ' The amount will be added back to the remaining balance.' : ''}`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    deleteDonation(d.id);
    showToast('Donation deleted.', 'info');
  };

  const columns = [
    {
      key: 'id',
      label: 'ID / WhatsApp',
      render: (d) => (
        <div>
          <strong className="text-xs">{d.id}</strong>
          <div className="text-xs text-secondary">{d.phone || 'No WhatsApp'}</div>
        </div>
      ),
    },
    { key: 'donor', label: 'Donor', render: (d) => <div><div className="font-medium">{d.donorName}</div><div className="text-xs text-secondary">{d.paymentMethod}</div></div> },
    { key: 'mosque', label: 'Mosque / Need', render: (d) => <div><div className="text-xs font-semibold">{mosques.find((m) => m.id === d.mosqueId)?.name || '—'}</div><div className="text-xs text-secondary">{requirements.find((r) => r.id === d.requirementId)?.title || '—'}</div></div> },
    { key: 'amount', label: 'Amount', render: (d) => <strong className="text-primary">{formatPKR(d.amount)}</strong> },
    { key: 'date', label: 'Date', render: (d) => <span className="text-xs">{formatDate(d.date)}</span> },
    {
      key: 'status',
      label: 'Status',
      render: (d) => (
        <div>
          <Badge variant={getStatusBadgeVariant(d.status)}>{d.status}</Badge>
          {d.confirmedBy && <div className="text-xs text-secondary" style={{ marginTop: 2 }}>by {d.confirmedBy}</div>}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (d) => {
        const waUrl = getWhatsAppLink(d);
        return (
          <div className="flex gap-2 flex-wrap">
            {d.status === 'Pending Approval' && (
              <button type="button" className="btn btn-soft btn-sm" onClick={() => handleApproveRequest(d)} title="Approve Request">
                <Check size={14} /> Approve
              </button>
            )}
            {(d.status === 'Awaiting Payment' || d.status === 'Pending Approval') && waUrl && (
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm btn-icon" title="Send account on WhatsApp" aria-label="Contact on WhatsApp">
                <i className="fa-brands fa-whatsapp" style={{ fontSize: '1rem' }} aria-hidden="true" />
              </a>
            )}
            {d.status === 'Awaiting Payment' && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleConfirmPayment(d)} title="Confirm Payment Received">
                <CheckCircle2 size={14} /> Confirm Paid
              </button>
            )}
            {(d.status === 'Pending Approval' || d.status === 'Awaiting Payment') && (
              <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => handleReject(d)} title="Reject">
                <X size={15} />
              </button>
            )}
            <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => printDonationReceipt({ donation: d, mosque: mosques.find((m) => m.id === d.mosqueId), requirement: requirements.find((r) => r.id === d.requirementId) })} title="Print Receipt">
              <Printer size={14} />
            </button>
            <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(d)} title="Delete">
              <Trash2 size={14} />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Donations & WhatsApp Flow">
      <p className="text-sm text-secondary mb-4">
        Pending Requests: <strong>{pendingDonationsCount}</strong> • Awaiting Payment: <strong>{awaitingPaymentCount}</strong> • Confirmed Total: <strong className="text-primary">{formatPKR(totalDonatedAll)}</strong>
      </p>
      <div className="tabs">
        {TABS.map((t) => {
          const count = t === 'All' ? donations.length
            : t === 'Confirmed' ? donations.filter((d) => isDonationConfirmed(d.status)).length
            : donations.filter((d) => d.status === t).length;
          return <button key={t} type="button" className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t} ({count})</button>;
        })}
      </div>
      <DataTable columns={columns} rows={rows} emptyTitle={`No ${activeTab.toLowerCase()} donations`} />
    </DashboardLayout>
  );
}
