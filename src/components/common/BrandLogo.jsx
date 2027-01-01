import { Link } from 'react-router-dom';

export default function BrandLogo({ variant = 'dark', showTagline = false, to = '/' }) {
  return (
    <Link to={to} className={`brand-logo ${variant === 'light' ? 'light' : ''}`} aria-label="MASJID CONNECT">
      <span className="brand-logo-mark" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 2.5C12.7 3.4 13.8 3.9 14.9 3.8C14.1 4.9 12.6 5.4 11.2 4.8C10 4.3 9.3 3.1 9.5 1.9C10.2 2.7 11.1 2.9 12 2.5Z" fill="#C6A15B" />
          <path d="M5 13C5 9.2 8.2 6.8 12 5.2C15.8 6.8 19 9.2 19 13V19.5H5V13Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M10 19.5V15.6C10 14.2 10.9 13.2 12 12.7C13.1 13.2 14 14.2 14 15.6V19.5" stroke="#C6A15B" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="3.5" y1="19.5" x2="20.5" y2="19.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
      <span className="brand-logo-text">
        <span className="brand-logo-name">MASJID CONNECT</span>
        {showTagline && <span className="brand-logo-tagline">Connecting Mosques With Care</span>}
      </span>
    </Link>
  );
}
