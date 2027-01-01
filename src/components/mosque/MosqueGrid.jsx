import { Building2 } from 'lucide-react';
import MosqueCard from './MosqueCard';
import EmptyState from '../common/EmptyState';

export default function MosqueGrid({ mosques, requirements = [], emptyTitle = 'No mosques yet' }) {
  if (!mosques.length) return <EmptyState icon={Building2} title={emptyTitle} description="Registered mosques will appear here." />;
  return (
    <div className="grid-3">
      {mosques.map((mosque) => (
        <MosqueCard key={mosque.id} mosque={mosque} activeRequirementsCount={requirements.filter((r) => r.mosqueId === mosque.id && r.status === 'Active').length} />
      ))}
    </div>
  );
}
