
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import './ItemCard.css';

function ItemCard({ item }) {
  return (
    <div className="item-card">

      {item.imageUrl && (
        <div className="item-image-wrapper">
          <img
            src={item.imageUrl}
            alt={item.title}
            className="item-image"
          />
        </div>
      )}

      <div className="item-content">

        <h3>{item.title}</h3>

        <p className="item-description">
          {item.description}
        </p>

        <div className="item-info">
          <p><strong>Category:</strong> {item.category}</p>
          <p><strong>Location:</strong> {item.location}</p>
          <p><strong>Type:</strong> {item.type}</p>
        </div>

        <div className="item-card-footer">
          <StatusBadge status={item.status} />

          <Link to={`/items/${item._id}`} className="btn item-details-btn">
            View Details
          </Link>
        </div>

      </div>
    </div>
  );
}

export default ItemCard;
