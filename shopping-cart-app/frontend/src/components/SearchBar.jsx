export default function SearchBar({ value, onChange, onSubmit, onClear, loading }) {
  return (
    <form className="search-bar" onSubmit={onSubmit} role="search">
      <label className="sr-only" htmlFor="product-search">
        Search products
      </label>
      <input
        id="product-search"
        type="search"
        name="q"
        placeholder="Search products, for example: phone"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
      />
      {value && (
        <button type="button" className="btn btn-ghost" onClick={onClear} disabled={loading}>
          Clear
        </button>
      )}
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Searching…' : 'Search'}
      </button>
    </form>
  );
}
