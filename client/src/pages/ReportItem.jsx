
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import ItemForm from '../components/ItemForm';

export default function ReportItem() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (formData) => {
    try {
      setLoading(true);
      setError('');

      await api.post('/items', formData);

      alert('Item reported successfully!');
      navigate('/browse');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to report item'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <ItemForm onSubmit={handleSubmit} loading={loading} />
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
