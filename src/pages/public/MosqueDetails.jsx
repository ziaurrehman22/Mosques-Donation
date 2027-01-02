import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { ROLES } from '../../utils/constants';
import { formatDate, formatPKR, isDonationConfirmed } from '../../utils/currency';
import { MapPin, ShieldCheck, Clock, Heart, Phone, Mail, FileCheck2, Users, Calendar, ArrowLeft, PlusCircle, Share2, HandCoins } from 'lucide-react';

import Badge from '../../components/common/Badge';
import RequirementCard from '../../components/requirements/RequirementCard';
import EmptyState from '../../components/common/EmptyState';

export default function MosqueDetails() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const { getMosqueById, isMosqueOwner, getUserMosque, requirements, savedMosques, toggleSaveMosque } = useMosques();
  const { donations } = useDonations();
  const { showToast } = useToast();
  const mosque = getMosqueById(id);
  const isCommittee = currentUser?.role === ROLES.COMMITTEE || Boolean(getUserMosque(currentUser));

  if (!mosque) {
    return (
      <section className="section"><div className="container"><EmptyState title="Mosque not found" action={<Link to="/mosques" className="btn btn-primary">Explore Mosques</Link>} /></div></section>
    );
  }

  const mosqueReqs = requirements.filter((r) => r.mosqueId === mosque.id);
  const activeReqs = mosqueReqs.filter((r) => r.status === 'Active');
  const otherReqs = mosqueReqs.filter((r) => r.status !== 'Active');
  const confirmedDonations = donations
    .filter((d) => d.mosqueId === mosque.id && isDonationConfirmed(d.status))
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  const totalConfirmed = confirmedDonations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  const isSaved = savedMosques.includes(mosque.id);
  const canManage = isMosqueOwner(mosque, currentUser);

  return (
    <section className="section-sm">
      <div className="container">
        <Link to="/mosques" className="btn btn-ghost btn-sm mb-4" style={{ paddingLeft: 0 }}><ArrowLeft size={16} /> Back</Link>
        <div className="mosque-hero-cover mb-6">
          <img src={mosque.coverImage} alt={mosque.name} />
          <div className="mosque-hero-overlay">
            <div className="flex justify-between items-center flex-wrap gap-3 w-full">
              <div className="mosque-hero-info">
                <div className="mb-2">{mosque.verified ? <Badge variant="success"><ShieldCheck size={13} /> Verified</Badge> : <Badge variant="warning"><Clock size={13} /> {mosque.status}</Badge>}</div>
                <h1>{mosque.name}</h1>
                <p className="flex items-center gap-2 text-sm" style={{ color: 'rgba(255,255,255,0.88)' }}><MapPin size={14} /> {mosque.area}, {mosque.city}</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {canManage && (
                  <Link to="/committee/add-requirement" className="btn btn-gold btn-sm">
                    <PlusCircle size={15} /> Request Donation
                  </Link>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(window.location.href);
                      showToast('Mosque link copied!', 'success');
                    } catch {
                      showToast('Copy failed.', 'warning');
                    }
                  }}
                  className="btn btn-outline-white btn-sm"
                >
                  <Share2 size={14} /> Share
                </button>
                <button type="button" onClick={() => { toggleSaveMosque(mosque.id); showToast(isSaved ? 'Removed.' : 'Saved!', 'info'); }} className={isSaved ? 'btn btn-gold btn-sm' : 'btn btn-outline-white btn-sm'}>
                  <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Save'}
                </button>
                {!isCommittee && <Link to={`/donate?mosqueId=${mosque.id}`} className="btn btn-primary btn-sm">Donate</Link>}
              </div>
            </div>
          </div>
        </div>

        <div className="donate-layout mb-8">
          <div className="card card-body">
            <h2 style={{ fontSize: '1.2rem', marginBottom: 10 }}>About {mosque.name}</h2>
            <p className="text-sm text-secondary" style={{ lineHeight: 1.75 }}>{mosque.description}</p>
            <div className="grid-2 mt-5">
              <div className="flex items-center gap-3"><div className="benefit-icon"><Users size={18} /></div><div><div className="text-xs text-secondary">Capacity</div><div className="text-sm font-semibold">{mosque.capacity}+</div></div></div>
              <div className="flex items-center gap-3"><div className="benefit-icon"><Calendar size={18} /></div><div><div className="text-xs text-secondary">Established</div><div className="text-sm font-semibold">{mosque.establishedYear}</div></div></div>
            </div>
          </div>
          <div className="card card-body flex-col gap-3 text-sm">
            <h3 style={{ fontSize: '1.05rem' }}>Contact</h3>
            <div className="flex items-start gap-2"><MapPin size={15} className="text-primary" /><span>{mosque.address}</span></div>
            <div className="flex items-center gap-2"><Phone size={15} className="text-primary" /><span>{mosque.contactNumber}</span></div>
            <div className="flex items-center gap-2"><Mail size={15} className="text-primary" /><span>{mosque.contactEmail}</span></div>
            <div className="flex items-center gap-2"><FileCheck2 size={15} className="text-primary" /><span>Reg: {mosque.registrationNumber}</span></div>
          </div>
        </div>

        <div className="flex justify-between items-center flex-wrap gap-3 mb-4">
          <h2 className="section-title" style={{ fontSize: '1.45rem' }}>Active Requirements</h2>
          {canManage && (
            <Link to="/committee/add-requirement" className="btn btn-primary btn-sm">
              <PlusCircle size={15} /> Request Donation
            </Link>
          )}
        </div>
        {activeReqs.length ? <div className="grid-3 mb-8">{activeReqs.map((r) => <RequirementCard key={r.id} requirement={r} mosque={mosque} />)}</div> : <EmptyState title="No active requirements" />}
        {otherReqs.length > 0 && (<><h3 className="mb-4" style={{ fontSize: '1.2rem' }}>Other Needs</h3><div className="grid-3 mb-8">{otherReqs.map((r) => <RequirementCard key={r.id} requirement={r} mosque={mosque} showStatus />)}</div></>)}

        {/* Transparent Donors List */}
        <div className="card card-body mt-6">
          <div className="flex justify-between items-center flex-wrap gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="dash-stat-icon" style={{ width: 40, height: 40 }}><HandCoins size={18} /></div>
              <div>
                <h2 style={{ fontSize: '1.2rem', marginBottom: 2 }}>
                  Donors & Contributions <span className="text-secondary font-normal">({confirmedDonations.length})</span>
                </h2>
                <p className="text-xs text-secondary">Verified donors who have contributed to {mosque.name}.</p>
              </div>
            </div>
            <Badge variant="success">Total Confirmed: {formatPKR(totalConfirmed)}</Badge>
          </div>

          {confirmedDonations.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No confirmed donations yet"
              description="Be the first to support this mosque and help complete its active needs."
            />
          ) : (
            <div className="activity-list">
              {confirmedDonations.map((d) => {
                const displayName = d.anonymous ? 'Anonymous Donor' : (d.donorName || 'Donor');
                const initial = displayName.charAt(0).toUpperCase();
                const reqTitle = mosqueReqs.find((r) => r.id === d.requirementId)?.title || 'General Support';
                return (
                  <div key={d.id} className="activity-item" style={{ alignItems: 'center' }}>
                    <div className="dashboard-avatar" style={{ flexShrink: 0 }}>{initial}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <strong className="text-sm">{displayName}</strong>
                        <Badge variant="success">Confirmed</Badge>
                      </div>
                      <div className="text-xs text-secondary">
                        {reqTitle} • {formatDate(d.date)}
                      </div>
                      {d.message && <div className="text-xs text-secondary" style={{ marginTop: 3 }}>“{d.message}”</div>}
                    </div>
                    <strong className="text-sm text-primary" style={{ flexShrink: 0 }}>{formatPKR(d.amount)}</strong>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
