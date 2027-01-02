import { Link } from 'react-router-dom';
import { Building2, ShieldCheck, Clock, Users, ClipboardList, HandCoins } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import DashboardChart from '../../components/dashboard/DashboardChart';
import RecentActivity from '../../components/dashboard/RecentActivity';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { formatCompactPKR, formatPKR } from '../../utils/currency';
import { ADMIN_NAV } from './adminNav';

export default function AdminDashboard() {
  const { donors, pendingCommitteesCount } = useAuth();
  const { mosques, requirements } = useMosques();
  const { donations, managedFunds, totalDonatedAll, pendingDonationsCount, pendingWithdrawalsCount } = useDonations();
  const pendingMosques = mosques.filter((m) => m.status === 'Pending Verification');
  const awaitingPaymentCount = donations.filter((d) => d.status === 'Awaiting Payment').length;
  const managedBalance = managedFunds.reduce((s, f) => s + (Number(f.remainingAmount) || 0), 0);

  const cityCounts = mosques.reduce((acc, m) => {
    acc[m.city] = (acc[m.city] || 0) + requirements.filter((r) => r.mosqueId === m.id).reduce((s, r) => s + (Number(r.collectedAmount) || 0), 0);
    return acc;
  }, {});
  const chartData = Object.entries(cityCounts).slice(0, 6).map(([city, value]) => ({ label: city.slice(0, 6), value }));

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Admin Dashboard">
      <div className="grid-3 stats-grid-mobile mb-5">
        <StatCard icon={Building2} label="Total Mosques" value={mosques.length} />
        <StatCard icon={ShieldCheck} label="Verified" value={mosques.filter((m) => m.verified).length} />
        <StatCard icon={Clock} label="Pending Mosques" value={pendingMosques.length} />
        <StatCard icon={HandCoins} label="Pending Requests" value={pendingDonationsCount} trend={`${awaitingPaymentCount} awaiting payment`} />
        <StatCard icon={ClipboardList} label="Active Needs" value={requirements.filter((r) => r.status === 'Active').length} />
        <StatCard icon={Users} label="Confirmed Total" value={formatCompactPKR(totalDonatedAll)} trend={`${donors.length} donors`} />
      </div>

      <div className="grid-2 mb-5">
        <Link to="/admin/donors" className="card card-body card-hover flex justify-between items-center">
          <div><div className="text-xs text-secondary">Committee Accounts</div><div className="font-semibold" style={{ fontSize: '1.1rem' }}>{pendingCommitteesCount} Pending Approval</div></div>
          <Badge variant="warning">Review</Badge>
        </Link>
        <Link to="/admin/verifications" className="card card-body card-hover flex justify-between items-center">
          <div><div className="text-xs text-secondary">Verification Queue</div><div className="font-semibold" style={{ fontSize: '1.1rem' }}>{pendingMosques.length} Mosque Requests</div></div>
          <Badge variant="warning">Review</Badge>
        </Link>
        <Link to="/admin/donations" className="card card-body card-hover flex justify-between items-center">
          <div>
            <div className="text-xs text-secondary">Donation Queue</div>
            <div className="font-semibold" style={{ fontSize: '1.1rem' }}>{pendingDonationsCount} Pending • {awaitingPaymentCount} Awaiting Payment</div>
          </div>
          <Badge variant={getStatusBadgeVariant(pendingDonationsCount > 0 ? 'Pending Approval' : 'Awaiting Payment')}>Manage</Badge>
        </Link>
        <Link to="/admin/withdrawals" className="card card-body card-hover flex justify-between items-center">
          <div><div className="text-xs text-secondary">Withdrawal Queue</div><div className="font-semibold" style={{ fontSize: '1.1rem' }}>{pendingWithdrawalsCount} Pending Requests</div></div>
          <Badge variant="warning">Manage</Badge>
        </Link>
        <Link to="/admin/managed-funds" className="card card-body card-hover flex justify-between items-center">
          <div><div className="text-xs text-secondary">Managed Bulk Funds ({managedFunds.length})</div><div className="font-semibold" style={{ fontSize: '1.1rem' }}>{formatCompactPKR(managedBalance)} Available</div></div>
          <Badge variant="success">Allocate</Badge>
        </Link>
      </div>

      <div className="grid-2">
        <DashboardChart title="Raised by City (PKR)" data={chartData} />
        <RecentActivity title="Latest Donations" items={donations.slice(0, 5).map((d) => ({ id: d.id, title: `${d.donorName} — ${formatPKR(d.amount)} (${d.status})`, description: `${mosques.find((m) => m.id === d.mosqueId)?.name || 'Mosque'} • ${d.id}`, date: d.date }))} />
      </div>
    </DashboardLayout>
  );
}
