import { useMemo, useState } from 'react';
import MosqueFilters from '../../components/mosque/MosqueFilters';
import MosqueGrid from '../../components/mosque/MosqueGrid';
import { useMosques } from '../../hooks/useMosques';

export default function ExploreMosques() {
  const { mosques, requirements } = useMosques();
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [verification, setVerification] = useState('');
  const [sortBy, setSortBy] = useState('latest');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mosques
      .filter((m) => {
        if (q && !`${m.name} ${m.city} ${m.area} ${m.address}`.toLowerCase().includes(q)) return false;
        if (city && m.city !== city) return false;
        if (verification === 'verified' && !m.verified) return false;
        if (verification === 'pending' && m.status !== 'Pending Verification') return false;
        if (verification === 'has-active' && !requirements.some((r) => r.mosqueId === m.id && r.status === 'Active')) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'needs') return requirements.filter((r) => r.mosqueId === b.id && r.status === 'Active').length - requirements.filter((r) => r.mosqueId === a.id && r.status === 'Active').length;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [mosques, requirements, search, city, verification, sortBy]);

  return (
    <>
      <section className="page-banner islamic-pattern-bg"><div className="container"><h1>Explore Mosques</h1><p>Browse registered mosques across Pakistan.</p></div></section>
      <section className="section-sm">
        <div className="container">
          <MosqueFilters search={search} onSearchChange={setSearch} city={city} onCityChange={setCity} verification={verification} onVerificationChange={setVerification} sortBy={sortBy} onSortChange={setSortBy} />
          <p className="text-sm text-secondary mb-5">Showing <strong>{filtered.length}</strong> of {mosques.length} mosques</p>
          <MosqueGrid mosques={filtered} requirements={requirements} />
        </div>
      </section>
    </>
  );
}
