import { useMemo, useState } from 'react';
import RequirementFilters from '../../components/requirements/RequirementFilters';
import RequirementGrid from '../../components/requirements/RequirementGrid';
import { useMosques } from '../../hooks/useMosques';

export default function ExploreRequirements() {
  const { mosques, requirements } = useMosques();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [status, setStatus] = useState('Active');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requirements.filter((r) => {
      const m = mosques.find((item) => item.id === r.mosqueId);
      if (q && !`${r.title} ${r.category} ${r.description} ${m?.name || ''} ${m?.city || ''}`.toLowerCase().includes(q)) return false;
      if (category && r.category !== category) return false;
      if (city && m?.city !== city) return false;
      if (status && r.status !== status) return false;
      return true;
    });
  }, [requirements, mosques, search, category, city, status]);

  return (
    <>
      <section className="page-banner islamic-pattern-bg"><div className="container"><h1>Explore Requirements</h1><p>Direct project support with transparent PKR targets.</p></div></section>
      <section className="section-sm">
        <div className="container">
          <RequirementFilters search={search} onSearchChange={setSearch} category={category} onCategoryChange={setCategory} city={city} onCityChange={setCity} status={status} onStatusChange={setStatus} />
          <p className="text-sm text-secondary mb-5">Showing <strong>{filtered.length}</strong> requirement{filtered.length === 1 ? '' : 's'}</p>
          <RequirementGrid requirements={filtered} mosques={mosques} showStatus={!status} />
        </div>
      </section>
    </>
  );
}
