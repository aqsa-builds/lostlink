
function StatusBadge({ status }) {
  const colors = {
    reported: '#2563eb',
    matched: '#7c3aed',
    claim_submitted: '#d97706',
    verified: '#16a34a',
    returned: '#059669',
  };

  return (
    <span
      style={{
        backgroundColor: colors[status] || '#6b7280',
        color: '#fff',
        padding: '5px 10px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: 'bold',
      }}
    >
      {status ? status.replace('_', ' ') : 'Unknown'}
    </span>
  );
}

export default StatusBadge;
