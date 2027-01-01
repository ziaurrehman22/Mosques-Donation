import SearchBar from '../common/SearchBar';
import Select from '../common/Select';
import { PAKISTANI_CITIES } from '../../utils/constants';

export default function MosqueFilters({ search, onSearchChange, city, onCityChange, verification, onVerificationChange, sortBy, onSortChange }) {
  return (
    <div className="filters-bar">
      <SearchBar value={search} onChange={onSearchChange} placeholder="Search mosque, area, or city..." />
      <Select value={city} onChange={(e) => onCityChange(e.target.value)} placeholder="All Cities" options={PAKISTANI_CITIES} />
      <Select value={verification} onChange={(e) => onVerificationChange(e.target.value)} placeholder="All Statuses" options={[{ value: 'verified', label: 'Verified Only' }, { value: 'pending', label: 'Pending Verification' }, { value: 'has-active', label: 'Has Active Needs' }]} />
      <Select value={sortBy} onChange={(e) => onSortChange(e.target.value)} options={[{ value: 'latest', label: 'Sort: Latest' }, { value: 'name', label: 'Sort: Name (A–Z)' }, { value: 'needs', label: 'Sort: Most Needs' }]} />
    </div>
  );
}
