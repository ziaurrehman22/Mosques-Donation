import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="section islamic-pattern-bg">
      <div className="container text-center" style={{ maxWidth: 500, padding: '64px 16px' }}>
        <div className="empty-state-icon" style={{ width: 64, height: 64 }}><Compass size={30} /></div>
        <div className="text-gold font-bold" style={{ fontSize: '3.5rem', lineHeight: 1 }}>404</div>
        <h1 className="mt-3 mb-3" style={{ fontSize: '1.65rem' }}>Page Not Found</h1>
        <p className="text-sm text-secondary mb-6">The page you requested could not be found.</p>
        <div className="flex justify-center gap-3"><Link to="/" className="btn btn-primary">Home</Link><Link to="/mosques" className="btn btn-outline">Mosques</Link></div>
      </div>
    </section>
  );
}
