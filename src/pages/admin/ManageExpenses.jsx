import { Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDate, formatPKR } from '../../utils/currency';
import { ADMIN_NAV } from './adminNav';

export default function ManageExpenses() {
  const { mosques } = useMosques();
  const { expenses, totalExpensesAll, deleteExpense } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();

  const columns = [
    { key: 'title', label: 'Expense', render: (e) => <div><div className="font-medium">{e.title}</div><div className="text-xs text-secondary">{e.category}</div></div> },
    { key: 'mosque', label: 'Mosque', render: (e) => mosques.find((m) => m.id === e.mosqueId)?.name || '—' },
    { key: 'amount', label: 'Amount', render: (e) => <strong className="text-primary">{formatPKR(e.amount)}</strong> },
    { key: 'date', label: 'Date', render: (e) => formatDate(e.date) },
    { key: 'notes', label: 'Notes', render: (e) => e.notes || '—' },
    {
      key: 'act',
      label: '',
      render: (e) => (
        <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={async () => {
          if (await confirm({ title: 'Delete Expense?', message: `Remove "${e.title}"?`, confirmText: 'Delete', variant: 'danger' })) {
            deleteExpense(e.id); showToast('Expense deleted.', 'info');
          }
        }}><Trash2 size={14} /></button>
      ),
    },
  ];

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Expenses">
      <p className="text-sm text-secondary mb-4">Total Recorded Expenses: <strong className="text-primary">{formatPKR(totalExpensesAll)}</strong></p>
      <DataTable columns={columns} rows={expenses} emptyTitle="No expenses recorded yet" />
    </DashboardLayout>
  );
}
