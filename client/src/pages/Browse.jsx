
import { useEffect, useState } from 'react';
import api from '../services/api';
import ItemCard from '../components/ItemCard';
import SearchFilterBar from '../components/SearchFilterBar';
import './Browser.css';

export default function Browse() {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    category: '',
    location: '',
    date: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchItems = async () => {
      try {
        setLoading(true);
        setError('');

        const params = Object.fromEntries(
          Object.entries(filters).filter(([, value]) => value !== '')
        );

        const response = await api.get('/items', { params });
        setItems(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load items'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [filters]);

  return (
    <div className="container browse-page">

      <div className="browse-header">
        <h1>Browse Lost & Found Items</h1>
        <p>Find lost belongings or help someone recover their items.</p>
      </div>

      <div className="browse-filters">
        <SearchFilterBar
          filters={filters}
          setFilters={setFilters}
        />
      </div>

      {loading && (
        <div className="browse-message">
          <p>Loading items...</p>
        </div>
      )}

      {error && (
        <div className="browse-error">
          {error}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="browse-message">
          <h3>No items found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className="browse-results">
            Showing {items.length} {items.length === 1 ? 'item' : 'items'}
          </div>

          <div className="items-grid">
            {items.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        </>
      )}

    </div>
  );
}
