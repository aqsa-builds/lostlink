import { Routes, Route, NavLink } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';

function TempNav() {
  const { user } = useAuth();
  return (
    <nav className="nav">
      <NavLink to="/">Home</NavLink>
      {!user && <NavLink to="/login">Login</NavLink>}
      {!user && <NavLink to="/register">Register</NavLink>}
      {user && <NavLink to="/profile">Profile</NavLink>}
    </nav>
  );
}

export default function App() {
  return (
    <>
      <TempNav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="*" element={<p className="container">404 - Page not found</p>} />
      </Routes>
    </>
  );
}