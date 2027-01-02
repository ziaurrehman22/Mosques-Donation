import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, MapPin, Calendar, Bookmark, ShieldCheck } from 'lucide-react';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import RequirementProgress from '../../components/requirements/RequirementProgress';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { formatDate, formatPKR, isDonationConfirmed } from '../../utils/currency';
import { ROLES } from '../../utils/constants';

export default function RequirementDetails() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const { getRequirementById, getMosqueById, getUserMosque, savedRequirements, toggleSaveRequirement } = useMosques();
  const { donations } = useDonations();
  const { showToast } = useToast();
  const req = getRequirementById(id);
  const isCommittee = currentUser?.role === ROLES.COMMITTEE || Boolean(getUserMosque(currentUser));

  if (!req) return <section className="section"><div className="container"><EmptyState title="Requirement not found" action={<Link to="/requirements" className="btn btn-primary">Browse Needs</Link>} /></div></section>;

  const mosque = getMosqueById(req.mosqueId);
  const approved = donations.filter((d) => d.requirementId === req.id && isDonationConfirmed(d.status));
  const isSaved = savedRequirements.includes(req.id);

  return (
    <section className="section-sm">
      <div className="container">
        <Link to="/requirements" className="btn btn-ghost btn-sm mb-4" style={{ paddingLeft: 0 }}><ArrowLeft size={16} /> Back</Link>
        <div className="donate-layout">
          <div className="card">
            <img src={req.image} alt={req.title} style={{ width: '100%', maxHeight: 360, objectFit: 'cover' }} />
            <div className="card-body">
              <div className="flex gap-2 flex-wrap mb-3"><Badge variant="gold">{req.category}</Badge><Badge variant={getStatusBadgeVariant(req.status)}>{req.status}</Badge></div>
              <h1 style={{ fontSize: '1.65rem', marginBottom: 10 }}>{req.title}</h1>
              <div className="flex flex-wrap gap-3 text-sm text-secondary mb-5">
                {mosque && <Link to={`/mosques/${mosque.id}`} className="flex items-center gap-1 text-primary font-medium"><Building2 size={14} /> {mosque.name}</Link>}
                {mosque?.city && <span className="flex items-center gap-1"><MapPin size={14} /> {mosque.city}</span>}
                <span className="flex items-center gap-1"><Calendar size={14} /> {formatDate(req.createdAt)}</span>
              </div>
              <p className="text-sm text-secondary mb-6" style={{ lineHeight: 1.75 }}>{req.description}</p>
              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 18 }}>
                <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>Confirmed Contributions ({approved.length})</h3>
                {approved.length ? (
                  <div className="activity-list">
                    {approved.slice(0, 6).map((d) => (
                      <div key={d.id} className="activity-item">
                        <div style={{ flex: 1 }}><div className="text-sm font-medium">{d.donorName}</div>{d.message && <div className="text-xs text-secondary">“{d.message}”</div>}<div className="text-xs text-secondary">{formatDate(d.date)}</div></div>
                        <strong className="text-sm text-primary">{formatPKR(d.amount)}</strong>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-sm text-secondary">No confirmed contributions yet.</p>}
              </div>
            </div>
          </div>

          <aside className="flex-col gap-4" style={{ position: 'sticky', top: '90px' }}>
            <div className="card card-body">
              <h3 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Funding Progress</h3>
              <RequirementProgress collected={req.collectedAmount} target={req.targetAmount} showRemaining />
              <div className="flex-col gap-2 mt-4">
                {req.status === 'Active' && !isCommittee ? (
                  <Link to={`/donate?mosqueId=${req.mosqueId}&requirementId=${req.id}`} className="btn btn-primary w-full">Donate Now</Link>
                ) : req.status !== 'Active' ? (
                  <button type="button" disabled className="btn btn-soft w-full">{req.status}</button>
                ) : (
                  <div className="text-xs text-secondary text-center" style={{ padding: '8px 0' }}>Committee accounts cannot donate.</div>
                )}
                <button type="button" onClick={() => { toggleSaveRequirement(req.id); showToast(isSaved ? 'Removed.' : 'Saved!', 'info'); }} className="btn btn-outline w-full">
                  <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>
            {mosque && (
              <div className="card card-body">
                <div className="flex items-center gap-2 mb-2"><ShieldCheck size={16} className="text-primary" /><strong className="text-sm">{mosque.name}</strong></div>
                <p className="text-xs text-secondary mb-3">{mosque.shortDescription}</p>
                <Link to={`/mosques/${mosque.id}`} className="btn btn-soft btn-sm w-full">View Mosque</Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
