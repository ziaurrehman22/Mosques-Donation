import { Link } from 'react-router-dom';

export default function CallToAction() {
  return (
    <section className="section-sm">
      <div className="container">
        <div className="cta-banner islamic-pattern-dark">
          <h2>Be Part of Something Meaningful.</h2>
          <p>Support a verified mosque need or register your mosque committee today.</p>
          <div className="flex justify-center flex-wrap gap-3">
            <Link to="/donate" className="btn btn-gold">Support a Mosque</Link>
            <Link to="/register-mosque" className="btn btn-outline-white">Register Mosque</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
