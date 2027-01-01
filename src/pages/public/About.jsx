import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldCheck, Globe2, Sparkles } from 'lucide-react';
import { IMAGES } from '../../assets/images';
import CallToAction from '../../components/home/CallToAction';

export default function About() {
  return (
    <>
      <section className="page-banner islamic-pattern-bg"><div className="container"><h1>About Masjid Connect</h1><p>Connecting Mosques With People Who Care across Pakistan.</p></div></section>
      <section className="section">
        <div className="container hero-grid">
          <div>
            <h2 className="section-title mb-4">Helping Local Mosques Thrive</h2>
            <p className="text-sm text-secondary mb-5" style={{ lineHeight: 1.8 }}>We connect mosque committees with supporters through itemized PKR needs and verified approval workflows.</p>
            <div className="flex gap-3 flex-wrap"><Link to="/requirements" className="btn btn-primary">Browse Needs</Link><Link to="/contact" className="btn btn-outline">Contact</Link></div>
          </div>
          <div className="hero-arch-frame" style={{ maxHeight: 400 }}><img src={IMAGES.mosqueIslamabad} alt="Mosque architecture" /></div>
        </div>
      </section>
      <section className="section section-white">
        <div className="container grid-4 stats-grid-mobile">
          {[{ icon: ShieldCheck, title: 'Amanah', desc: 'Verified mosque & bank details.' }, { icon: HeartHandshake, title: 'Khidmat', desc: 'Serving local worshippers.' }, { icon: Sparkles, title: 'Ihsan', desc: 'Calm, dignified design.' }, { icon: Globe2, title: 'Community', desc: 'Across every city.' }].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card card-body text-center"><div className="step-icon" style={{ margin: '0 auto 10px' }}><Icon size={22} /></div><h3 style={{ fontSize: '1rem', marginBottom: 4 }}>{title}</h3><p className="text-xs text-secondary">{desc}</p></div>
          ))}
        </div>
      </section>
      <CallToAction />
    </>
  );
}
