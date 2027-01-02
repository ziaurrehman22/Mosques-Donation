import { useMemo } from 'react';
import Select from '../common/Select';
import Input from '../common/Input';
import Button from '../common/Button';
import Alert from '../common/Alert';
import RequirementProgress from '../requirements/RequirementProgress';
import { DONATION_AMOUNTS, PAYMENT_METHODS } from '../../utils/constants';
import { calculateRemaining, formatPKR } from '../../utils/currency';

export default function DonationForm({ form, errors, mosques, requirements, onChange, onSelectAmount, onSubmit, submitting }) {
  const selectedReq = requirements.find((r) => r.id === form.requirementId);
  const remaining = selectedReq ? calculateRemaining(selectedReq.collectedAmount, selectedReq.targetAmount) : null;
  const isFullyFunded = remaining !== null && remaining <= 0;

  const availableReqs = useMemo(
    () => requirements.filter((r) => r.mosqueId === form.mosqueId && (r.status === 'Active' || r.id === form.requirementId)),
    [requirements, form.mosqueId, form.requirementId]
  );

  return (
    <form onSubmit={onSubmit} className="card card-body flex-col gap-5" noValidate>
      <Alert variant="info" title="How Donation Requests Work">
        Submit your donation request below. Our Admin team will approve it and send verified account details on your <strong>WhatsApp</strong>. Once you transfer, Admin or the Mosque Committee will confirm payment and update the remaining balance.
      </Alert>

      <div className="form-grid-2">
        <Select
          label="Mosque"
          name="mosqueId"
          required
          placeholder="Choose a mosque"
          options={mosques.map((m) => ({ value: m.id, label: `${m.name} (${m.city})` }))}
          value={form.mosqueId}
          onChange={(e) => onChange('mosqueId', e.target.value)}
          error={errors.mosqueId}
        />
        <Select
          label="Campaign / Need"
          name="requirementId"
          required
          placeholder={form.mosqueId ? 'Choose a need' : 'Select mosque first'}
          options={availableReqs.map((r) => {
            const rem = calculateRemaining(r.collectedAmount, r.targetAmount);
            return { value: r.id, label: `${r.title} (${rem > 0 ? `${formatPKR(rem)} needed` : 'Funded'})` };
          })}
          value={form.requirementId}
          onChange={(e) => onChange('requirementId', e.target.value)}
          error={errors.requirementId}
          disabled={!form.mosqueId}
        />
      </div>

      {selectedReq && (
        <div style={{ background: 'var(--color-surface-alt)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 14 }}>
          <div className="flex justify-between items-center gap-2 mb-2 flex-wrap">
            <span className="text-xs font-semibold">{selectedReq.title}</span>
            <span className="text-xs font-semibold text-primary">
              {isFullyFunded ? 'Fully Funded' : `Max allowed: ${formatPKR(remaining)}`}
            </span>
          </div>
          <RequirementProgress collected={selectedReq.collectedAmount} target={selectedReq.targetAmount} showRemaining />
        </div>
      )}

      {isFullyFunded && (
        <Alert variant="success" title="Campaign Fully Funded">
          This need has already reached its target. Please select another active campaign to support.
        </Alert>
      )}

      <div>
        <label className="form-label" style={{ display: 'block', marginBottom: 8 }}>
          Amount You Want to Donate (PKR) <span className="required">*</span>
        </label>
        <div className="amount-grid mb-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))' }}>
          {DONATION_AMOUNTS.map((amt) => {
            const exceeds = remaining !== null && amt > remaining;
            return (
              <button
                key={amt}
                type="button"
                disabled={isFullyFunded || exceeds}
                className={`amount-chip ${Number(form.amount) === amt ? 'active' : ''}`}
                onClick={() => onSelectAmount(amt)}
                title={exceeds ? `Exceeds remaining ${formatPKR(remaining)}` : undefined}
                style={exceeds || isFullyFunded ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
              >
                {formatPKR(amt)}
              </button>
            );
          })}
          {remaining !== null && remaining >= 100 && (
            <button
              type="button"
              className={`amount-chip ${Number(form.amount) === remaining ? 'active' : ''}`}
              onClick={() => onSelectAmount(remaining)}
            >
              Full ({formatPKR(remaining)})
            </button>
          )}
        </div>
        <Input
          name="amount"
          type="number"
          min="100"
          max={remaining !== null ? remaining : undefined}
          step="100"
          disabled={isFullyFunded}
          placeholder={remaining !== null ? `Enter amount (Rs. 100 – ${formatPKR(remaining)})` : 'Enter custom amount (min Rs. 100)'}
          value={form.amount}
          onChange={(e) => onChange('amount', e.target.value)}
          error={errors.amount}
          hint={remaining !== null && !isFullyFunded ? `You cannot donate more than the remaining need of ${formatPKR(remaining)}.` : undefined}
        />
      </div>

      <div className="flex-col gap-4" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 16 }}>
        <label className="flex items-center gap-2 text-sm font-medium" style={{ cursor: 'pointer' }}>
          <input type="checkbox" checked={form.anonymous} onChange={(e) => onChange('anonymous', e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--color-primary)' }} />
          Keep my donation anonymous publicly
        </label>
        <div className="form-grid-2">
          <Input label="Full Name" name="donorName" required={!form.anonymous} disabled={form.anonymous} value={form.donorName} onChange={(e) => onChange('donorName', e.target.value)} error={errors.donorName} />
          <Input label="Email" name="email" type="email" required value={form.email} onChange={(e) => onChange('email', e.target.value)} error={errors.email} />
        </div>
        <div className="form-grid-2">
          <Input
            label="WhatsApp Number"
            name="phone"
            required
            placeholder="0300-1234567"
            value={form.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            error={errors.phone}
            hint="Admin will send account details to this WhatsApp number."
          />
          <Select label="Preferred Payment Method" name="paymentMethod" options={PAYMENT_METHODS} value={form.paymentMethod} onChange={(e) => onChange('paymentMethod', e.target.value)} />
        </div>
        <div className="form-group">
          <label htmlFor="donor-msg" className="form-label">Message / Dua (Optional)</label>
          <textarea id="donor-msg" className="form-control" style={{ minHeight: 72 }} value={form.message} onChange={(e) => onChange('message', e.target.value)} />
        </div>
      </div>

      <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting || isFullyFunded}>
        <i className="fa-brands fa-whatsapp" style={{ fontSize: '1.05rem' }} aria-hidden="true" />
        {isFullyFunded
          ? 'Campaign Fully Funded'
          : submitting
            ? 'Submitting Request...'
            : Number(form.amount) > 0
              ? `Request to Donate (${formatPKR(form.amount)})`
              : 'Submit Donation Request'}
      </Button>
    </form>
  );
}
