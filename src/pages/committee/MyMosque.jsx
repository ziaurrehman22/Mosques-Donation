import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Clock, Edit3, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useToast } from '../../hooks/useToast';
import { PAKISTANI_CITIES } from '../../utils/constants';
import { COMMITTEE_NAV } from './committeeNav';

export default function MyMosque() {
  const { currentUser, logout } = useAuth();
  const { mosques, updateMosque, deleteMosque } = useMosques();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const mosque = mosques.find((m) => m.id === currentUser?.mosqueId);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [form, setForm] = useState({
    name: mosque?.name || '', city: mosque?.city || '', area: mosque?.area || '', address: mosque?.address || '',
    description: mosque?.description || '', contactNumber: mosque?.contactNumber || '',
    contactEmail: mosque?.contactEmail || '', capacity: mosque?.capacity || 500, representativeName: mosque?.representativeName || '',
  });

  if (!mosque) return <DashboardLayout roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} pageTitle="My Mosque"><EmptyState title="No mosque linked" /></DashboardLayout>;

  return (
    <DashboardLayout roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} pageTitle="My Mosque">
      <div className="mosque-hero-cover mb-5" style={{ height: 220 }}>
        <img src={mosque.coverImage} alt={mosque.name} />
        <div className="mosque-hero-overlay">
          <div className="flex justify-between items-center flex-wrap gap-3 w-full">
            <div className="mosque-hero-info">
              <div className="mb-2"><Badge variant={getStatusBadgeVariant(mosque.status)}>{mosque.verified ? <ShieldCheck size={12} /> : <Clock size={12} />} {mosque.status}</Badge></div>
              <h1 style={{ fontSize: '1.5rem' }}>{mosque.name}</h1>
              <p className="text-xs" style={{ opacity: 0.9 }}>{mosque.area}, {mosque.city}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline-white" size="sm" onClick={() => setEditing((v) => !v)}><Edit3 size={14} /> {editing ? 'Cancel' : 'Edit'}</Button>
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}><Trash2 size={14} /> Remove</Button>
            </div>
          </div>
        </div>
      </div>

      {editing ? (
        <form onSubmit={(e) => { e.preventDefault(); updateMosque(mosque.id, { ...form, shortDescription: form.description.slice(0, 120) }); setEditing(false); showToast('Updated!', 'success'); }} className="card card-body flex-col gap-4">
          <div className="form-grid-2">
            <Input label="Name" name="name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
            <Select label="City" name="city" required options={PAKISTANI_CITIES} value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
            <Input label="Area" name="area" required value={form.area} onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))} />
            <Input label="Capacity" name="capacity" type="number" value={form.capacity} onChange={(e) => setForm((p) => ({ ...p, capacity: Number(e.target.value) }))} />
            <Input label="Representative" name="rep" value={form.representativeName} onChange={(e) => setForm((p) => ({ ...p, representativeName: e.target.value }))} />
            <Input label="Phone" name="phone" value={form.contactNumber} onChange={(e) => setForm((p) => ({ ...p, contactNumber: e.target.value }))} />
          </div>
          <Input label="Address" name="address" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
          <textarea className="form-control" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}><Button type="submit" variant="primary">Save</Button></div>
        </form>
      ) : (
        <div className="grid-2">
          <div className="card card-body"><h3 className="mb-2" style={{ fontSize: '1.05rem' }}>About</h3><p className="text-sm text-secondary">{mosque.description}</p></div>
          <div className="card card-body flex-col gap-2 text-sm">
            <h3 className="mb-1" style={{ fontSize: '1.05rem' }}>Details &amp; Bank</h3>
            <div><span className="text-secondary">Reg:</span> <strong>{mosque.registrationNumber}</strong></div>
            <div><span className="text-secondary">Address:</span> {mosque.address}</div>
            <div><span className="text-secondary">President:</span> {mosque.presidentName}</div>
            <div><span className="text-secondary">Phone:</span> {mosque.contactNumber}</div>
            {mosque.bankAccount && (
              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 8, marginTop: 4 }} className="flex-col gap-1 text-xs">
                <div><span className="text-secondary">Bank:</span> <strong>{mosque.bankAccount.bankName}</strong></div>
                <div><span className="text-secondary">Title:</span> {mosque.bankAccount.accountTitle}</div>
                <div style={{ wordBreak: 'break-all' }}><span className="text-secondary">Account/IBAN:</span> {mosque.bankAccount.accountNumber}</div>
                <div><span className="text-secondary">Registered Mobile:</span> <strong>{mosque.bankAccount.registeredMobile}</strong></div>
              </div>
            )}
          </div>
        </div>
      )}

      <Modal isOpen={confirmDelete} onClose={() => setConfirmDelete(false)} title="Remove Mosque" footer={<><Button variant="ghost" onClick={() => setConfirmDelete(false)}>Cancel</Button><Button variant="danger" onClick={() => { deleteMosque(mosque.id); setConfirmDelete(false); logout(); showToast('Mosque removed.', 'info'); navigate('/'); }}>Delete</Button></>}>
        <p className="text-sm text-secondary">Permanently remove <strong>{mosque.name}</strong> and its requirements?</p>
      </Modal>
    </DashboardLayout>
  );
}
