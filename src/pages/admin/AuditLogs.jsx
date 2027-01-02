import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Badge from '../../components/common/Badge';
import { useDonations } from '../../hooks/useDonations';
import { formatDate } from '../../utils/currency';
import { ADMIN_NAV } from './adminNav';

export default function AuditLogs() {
  const { auditLogs } = useDonations();
  const columns = [
    { key: 'action', label: 'Action', render: (l) => <Badge variant="neutral">{l.action}</Badge> },
    { key: 'target', label: 'Target ID', render: (l) => <code className="text-xs">{l.target}</code> },
    { key: 'details', label: 'Details' },
    { key: 'timestamp', label: 'Date', render: (l) => <span className="text-xs">{formatDate(l.timestamp)}</span> },
  ];
  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Audit Logs">
      <DataTable columns={columns} rows={auditLogs} emptyTitle="No admin actions logged yet" />
    </DashboardLayout>
  );
}
