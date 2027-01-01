import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit2, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import RequirementForm from '../../components/requirements/RequirementForm';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { calculateProgress, formatPKR } from '../../utils/currency';
import { COMMITTEE_NAV } from './committeeNav';

export default function CommitteeManageRequirements() {
  const { currentUser } = useAuth();
  const { mosques, requirements, updateRequirement, deleteRequirement } = useMosques();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const mosque = mosques.find((m) => m.id === currentUser?.mosqueId);
  const myReqs = mosque ? requirements.filter((r) => r.mosqueId === mosque.id) : [];
  const [editing, setEditing] = useState(null);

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
    { key: 'progress', label: 'Progress', render: (r) => { const p = calculateProgress(r.collectedAmount, r.targetAmount); return <div style={{ minWidth: 140 }}><div className="text-xs" style={{ marginBottom: 4 }}><strong>{formatPKR(r.collectedAmount)}</strong> / {formatPKR(r.targetAmount)} ({p}%)</div><div className="progress-bar-track" style={{ height: 6 }}><div className="progress-bar-fill" style={{ width: `${p}%` }} /></div></div>; } },
    { key: 'status', label: 'Status', render: (r) => <Badge variant={getStatusBadgeVariant(r.status)}>{r.status}</Badge> },
    { key: 'actions', label: 'Actions', render: (r) => <div className="flex gap-2"><button type="button" className="btn btn-soft btn-sm btn-icon" onClick={() => setEditing(r)} title="Edit"><Edit2 size={14} /></button><button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(r)} title="Delete"><Trash2 size={14} /></button></div> },
  ];

  return (
    <DashboardLayout roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} pageTitle="Manage Requirements">
      <div className="flex justify-between items-center mb-5"><h2 style={{ fontSize: '1.2rem' }}>{mosque?.name || 'Requirements'}</h2><Link to="/committee/add-requirement" className="btn btn-primary btn-sm"><PlusCircle size={15} /> Add</Link></div>
      <DataTable columns={columns} rows={myReqs} emptyTitle="No requirements yet" />
      <Modal isOpen={Boolean(editing)} onClose={() => setEditing(null)} title="Edit Requirement" wide>
        {editing && <RequirementForm initialData={editing} onSubmit={(f) => { updateRequirement(editing.id, { title: f.title, category: f.category, description: f.description, targetAmount: Number(f.targetAmount), image: f.imagePreview || editing.image }); setEditing(null); showToast('Requirement updated!', 'success'); }} onCancel={() => setEditing(null)} submitLabel="Save" />}
      </Modal>
    </DashboardLayout>
  );
}
