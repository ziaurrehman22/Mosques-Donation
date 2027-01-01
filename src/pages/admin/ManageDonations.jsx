import { useState } from 'react';
import { Check, X, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDate, formatPKR } from '../../utils/currency';
import { ADMIN_NAV } from './adminNav';

const TABS = ['All', 'Pending Approval', 'Approved', 'Rejected'];

export default function ManageDonations() {
  const { mosques, requirements } = useMosques();
  const { donations, totalDonatedAll, pendingDonationsCount, approveDonation, rejectDonation, deleteDonation } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [activeTab, setActiveTab] = useState('Pending Approval');

  const rows = activeTab === 'All' ? donations : donations.filter((d) => d.status === activeTab);

  const handleApprove = async (d) => {
    const ok = await confirm({
      title: 'Approve Donation?',
      message: `Approve ${d.id} for ${formatPKR(d.amount)} from ${d.donorName}? Requirement progress will update immediately.`,
      confirmText: 'Approve',
      variant: 'primary',
    });
    if (!ok) return;
    approveDonation(d.id);
    showToast(`Approved ${d.id} & progress updated!`, 'success');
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
      message: `Permanently delete ${d.id} (${formatPKR(d.amount)})?${d.status === 'Approved' ? ' The amount will be deducted from the requirement progress.' : ''}`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    deleteDonation(d.id);
    showToast('Donation deleted.', 'info');
  };

  const columns = [
    { key: 'id', label: 'ID / Ref', render: (d) => <div><strong className="text-xs">{d.id}</strong>{d.referenceId && <div className="text-xs text-secondary">{d.referenceId}</div>}</div> },
    { key: 'donor', label: 'Donor', render: (d) => <div><div className="font-medium">{d.donorName}</div><div className="text-xs text-secondary">{d.paymentMethod}</div></div> },
    { key: 'mosque', label: 'Mosque / Need', render: (d) => <div><div className="text-xs font-semibold">{mosques.find((m) => m.id === d.mosqueId)?.name || '—'}</div><div className="text-xs text-secondary">{requirements.find((r) => r.id === d.requirementId)?.title || '—'}</div></div> },
    { key: 'amount', label: 'Amount', render: (d) => <strong className="text-primary">{formatPKR(d.amount)}</strong> },
    { key: 'date', label: 'Date', render: (d) => <span className="text-xs">{formatDate(d.date)}</span> },
    { key: 'status', label: 'Status', render: (d) => <Badge variant={getStatusBadgeVariant(d.status)}>{d.status}</Badge> },
    {
      key: 'actions',
      label: 'Action',
      render: (d) => (
        <div className="flex gap-2">
          {d.status === 'Pending Approval' && (
            <>
              <button type="button" className="btn btn-soft btn-sm btn-icon" onClick={() => handleApprove(d)} title="Approve"><Check size={15} /></button>
              <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => handleReject(d)} title="Reject"><X size={15} /></button>
            </>
          )}
          <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(d)} title="Delete"><Trash2 size={14} /></button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Donation Approvals">
      <p className="text-sm text-secondary mb-4">Pending: <strong>{pendingDonationsCount}</strong> • Approved: <strong className="text-primary">{formatPKR(totalDonatedAll)}</strong></p>
      <div className="tabs">{TABS.map((t) => <button key={t} type="button" className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t} ({t === 'All' ? donations.length : donations.filter((d) => d.status === t).length})</button>)}</div>
      <DataTable columns={columns} rows={rows} emptyTitle={`No ${activeTab.toLowerCase()} donations`} />
    </DashboardLayout>
  );
}
