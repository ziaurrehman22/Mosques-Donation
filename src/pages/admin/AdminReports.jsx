import { Building2, CheckCircle2, HandCoins, ClipboardList } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DashboardChart from '../../components/dashboard/DashboardChart';
import StatCard from '../../components/dashboard/StatCard';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { formatCompactPKR } from '../../utils/currency';
import { ADMIN_NAV } from './adminNav';

export default function AdminReports() {
  const { mosques, requirements } = useMosques();
  const { donations, totalDonatedAll } = useDonations();
  const totalTarget = requirements.reduce((s, r) => s + (Number(r.targetAmount) || 0), 0);

  const catChart = Object.entries(requirements.reduce((acc, r) => { acc[r.category] = (acc[r.category] || 0) + (Number(r.collectedAmount) || 0); return acc; }, {})).slice(0, 6).map(([label, value]) => ({ label: label.split(' ')[0], value }));
  const cityChart = Object.entries(mosques.reduce((acc, m) => { acc[m.city] = (acc[m.city] || 0) + requirements.filter((r) => r.mosqueId === m.id).reduce((s, r) => s + (Number(r.collectedAmount) || 0), 0); return acc; }, {})).slice(0, 6).map(([label, value]) => ({ label: label.slice(0, 7), value }));

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Reports">
      <div className="grid-4 stats-grid-mobile mb-5">
        <StatCard icon={HandCoins} label="Total Target" value={formatCompactPKR(totalTarget)} />
        <StatCard icon={CheckCircle2} label="Approved Total" value={formatCompactPKR(totalDonatedAll)} />
        <StatCard icon={Building2} label="Verified Rate" value={`${Math.round((mosques.filter((m) => m.verified).length / Math.max(mosques.length, 1)) * 100)}%`} />
        <StatCard icon={ClipboardList} label="Donations" value={donations.length} />
      </div>
      <div className="grid-2">
        <DashboardChart title="Funding by Category (PKR)" data={catChart} />
        <DashboardChart title="Funding by City (PKR)" data={cityChart} />
      </div>
    </DashboardLayout>
  );
}
