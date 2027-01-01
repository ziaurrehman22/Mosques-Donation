import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="search-bar">
      <Search size={17} className="search-bar-icon" aria-hidden="true" />
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="form-control" aria-label={placeholder} />
      {value && <button type="button" className="search-bar-clear" onClick={() => onChange('')} aria-label="Clear"><X size={14} /></button>}
    </div>
  );
}
