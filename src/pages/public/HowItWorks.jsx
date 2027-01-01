import { Link } from 'react-router-dom';
import HowItWorksSection from '../../components/home/HowItWorksSection';
import CallToAction from '../../components/home/CallToAction';

const FAQS = [
  { q: 'How do mosques get verified?', a: 'Every registration stays Pending Verification until committee, bank account, and registered mobile details are reviewed.' },
  { q: 'When does progress update?', a: 'Donations start as Pending Approval and update the progress bar once approved.' },
  { q: 'Can committees edit or remove their mosque?', a: 'Yes, committee members can edit or remove their own mosque and requirements.' },
];

export default function HowItWorks() {
  return (
    <>
      <section className="page-banner islamic-pattern-bg"><div className="container"><h1>How It Works</h1><p>A simple, transparent process connecting mosques with donors.</p></div></section>
      <HowItWorksSection />
      <section className="section section-white">
        <div className="container" style={{ maxWidth: 760 }}>
          <div className="section-header centered"><h2 className="section-title">FAQ</h2></div>
          <div className="flex-col gap-3">{FAQS.map((f) => <div key={f.q} className="card card-body"><h3 style={{ fontSize: '1rem', marginBottom: 4 }}>{f.q}</h3><p className="text-sm text-secondary">{f.a}</p></div>)}</div>
          <div className="text-center mt-6"><Link to="/mosques" className="btn btn-primary">Explore Mosques</Link></div>
        </div>
      </section>
      <CallToAction />
    </>
  );
}
