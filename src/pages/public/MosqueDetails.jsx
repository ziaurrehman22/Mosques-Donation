import { Link, useParams } from 'react-router-dom';
import { MapPin, ShieldCheck, Clock, Heart, Phone, Mail, FileCheck2, Users, Calendar, ArrowLeft, PlusCircle } from 'lucide-react';
import Badge from '../../components/common/Badge';
import RequirementCard from '../../components/requirements/RequirementCard';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useToast } from '../../hooks/useToast';

export default function MosqueDetails() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const { getMosqueById, isMosqueOwner, requirements, savedMosques, toggleSaveMosque } = useMosques();
  const { showToast } = useToast();
  const mosque = getMosqueById(id);

  if (!mosque) {
    return (
      <section className="section"><div className="container"><EmptyState title="Mosque not found" action={<Link to="/mosques" className="btn btn-primary">Explore Mosques</Link>} /></div></section>
    );
  }

  const mosqueReqs = requirements.filter((r) => r.mosqueId === mosque.id);
  const activeReqs = mosqueReqs.filter((r) => r.status === 'Active');
  const otherReqs = mosqueReqs.filter((r) => r.status !== 'Active');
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
                <button type="button" onClick={() => { toggleSaveMosque(mosque.id); showToast(isSaved ? 'Removed.' : 'Saved!', 'info'); }} className={isSaved ? 'btn btn-gold btn-sm' : 'btn btn-outline-white btn-sm'}>
                  <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Save'}
                </button>
                <Link to={`/donate?mosqueId=${mosque.id}`} className="btn btn-primary btn-sm">Support</Link>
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
        {otherReqs.length > 0 && (<><h3 className="mb-4" style={{ fontSize: '1.2rem' }}>Other Needs</h3><div className="grid-3">{otherReqs.map((r) => <RequirementCard key={r.id} requirement={r} mosque={mosque} showStatus />)}</div></>)}
      </div>
    </section>
  );
}
