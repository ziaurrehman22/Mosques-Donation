import { Link } from 'react-router-dom';
import { HandCoins, Building2, ReceiptText, Heart, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import MosqueGrid from '../../components/mosque/MosqueGrid';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { formatCompactPKR, formatDate, formatPKR, isDonationConfirmed } from '../../utils/currency';
import { DONOR_NAV } from './donorNav';

export default function DonorDashboard() {
  const { currentUser } = useAuth();
  const { mosques, requirements, savedMosques } = useMosques();
  const { donations } = useDonations();
  const mine = donations.filter((d) => d.donorId === currentUser?.id || d.email?.toLowerCase() === currentUser?.email?.toLowerCase());
  const approvedSum = mine.filter((d) => isDonationConfirmed(d.status)).reduce((s, d) => s + Number(d.amount), 0);
  const awaitingCount = mine.filter((d) => d.status === 'Awaiting Payment').length;

  return (
    <DashboardLayout roleLabel="Donor Account" navItems={DONOR_NAV} pageTitle="Donor Dashboard">
      <div className="card card-body mb-5 islamic-pattern-bg flex justify-between items-center flex-wrap gap-3">
        <div>
          <h2 style={{ fontSize: '1.3rem' }}>Assalamu Alaikum, {currentUser?.name}</h2>
          <p className="text-xs text-secondary">
            {awaitingCount > 0
              ? `You have ${awaitingCount} approved request(s) awaiting WhatsApp payment confirmation.`
              : 'Track your donation requests, receipts, and saved mosques.'}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link to="/donor/all-donors" className="btn btn-outline btn-sm">All Donors</Link>
          <Link to="/donate" className="btn btn-primary btn-sm">Donate <ArrowRight size={14} /></Link>
        </div>
      </div>
      <div className="grid-4 stats-grid-mobile mb-5">
        <StatCard icon={HandCoins} label="Confirmed" value={formatCompactPKR(approvedSum)} />
        <StatCard icon={Building2} label="Mosques" value={new Set(mine.map((d) => d.mosqueId)).size} />
        <StatCard icon={ReceiptText} label="Donations" value={mine.length} />
        <StatCard icon={Heart} label="Saved" value={savedMosques.length} />
      </div>
      <div className="card card-body mb-5">
        <div className="flex justify-between mb-3"><h3 style={{ fontSize: '1rem' }}>Recent Donations</h3><Link to="/donor/my-donations" className="text-xs font-semibold text-primary">View All</Link></div>
        {mine.slice(0, 5).map((d) => (
          <div key={d.id} className="activity-item">
            <div style={{ flex: 1 }}><div className="text-sm font-medium">{requirements.find((r) => r.id === d.requirementId)?.title || 'Need'}</div><div className="text-xs text-secondary">{mosques.find((m) => m.id === d.mosqueId)?.name || 'Mosque'} • {formatDate(d.date)}</div></div>
            <div className="flex items-center gap-2"><Badge variant={getStatusBadgeVariant(d.status)}>{d.status}</Badge><strong className="text-sm text-primary">{formatPKR(d.amount)}</strong></div>
          </div>
        ))}
        {!mine.length && <p className="text-sm text-secondary">No donations yet.</p>}
      </div>
      <MosqueGrid mosques={mosques.filter((m) => savedMosques.includes(m.id)).slice(0, 3)} requirements={requirements} emptyTitle="No saved mosques yet" />
    </DashboardLayout>
  );
}
