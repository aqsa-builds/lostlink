import { useState, useEffect } from 'react';
import { Users, Package, FileCheck, Clock, Trash2, Shield, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/Loader';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';

const Admin = () => {
  const { user: currentUser } = useAuth();
  const [tab, setTab] = useState('users');
  const [stats, setStats] = useState({ totalUsers: 0, totalItems: 0, totalClaims: 0, pendingClaims: 0 });
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ isOpen: false, type: '', id: '', title: '' });
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/admin/stats'), api.get('/admin/users'), api.get('/admin/items'), api.get('/admin/claims')])
      .then(([s, u, i, c]) => {
        setStats(s.data);
        setUsers(u.data);
        setItems(i.data);
        setClaims(c.data);
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  const toggleRole = async (u) => {
    const role = u.role === 'admin' ? 'user' : 'admin';
    try {
      const { data } = await api.put(`/admin/users/${u._id}/role`, { role });
      setUsers((prev) => prev.map((x) => (x._id === u._id ? data : x)));
      toast.success(`${u.name} is now ${role}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Role update failed');
    }
  };

  const reviewClaim = async (c, status) => {
    try {
      const { data } = await api.put(`/admin/claims/${c._id}/status`, { status });
      setClaims((prev) => prev.map((x) => (x._id === c._id ? data : x)));
      setItems((prev) => prev.map((i) => (i._id === data.itemId?._id ? { ...i, status: data.itemId.status } : i)));
      setStats((s) => ({ ...s, pendingClaims: Math.max(0, s.pendingClaims - 1) }));
      toast.success(`Claim ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update claim');
    }
  };

  const markReturned = async (c) => {
    try {
      const { data } = await api.put(`/admin/claims/${c._id}/return`);
      setClaims((prev) => prev.map((x) => (x._id === c._id ? data : x)));
      setItems((prev) => prev.map((i) => (i._id === data.itemId?._id ? { ...i, status: data.itemId.status } : i)));
      toast.success('Item marked as returned');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update item');
    }
  };

  const confirmDelete = async () => {
    try {
      setDeleting(true);
      if (modal.type === 'user') {
        await api.delete(`/admin/users/${modal.id}`);
        setUsers((prev) => prev.filter((u) => u._id !== modal.id));
        setStats((s) => ({ ...s, totalUsers: s.totalUsers - 1 }));
      } else {
        await api.delete(`/admin/items/${modal.id}`);
        setItems((prev) => prev.filter((i) => i._id !== modal.id));
        setStats((s) => ({ ...s, totalItems: s.totalItems - 1 }));
      }
      toast.success('Deleted successfully');
      setModal({ isOpen: false, type: '', id: '', title: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <div className="container"><Loader text="Loading Admin Panel..." /></div>;

  const statList = [
    { label: 'Total Users', value: stats.totalUsers, Icon: Users },
    { label: 'Reported Items', value: stats.totalItems, Icon: Package },
    { label: 'Total Claims', value: stats.totalClaims, Icon: FileCheck },
    { label: 'Pending Claims', value: stats.pendingClaims, Icon: Clock },
  ];

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Panel</h1>
          <p className="muted">Manage users, moderate reports, and monitor claims.</p>
        </div>
      </div>

      <div className="stats-grid">
        {statList.map(({ label, value, Icon }) => (
          <div key={label} className="card flex-row" style={{ gap: '0.9rem' }}>
            <div className="icon-circle"><Icon size={20} /></div>
            <div>
              <div className="muted" style={{ fontSize: '0.8rem' }}>{label}</div>
              <strong style={{ fontSize: '1.4rem' }}>{value}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="tabs">
        <button type="button" className={`tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>Users ({users.length})</button>
        <button type="button" className={`tab-btn ${tab === 'items' ? 'active' : ''}`} onClick={() => setTab('items')}>Reports ({items.length})</button>
        <button type="button" className={`tab-btn ${tab === 'claims' ? 'active' : ''}`} onClick={() => setTab('claims')}>Claims ({claims.length})</button>
      </div>

      {tab === 'users' && (users.length === 0 ? <EmptyState title="No users" /> : (
        <div className="table-wrapper">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((u) => {
                const isSelf = u._id === (currentUser?._id || currentUser?.id);
                return (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td><span className={`badge ${u.role === 'admin' ? 'badge-teal' : 'badge-gray'}`}>{u.role}</span></td>
                    <td className="flex-row">
                      <button type="button" className="btn btn-secondary btn-sm" disabled={isSelf} onClick={() => toggleRole(u)}>
                        {u.role === 'admin' ? <UserCheck size={14} /> : <Shield size={14} />}
                        {u.role === 'admin' ? 'Make User' : 'Make Admin'}
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" disabled={isSelf} onClick={() => setModal({ isOpen: true, type: 'user', id: u._id, title: `Delete ${u.name}?` })}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}

      {tab === 'items' && (items.length === 0 ? <EmptyState title="No reported items" /> : (
        <div className="table-wrapper">
          <table className="table">
            <thead><tr><th>Title</th><th>Type</th><th>Category</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td><strong>{item.title}</strong></td>
                  <td><span className={`badge ${item.type === 'lost' ? 'badge-red' : 'badge-green'}`}>{item.type}</span></td>
                  <td>{item.category}</td>
                  <td><span className="badge badge-amber">{item.status}</span></td>
                  <td>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setModal({ isOpen: true, type: 'item', id: item._id, title: `Delete "${item.title}"?` })}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {tab === 'claims' && (claims.length === 0 ? <EmptyState title="No claims submitted" /> : (
        <div className="table-wrapper">
          <table className="table">
            <thead><tr><th>Item</th><th>Claimant</th><th>Status</th><th>Item status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {claims.map((c) => (
                <tr key={c._id}>
                  <td><strong>{c.itemId?.title || 'Item'}</strong></td>
                  <td>{c.claimant?.name || 'User'}</td>
                  <td><span className={`badge ${c.status === 'approved' ? 'badge-green' : c.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>{c.status}</span></td>
                  <td><span className="badge badge-gray">{(c.itemId?.status || '').replace('_', ' ')}</span></td>
                  <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="flex-row">
                      {c.status === 'pending' && (
                        <>
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => reviewClaim(c, 'approved')}>Approve</button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => reviewClaim(c, 'rejected')}>Reject</button>
                        </>
                      )}
                      {c.status === 'approved' && c.itemId?.status !== 'returned' && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => markReturned(c)}>Mark returned</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <ConfirmModal isOpen={modal.isOpen} title={modal.title} onConfirm={confirmDelete} onCancel={() => setModal({ ...modal, isOpen: false })} loading={deleting} />
    </div>
  );
};

export default Admin;