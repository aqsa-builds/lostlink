import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

const Footer = () => (
  <footer className="footer">
    <div className="nav-inner" style={{ padding: 0, flexWrap: 'wrap', gap: '0.75rem' }}>
      <div className="flex-row">
        <Compass size={17} color="var(--primary)" />
        <strong>LostLink</strong> — Reuniting lost belongings safely
      </div>
      <div className="flex-row" style={{ gap: '1rem' }}>
        <Link to="/" className="muted">Home</Link>
        <Link to="/browse" className="muted">Browse</Link>
        <Link to="/report" className="muted">Report</Link>
      </div>
      <span>© {new Date().getFullYear()} LostLink Team</span>
    </div>
  </footer>
);

export default Footer;