import { Link } from 'react-router-dom';

export default function BrandLogo({ variant = 'dark', showTagline = false, to = '/' }) {
  return (
    <Link to={to} className={`brand-logo ${variant === 'light' ? 'light' : ''}`} aria-label="AL-MINAR">
      <span className="brand-logo-mark" aria-hidden="true">
        <i className="fa-solid fa-mosque" style={{ fontSize: '1.15rem', color: '#D4AF37' }} />
      </span>
      <span className="brand-logo-text">
        <span className="brand-logo-name">AL-MINAR</span>
        {showTagline && <span className="brand-logo-tagline">Serving the Houses of Allah</span>}
      </span>
    </Link>
  );
}
