import { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Loader from './Loader';
import EmptyState from './EmptyState';

const MessageBox = ({ claimId, claimTitle = 'Claim Conversation' }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadMessages = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const { data } = await api.get(`/messages/${claimId}`);
      setMessages(data);
    } catch (err) {
      if (!silent) toast.error(err.response?.data?.message || 'Could not load messages');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
    const timer = setInterval(() => loadMessages(true), 10000);
    return () => clearInterval(timer);
  }, [claimId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    try {
      setSending(true);
      const { data } = await api.post('/messages', { claimId, text: text.trim() });
      setMessages((prev) => [...prev, data]);
      setText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loader text="Loading conversation..." />;

  return (
    <div className="card chat-box">
      <div className="chat-header">
        <div className="flex-row">
          <MessageSquare size={18} color="var(--primary)" />
          <strong>{claimTitle}</strong>
        </div>
        <span className="muted" style={{ fontSize: '0.78rem' }}>Live (10s)</span>
      </div>

      <div className="chat-feed">
        {messages.length === 0 ? (
          <EmptyState icon={MessageSquare} title="No messages yet" description="Send a message below to verify ownership." />
        ) : (
          messages.map((msg) => {
            const isMine = (msg.sender?._id || msg.sender) === (user?._id || user?.id);
            return (
              <div key={msg._id} className={`msg-row ${isMine ? 'mine' : 'theirs'}`}>
                <span className="muted" style={{ fontSize: '0.72rem', marginBottom: 2 }}>
                  {isMine ? 'You' : msg.sender?.name} · {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <div className="msg-bubble">{msg.text}</div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="chat-form">
        <input className="input" placeholder="Write a message..." value={text} onChange={(e) => setText(e.target.value)} disabled={sending} />
        <button type="submit" className="btn btn-primary" disabled={sending || !text.trim()}>
          <Send size={16} /> Send
        </button>
      </form>
    </div>
  );
};

export default MessageBox;