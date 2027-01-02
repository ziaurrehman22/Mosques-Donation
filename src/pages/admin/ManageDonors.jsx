import { useState } from 'react';
import { Check, X, Ban, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDate, formatPKR, isDonationConfirmed } from '../../utils/currency';
import { ROLES } from '../../utils/constants';
import { ADMIN_NAV } from './adminNav';

const TABS = ['All', 'Pending Committee', 'Committees', 'Donors'];

export default function ManageDonors() {
  const { users, updateUserStatus, deleteUser } = useAuth();
  const { donations } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [tab, setTab] = useState('All');

  const filtered = users.filter((u) => {
    if (tab === 'Pending Committee') return u.role === ROLES.COMMITTEE && u.accountStatus === 'Pending Approval';
    if (tab === 'Committees') return u.role === ROLES.COMMITTEE;
    if (tab === 'Donors') return u.role === ROLES.DONOR;
    return true;
  });

  const rows = filtered.map((u) => {
    const mine = donations.filter((x) => x.donorId === u.id || x.email?.toLowerCase() === u.email?.toLowerCase());
    return {
      ...u,
      count: mine.length,
      total: mine.filter((x) => isDonationConfirmed(x.status)).reduce((s, x) => s + Number(x.amount), 0),
    };
  });

  const setStatus = async (u, status, variant = 'primary') => {
    const ok = await confirm({
      title: `Set account as ${status}?`,
      message: `Update "${u.name}" (${u.role}) account status to ${status}?`,
      confirmText: status === 'Active' ? 'Approve' : status,
      variant,
    });
    if (!ok) return;
    updateUserStatus(u.id, status);
    showToast(`${u.name} marked as ${status}.`, status === 'Active' ? 'success' : 'warning');
  };

  const handleRemove = async (u) => {
    const ok = await confirm({ title: 'Remove User?', message: `Remove "${u.name}" (${u.email})?`, confirmText: 'Remove', variant: 'danger' });
    if (!ok) return;
    deleteUser(u.id);
    showToast('User removed.', 'info');
  };

  const columns = [
    { key: 'name', label: 'User', render: (u) => <div><div className="font-semibold">{u.name}</div><div className="text-xs text-secondary">{u.email}</div></div> },
    { key: 'role', label: 'Role', render: (u) => <Badge variant={u.role === ROLES.COMMITTEE ? 'gold' : 'neutral'}>{u.role === ROLES.COMMITTEE ? 'Committee' : 'Donor'}</Badge> },
    { key: 'accountStatus', label: 'Status', render: (u) => <Badge variant={getStatusBadgeVariant(u.accountStatus || 'Active')}>{u.accountStatus || 'Active'}</Badge> },
    { key: 'total', label: 'Donated', render: (u) => u.role === ROLES.COMMITTEE ? <span className="text-xs text-secondary">N/A</span> : <strong className="text-primary">{formatPKR(u.total)}</strong> },
    { key: 'joinedAt', label: 'Joined', render: (u) => <span className="text-xs">{formatDate(u.joinedAt)}</span> },
    {
      key: 'act',
      label: 'Actions',
      render: (u) => (
        <div className="flex gap-2">
          {(u.accountStatus === 'Pending Approval' || u.accountStatus === 'Rejected' || u.accountStatus === 'Suspended') && (
            <button type="button" className="btn btn-soft btn-sm btn-icon" onClick={() => setStatus(u, 'Active', 'primary')} title="Approve / Activate"><Check size={14} /></button>
          )}
          {u.accountStatus === 'Pending Approval' && (
            <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => setStatus(u, 'Rejected', 'warning')} title="Reject"><X size={14} /></button>
          )}
          {u.accountStatus === 'Active' && (
            <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => setStatus(u, 'Suspended', 'warning')} title="Suspend"><Ban size={14} /></button>
          )}
          <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => handleRemove(u)} title="Remove"><Trash2 size={14} /></button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Users & Approvals">
      <div className="tabs">
        {TABS.map((t) => {
          const count = t === 'All' ? users.length
            : t === 'Pending Committee' ? users.filter((u) => u.role === ROLES.COMMITTEE && u.accountStatus === 'Pending Approval').length
            : t === 'Committees' ? users.filter((u) => u.role === ROLES.COMMITTEE).length
            : users.filter((u) => u.role === ROLES.DONOR).length;
          return <button key={t} type="button" className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t} ({count})</button>;
        })}
      </div>
      <DataTable columns={columns} rows={rows} emptyTitle="No users in this view" />
    </DashboardLayout>
  );
}
