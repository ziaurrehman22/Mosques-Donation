import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDate, formatPKR } from '../../utils/currency';
import { DONOR_NAV } from './donorNav';

export default function MyDonations() {
  const { currentUser } = useAuth();
  const { mosques, requirements } = useMosques();
  const { donations, deleteDonation } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const mine = donations.filter((d) => d.donorId === currentUser?.id || d.email?.toLowerCase() === currentUser?.email?.toLowerCase());

  const handleRemove = async (d) => {
    const ok = await confirm({
      title: 'Remove Donation?',
      message: `Remove pending donation ${d.id} (${formatPKR(d.amount)})?`,
      confirmText: 'Remove',
      variant: 'danger',
    });
    if (!ok) return;
    deleteDonation(d.id);
    showToast('Donation removed.', 'info');
  };

  const columns = [
    { key: 'id', label: 'Receipt', render: (d) => <strong>{d.id}</strong> },
    { key: 'mosque', label: 'Mosque', render: (d) => mosques.find((m) => m.id === d.mosqueId)?.name || '—' },
    { key: 'req', label: 'Need', render: (d) => requirements.find((r) => r.id === d.requirementId)?.title || '—' },
    { key: 'amount', label: 'Amount', render: (d) => <strong className="text-primary">{formatPKR(d.amount)}</strong> },
    { key: 'date', label: 'Date', render: (d) => formatDate(d.date) },
    { key: 'status', label: 'Status', render: (d) => <Badge variant={getStatusBadgeVariant(d.status)}>{d.status}</Badge> },
    { key: 'act', label: '', render: (d) => d.status !== 'Approved' ? <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => handleRemove(d)} title="Remove donation"><Trash2 size={14} /></button> : null },
  ];

  return (
    <DashboardLayout roleLabel="Donor Account" navItems={DONOR_NAV} pageTitle="My Donations">
      <div className="flex justify-between items-center mb-5"><p className="text-xs text-secondary">Pending entries can be removed.</p><Link to="/donate" className="btn btn-primary btn-sm">New Donation</Link></div>
      <DataTable columns={columns} rows={mine} emptyTitle="No donations yet" />
    </DashboardLayout>
  );
}
