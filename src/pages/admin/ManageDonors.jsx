import { Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import { useAuth } from '../../hooks/useAuth';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDate, formatPKR } from '../../utils/currency';
import { ADMIN_NAV } from './adminNav';

export default function ManageDonors() {
  const { donors, deleteUser } = useAuth();
  const { donations } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();

  const rows = donors.map((d) => {
    const mine = donations.filter((x) => x.donorId === d.id || x.email?.toLowerCase() === d.email.toLowerCase());
    return { ...d, count: mine.length, total: mine.filter((x) => x.status === 'Approved').reduce((s, x) => s + Number(x.amount), 0) };
  });

  const handleRemove = async (u) => {
    const ok = await confirm({
      title: 'Remove Donor?',
      message: `Remove "${u.name}" (${u.email}) from the donors list?`,
      confirmText: 'Remove',
      variant: 'danger',
    });
    if (!ok) return;
    deleteUser(u.id);
    showToast('Donor removed.', 'info');
  };

  const columns = [
    { key: 'name', label: 'Donor', render: (u) => <div><div className="font-semibold">{u.name}</div><div className="text-xs text-secondary">{u.email}</div></div> },
    { key: 'phone', label: 'Phone', render: (u) => u.phone || '—' },
    { key: 'count', label: 'Donations' },
    { key: 'total', label: 'Approved Total', render: (u) => <strong className="text-primary">{formatPKR(u.total)}</strong> },
    { key: 'joinedAt', label: 'Joined', render: (u) => formatDate(u.joinedAt) },
    { key: 'act', label: '', render: (u) => <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => handleRemove(u)} title="Remove donor"><Trash2 size={14} /></button> },
  ];

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Donors">
      <DataTable columns={columns} rows={rows} emptyTitle="No donors yet" />
    </DashboardLayout>
  );
}
