import { Clock } from 'lucide-react';
import { formatPKR } from '../../utils/currency';

export default function DonationSummary({ mosque, requirement, amount }) {
  return (
    <aside className="card card-body" style={{ position: 'sticky', top: '90px' }}>
      <h3 style={{ fontSize: '1.05rem', marginBottom: 14 }}>Summary</h3>
      <div className="flex-col gap-3" style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 14 }}>
        <div className="flex justify-between gap-2 text-sm"><span className="text-secondary">Mosque</span><span className="font-medium" style={{ textAlign: 'right' }}>{mosque?.name || '—'}</span></div>
        <div className="flex justify-between gap-2 text-sm"><span className="text-secondary">Need</span><span className="font-medium" style={{ textAlign: 'right' }}>{requirement?.title || '—'}</span></div>
        <div className="flex justify-between gap-2 text-sm"><span className="text-secondary">Status</span><span className="badge badge-warning">Pending Approval</span></div>
      </div>
      <div className="flex justify-between items-center mt-4 mb-4">
        <span className="font-semibold text-sm">Total</span>
        <span style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-primary)' }}>{formatPKR(amount || 0)}</span>
      </div>
      <div className="demo-notice" style={{ padding: 12 }}>
        <Clock size={16} style={{ flexShrink: 0, marginTop: 2 }} />
        <span className="text-xs">Every donation requires approval before updating progress.</span>
      </div>
    </aside>
  );
}
