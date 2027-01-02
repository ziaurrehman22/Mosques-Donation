import { useState } from 'react';
import { Check, X, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDate, formatPKR } from '../../utils/currency';
import { ADMIN_NAV } from './adminNav';

export default function ManageWithdrawals() {
  const { mosques } = useMosques();
  const { withdrawals, updateWithdrawalStatus, deleteWithdrawal } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [approving, setApproving] = useState(null);
  const [payoutRef, setPayoutRef] = useState('');

  const confirmApprove = () => {
    updateWithdrawalStatus(approving.id, 'Approved', payoutRef.trim());
    setApproving(null);
    setPayoutRef('');
    showToast('Withdrawal approved!', 'success');
  };

  const columns = [
    { key: 'id', label: 'ID', render: (w) => <strong>{w.id}</strong> },
    { key: 'mosque', label: 'Mosque', render: (w) => mosques.find((m) => m.id === w.mosqueId)?.name || '—' },
    { key: 'amount', label: 'Amount', render: (w) => <strong className="text-primary">{formatPKR(w.amount)}</strong> },
    { key: 'reason', label: 'Reason' },
    { key: 'payoutRef', label: 'Payout Ref', render: (w) => w.payoutRef || '—' },
    { key: 'date', label: 'Date', render: (w) => formatDate(w.date) },
    { key: 'status', label: 'Status', render: (w) => <Badge variant={getStatusBadgeVariant(w.status)}>{w.status}</Badge> },
    {
      key: 'act',
      label: 'Actions',
      render: (w) => (
        <div className="flex gap-2">
          {w.status === 'Pending' && (
            <>
              <button type="button" className="btn btn-soft btn-sm btn-icon" onClick={() => setApproving(w)} title="Approve"><Check size={14} /></button>
              <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={async () => {
                if (await confirm({ title: 'Reject Withdrawal?', message: `Reject ${w.id}?`, confirmText: 'Reject', variant: 'warning' })) {
                  updateWithdrawalStatus(w.id, 'Rejected'); showToast('Rejected.', 'warning');
                }
              }} title="Reject"><X size={14} /></button>
            </>
          )}
          <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={async () => {
            if (await confirm({ title: 'Delete Withdrawal?', message: `Delete ${w.id}?`, confirmText: 'Delete', variant: 'danger' })) {
              deleteWithdrawal(w.id); showToast('Deleted.', 'info');
            }
          }} title="Delete"><Trash2 size={14} /></button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Withdrawals">
      <DataTable columns={columns} rows={withdrawals} emptyTitle="No withdrawal requests yet" />
      <Modal
        isOpen={Boolean(approving)}
        onClose={() => { setApproving(null); setPayoutRef(''); }}
        title={`Approve ${approving?.id || ''}`}
        footer={<><Button variant="ghost" onClick={() => setApproving(null)}>Cancel</Button><Button variant="primary" onClick={confirmApprove}>Confirm Approval</Button></>}
      >
        <p className="text-sm text-secondary mb-4">Approve payout of <strong>{formatPKR(approving?.amount)}</strong> ({approving?.bankSummary || 'No bank summary'}).</p>
        <Input label="Payout Reference (Optional)" name="payoutRef" placeholder="e.g., bank transfer reference" value={payoutRef} onChange={(e) => setPayoutRef(e.target.value)} />
      </Modal>
    </DashboardLayout>
  );
}
