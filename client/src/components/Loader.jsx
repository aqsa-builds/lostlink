import { Loader2 } from 'lucide-react';

const Loader = ({ text = 'Loading...' }) => (
  <div className="center-box">
    <Loader2 size={28} className="spin" />
    <span className="muted">{text}</span>
  </div>
);

export default Loader;