import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import MosqueGrid from '../mosque/MosqueGrid';

export default function FeaturedMosques({ mosques, requirements }) {
  return (
    <section className="section section-white">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Verified Communities</span>
            <h2 className="section-title">Featured Mosques</h2>
            <p className="section-subtitle">Trusted mosque committees registered across Pakistan.</p>
          </div>
          <Link to="/mosques" className="btn btn-outline">Explore Mosques <ArrowRight size={16} /></Link>
        </div>
        <MosqueGrid mosques={mosques.filter((m) => m.verified).slice(0, 3)} requirements={requirements} />
      </div>
    </section>
  );
}
