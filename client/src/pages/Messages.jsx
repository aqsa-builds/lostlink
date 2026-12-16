import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { MessageSquare, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import MessageBox from '../components/MessageBox';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const Messages = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialClaimId = searchParams.get('claimId') || '';
  const [threads, setThreads] = useState([]);
  const [selectedId, setSelectedId] = useState(initialClaimId);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/messages/inbox')
      .then(({ data }) => {
        setThreads(data);
        if (!initialClaimId && data.length > 0) setSelectedId(data[0].claim._id);
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load inbox'))
      .finally(() => setLoading(false));
  }, [initialClaimId]);

  if (loading) return <div className="container"><Loader text="Loading messages..." /></div>;

  const active = threads.find((t) => t.claim?._id === selectedId);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Messages</h1>
          <p className="muted">Chat privately to verify items and arrange a safe return.</p>
        </div>
      </div>

      {threads.length === 0 && !selectedId ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Submit or receive a claim on an item to start messaging."
          action={<Link to="/browse" className="btn btn-primary">Browse Items</Link>}
        />
      ) : (
        <div className="messages-grid">
          <div className="card" style={{ padding: '0.75rem' }}>
            {threads.map((t) => (
              <button
                key={t.claim._id}
                type="button"
                className={`thread-btn ${t.claim._id === selectedId ? 'active' : ''}`}
                onClick={() => { setSelectedId(t.claim._id); setSearchParams({ claimId: t.claim._id }); }}
              >
                <div style={{ fontWeight: 600 }}>{t.claim?.itemId?.title || 'Item Claim'}</div>
                <div className="flex-row muted" style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>
                  <User size={13} /> {t.otherUser?.name}
                </div>
                <p className="muted" style={{ fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {t.lastMessage}
                </p>
              </button>
            ))}
          </div>

          {selectedId ? (
            <MessageBox claimId={selectedId} claimTitle={active?.claim?.itemId?.title || 'Claim Chat'} />
          ) : (
            <EmptyState icon={MessageSquare} title="Select a conversation" />
          )}
        </div>
      )}
    </div>
  );
};

export default Messages;