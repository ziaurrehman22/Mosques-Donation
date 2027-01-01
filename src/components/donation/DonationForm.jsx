import { useMemo } from 'react';
import { Landmark } from 'lucide-react';
import Select from '../common/Select';
import Input from '../common/Input';
import Button from '../common/Button';
import { DONATION_AMOUNTS, PAYMENT_METHODS } from '../../utils/constants';
import { formatPKR } from '../../utils/currency';

export default function DonationForm({ form, errors, mosques, requirements, onChange, onSelectAmount, onSubmit, submitting }) {
  const selectedMosque = mosques.find((m) => m.id === form.mosqueId);
  const availableReqs = useMemo(() => requirements.filter((r) => r.mosqueId === form.mosqueId && (r.status === 'Active' || r.id === form.requirementId)), [requirements, form.mosqueId, form.requirementId]);

  return (
    <form onSubmit={onSubmit} className="card card-body flex-col gap-5" noValidate>
      <div className="form-grid-2">
        <Select label="Mosque" name="mosqueId" required placeholder="Choose a mosque" options={mosques.map((m) => ({ value: m.id, label: `${m.name} (${m.city})` }))} value={form.mosqueId} onChange={(e) => onChange('mosqueId', e.target.value)} error={errors.mosqueId} />
        <Select label="Requirement" name="requirementId" required placeholder={form.mosqueId ? 'Choose a need' : 'Select mosque first'} options={availableReqs.map((r) => ({ value: r.id, label: `${r.title} (${formatPKR(r.targetAmount)})` }))} value={form.requirementId} onChange={(e) => onChange('requirementId', e.target.value)} error={errors.requirementId} disabled={!form.mosqueId} />
      </div>

      {selectedMosque?.verified && selectedMosque?.bankAccount && (
        <div style={{ background: 'var(--color-light-green)', border: '1px solid rgba(7,91,70,0.16)', borderRadius: 'var(--radius-md)', padding: 14 }}>
          <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-2"><Landmark size={15} /> Verified Mosque Bank Details</div>
          <div className="grid-2 text-xs" style={{ gap: '6px 14px' }}>
            <div><span className="text-secondary">Bank:</span> <strong>{selectedMosque.bankAccount.bankName}</strong></div>
            <div><span className="text-secondary">Title:</span> <strong>{selectedMosque.bankAccount.accountTitle}</strong></div>
            <div style={{ gridColumn: '1 / -1' }}><span className="text-secondary">Account / IBAN:</span> <strong style={{ wordBreak: 'break-all' }}>{selectedMosque.bankAccount.accountNumber}</strong></div>
          </div>
        </div>
      )}

      <div>
        <label className="form-label" style={{ display: 'block', marginBottom: 8 }}>Amount (PKR) <span className="required">*</span></label>
        <div className="amount-grid mb-3">
          {DONATION_AMOUNTS.map((amt) => (
            <button key={amt} type="button" className={`amount-chip ${Number(form.amount) === amt ? 'active' : ''}`} onClick={() => onSelectAmount(amt)}>{formatPKR(amt)}</button>
          ))}
        </div>
        <Input name="amount" type="number" min="100" step="100" placeholder="Custom amount (min Rs. 100)" value={form.amount} onChange={(e) => onChange('amount', e.target.value)} error={errors.amount} />
      </div>

      <div className="form-grid-2">
        <Select label="Payment Method" name="paymentMethod" options={PAYMENT_METHODS} value={form.paymentMethod} onChange={(e) => onChange('paymentMethod', e.target.value)} />
        <Input label="Ref / Transaction ID (Optional)" name="referenceId" value={form.referenceId} onChange={(e) => onChange('referenceId', e.target.value)} />
      </div>

      <div className="flex-col gap-4" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 16 }}>
        <label className="flex items-center gap-2 text-sm font-medium" style={{ cursor: 'pointer' }}>
          <input type="checkbox" checked={form.anonymous} onChange={(e) => onChange('anonymous', e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--color-primary)' }} />
          Donate anonymously
        </label>
        <div className="form-grid-2">
          <Input label="Your Name" name="donorName" required={!form.anonymous} disabled={form.anonymous} value={form.donorName} onChange={(e) => onChange('donorName', e.target.value)} error={errors.donorName} />
          <Input label="Email" name="email" type="email" required value={form.email} onChange={(e) => onChange('email', e.target.value)} error={errors.email} />
        </div>
        <Input label="Phone (Optional)" name="phone" value={form.phone} onChange={(e) => onChange('phone', e.target.value)} error={errors.phone} />
        <div className="form-group">
          <label htmlFor="donor-msg" className="form-label">Message (Optional)</label>
          <textarea id="donor-msg" className="form-control" style={{ minHeight: 72 }} value={form.message} onChange={(e) => onChange('message', e.target.value)} />
        </div>
      </div>

      <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
        {submitting ? 'Submitting...' : Number(form.amount) > 0 ? `Submit Donation (${formatPKR(form.amount)})` : 'Submit Donation'}
      </Button>
    </form>
  );
}
