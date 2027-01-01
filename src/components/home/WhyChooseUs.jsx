import { Eye, ShieldCheck, ClipboardCheck, TrendingUp } from 'lucide-react';

const BENEFITS = [
  { icon: ShieldCheck, title: 'Verified Mosques', description: 'Bank details and registered mobile verified.' },
  { icon: Eye, title: 'Approved Donations', description: 'Progress updates after verification.' },
  { icon: ClipboardCheck, title: 'Clear Needs', description: 'Specific PKR targets for every need.' },
  { icon: TrendingUp, title: 'Live Tracking', description: 'Follow every project to completion.' },
];

export default function WhyChooseUs() {
  return (
    <section className="section section-white">
      <div className="container">
        <div className="section-header centered">
          <span className="section-eyebrow">Built On Trust</span>
          <h2 className="section-title">Why Masjid Connect?</h2>
        </div>
        <div className="grid-4 stats-grid-mobile">
          {BENEFITS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="benefit-card" style={{ flexDirection: 'column', gap: 12 }}>
              <div className="benefit-icon"><Icon size={20} /></div>
              <div><h3 style={{ fontSize: '1rem', marginBottom: 4 }}>{title}</h3><p className="text-xs text-secondary">{description}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
