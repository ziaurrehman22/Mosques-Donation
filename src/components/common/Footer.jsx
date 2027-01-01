import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="footer islamic-pattern-dark">
      <div className="container">
        <div className="footer-grid">
          <div>
            <BrandLogo variant="light" />
            <p className="text-sm mt-3" style={{ color: 'rgba(255,255,255,0.72)', maxWidth: 280 }}>
              Connecting verified mosques with people who care across Pakistan.
            </p>
          </div>
          <div>
            <h4>Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/mosques">Mosques</Link></li>
              <li><Link to="/requirements">Requirements</Link></li>
              <li><Link to="/how-it-works">How It Works</Link></li>
            </ul>
          </div>
          <div>
            <h4>Actions</h4>
            <ul className="footer-links">
              <li><Link to="/donate">Donate</Link></li>
              <li><Link to="/register-mosque">Register Mosque</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul className="footer-links">
              <li className="flex items-center gap-2"><MapPin size={14} className="text-gold" /><span>Islamabad, Pakistan</span></li>
              <li className="flex items-center gap-2"><Mail size={14} className="text-gold" /><span>support@masjidconnect.pk</span></li>
              <li className="flex items-center gap-2"><Phone size={14} className="text-gold" /><span>+92 51 800 4421</span></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} MASJID CONNECT</span>
          <span>Connecting Mosques With People Who Care</span>
        </div>
      </div>
    </footer>
  );
}
