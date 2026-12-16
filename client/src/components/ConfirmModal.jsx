import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

const ConfirmModal = ({ isOpen, title = 'Are you sure?', message = 'This cannot be undone.', onConfirm, onCancel, loading }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel}>
        <motion.div className="card modal-card" initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={(e) => e.stopPropagation()}>
          <div className="flex-row" style={{ marginBottom: '0.75rem' }}>
            <AlertTriangle size={22} color="var(--danger)" />
            <h3>{title}</h3>
          </div>
          <p className="muted" style={{ marginBottom: '1.25rem' }}>{message}</p>
          <div className="flex-row" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={loading}>
              {loading ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

export default ConfirmModal;