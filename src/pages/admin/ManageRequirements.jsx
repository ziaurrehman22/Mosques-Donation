import { useState } from 'react';
import { Check, X, CheckCircle2, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Select from '../../components/common/Select';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import { useMosques } from '../../hooks/useMosques';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { REQUIREMENT_STATUSES } from '../../utils/constants';
import { calculateProgress, formatPKR } from '../../utils/currency';
import { ADMIN_NAV } from './adminNav';

export default function AdminManageRequirements() {
  const { mosques, requirements, updateRequirement, deleteRequirement } = useMosques();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [statusFilter, setStatusFilter] = useState('');
  const rows = statusFilter ? requirements.filter((r) => r.status === statusFilter) : requirements;

  const setStatus = async (r, status, variant = 'primary') => {
    const ok = await confirm({
      title: `Mark Requirement as ${status}?`,
      message: `Update "${r.title}" status to ${status}?`,
      confirmText: status === 'Active' ? 'Approve' : status,
      variant,
    });
    if (!ok) return;
    updateRequirement(r.id, { status });
    showToast(`Requirement marked as ${status}.`, status === 'Rejected' ? 'warning' : 'success');
  };

  const handleDelete = async (r) => {
    const ok = await confirm({
      title: 'Delete Requirement?',
      message: `Permanently delete "${r.title}"?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    deleteRequirement(r.id);
    showToast('Requirement deleted.', 'info');
  };

  const columns = [
    { key: 'title', label: 'Requirement', render: (r) => <div><div className="font-medium">{r.title}</div><div className="text-xs text-secondary">{r.category}</div></div> },
    { key: 'mosque', label: 'Mosque', render: (r) => mosques.find((m) => m.id === r.mosqueId)?.name || '—' },
    { key: 'funding', label: 'Funding', render: (r) => <div className="text-xs"><strong>{formatPKR(r.collectedAmount)}</strong> / {formatPKR(r.targetAmount)} ({calculateProgress(r.collectedAmount, r.targetAmount)}%)</div> },
    { key: 'status', label: 'Status', render: (r) => <Badge variant={getStatusBadgeVariant(r.status)}>{r.status}</Badge> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          {r.status === 'Pending' && <button type="button" className="btn btn-soft btn-sm btn-icon" onClick={() => setStatus(r, 'Active', 'primary')} title="Approve"><Check size={14} /></button>}
          {r.status === 'Active' && <button type="button" className="btn btn-soft btn-sm btn-icon" onClick={() => setStatus(r, 'Completed', 'primary')} title="Mark Completed"><CheckCircle2 size={14} /></button>}
          {r.status !== 'Rejected' && <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => setStatus(r, 'Rejected', 'warning')} title="Reject"><X size={14} /></button>}
          <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(r)} title="Delete"><Trash2 size={14} /></button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Requirements">
      <div className="flex justify-between items-center flex-wrap gap-3 mb-5">
        <p className="text-sm text-secondary">Total: <strong>{rows.length}</strong></p>
        <div style={{ minWidth: 180 }}><Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} placeholder="All Statuses" options={REQUIREMENT_STATUSES} /></div>
      </div>
      <DataTable columns={columns} rows={rows} emptyTitle="No requirements yet" />
    </DashboardLayout>
  );
}
