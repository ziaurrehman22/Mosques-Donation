import { Link } from 'react-router-dom';
import { MapPin, Building2, Bookmark } from 'lucide-react';
import Badge, { getStatusBadgeVariant } from '../common/Badge';
import RequirementProgress from './RequirementProgress';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useToast } from '../../hooks/useToast';
import { ROLES } from '../../utils/constants';

export default function RequirementCard({ requirement, mosque, showStatus = false }) {
  const { currentUser } = useAuth();
  const { savedRequirements, toggleSaveRequirement, getUserMosque } = useMosques();
  const { showToast } = useToast();
  const isSaved = savedRequirements.includes(requirement.id);
  const isCommittee = currentUser?.role === ROLES.COMMITTEE || Boolean(getUserMosque(currentUser));

  return (
    <article className="card card-hover req-card">
      <div className="req-card-media">
        <img src={requirement.image} alt={requirement.title} loading="lazy" />
        <span className="req-card-category">{requirement.category}</span>
        <button type="button" className={`mosque-card-save ${isSaved ? 'saved' : ''}`} onClick={(e) => { e.preventDefault(); toggleSaveRequirement(requirement.id); showToast(isSaved ? 'Removed.' : 'Saved!', 'info'); }} aria-label="Save" style={{ color: isSaved ? 'var(--color-primary)' : undefined }}>
          <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="req-card-body">
        {showStatus && <div className="mb-2"><Badge variant={getStatusBadgeVariant(requirement.status)}>{requirement.status}</Badge></div>}
        <h3 className="req-card-title">{requirement.title}</h3>
        <div className="req-card-mosque">
          <Building2 size={13} className="text-primary" /><span>{mosque?.name || 'Registered Mosque'}</span>
          {mosque?.city && <><span>•</span><MapPin size={12} /><span>{mosque.city}</span></>}
        </div>
        <RequirementProgress collected={requirement.collectedAmount} target={requirement.targetAmount} />
        <div className="req-card-footer">
          <Link to={`/requirements/${requirement.id}`} className="btn btn-soft btn-sm" style={{ flex: 1 }}>Details</Link>
          {requirement.status === 'Active' && !isCommittee ? (
            <Link to={`/donate?mosqueId=${requirement.mosqueId}&requirementId=${requirement.id}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>Donate</Link>
          ) : requirement.status !== 'Active' ? (
            <span className="btn btn-ghost btn-sm" style={{ flex: 1, cursor: 'default' }}>{requirement.status}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
