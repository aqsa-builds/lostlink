export default function FormField({ label, name, type = 'text', value, onChange, error, placeholder }) {
  return (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`input ${error ? 'invalid' : ''}`}
      />
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}