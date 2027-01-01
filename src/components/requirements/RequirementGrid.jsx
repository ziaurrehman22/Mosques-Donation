import { ClipboardList } from 'lucide-react';
import RequirementCard from './RequirementCard';
import EmptyState from '../common/EmptyState';

export default function RequirementGrid({ requirements, mosques = [], showStatus = false }) {
  if (!requirements.length) return <EmptyState icon={ClipboardList} title="No requirements yet" description="Published mosque needs will appear here." />;
  return (
    <div className="grid-3">
      {requirements.map((req) => <RequirementCard key={req.id} requirement={req} mosque={mosques.find((m) => m.id === req.mosqueId)} showStatus={showStatus} />)}
    </div>
  );
}
