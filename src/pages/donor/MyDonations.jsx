import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { formatDate, formatPKR } from '../../utils/currency';
import { DONOR_NAV } from './donorNav';

export default function MyDonations() {
  const { currentUser } = useAuth();
  const { mosques, requirements } = useMosques();
  const { donations, deleteDonation } = useDonations();
  const { showToast } = useToast();
  const [deleting, setDeleting] = useState(null);
  const mine = donations.filter((d) => d.donorId === currentUser?.id || d.email?.toLowerCase() === currentUser?.email?.toLowerCase());

  const columns = [
    { key: 'id', label: 'Receipt', render: (d) => <strong>{d.id}</strong> },
    { key: 'mosque', label: 'Mosque', render: (d) => mosques.find((m) => m.id === d.mosqueId)?.name || '—' },
    { key: 'req', label: 'Need', render: (d) => requirements.find((r) => r.id === d.requirementId)?.title || '—' },
    { key: 'amount', label: 'Amount', render: (d) => <strong className="text-primary">{formatPKR(d.amount)}</strong> },
    { key: 'date', label: 'Date', render: (d) => formatDate(d.date) },
    { key: 'status', label: 'Status', render: (d) => <Badge variant={getStatusBadgeVariant(d.status)}>{d.status}</Badge> },
    { key: 'act', label: '', render: (d) => d.status !== 'Approved' ? <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleting(d)}><Trash2 size={14} /></button> : null },
  ];

  return (
    <DashboardLayout roleLabel="Donor Account" navItems={DONOR_NAV} pageTitle="My Donations">
      <div className="flex justify-between items-center mb-5"><p className="text-xs text-secondary">Pending entries can be removed.</p><Link to="/donate" className="btn btn-primary btn-sm">New Donation</Link></div>
      <DataTable columns={columns} rows={mine} emptyTitle="No donations yet" />
      <Modal isOpen={Boolean(deleting)} onClose={() => setDeleting(null)} title="Remove Donation" footer={<><Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="danger" onClick={() => { deleteDonation(deleting.id); setDeleting(null); showToast('Removed.', 'info'); }}>Remove</Button></>}>
        <p className="text-sm text-secondary">Remove <strong>{deleting?.id}</strong> ({formatPKR(deleting?.amount)})?</p>
      </Modal>
    </DashboardLayout>
  );
}
