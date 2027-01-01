import SearchBar from '../common/SearchBar';
import Select from '../common/Select';
import { PAKISTANI_CITIES, REQUIREMENT_CATEGORIES, REQUIREMENT_STATUSES } from '../../utils/constants';

export default function RequirementFilters({ search, onSearchChange, category, onCategoryChange, city, onCityChange, status, onStatusChange }) {
  return (
    <div className="filters-bar">
      <SearchBar value={search} onChange={onSearchChange} placeholder="Search carpets, fans, coolers..." />
      <Select value={category} onChange={(e) => onCategoryChange(e.target.value)} placeholder="All Categories" options={REQUIREMENT_CATEGORIES} />
      <Select value={city} onChange={(e) => onCityChange(e.target.value)} placeholder="All Cities" options={PAKISTANI_CITIES} />
      <Select value={status} onChange={(e) => onStatusChange(e.target.value)} placeholder="All Statuses" options={REQUIREMENT_STATUSES} />
    </div>
  );
}
