
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/FormField';
import StatusBadge from '../components/StatusBadge';

const categories = [
  'Electronics',
  'Documents',
  'Bags',
  'Wallets',
  'Keys',
  'Clothing',
  'Footwear',
  'Jewelry',
  'Accessories',
  'Stationery',
  'Books',
  'Bottles',
  'Containers',
  'Sports',
  'Watches',
  'Medical',
  'Vehicles',
  'Household',
  'Cosmetics',
  'Toys',
  'Other',
];

const emptyItem = {
  type: 'lost',
  title: '',
  description: '',
  category: '',
  location: '',
  date: '',
  imageUrl: '',
};

function formatDate(date) {
  if (!date) return 'Date unavailable';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Invalid date';
  }

  return parsedDate.toLocaleDateString('en-GB');
}

function ImageFallback() {
  return (
    <div
      style={{
        height: '170px',
        background: '#f1f5f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#64748b',
        borderRadius: '8px',
        marginBottom: '12px',
      }}
    >
      Image not available
    </div>
  );
}

function ItemImage({ src, title }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <ImageFallback />;
  }

  return (
    <img
      src={src}
      alt={title}
      onError={() => setFailed(true)}
      style={{
        width: '100%',
        height: '170px',
        objectFit: 'contain',
        marginBottom: '12px',
        borderRadius: '8px',
        background: '#f8fafc',
      }}
    />
  );
}

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(emptyItem);

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({
    type: '',
    text: '',
  });

  const loadMyItems = useCallback(async () => {
    try {
      setLoading(true);

      const { data } = await api.get('/items/mine');

      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          'Unable to load your reported items.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyItems();
  }, [loadMyItems]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Update user profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage({ type: '', text: '' });

    if (form.name.trim().length < 2) {
      setErrors({
        name: 'Name must be at least 2 characters',
      });
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const { data } = await api.put('/auth/me', {
        name: form.name.trim(),
        phone: form.phone,
      });

      updateUser(data.user);

      setMessage({
        type: 'success',
        text: 'Profile updated successfully!',
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          'Unable to update profile.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Start editing an item
  const startEditing = (item) => {
    setEditingId(item._id);

    setEditForm({
      type: item.type,
      title: item.title,
      description: item.description,
      category: item.category,
      location: item.location,
      date: item.date
        ? new Date(item.date).toISOString().slice(0, 10)
        : '',
      imageUrl: item.imageUrl || '',
    });

    setMessage({ type: '', text: '' });

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  // Save edited item
  const handleUpdateItem = async (e) => {
    e.preventDefault();

    setSubmitting(true);

    try {
      await api.put(`/items/${editingId}`, editForm);

      setEditingId(null);
      setEditForm(emptyItem);

      setMessage({
        type: 'success',
        text: 'Item updated successfully!',
      });

      await loadMyItems();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          'Unable to update item.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Delete item
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this item?'
    );

    if (!confirmed) return;

    try {
      await api.delete(`/items/${id}`);

      setItems((previousItems) =>
        previousItems.filter((item) => item._id !== id)
      );

      setMessage({
        type: 'success',
        text: 'Item deleted successfully!',
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          'Unable to delete item.',
      });
    }
  };

  return (
    <div className="container">

      {/* PROFILE INFORMATION */}

      <div className="card">
        <h2>My Profile</h2>

        <p>
          <strong>Email:</strong> {user?.email}
        </p>

        <p>
          <strong>Role:</strong> {user?.role}
        </p>

        {message.text && (
          <div
            className={`alert ${
              message.type === 'success'
                ? 'alert-success'
                : 'alert-error'
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <FormField
            label="Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
          />

          <FormField
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
          />

          <button
            className="btn"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Saving...' : 'Save changes'}
          </button>
        </form>

        <hr style={{ margin: '20px 0' }} />

        <button
          className="btn"
          onClick={handleLogout}
          type="button"
        >
          Logout
        </button>
      </div>

      {/* MY REPORTED ITEMS */}

      <section style={{ marginTop: '35px' }}>

        <h2 style={{ marginBottom: '20px' }}>
          My Reported Items
        </h2>

        {loading && (
          <p>Loading your reported items...</p>
        )}

        {!loading && items.length === 0 && (
          <div className="card">
            <p>You have not reported any items yet.</p>

            <Link to="/report" className="btn">
              Report an Item
            </Link>
          </div>
        )}

        {!loading && items.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '20px',
            }}
          >
            {items.map((item) => (
              <div
                className="card"
                key={item._id}
                style={{
                  maxWidth: 'none',
                  margin: 0,
                }}
              >

                <ItemImage
                  src={item.imageUrl}
                  title={item.title}
                />

                <h3>{item.title}</h3>

                <p>
                  <strong>Type:</strong> {item.type}
                </p>

                <p>
                  <strong>Category:</strong> {item.category}
                </p>

                <p>
                  <strong>Location:</strong> {item.location}
                </p>

                <p>
                  <strong>Date:</strong> {formatDate(item.date)}
                </p>

                <p>
                  <strong>Status:</strong>
                </p>

                <StatusBadge status={item.status} />

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginTop: '15px',
                  }}
                >
                  <Link
                    to={`/items/${item._id}`}
                    className="btn"
                  >
                    View
                  </Link>

                  <button
                    className="btn"
                    type="button"
                    onClick={() => startEditing(item)}
                  >
                    Edit
                  </button>

                  <button
                    className="btn"
                    type="button"
                    style={{
                      background: '#dc2626',
                    }}
                    onClick={() => handleDelete(item._id)}
                  >
                    Delete
                  </button>
                </div>

                {/* EDIT FORM */}

                {editingId === item._id && (
                  <form
                    onSubmit={handleUpdateItem}
                    style={{ marginTop: '20px' }}
                  >
                    <hr style={{ marginBottom: '20px' }} />

                    <h3>Edit Item</h3>

                    <div className="form-group">
                      <label>Item Type</label>

                      <select
                        className="input"
                        name="type"
                        value={editForm.type}
                        onChange={handleEditChange}
                        required
                      >
                        <option value="lost">Lost</option>
                        <option value="found">Found</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Item Title</label>

                      <input
                        className="input"
                        name="title"
                        value={editForm.title}
                        onChange={handleEditChange}
                        required
                        minLength={3}
                        maxLength={100}
                      />
                    </div>

                    <div className="form-group">
                      <label>Description</label>

                      <textarea
                        className="input"
                        name="description"
                        value={editForm.description}
                        onChange={handleEditChange}
                        required
                        minLength={10}
                        maxLength={1000}
                      />
                    </div>

                    <div className="form-group">
                      <label>Category</label>

                      <select
                        className="input"
                        name="category"
                        value={editForm.category}
                        onChange={handleEditChange}
                        required
                      >
                        <option value="">
                          Select Category
                        </option>

                        {categories.map((category) => (
                          <option
                            key={category}
                            value={category}
                          >
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Location</label>

                      <input
                        className="input"
                        name="location"
                        value={editForm.location}
                        onChange={handleEditChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Date</label>

                      <input
                        className="input"
                        type="date"
                        name="date"
                        value={editForm.date}
                        onChange={handleEditChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Image URL</label>

                      <input
                        className="input"
                        name="imageUrl"
                        value={editForm.imageUrl}
                        onChange={handleEditChange}
                      />
                    </div>

                    <button
                      className="btn"
                      type="submit"
                      disabled={submitting}
                    >
                      {submitting ? 'Updating...' : 'Save Item'}
                    </button>

                    <button
                      className="btn"
                      type="button"
                      style={{
                        marginLeft: '8px',
                        background: '#64748b',
                      }}
                      onClick={() => {
                        setEditingId(null);
                        setEditForm(emptyItem);
                      }}
                    >
                      Cancel
                    </button>
                  </form>
                )}

              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
