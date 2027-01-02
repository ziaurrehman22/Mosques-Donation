import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="footer islamic-pattern-dark">
      <div className="container">
        <div className="footer-grid">
          <div>
            <BrandLogo variant="light" />
            <p className="text-sm mt-3" style={{ color: 'rgba(255,255,255,0.72)', maxWidth: 280 }}>
              Serving the Houses of Allah by connecting verified mosques with people who care across Pakistan.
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
              <li className="flex items-center gap-2"><i className="fa-solid fa-location-dot text-gold" aria-hidden="true" /><span>Islamabad, Pakistan</span></li>
              <li className="flex items-center gap-2"><i className="fa-solid fa-envelope text-gold" aria-hidden="true" /><span>support@alminar.pk</span></li>
              <li className="flex items-center gap-2"><i className="fa-solid fa-phone text-gold" aria-hidden="true" /><span>+92 51 800 4421</span></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} AL-MINAR</span>
          <span>Serving the Houses of Allah</span>
        </div>
      </div>
    </footer>
  );
}
