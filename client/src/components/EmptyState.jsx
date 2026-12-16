import { Inbox } from 'lucide-react';

const EmptyState = ({ icon: Icon = Inbox, title = 'Nothing here yet', description, action }) => (
  <div className="card center-box">
    <div className="icon-circle"><Icon size={22} /></div>
    <h3>{title}</h3>
    {description && <p className="muted" style={{ maxWidth: 380 }}>{description}</p>}
    {action}
  </div>
);

export default EmptyState;