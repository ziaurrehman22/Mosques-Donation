import { Building2, CheckCircle2, HandCoins, ClipboardList, Download } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DashboardChart from '../../components/dashboard/DashboardChart';
import StatCard from '../../components/dashboard/StatCard';
import Button from '../../components/common/Button';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { formatCompactPKR } from '../../utils/currency';
import { exportToCsv } from '../../utils/exportCsv';
import { ADMIN_NAV } from './adminNav';

export default function AdminReports() {
  const { mosques, requirements } = useMosques();
  const { donations, expenses, totalDonatedAll } = useDonations();
  const totalTarget = requirements.reduce((s, r) => s + (Number(r.targetAmount) || 0), 0);

  const catChart = Object.entries(requirements.reduce((acc, r) => { acc[r.category] = (acc[r.category] || 0) + (Number(r.collectedAmount) || 0); return acc; }, {})).slice(0, 6).map(([label, value]) => ({ label: label.split(' ')[0], value }));
  const cityChart = Object.entries(mosques.reduce((acc, m) => { acc[m.city] = (acc[m.city] || 0) + requirements.filter((r) => r.mosqueId === m.id).reduce((s, r) => s + (Number(r.collectedAmount) || 0), 0); return acc; }, {})).slice(0, 6).map(([label, value]) => ({ label: label.slice(0, 7), value }));

  const handleExportDonations = () => {
    exportToCsv(
      `masjid-connect-donations-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { label: 'ID', value: (d) => d.id },
        { label: 'Donor', value: (d) => d.donorName },
        { label: 'Mosque', value: (d) => mosques.find((m) => m.id === d.mosqueId)?.name || '' },
        { label: 'Campaign', value: (d) => requirements.find((r) => r.id === d.requirementId)?.title || '' },
        { label: 'Amount (PKR)', value: (d) => d.amount },
        { label: 'Method', value: (d) => d.paymentMethod || '' },
        { label: 'Reference', value: (d) => d.referenceId || '' },
        { label: 'Status', value: (d) => d.status },
        { label: 'Date', value: (d) => d.date },
      ],
      donations
    );
  };

  const handleExportExpenses = () => {
    exportToCsv(
      `masjid-connect-expenses-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { label: 'Title', value: (e) => e.title },
        { label: 'Category', value: (e) => e.category },
        { label: 'Mosque', value: (e) => mosques.find((m) => m.id === e.mosqueId)?.name || '' },
        { label: 'Amount (PKR)', value: (e) => e.amount },
        { label: 'Date', value: (e) => e.date },
        { label: 'Notes', value: (e) => e.notes || '' },
      ],
      expenses
    );
  };

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Reports & Export">
      <div className="flex flex-wrap gap-3 mb-5" style={{ justifyContent: 'flex-end' }}>
        <Button variant="outline" size="sm" onClick={handleExportDonations} disabled={!donations.length}><Download size={14} /> Export Donations CSV</Button>
        <Button variant="outline" size="sm" onClick={handleExportExpenses} disabled={!expenses.length}><Download size={14} /> Export Expenses CSV</Button>
      </div>
      <div className="grid-4 stats-grid-mobile mb-5">
        <StatCard icon={HandCoins} label="Total Target" value={formatCompactPKR(totalTarget)} />
        <StatCard icon={CheckCircle2} label="Confirmed Total" value={formatCompactPKR(totalDonatedAll)} />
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
