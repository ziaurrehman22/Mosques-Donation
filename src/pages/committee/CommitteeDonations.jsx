import { useState } from 'react';
import { CheckCircle2, Printer } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DataTable from '../../components/dashboard/DataTable';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import Alert from '../../components/common/Alert';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { formatDate, formatPKR, isDonationConfirmed } from '../../utils/currency';
import { printDonationReceipt } from '../../utils/receipt';
import { COMMITTEE_NAV } from './committeeNav';

const TABS = ['All', 'Awaiting Payment', 'Confirmed', 'Pending Approval'];

export default function CommitteeDonations({ mode = 'donations' }) {
  const { currentUser } = useAuth();
  const { requirements, getUserMosque } = useMosques();
  const { donations, confirmDonationPayment } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [tab, setTab] = useState('All');

  const mosque = getUserMosque(currentUser);
  const myDonations = mosque ? donations.filter((d) => d.mosqueId === mosque.id) : [];

  if (mode === 'donors') {
    const map = new Map();
    myDonations.forEach((d) => {
      const k = d.anonymous ? 'anon' : d.email || d.donorName;
      const e = map.get(k) || { id: k, name: d.anonymous ? 'Anonymous Donors' : d.donorName, email: d.anonymous ? 'Hidden' : d.email, count: 0, total: 0, lastDate: d.date };
      e.count += 1;
      if (isDonationConfirmed(d.status)) e.total += Number(d.amount) || 0;
      if (new Date(d.date) > new Date(e.lastDate)) e.lastDate = d.date;
      map.set(k, e);
    });
    return (
      <DashboardLayout roleLabel="Masjid Owner" navItems={COMMITTEE_NAV} pageTitle="Donors">
        <DataTable columns={[{ key: 'name', label: 'Donor', render: (r) => <strong>{r.name}</strong> }, { key: 'email', label: 'Email' }, { key: 'count', label: 'Requests' }, { key: 'total', label: 'Confirmed Total', render: (r) => <strong className="text-primary">{formatPKR(r.total)}</strong> }, { key: 'lastDate', label: 'Last', render: (r) => formatDate(r.lastDate) }]} rows={Array.from(map.values())} emptyTitle="No donors yet" />
      </DashboardLayout>
    );
  }

  const rows = myDonations.filter((d) => {
    if (tab === 'All') return true;
    if (tab === 'Confirmed') return isDonationConfirmed(d.status);
    return d.status === tab;
  });

  const handleConfirmPayment = async (d) => {
    const ok = await confirm({
      title: 'Confirm Payment Received?',
      message: `Confirm that your mosque has received ${formatPKR(d.amount)} for ${d.id}? The campaign's remaining balance will update automatically.`,
      confirmText: 'Confirm Received',
      variant: 'primary',
    });
    if (!ok) return;
    const done = confirmDonationPayment(d.id, `${mosque.name} Committee`, currentUser);
    if (!done) {
      showToast('Could not confirm this donation.', 'error');
      return;
    }
    showToast(`Payment confirmed! Remaining balance updated.`, 'success');
  };

  return (
    <DashboardLayout roleLabel="Masjid Owner" navItems={COMMITTEE_NAV} pageTitle="Donations">
      <Alert variant="info" className="mb-4">
        Once Admin approves a donor request (<strong>Awaiting Payment</strong>) and the money reaches your mosque account, you can click <strong>Confirm Paid</strong> below to update the campaign balance.
      </Alert>

      <div className="tabs">
        {TABS.map((t) => {
          const count = t === 'All' ? myDonations.length
            : t === 'Confirmed' ? myDonations.filter((d) => isDonationConfirmed(d.status)).length
            : myDonations.filter((d) => d.status === t).length;
          return <button key={t} type="button" className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t} ({count})</button>;
        })}
      </div>

      <DataTable
        columns={[
          { key: 'id', label: 'ID', render: (d) => <strong>{d.id}</strong> },
          { key: 'donorName', label: 'Donor' },
          { key: 'req', label: 'Campaign', render: (d) => requirements.find((r) => r.id === d.requirementId)?.title || '—' },
          { key: 'amount', label: 'Amount', render: (d) => <strong className="text-primary">{formatPKR(d.amount)}</strong> },
          { key: 'date', label: 'Date', render: (d) => <span className="text-xs">{formatDate(d.date)}</span> },
          {
            key: 'status',
            label: 'Status',
            render: (d) => (
              <div>
                <Badge variant={getStatusBadgeVariant(d.status)}>{d.status}</Badge>
                {d.confirmedBy && <div className="text-xs text-secondary" style={{ marginTop: 2 }}>by {d.confirmedBy}</div>}
              </div>
            ),
          },
          {
            key: 'act',
            label: 'Actions',
            render: (d) => (
              <div className="flex gap-2">
                {d.status === 'Awaiting Payment' && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleConfirmPayment(d)}>
                    <CheckCircle2 size={14} /> Confirm Paid
                  </button>
                )}
                <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => printDonationReceipt({ donation: d, mosque, requirement: requirements.find((r) => r.id === d.requirementId) })} title="Print Receipt">
                  <Printer size={14} />
                </button>
              </div>
            ),
          },
        ]}
        rows={rows}
        emptyTitle="No donations in this view"
      />
    </DashboardLayout>
  );
}
