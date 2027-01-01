import { Building2, ClipboardList, HandCoins, CheckCircle2 } from 'lucide-react';
import { formatCompactPKR } from '../../utils/currency';

export default function Statistics({ mosqueCount, activeReqCount, totalDonations, completedCount }) {
  const items = [
    { icon: Building2, value: mosqueCount, label: 'Mosques' },
    { icon: ClipboardList, value: activeReqCount, label: 'Active Needs' },
    { icon: HandCoins, value: formatCompactPKR(totalDonations), label: 'Approved Raised' },
    { icon: CheckCircle2, value: completedCount, label: 'Completed' },
  ];
  return (
    <section className="stats-section">
      <div className="container">
        <div className="grid-4 stats-grid-mobile">
          {items.map(({ icon: Icon, value, label }) => (
            <div key={label} className="stats-card">
              <div className="stats-icon"><Icon size={22} /></div>
              <div><div className="stats-value">{value}</div><div className="stats-label">{label}</div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
