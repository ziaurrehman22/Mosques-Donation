import { useMemo, useState } from 'react';
import { Award, Building2, HandCoins, Users } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import DataTable from '../../components/dashboard/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Badge from '../../components/common/Badge';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { formatCompactPKR, formatDate, formatPKR, isDonationConfirmed } from '../../utils/currency';
import { DONOR_NAV } from './donorNav';

const TABS = ['All Donors', 'Recent Donations'];

export default function AllDonors() {
  const { mosques, requirements } = useMosques();
  const { donations } = useDonations();
  const [tab, setTab] = useState('All Donors');
  const [query, setQuery] = useState('');

  const confirmedDonations = useMemo(
    () =>
      donations
        .filter((d) => isDonationConfirmed(d.status))
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)),
    [donations]
  );

  // Group confirmed donations by donor (respecting anonymous flag)
  const groupedDonors = useMemo(() => {
    const map = new Map();
    confirmedDonations.forEach((d) => {
      const key = d.anonymous ? '__anonymous__' : (d.donorId || d.email?.toLowerCase() || d.donorName?.trim().toLowerCase() || d.id);
      const displayName = d.anonymous ? 'Anonymous Donors' : (d.donorName || 'Donor');
      const existing = map.get(key) || {
        id: key,
        name: displayName,
        isAnonymous: Boolean(d.anonymous),
        total: 0,
        count: 0,
        mosqueIds: new Set(),
        lastDate: d.date,
      };
      existing.total += Number(d.amount) || 0;
      existing.count += 1;
      if (d.mosqueId) existing.mosqueIds.add(d.mosqueId);
      if (d.date && (!existing.lastDate || new Date(d.date) > new Date(existing.lastDate))) {
        existing.lastDate = d.date;
      }
      map.set(key, existing);
    });

    return Array.from(map.values())
      .map((item) => ({
        ...item,
        mosquesCount: item.mosqueIds.size,
      }))
      .sort((a, b) => b.total - a.total);
  }, [confirmedDonations]);

  const totalConfirmedAmount = useMemo(
    () => confirmedDonations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0),
    [confirmedDonations]
  );

  const uniqueMosquesSupported = useMemo(
    () => new Set(confirmedDonations.map((d) => d.mosqueId).filter(Boolean)).size,
    [confirmedDonations]
  );

  const q = query.trim().toLowerCase();

  const filteredDonors = useMemo(
    () => (q ? groupedDonors.filter((r) => r.name.toLowerCase().includes(q)) : groupedDonors),
    [groupedDonors, q]
  );

  const filteredDonations = useMemo(() => {
    if (!q) return confirmedDonations;
    return confirmedDonations.filter((d) => {
      const name = (d.anonymous ? 'Anonymous Donor' : d.donorName || '').toLowerCase();
      const mName = (mosques.find((m) => m.id === d.mosqueId)?.name || '').toLowerCase();
      const rTitle = (requirements.find((r) => r.id === d.requirementId)?.title || '').toLowerCase();
      return name.includes(q) || mName.includes(q) || rTitle.includes(q);
    });
  }, [confirmedDonations, q, mosques, requirements]);

  const donorColumns = [
    {
      key: 'rank',
      label: '#',
      render: (r) => {
        const idx = filteredDonors.findIndex((item) => item.id === r.id) + 1;
        return idx <= 3 ? <Badge variant="gold">#{idx}</Badge> : <span className="text-xs text-secondary">#{idx}</span>;
      },
    },
    {
      key: 'name',
      label: 'Donor',
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="dashboard-avatar" style={{ width: 34, height: 34, flexShrink: 0 }}>
            {(r.name || 'D').charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-sm">{r.name}</div>
            {r.isAnonymous && <div className="text-xs text-secondary">Identity kept private</div>}
          </div>
        </div>
      ),
    },
    { key: 'count', label: 'Donations', render: (r) => <span className="text-sm">{r.count}</span> },
    { key: 'mosquesCount', label: 'Mosques Supported', render: (r) => <span className="text-sm">{r.mosquesCount}</span> },
    { key: 'total', label: 'Total Donated', render: (r) => <strong className="text-primary">{formatPKR(r.total)}</strong> },
    { key: 'lastDate', label: 'Last Contribution', render: (r) => <span className="text-xs text-secondary">{formatDate(r.lastDate)}</span> },
  ];

  const recentColumns = [
    {
      key: 'donor',
      label: 'Donor',
      render: (d) => <strong>{d.anonymous ? 'Anonymous Donor' : (d.donorName || 'Donor')}</strong>,
    },
    {
      key: 'mosque',
      label: 'Mosque',
      render: (d) => mosques.find((m) => m.id === d.mosqueId)?.name || '—',
    },
    {
      key: 'campaign',
      label: 'Campaign',
      render: (d) => requirements.find((r) => r.id === d.requirementId)?.title || 'General Support',
    },
    { key: 'amount', label: 'Amount', render: (d) => <strong className="text-primary">{formatPKR(d.amount)}</strong> },
    { key: 'date', label: 'Date', render: (d) => <span className="text-xs text-secondary">{formatDate(d.date)}</span> },
    { key: 'status', label: 'Status', render: () => <Badge variant="success">Confirmed</Badge> },
  ];

  return (
    <DashboardLayout roleLabel="Donor Account" navItems={DONOR_NAV} pageTitle="All Donors">
      <div className="grid-4 stats-grid-mobile mb-5">
        <StatCard icon={Users} label="Total Donors" value={groupedDonors.length} />
        <StatCard icon={Award} label="Confirmed Gifts" value={confirmedDonations.length} />
        <StatCard icon={HandCoins} label="Total Raised" value={formatCompactPKR(totalConfirmedAmount)} />
        <StatCard icon={Building2} label="Mosques Supported" value={uniqueMosquesSupported} />
      </div>

      <div className="card card-body mb-5 flex justify-between items-center flex-wrap gap-3">
        <div className="tabs" style={{ marginBottom: 0 }}>
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={`tab-btn ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t} ({t === 'All Donors' ? groupedDonors.length : confirmedDonations.length})
            </button>
          ))}
        </div>
        <div style={{ minWidth: 220, flex: '1 1 240px', maxWidth: 340 }}>
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder={tab === 'All Donors' ? 'Search donor name...' : 'Search donor, mosque, or campaign...'}
          />
        </div>
      </div>

      {tab === 'All Donors' ? (
        <DataTable
          columns={donorColumns}
          rows={filteredDonors}
          emptyTitle="No confirmed donors yet"
          emptyDescription="Once donations are confirmed, all donors will appear here."
        />
      ) : (
        <DataTable
          columns={recentColumns}
          rows={filteredDonations}
          emptyTitle="No confirmed donations found"
          emptyDescription="Try clearing your search or check back after new confirmations."
        />
      )}
    </DashboardLayout>
  );
}
