import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon"><Icon size={24} /></div>
      <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>{title}</h3>
      {description && <p className="text-sm text-secondary" style={{ maxWidth: 400, margin: '0 auto 16px' }}>{description}</p>}
      {action}
    </div>
  );
}
