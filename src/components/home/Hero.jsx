import { Link } from 'react-router-dom';
import { ArrowRight, HeartHandshake } from 'lucide-react';
import { IMAGES } from '../../assets/images';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { ROLES } from '../../utils/constants';
import { formatCompactPKR } from '../../utils/currency';

export default function Hero({ stats }) {
  const { currentUser } = useAuth();
  const { getUserMosque } = useMosques();
  const isCommittee = currentUser?.role === ROLES.COMMITTEE || Boolean(getUserMosque(currentUser));

  return (
    <section className="hero-cover">
      <img src={IMAGES.heroMosque} alt="Grand white marble mosque" className="hero-cover-img" />
      <div className="hero-cover-overlay" aria-hidden="true" />
      <div className="container hero-cover-content">
        <div>
          <div className="hero-cover-badge">
            <i className="fa-solid fa-mosque" aria-hidden="true" />
            <span>AL-MINAR • Verified Mosque Charity</span>
          </div>
          <h1>
            Together, We Build Stronger <span>Mosques</span> and Communities
          </h1>
          <p>
            Discover verified mosques, support transparent campaigns, and make a lasting difference with real-time progress tracking.
          </p>
          <div className="flex flex-wrap gap-3" style={{ justifyContent: 'inherit' }}>
            <Link to="/mosques" className="btn btn-gold btn-lg">
              Explore Mosques <ArrowRight size={17} />
            </Link>
            {isCommittee ? (
              <Link to="/committee" className="btn btn-outline-white btn-lg">
                Mosque Dashboard
              </Link>
            ) : (
              <Link to="/donate" className="btn btn-outline-white btn-lg">
                <HeartHandshake size={18} /> Start Donating
              </Link>
            )}
          </div>
        </div>

        <aside className="hero-side-card" aria-label="Live Platform Statistics">
          <div className="text-xs font-semibold" style={{ color: '#F5E2A3', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Live Platform Overview
          </div>
          <div className="hero-side-grid">
            <div className="hero-side-stat">
              <strong>{stats?.verifiedMosques ?? 0}</strong>
              <span>Verified Mosques</span>
            </div>
            <div className="hero-side-stat">
              <strong>{stats?.activeCampaigns ?? 0}</strong>
              <span>Active Campaigns</span>
            </div>
            <div className="hero-side-stat">
              <strong>{formatCompactPKR(stats?.totalRaised ?? 0)}</strong>
              <span>Confirmed Raised</span>
            </div>
            <div className="hero-side-stat">
              <strong>{stats?.completedCampaigns ?? 0}</strong>
              <span>Completed Needs</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
