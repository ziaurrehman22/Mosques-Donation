import { Link } from 'react-router-dom';
import { HandCoins, ClipboardList, CheckCircle2, Users, ShieldCheck, Clock, PlusCircle } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import DashboardChart from '../../components/dashboard/DashboardChart';
import RecentActivity from '../../components/dashboard/RecentActivity';
import RequirementProgress from '../../components/requirements/RequirementProgress';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import Alert from '../../components/common/Alert';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { formatCompactPKR, formatPKR, isDonationConfirmed } from '../../utils/currency';
import { COMMITTEE_NAV } from './committeeNav';

export default function CommitteeDashboard() {
  const { currentUser } = useAuth();
  const { requirements, getUserMosque } = useMosques();
  const { donations, notifications } = useDonations();
  const mosque = getUserMosque(currentUser);
  const myReqs = mosque ? requirements.filter((r) => r.mosqueId === mosque.id) : [];
  const myDonations = mosque ? donations.filter((d) => d.mosqueId === mosque.id) : [];

  const totalCollected = myReqs.reduce((s, r) => s + (Number(r.collectedAmount) || 0), 0);
  const awaitingCount = myDonations.filter((d) => d.status === 'Awaiting Payment').length;
  const chartData = [
    { label: 'Confirmed', value: myDonations.filter((d) => isDonationConfirmed(d.status)).reduce((s, d) => s + Number(d.amount), 0) },
    { label: 'Awaiting', value: myDonations.filter((d) => d.status === 'Awaiting Payment').reduce((s, d) => s + Number(d.amount), 0) },
    { label: 'Pending', value: myDonations.filter((d) => d.status === 'Pending Approval').reduce((s, d) => s + Number(d.amount), 0) },
    { label: 'Goal', value: myReqs.reduce((s, r) => s + (Number(r.targetAmount) || 0), 0) },
  ];

  const isAccountPending = currentUser?.accountStatus === 'Pending Approval';
  const isAccountRejected = currentUser?.accountStatus === 'Rejected';

  return (
    <DashboardLayout roleLabel="Masjid Owner" navItems={COMMITTEE_NAV} pageTitle="Masjid Dashboard">
      {isAccountPending && (
        <Alert variant="warning" title="Committee Account Pending Admin Approval" className="mb-5">
          Your account is active for viewing and preparing your mosque profile. Admin approval is required before live campaigns accept donations. (Note: Committee accounts cannot submit donations.)
        </Alert>
      )}
      {isAccountRejected && (
        <Alert variant="error" title="Committee Account Rejected" className="mb-5">
          {currentUser?.statusReason || 'Your committee account request was rejected by Admin. Contact support for details.'}
        </Alert>
      )}
      {mosque && (
        <div className="card card-body mb-5 flex justify-between items-center flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 style={{ fontSize: '1.3rem' }}>{mosque.name}</h2>
              <Badge variant={getStatusBadgeVariant(mosque.status)}>{mosque.verified ? <ShieldCheck size={12} /> : <Clock size={12} />} {mosque.status}</Badge>
            </div>
            <p className="text-xs text-secondary">{mosque.area}, {mosque.city} • Reg: {mosque.registrationNumber}</p>
          </div>
          <Link to="/committee/add-requirement" className="btn btn-primary btn-sm"><PlusCircle size={15} /> Request Donation</Link>
        </div>
      )}
      {awaitingCount > 0 && (
        <Alert variant="info" title={`${awaitingCount} Donation(s) Awaiting Payment Confirmation`} className="mb-5">
          Admin has approved donor request(s) for your mosque. Once you receive payment, open <Link to="/committee/donations" style={{ textDecoration: 'underline', fontWeight: 600 }}>Donations</Link> and click <strong>Confirm Paid</strong> to update your remaining balance.
        </Alert>
      )}
      <div className="grid-4 stats-grid-mobile mb-5">
        <StatCard icon={HandCoins} label="Confirmed Total" value={formatCompactPKR(totalCollected)} />
        <StatCard icon={ClipboardList} label="Active Needs" value={myReqs.filter((r) => r.status === 'Active').length} />
        <StatCard icon={CheckCircle2} label="Completed" value={myReqs.filter((r) => r.status === 'Completed').length} />
        <StatCard icon={Users} label="Donors" value={new Set(myDonations.map((d) => d.email || d.donorName)).size} />
      </div>
      <div className="donate-layout mb-5">
        <DashboardChart title="Funding Overview (PKR)" data={chartData} />
        <RecentActivity title="Activities" items={notifications.filter((n) => n.role === 'committee' && n.mosqueId === mosque?.id).slice(0, 5).map((n) => ({ id: n.id, title: n.title, description: n.message, date: n.date }))} />
      </div>
      <div className="grid-2">
        <div className="card card-body">
          <div className="flex justify-between mb-3"><h3 style={{ fontSize: '1rem' }}>Requirements</h3><Link to="/committee/requirements" className="text-xs font-semibold text-primary">Manage</Link></div>
          {myReqs.slice(0, 3).map((req) => (
            <div key={req.id} style={{ paddingBottom: 12, marginBottom: 12, borderBottom: '1px solid var(--color-border)' }}>
              <div className="flex justify-between mb-2"><span className="text-sm font-medium">{req.title}</span><Badge variant={getStatusBadgeVariant(req.status)}>{req.status}</Badge></div>
              <RequirementProgress collected={req.collectedAmount} target={req.targetAmount} />
            </div>
          ))}
          {!myReqs.length && <p className="text-sm text-secondary">No requirements yet.</p>}
        </div>
        <div className="card card-body">
          <div className="flex justify-between mb-3"><h3 style={{ fontSize: '1rem' }}>Recent Donations</h3><Link to="/committee/donations" className="text-xs font-semibold text-primary">View All</Link></div>
          {myDonations.slice(0, 4).map((d) => (
            <div key={d.id} className="activity-item">
              <div style={{ flex: 1 }}><div className="text-sm font-medium">{d.donorName}</div><div className="text-xs text-secondary">{d.id} • {d.status}</div></div>
              <strong className="text-sm text-primary">{formatPKR(d.amount)}</strong>
            </div>
          ))}
          {!myDonations.length && <p className="text-sm text-secondary">No donations yet.</p>}
        </div>
      </div>
    </DashboardLayout>
  );
}
