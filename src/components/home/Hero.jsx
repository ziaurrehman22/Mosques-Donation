import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { IMAGES } from '../../assets/images';

export default function Hero({ stats }) {
  return (
    <section className="hero-section islamic-pattern-bg">
      <div className="container hero-grid">
        <div>
          <div className="hero-badge"><span className="hero-badge-dot" /><span>Together for Our Mosques</span></div>
          <h1 className="hero-title">Every Mosque Deserves a <span>Helping Hand.</span></h1>
          <p className="hero-desc">Discover verified mosque needs across Pakistan and support essential community projects.</p>
          <div className="hero-actions">
            <Link to="/requirements" className="btn btn-primary btn-lg">Explore Needs <ArrowRight size={17} /></Link>
            <Link to="/register-mosque" className="btn btn-outline btn-lg">Register Mosque</Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-arch-frame"><img src={IMAGES.heroMosque} alt="White marble Pakistani mosque" /></div>
          <div className="hero-float-card">
            <div className="hero-float-icon"><ShieldCheck size={20} /></div>
            <div><strong>{stats?.verifiedMosques ?? 0} Verified</strong><span>Admin-reviewed committees</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
