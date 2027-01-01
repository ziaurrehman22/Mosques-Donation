import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { formatDate, formatPKR } from '../../utils/currency';
import { COMMITTEE_NAV } from './committeeNav';

export default function CommitteeDonations({ mode = 'donations' }) {
  const { currentUser } = useAuth();
  const { mosques, requirements } = useMosques();
  const { donations } = useDonations();
  const mosque = mosques.find((m) => m.id === currentUser?.mosqueId);
  const myDonations = mosque ? donations.filter((d) => d.mosqueId === mosque.id) : [];

  if (mode === 'donors') {
    const map = new Map();
    myDonations.forEach((d) => {
      const k = d.anonymous ? 'anon' : d.email || d.donorName;
      const e = map.get(k) || { id: k, name: d.anonymous ? 'Anonymous Donors' : d.donorName, email: d.anonymous ? 'Hidden' : d.email, count: 0, total: 0, lastDate: d.date };
      e.count += 1; e.total += Number(d.amount) || 0;
      if (new Date(d.date) > new Date(e.lastDate)) e.lastDate = d.date;
      map.set(k, e);
    });
    return (
      <DashboardLayout roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} pageTitle="Donors">
        <DataTable columns={[{ key: 'name', label: 'Donor', render: (r) => <strong>{r.name}</strong> }, { key: 'email', label: 'Email' }, { key: 'count', label: 'Count' }, { key: 'total', label: 'Total', render: (r) => <strong className="text-primary">{formatPKR(r.total)}</strong> }, { key: 'lastDate', label: 'Last', render: (r) => formatDate(r.lastDate) }]} rows={Array.from(map.values())} emptyTitle="No donors yet" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} pageTitle="Donations">
      <DataTable columns={[{ key: 'id', label: 'ID', render: (d) => <strong>{d.id}</strong> }, { key: 'donorName', label: 'Donor' }, { key: 'req', label: 'Need', render: (d) => requirements.find((r) => r.id === d.requirementId)?.title || '—' }, { key: 'amount', label: 'Amount', render: (d) => <strong className="text-primary">{formatPKR(d.amount)}</strong> }, { key: 'date', label: 'Date', render: (d) => formatDate(d.date) }, { key: 'status', label: 'Status', render: (d) => <Badge variant={getStatusBadgeVariant(d.status)}>{d.status}</Badge> }]} rows={myDonations} emptyTitle="No donations yet" />
    </DashboardLayout>
  );
}
