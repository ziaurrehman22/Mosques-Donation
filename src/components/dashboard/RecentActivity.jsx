import { Bell } from 'lucide-react';
import { formatDate } from '../../utils/currency';

export default function RecentActivity({ title = 'Recent Activity', items = [] }) {
  return (
    <div className="card card-body">
      <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>{title}</h3>
      {!items.length ? (
        <p className="text-sm text-secondary mt-3">No activity yet.</p>
      ) : (
        <div className="activity-list">
          {items.map((item) => {
            const Icon = item.icon || Bell;
            return (
              <div key={item.id} className="activity-item">
                <div className="activity-dot"><Icon size={15} /></div>
                <div style={{ flex: 1 }}>
                  <div className="text-sm font-medium">{item.title}</div>
                  <div className="text-xs text-secondary">{item.description}</div>
                  {item.date && <div className="text-xs text-secondary">{formatDate(item.date)}</div>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
