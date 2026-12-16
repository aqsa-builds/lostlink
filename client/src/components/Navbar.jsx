import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Compass, Menu, X, Search, PlusCircle, LayoutDashboard, MessageSquare, ShieldCheck, User, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/login');
  };

  const links = (
    <>
      <NavLink to="/browse" className="nav-link" onClick={() => setOpen(false)}><Search size={16} /> Browse</NavLink>
      {user ? (
        <>
          <NavLink to="/report" className="nav-link" onClick={() => setOpen(false)}><PlusCircle size={16} /> Report</NavLink>
          <NavLink to="/dashboard" className="nav-link" onClick={() => setOpen(false)}><LayoutDashboard size={16} /> Dashboard</NavLink>
          <NavLink to="/messages" className="nav-link" onClick={() => setOpen(false)}><MessageSquare size={16} /> Messages</NavLink>
          {user.role === 'admin' && (
            <NavLink to="/admin" className="nav-link" onClick={() => setOpen(false)}><ShieldCheck size={16} /> Admin</NavLink>
          )}
          <NavLink to="/profile" className="nav-link" onClick={() => setOpen(false)}><User size={16} /> Profile</NavLink>
          <button type="button" onClick={handleLogout} className="btn btn-secondary btn-sm"><LogOut size={15} /> Logout</button>
        </>
      ) : (
        <>
          <Link to="/login" className="btn btn-secondary btn-sm" onClick={() => setOpen(false)}>Log in</Link>
          <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>Sign up</Link>
        </>
      )}
    </>
  );

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-brand" onClick={() => setOpen(false)}>
          <span className="brand-icon"><Compass size={18} /></span> LostLink
        </Link>
        <nav className="nav-links">{links}</nav>
        <button type="button" className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && <div className="nav-drawer">{links}</div>}
    </header>
  );
};

export default Navbar;