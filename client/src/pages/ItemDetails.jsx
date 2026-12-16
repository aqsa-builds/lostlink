
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import ClaimForm from '../components/ClaimForm';
import MatchSuggestions from '../components/MatchSuggestions';
import { useAuth } from '../hooks/useAuth';

export default function ItemDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await api.get(`/items/${id}`);
        setItem(response.data.item || response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load item details'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  if (loading) return <p>Loading item details...</p>;

  if (error) return <p>{error}</p>;

  if (!item) return <p>Item not found.</p>;

  const currentUserId = user?._id || user?.id;
  const reporterId = item?.reportedBy?._id || item?.reportedBy;
  const isItemOwner =
    Boolean(currentUserId && reporterId) &&
    String(currentUserId) === String(reporterId);
  const canClaim =
    Boolean(currentUserId && item?._id && reporterId) &&
    item.type === 'found' &&
    !isItemOwner &&
    !['verified', 'returned'].includes(item.status);

  return (
    <div className="container">
      <h1>{item.title}</h1>

      {item.imageUrl && (
        <img
          src={item.imageUrl}
          alt={item.title}
          style={{ width: '300px' }}
        />
      )}

      <p><strong>Type:</strong> {item.type}</p>
      <p><strong>Category:</strong> {item.category}</p>
      <p><strong>Location:</strong> {item.location}</p>
      <p><strong>Date:</strong> {item.date?.slice(0, 10)}</p>
      <p><strong>Description:</strong> {item.description}</p>
      <p><strong>Status:</strong> {item.status}</p>

      {canClaim && (
        <ClaimForm
          key={`claim-${currentUserId}-${item._id}`}
          item={item}
        />
      )}

      {currentUserId &&
        item?._id &&
        !['verified', 'returned'].includes(item.status) && (
          <MatchSuggestions
            key={`matches-${currentUserId}-${item._id}`}
            itemId={item._id}
            title="Potential Matches"
          />
        )}

      <Link to="/browse">Back to Browse</Link>
    </div>
  );
}
