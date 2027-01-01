import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import { useAuth } from '../hooks/useAuth';
import { useDonations } from '../hooks/useDonations';
import { useToast } from '../hooks/useToast';
import { useConfirm } from '../hooks/useConfirm';
import { formatDate } from '../utils/currency';

export default function NotificationsPage({ roleLabel, navItems, roleKey }) {
  const { currentUser } = useAuth();
  const { notifications, markNotificationRead, deleteNotification, markAllRead } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();

  const filterFn = (n) => {
    if (n.role !== roleKey) return false;
    if (roleKey === 'committee') return !n.mosqueId || n.mosqueId === currentUser?.mosqueId;
    if (roleKey === 'donor') return !n.userId || n.userId === currentUser?.id;
    return true;
  };
  const items = notifications.filter(filterFn);
  const unread = items.filter((n) => !n.read).length;

  const handleDelete = async (n) => {
    const ok = await confirm({
      title: 'Delete Notification?',
      message: `Remove "${n.title}" from your notifications?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    deleteNotification(n.id);
    showToast('Notification deleted.', 'info');
  };

  const handleMarkAll = async () => {
    const ok = await confirm({
      title: 'Mark All as Read?',
      message: `Mark all ${unread} unread notifications as read?`,
      confirmText: 'Mark All Read',
      variant: 'primary',
    });
    if (!ok) return;
    markAllRead(filterFn);
    showToast('All notifications marked read.', 'success');
  };

  return (
    <DashboardLayout roleLabel={roleLabel} navItems={navItems} pageTitle="Notifications">
      <div className="flex justify-between items-center flex-wrap gap-3 mb-5">
        <p className="text-sm text-secondary">{unread} unread</p>
        {unread > 0 && <Button variant="outline" size="sm" onClick={handleMarkAll}><CheckCheck size={15} /> Mark All Read</Button>}
      </div>
      {!items.length ? <EmptyState icon={Bell} title="All caught up" /> : (
        <div className="flex-col gap-3">
          {items.map((n) => (
            <div key={n.id} className="card card-body flex justify-between items-center flex-wrap gap-3" style={{ borderLeft: n.read ? '1px solid var(--color-border)' : '4px solid var(--color-primary)' }}>
              <div>
                <div className="flex items-center gap-2 mb-1"><strong className="text-sm">{n.title}</strong>{!n.read && <Badge variant="gold">New</Badge>}</div>
                <p className="text-xs text-secondary">{n.message}</p>
                <span className="text-xs text-secondary">{formatDate(n.date)}</span>
              </div>
              <div className="flex gap-2">
                {!n.read && <Button variant="soft" size="sm" onClick={() => markNotificationRead(n.id)}>Read</Button>}
                <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(n)} title="Delete"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
