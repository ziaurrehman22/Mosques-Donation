import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import RequirementGrid from '../requirements/RequirementGrid';

export default function FeaturedRequirements({ requirements, mosques }) {
  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Active Needs</span>
            <h2 className="section-title">Featured Requirements</h2>
            <p className="section-subtitle">Support carpets, fans, lighting, water coolers, and renovations.</p>
          </div>
          <Link to="/requirements" className="btn btn-outline">View All Needs <ArrowRight size={16} /></Link>
        </div>
        <RequirementGrid requirements={requirements.filter((r) => r.status === 'Active').slice(0, 3)} mosques={mosques} />
      </div>
    </section>
  );
}
