import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ICONS = { error: AlertCircle, success: CheckCircle2, info: Info };

const Alert = ({ type = 'error', message, onClose }) => {
  if (!message) return null;
  const Icon = ICONS[type] || AlertCircle;

  return (
    <div role="alert" className={`alert alert-${type}`}>
      <div className="flex-row">
        <Icon size={18} />
        <span>{message}</span>
      </div>
      {onClose && (
        <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default Alert;