
import { useState } from 'react';

function ItemForm({ onSubmit, loading = false }) {
  const [formData, setFormData] = useState({
    type: 'lost',
    title: '',
    description: '',
    category: '',
    location: '',
    date: '',
    imageUrl: '',
  });

  const categories = [
    'Electronics',
    'Documents',
    'Bags',
    'Wallets',
    'Keys',
    'Clothing',
    'Footwear',
    'Jewelry',
    'Accessories',
    'Stationery',
    'Books',
    'Bottles',
    'Containers',
    'Sports',
    'Watches',
    'Medical',
    'Vehicles',
    'Household',
    'Cosmetics',
    'Toys',
    'Other',
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <h2>Report Lost or Found Item</h2>

      <div className="form-group">
        <label>Item Type</label>
        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
          className="input"
        >
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
      </div>

      <div className="form-group">
        <label>Item Title</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="input"
          required
        />
      </div>

      <div className="form-group">
        <label>Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="input"
          required
        >
          <option value="">Select Category</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Location</label>
        <input
          type="text"
          name="location"
          value={formData.location}
          onChange={handleChange}
          className="input"
          required
        />
      </div>

      <div className="form-group">
        <label>Date</label>
        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          className="input"
          required
        />
      </div>

      <div className="form-group">
        <label>Image URL</label>
        <input
          type="text"
          name="imageUrl"
          value={formData.imageUrl}
          onChange={handleChange}
          className="input"
          
        />
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="input"
          required
        />
      </div>

      <button type="submit" className="btn" disabled={loading}>
        {loading ? 'Submitting...' : 'Submit Report'}
      </button>
    </form>
  );
}

export default ItemForm;
