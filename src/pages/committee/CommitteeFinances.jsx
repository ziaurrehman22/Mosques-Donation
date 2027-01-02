import { useState } from 'react';
import { Trash2, PlusCircle } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { EXPENSE_CATEGORIES } from '../../utils/constants';
import { formatDate, formatPKR } from '../../utils/currency';
import { COMMITTEE_NAV } from './committeeNav';

export default function CommitteeFinances({ mode = 'withdrawals' }) {
  const { currentUser } = useAuth();
  const { getUserMosque } = useMosques();
  const { withdrawals, expenses, requestWithdrawal, deleteWithdrawal, addExpense, deleteExpense } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const mosque = getUserMosque(currentUser);

  const [wForm, setWForm] = useState({ amount: '', reason: '' });
  const [eForm, setEForm] = useState({ title: '', category: '', amount: '', notes: '' });

  if (!mosque) {
    return (
      <DashboardLayout roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} pageTitle={mode === 'withdrawals' ? 'Withdrawals' : 'Expenses'}>
        <EmptyState title="No mosque linked" description="Register your mosque first to manage finances." />
      </DashboardLayout>
    );
  }

  if (mode === 'expenses') {
    const myExpenses = expenses.filter((e) => e.mosqueId === mosque.id);
    const submitExpense = async (e) => {
      e.preventDefault();
      if (!eForm.title.trim() || !eForm.category || !Number(eForm.amount)) {
        showToast('Fill title, category, and amount.', 'error'); return;
      }
      addExpense({ ...eForm, mosqueId: mosque.id, ownerId: currentUser?.id });
      setEForm({ title: '', category: '', amount: '', notes: '' });
      showToast('Expense recorded for transparency!', 'success');
    };
    const removeExp = async (row) => {
      const ok = await confirm({ title: 'Delete Expense?', message: `Remove "${row.title}" (${formatPKR(row.amount)})?`, confirmText: 'Delete', variant: 'danger' });
      if (!ok) return;
      deleteExpense(row.id);
      showToast('Expense deleted.', 'info');
    };
    return (
      <DashboardLayout roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} pageTitle="Expense Records">
        <form onSubmit={submitExpense} className="card card-body mb-5 flex-col gap-4">
          <h3 style={{ fontSize: '1.05rem' }} className="flex items-center gap-2"><PlusCircle size={17} className="text-primary" /> Record Expense</h3>
          <div className="form-grid-2">
            <Input label="Title" name="title" required placeholder="e.g., Electricity bill" value={eForm.title} onChange={(e) => setEForm((p) => ({ ...p, title: e.target.value }))} />
            <Select label="Category" name="category" required placeholder="Select category" options={EXPENSE_CATEGORIES} value={eForm.category} onChange={(e) => setEForm((p) => ({ ...p, category: e.target.value }))} />
            <Input label="Amount (PKR)" name="amount" type="number" min="1" required value={eForm.amount} onChange={(e) => setEForm((p) => ({ ...p, amount: e.target.value }))} />
            <Input label="Notes (Optional)" name="notes" value={eForm.notes} onChange={(e) => setEForm((p) => ({ ...p, notes: e.target.value }))} />
          </div>
          <div className="flex" style={{ justifyContent: 'flex-end' }}><Button type="submit" variant="primary" size="sm">Add Expense</Button></div>
        </form>
        <DataTable
          columns={[
            { key: 'title', label: 'Expense', render: (r) => <div><div className="font-medium">{r.title}</div><div className="text-xs text-secondary">{r.category}</div></div> },
            { key: 'amount', label: 'Amount', render: (r) => <strong className="text-primary">{formatPKR(r.amount)}</strong> },
            { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
            { key: 'notes', label: 'Notes', render: (r) => r.notes || '—' },
            { key: 'act', label: '', render: (r) => <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => removeExp(r)}><Trash2 size={14} /></button> },
          ]}
          rows={myExpenses}
          emptyTitle="No expenses recorded yet"
        />
      </DashboardLayout>
    );
  }

  const myWithdrawals = withdrawals.filter((w) => w.mosqueId === mosque.id);
  const submitWithdrawal = async (e) => {
    e.preventDefault();
    if (!Number(wForm.amount) || !wForm.reason.trim()) {
      showToast('Enter amount and reason.', 'error'); return;
    }
    const ok = await confirm({ title: 'Submit Withdrawal Request?', message: `Request ${formatPKR(wForm.amount)} for "${wForm.reason}"?`, confirmText: 'Submit Request', variant: 'primary' });
    if (!ok) return;
    requestWithdrawal({
      mosqueId: mosque.id,
      ownerId: currentUser?.id,
      amount: Number(wForm.amount),
      reason: wForm.reason,
      bankSummary: mosque.bankAccount ? `${mosque.bankAccount.bankName} — ${mosque.bankAccount.accountNumber}` : '',
    });
    setWForm({ amount: '', reason: '' });
    showToast('Withdrawal request sent to Admin!', 'success');
  };

  return (
    <DashboardLayout roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} pageTitle="Withdrawal Requests">
      <form onSubmit={submitWithdrawal} className="card card-body mb-5 flex-col gap-4">
        <h3 style={{ fontSize: '1.05rem' }}>Request Payout</h3>
        <div className="form-grid-2">
          <Input label="Amount (PKR)" name="amount" type="number" min="500" required value={wForm.amount} onChange={(e) => setWForm((p) => ({ ...p, amount: e.target.value }))} />
          <Input label="Purpose / Reason" name="reason" required placeholder="e.g., Pay vendor for fans" value={wForm.reason} onChange={(e) => setWForm((p) => ({ ...p, reason: e.target.value }))} />
        </div>
        <div className="flex" style={{ justifyContent: 'flex-end' }}><Button type="submit" variant="primary" size="sm">Submit Request</Button></div>
      </form>
      <DataTable
        columns={[
          { key: 'id', label: 'ID', render: (w) => <strong>{w.id}</strong> },
          { key: 'amount', label: 'Amount', render: (w) => <strong className="text-primary">{formatPKR(w.amount)}</strong> },
          { key: 'reason', label: 'Reason' },
          { key: 'payoutRef', label: 'Payout Ref', render: (w) => w.payoutRef || '—' },
          { key: 'date', label: 'Date', render: (w) => formatDate(w.date) },
          { key: 'status', label: 'Status', render: (w) => <Badge variant={getStatusBadgeVariant(w.status)}>{w.status}</Badge> },
          {
            key: 'act',
            label: '',
            render: (w) => w.status === 'Pending' ? (
              <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={async () => {
                if (await confirm({ title: 'Cancel Request?', message: `Cancel ${w.id}?`, confirmText: 'Cancel Request', variant: 'danger' })) {
                  deleteWithdrawal(w.id); showToast('Request removed.', 'info');
                }
              }}><Trash2 size={14} /></button>
            ) : null,
          },
        ]}
        rows={myWithdrawals}
        emptyTitle="No withdrawal requests yet"
      />
    </DashboardLayout>
  );
}
