import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { formatDate, formatPKR } from '../../utils/currency';
import { ADMIN_NAV } from './adminNav';

export default function ManageDonors() {
  const { donors, deleteUser } = useAuth();
  const { donations } = useDonations();
  const { showToast } = useToast();
  const [deleting, setDeleting] = useState(null);

  const rows = donors.map((d) => {
    const mine = donations.filter((x) => x.donorId === d.id || x.email?.toLowerCase() === d.email.toLowerCase());
    return { ...d, count: mine.length, total: mine.filter((x) => x.status === 'Approved').reduce((s, x) => s + Number(x.amount), 0) };
  });

  const columns = [
    { key: 'name', label: 'Donor', render: (u) => <div><div className="font-semibold">{u.name}</div><div className="text-xs text-secondary">{u.email}</div></div> },
    { key: 'phone', label: 'Phone', render: (u) => u.phone || '—' },
    { key: 'count', label: 'Donations' },
    { key: 'total', label: 'Approved Total', render: (u) => <strong className="text-primary">{formatPKR(u.total)}</strong> },
    { key: 'joinedAt', label: 'Joined', render: (u) => formatDate(u.joinedAt) },
    { key: 'act', label: '', render: (u) => <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleting(u)}><Trash2 size={14} /></button> },
  ];

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Donors">
      <DataTable columns={columns} rows={rows} emptyTitle="No donors yet" />
      <Modal isOpen={Boolean(deleting)} onClose={() => setDeleting(null)} title="Remove Donor" footer={<><Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="danger" onClick={() => { deleteUser(deleting.id); setDeleting(null); showToast('Removed.', 'info'); }}>Remove</Button></>}>
        <p className="text-sm text-secondary">Remove <strong>{deleting?.name}</strong>?</p>
      </Modal>
    </DashboardLayout>
  );
}
