import { useMemo, useState } from 'react';
import { Check, X, Ban, Eye, Landmark, Smartphone, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import { useMosques } from '../../hooks/useMosques';
import { useToast } from '../../hooks/useToast';
import { MOSQUE_STATUSES } from '../../utils/constants';
import { ADMIN_NAV } from './adminNav';

export default function ManageMosques() {
  const { mosques, updateMosqueStatus, deleteMosque } = useMosques();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mosques.filter((m) => (!q || `${m.name} ${m.city} ${m.area}`.toLowerCase().includes(q)) && (!statusFilter || m.status === statusFilter));
  }, [mosques, search, statusFilter]);

  const columns = [
    { key: 'name', label: 'Mosque', render: (m) => <div><div className="font-semibold">{m.name}</div><div className="text-xs text-secondary">{m.area}, {m.city}</div></div> },
    { key: 'bank', label: 'Bank / Mobile', render: (m) => <div className="text-xs"><div className="font-medium">{m.bankAccount?.bankName || '—'}</div><div className="text-secondary">{m.bankAccount?.registeredMobile || m.contactNumber}</div></div> },
    { key: 'status', label: 'Status', render: (m) => <Badge variant={getStatusBadgeVariant(m.status)}>{m.status}</Badge> },
    {
      key: 'actions',
      label: 'Actions',
      render: (m) => (
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => setViewing(m)}><Eye size={15} /></button>
          {m.status !== 'Verified' && <button type="button" className="btn btn-soft btn-sm btn-icon" onClick={() => { updateMosqueStatus(m.id, 'Verified'); showToast('Verified!', 'success'); }}><Check size={15} /></button>}
          {m.status !== 'Rejected' && <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => { updateMosqueStatus(m.id, 'Rejected'); showToast('Rejected.', 'info'); }}><X size={15} /></button>}
          {m.status === 'Verified' && <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => { updateMosqueStatus(m.id, 'Suspended'); showToast('Suspended.', 'info'); }}><Ban size={15} /></button>}
          <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleting(m)}><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Manage Mosques">
      <div className="filters-bar" style={{ gridTemplateColumns: '1.8fr 1fr' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search mosque, city, or area..." />
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} placeholder="All Statuses" options={MOSQUE_STATUSES} />
      </div>
      <DataTable columns={columns} rows={filtered} emptyTitle="No mosques registered yet" />
      <Modal isOpen={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing?.name || 'Details'} wide>
        {viewing && (
          <div className="flex-col gap-4 text-sm">
            <div className="grid-2">
              <div><span className="text-secondary text-xs">City / Area</span><div className="font-medium">{viewing.area}, {viewing.city}</div></div>
              <div><span className="text-secondary text-xs">Reg. No</span><div className="font-medium">{viewing.registrationNumber}</div></div>
              <div><span className="text-secondary text-xs">President</span><div className="font-medium">{viewing.presidentName}</div></div>
              <div><span className="text-secondary text-xs">Representative</span><div className="font-medium">{viewing.representativeName}</div></div>
              <div><span className="text-secondary text-xs">Phone</span><div>{viewing.contactNumber}</div></div>
              <div><span className="text-secondary text-xs">Email</span><div>{viewing.contactEmail}</div></div>
            </div>
            {viewing.bankAccount && (
              <div style={{ background: 'var(--color-light-green)', padding: 14, borderRadius: 'var(--radius-sm)' }}>
                <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-2"><Landmark size={14} /> Bank Details</div>
                <div className="grid-2 text-xs" style={{ gap: '8px 14px' }}>
                  <div><span className="text-secondary">Bank:</span> <strong>{viewing.bankAccount.bankName}</strong></div>
                  <div><span className="text-secondary">Title:</span> <strong>{viewing.bankAccount.accountTitle}</strong></div>
                  <div><span className="text-secondary">Account / IBAN:</span> <strong style={{ wordBreak: 'break-all' }}>{viewing.bankAccount.accountNumber}</strong></div>
                  <div className="flex items-center gap-1"><Smartphone size={12} className="text-primary" /> <strong>{viewing.bankAccount.registeredMobile}</strong></div>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
      <Modal isOpen={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete Mosque" footer={<><Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="danger" onClick={() => { deleteMosque(deleting.id); setDeleting(null); showToast('Deleted.', 'info'); }}>Delete</Button></>}>
        <p className="text-sm text-secondary">Delete <strong>{deleting?.name}</strong> and its requirements?</p>
      </Modal>
    </DashboardLayout>
  );
}
