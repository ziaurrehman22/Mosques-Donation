import { formatPKR, calculateRemaining } from '../../utils/currency';

export default function DonationSummary({ mosque, requirement, amount }) {
  const numericAmount = Number(amount) || 0;
  const currentRemaining = requirement ? calculateRemaining(requirement.collectedAmount, requirement.targetAmount) : 0;
  const afterConfirm = requirement ? Math.max(0, currentRemaining - numericAmount) : 0;

  return (
    <aside className="card card-body" style={{ position: 'sticky', top: '90px' }}>
      <h3 style={{ fontSize: '1.05rem', marginBottom: 14 }}>Request Summary</h3>
      <div className="flex-col gap-3" style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 14 }}>
        <div className="flex justify-between gap-2 text-sm"><span className="text-secondary">Mosque</span><span className="font-medium" style={{ textAlign: 'right' }}>{mosque?.name || '—'}</span></div>
        <div className="flex justify-between gap-2 text-sm"><span className="text-secondary">Campaign</span><span className="font-medium" style={{ textAlign: 'right' }}>{requirement?.title || '—'}</span></div>
        {requirement && (
          <>
            <div className="flex justify-between gap-2 text-sm"><span className="text-secondary">Current Balance Needed</span><span className="font-medium">{formatPKR(currentRemaining)}</span></div>
            {numericAmount > 0 && (
              <div className="flex justify-between gap-2 text-sm"><span className="text-secondary">Balance After Confirm</span><span className="font-semibold text-success">{formatPKR(afterConfirm)}</span></div>
            )}
          </>
        )}
      </div>

      <div className="flex justify-between items-center mt-4 mb-5">
        <span className="font-semibold text-sm">Pledge Amount</span>
        <span style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-primary)' }}>{formatPKR(numericAmount)}</span>
      </div>

      <div className="flex-col gap-2 text-xs text-secondary" style={{ background: 'var(--color-surface-alt)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: 12 }}>
        <strong style={{ color: 'var(--color-text)' }}>Next Steps</strong>
        <div>1. You submit a request (Pending Approval).</div>
        <div>2. Admin approves &amp; messages you on WhatsApp with account details.</div>
        <div>3. Once you pay, Admin or the Mosque Committee confirms it and updates the remaining balance.</div>
      </div>
    </aside>
  );
}
