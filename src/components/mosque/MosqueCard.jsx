import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, Clock, Heart, ArrowRight } from 'lucide-react';
import Badge from '../common/Badge';
import { useMosques } from '../../hooks/useMosques';
import { useToast } from '../../hooks/useToast';

export default function MosqueCard({ mosque, activeRequirementsCount = 0 }) {
  const { savedMosques, toggleSaveMosque } = useMosques();
  const { showToast } = useToast();
  const isSaved = savedMosques.includes(mosque.id);

  const handleSave = (e) => {
    e.preventDefault();
    toggleSaveMosque(mosque.id);
    showToast(isSaved ? `Removed ${mosque.name}.` : `Saved ${mosque.name}!`, 'info');
  };

  return (
    <article className="card card-hover mosque-card">
      <div className="mosque-card-media">
        <img src={mosque.coverImage} alt={mosque.name} loading="lazy" />
        <div className="mosque-card-badge">
          {mosque.verified ? <Badge variant="success"><ShieldCheck size={12} /> Verified</Badge> : <Badge variant="warning"><Clock size={12} /> {mosque.status}</Badge>}
        </div>
        <button type="button" className={`mosque-card-save ${isSaved ? 'saved' : ''}`} onClick={handleSave} aria-label="Save mosque">
          <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="mosque-card-body">
        <h3 className="mosque-card-title">{mosque.name}</h3>
        <div className="mosque-card-meta"><MapPin size={14} className="text-primary" /><span>{mosque.area}, {mosque.city}</span></div>
        <p className="mosque-card-desc">{mosque.shortDescription || mosque.description}</p>
        <div className="mosque-card-footer">
          <span className="text-xs font-medium text-primary">{activeRequirementsCount} active {activeRequirementsCount === 1 ? 'need' : 'needs'}</span>
          <Link to={`/mosques/${mosque.id}`} className="btn btn-soft btn-sm">View <ArrowRight size={14} /></Link>
        </div>
      </div>
    </article>
  );
}
