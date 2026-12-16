import { Link } from 'react-router-dom';
import { Home, Compass } from 'lucide-react';

const NotFound = () => (
  <div className="container center-box" style={{ minHeight: '68vh' }}>
    <div className="icon-circle"><Compass size={26} /></div>
    <span className="badge badge-teal">Error 404</span>
    <h1 className="page-title">Page not found</h1>
    <p className="muted">The page you are looking for does not exist or has been moved.</p>
    <Link to="/" className="btn btn-primary"><Home size={16} /> Back to Home</Link>
  </div>
);

export default NotFound;