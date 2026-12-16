
import './SearchFilterBar.css';

function SearchFilterBar({ filters, setFilters }) {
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
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="search-filter-bar">

      <div className="filter-search">
        <input
          type="text"
          name="search"
          placeholder="Search items..."
          value={filters.search || ''}
          onChange={handleChange}
          className="input"
        />
      </div>

      <select
        name="type"
        value={filters.type || ''}
        onChange={handleChange}
        className="input"
      >
        <option value="">All Types</option>
        <option value="lost">Lost</option>
        <option value="found">Found</option>
      </select>

      <select
        name="category"
        value={filters.category || ''}
        onChange={handleChange}
        className="input"
      >
        <option value="">All Categories</option>

        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>

      <input
        type="text"
        name="location"
        placeholder="Location"
        value={filters.location || ''}
        onChange={handleChange}
        className="input"
      />

      <input
        type="date"
        name="date"
        value={filters.date || ''}
        onChange={handleChange}
        className="input"
      />

    </div>
  );
}

export default SearchFilterBar;
