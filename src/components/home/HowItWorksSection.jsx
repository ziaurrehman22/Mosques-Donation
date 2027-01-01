import { Building2, FilePlus2, HeartHandshake } from 'lucide-react';

const STEPS = [
  { number: '01', icon: Building2, title: 'Mosques Register', description: 'Committees submit mosque, bank account, and registered mobile details.' },
  { number: '02', icon: FilePlus2, title: 'Share Needs', description: 'Verified committees list specific needs with clear PKR targets.' },
  { number: '03', icon: HeartHandshake, title: 'Verified Support', description: 'Every donation is approved before updating the progress bar.' },
];

export default function HowItWorksSection() {
  return (
    <section className="section islamic-pattern-bg">
      <div className="container">
        <div className="section-header centered">
          <span className="section-eyebrow">Simple Process</span>
          <h2 className="section-title">How It Works</h2>
        </div>
        <div className="grid-3">
          {STEPS.map(({ number, icon: Icon, title, description }) => (
            <div key={number} className="step-card">
              <span className="step-number">{number}</span>
              <div className="step-icon"><Icon size={24} /></div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>{title}</h3>
              <p className="text-sm text-secondary">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
