import { useMemo, useState } from 'react';
import { History, PlusCircle, Send, Trash2, Users, Wallet } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import DataTable from '../../components/dashboard/DataTable';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Alert from '../../components/common/Alert';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';
import { calculateProgress, calculateRemaining, formatCompactPKR, formatDate, formatPKR } from '../../utils/currency';
import { ADMIN_NAV } from './adminNav';

export default function ManageManagedFunds() {
  const { mosques, requirements } = useMosques();
  const { managedFunds, addManagedFund, allocateManagedFund, deleteManagedFund } = useDonations();
  const { showToast } = useToast();
  const confirm = useConfirm();

  const [showAdd, setShowAdd] = useState(false);
  const [allocFund, setAllocFund] = useState(null);
  const [historyFund, setHistoryFund] = useState(null);

  const [fundForm, setFundForm] = useState({ donorName: '', phone: '', email: '', totalAmount: '', notes: '' });
  const [allocForm, setAllocForm] = useState({ mosqueId: '', requirementId: '', amount: '', anonymous: false, message: '' });

  const totalReceived = useMemo(() => managedFunds.reduce((s, f) => s + (Number(f.totalAmount) || 0), 0), [managedFunds]);
  const totalUsed = useMemo(() => managedFunds.reduce((s, f) => s + (Number(f.usedAmount) || 0), 0), [managedFunds]);
  const totalRemaining = useMemo(() => managedFunds.reduce((s, f) => s + (Number(f.remainingAmount) || 0), 0), [managedFunds]);

  const activeReqsForMosque = useMemo(
    () =>
      requirements.filter(
        (r) =>
          r.mosqueId === allocForm.mosqueId &&
          r.status === 'Active' &&
          calculateRemaining(r.collectedAmount, r.targetAmount) > 0
      ),
    [requirements, allocForm.mosqueId]
  );

  const selectedReq = requirements.find((r) => r.id === allocForm.requirementId);
  const reqRemaining = selectedReq ? calculateRemaining(selectedReq.collectedAmount, selectedReq.targetAmount) : null;
  const maxAllowed = allocFund
    ? reqRemaining !== null
      ? Math.min(Number(allocFund.remainingAmount), reqRemaining)
      : Number(allocFund.remainingAmount)
    : 0;

  const handleAddFund = (e) => {
    e.preventDefault();
    if (!fundForm.donorName.trim()) { showToast('Enter donor name.', 'warning'); return; }
    if (!Number(fundForm.totalAmount) || Number(fundForm.totalAmount) < 1000) {
      showToast('Enter a valid amount (minimum Rs. 1,000).', 'warning');
      return;
    }
    addManagedFund(fundForm);
    showToast(`Managed fund added for ${fundForm.donorName}!`, 'success');
    setFundForm({ donorName: '', phone: '', email: '', totalAmount: '', notes: '' });
    setShowAdd(false);
  };

  const openAllocate = (fund) => {
    const firstActiveReq = requirements.find((r) => r.status === 'Active' && calculateRemaining(r.collectedAmount, r.targetAmount) > 0);
    setAllocFund(fund);
    setAllocForm({
      mosqueId: firstActiveReq?.mosqueId || mosques[0]?.id || '',
      requirementId: firstActiveReq?.id || '',
      amount: '',
      anonymous: false,
      message: '',
    });
  };

  const handleAllocate = async (e) => {
    e.preventDefault();
    if (!allocFund) return;
    const amt = Number(allocForm.amount);
    if (!allocForm.mosqueId || !allocForm.requirementId) {
      showToast('Select a mosque and active campaign.', 'warning');
      return;
    }
    if (!amt || amt <= 0) {
      showToast('Enter a valid donation amount.', 'warning');
      return;
    }
    if (amt > maxAllowed) {
      showToast(`Maximum allowed is ${formatPKR(maxAllowed)}.`, 'error');
      return;
    }

    const ok = await confirm({
      title: 'Donate on Donor’s Behalf?',
      message: `Confirm ${formatPKR(amt)} from ${allocFund.donorName}’s fund to "${selectedReq?.title}"? It will be recorded as Confirmed in the donor’s name immediately.`,
      confirmText: 'Donate Now',
      variant: 'primary',
    });
    if (!ok) return;

    const res = allocateManagedFund({ fundId: allocFund.id, ...allocForm, amount: amt });
    if (res?.error) {
      showToast(res.error, 'error');
      return;
    }
    showToast(`${formatPKR(amt)} donated on behalf of ${allocFund.donorName}!`, 'success');
    setAllocFund(null);
  };

  const handleDelete = async (fund) => {
    const ok = await confirm({
      title: 'Remove Managed Fund Record?',
      message: `Remove ${fund.id} (${fund.donorName})? Previously confirmed donations created from this fund will remain in records.`,
      confirmText: 'Remove',
      variant: 'danger',
    });
    if (!ok) return;
    deleteManagedFund(fund.id);
    showToast('Managed fund removed.', 'info');
  };

  const columns = [
    {
      key: 'donor',
      label: 'Bulk Donor',
      render: (f) => (
        <div>
          <strong className="text-sm">{f.donorName}</strong>
          <div className="text-xs text-secondary">{f.id} {f.phone ? `• ${f.phone}` : ''}</div>
          {f.notes && <div className="text-xs text-secondary">{f.notes}</div>}
        </div>
      ),
    },
    {
      key: 'progress',
      label: 'Distribution Progress',
      render: (f) => {
        const pct = calculateProgress(f.usedAmount, f.totalAmount);
        return (
          <div style={{ minWidth: 160 }}>
            <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: `${pct}%` }} /></div>
            <div className="flex justify-between text-xs text-secondary" style={{ marginTop: 4 }}>
              <span>Used: {formatPKR(f.usedAmount)}</span>
              <span>{pct}%</span>
            </div>
          </div>
        );
      },
    },
    { key: 'total', label: 'Total Fund', render: (f) => <strong className="text-sm">{formatPKR(f.totalAmount)}</strong> },
    {
      key: 'rem',
      label: 'Remaining',
      render: (f) => (
        <Badge variant={Number(f.remainingAmount) > 0 ? 'success' : 'neutral'}>
          {formatPKR(f.remainingAmount)}
        </Badge>
      ),
    },
    {
      key: 'act',
      label: 'Actions',
      render: (f) => (
        <div className="flex gap-2 flex-wrap">
          {Number(f.remainingAmount) > 0 && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => openAllocate(f)}>
              <Send size={13} /> Donate on Behalf
            </button>
          )}
          <button type="button" className="btn btn-soft btn-sm btn-icon" onClick={() => setHistoryFund(f)} title="View Allocation History">
            <History size={14} />
          </button>
          <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(f)} title="Remove Fund">
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout roleLabel="Super Admin" navItems={ADMIN_NAV} pageTitle="Managed Bulk Funds">
      <Alert variant="info" title="Donate on Behalf of Bulk Donors" className="mb-5">
        When a generous donor hands over a large amount (e.g., <strong>Rs. 100,000</strong>) to Admin, record it here and donate across needy mosques in that donor’s name. Each allocation automatically creates a <strong>Confirmed</strong> donation and updates Mosque Details, All Donors, and campaign remaining balances.
      </Alert>

      <div className="grid-4 stats-grid-mobile mb-5">
        <StatCard icon={Users} label="Bulk Donors" value={managedFunds.length} />
        <StatCard icon={Wallet} label="Total Received" value={formatCompactPKR(totalReceived)} />
        <StatCard icon={Send} label="Distributed" value={formatCompactPKR(totalUsed)} />
        <StatCard icon={PlusCircle} label="Remaining Balance" value={formatCompactPKR(totalRemaining)} />
      </div>

      <div className="flex justify-end mb-4">
        <Button variant="primary" size="sm" onClick={() => setShowAdd(true)}>
          <PlusCircle size={15} /> Add Bulk Donor Fund
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={managedFunds}
        emptyTitle="No managed donor funds yet"
        emptyDescription="Add a donor who handed over a lump sum so you can allocate donations in their name."
      />

      {/* Add Bulk Donor Fund Modal */}
      <Modal
        isOpen={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add Managed Donor Fund"
      >
        <form onSubmit={handleAddFund} className="flex-col gap-4">
          <Input label="Donor Full Name" name="donorName" required value={fundForm.donorName} onChange={(e) => setFundForm((p) => ({ ...p, donorName: e.target.value }))} placeholder="e.g. Haji Muhammad Usman" />
          <div className="form-grid-2">
            <Input label="WhatsApp / Phone" name="phone" value={fundForm.phone} onChange={(e) => setFundForm((p) => ({ ...p, phone: e.target.value }))} placeholder="0300-1234567" />
            <Input label="Email (Optional)" name="email" type="email" value={fundForm.email} onChange={(e) => setFundForm((p) => ({ ...p, email: e.target.value }))} />
          </div>
          <Input label="Total Amount Received (PKR)" name="totalAmount" type="number" min="1000" step="100" required value={fundForm.totalAmount} onChange={(e) => setFundForm((p) => ({ ...p, totalAmount: e.target.value }))} placeholder="100000" />
          <div className="form-group">
            <label htmlFor="fund-notes" className="form-label">Notes (Optional)</label>
            <textarea id="fund-notes" className="form-control" style={{ minHeight: 70 }} value={fundForm.notes} onChange={(e) => setFundForm((p) => ({ ...p, notes: e.target.value }))} placeholder="e.g. Received via bank transfer for masjid fans & carpets" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Fund</Button>
          </div>
        </form>
      </Modal>

      {/* Allocate / Donate on Behalf Modal */}
      <Modal
        isOpen={Boolean(allocFund)}
        onClose={() => setAllocFund(null)}
        title={`Donate on Behalf — ${allocFund?.donorName || ''}`}
      >
        {allocFund && (
          <form onSubmit={handleAllocate} className="flex-col gap-4">
            <div className="flex justify-between items-center text-sm" style={{ background: 'var(--color-surface-alt)', padding: 12, borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
              <span className="text-secondary">Available Fund Balance</span>
              <strong className="text-primary">{formatPKR(allocFund.remainingAmount)}</strong>
            </div>

            <Select
              label="Mosque"
              name="mosqueId"
              required
              placeholder="Choose mosque"
              options={mosques.map((m) => ({ value: m.id, label: `${m.name} (${m.city})` }))}
              value={allocForm.mosqueId}
              onChange={(e) => {
                const mId = e.target.value;
                const first = requirements.find((r) => r.mosqueId === mId && r.status === 'Active' && calculateRemaining(r.collectedAmount, r.targetAmount) > 0);
                setAllocForm((p) => ({ ...p, mosqueId: mId, requirementId: first?.id || '' }));
              }}
            />

            <Select
              label="Active Campaign"
              name="requirementId"
              required
              placeholder={activeReqsForMosque.length ? 'Choose campaign' : 'No active unfunded campaigns'}
              options={activeReqsForMosque.map((r) => ({
                value: r.id,
                label: `${r.title} (${formatPKR(calculateRemaining(r.collectedAmount, r.targetAmount))} needed)`,
              }))}
              value={allocForm.requirementId}
              onChange={(e) => setAllocForm((p) => ({ ...p, requirementId: e.target.value }))}
            />

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="form-label" htmlFor="alloc-amt">Amount to Donate (PKR) <span className="required">*</span></label>
                {maxAllowed > 0 && (
                  <button type="button" className="text-xs font-semibold text-primary" onClick={() => setAllocForm((p) => ({ ...p, amount: String(maxAllowed) }))}>
                    Use Max ({formatPKR(maxAllowed)})
                  </button>
                )}
              </div>
              <Input
                id="alloc-amt"
                name="amount"
                type="number"
                min="100"
                max={maxAllowed || undefined}
                value={allocForm.amount}
                onChange={(e) => setAllocForm((p) => ({ ...p, amount: e.target.value }))}
                hint={`Max allowed: ${formatPKR(maxAllowed)} (limited by fund & campaign remaining balance).`}
              />
            </div>

            <label className="flex items-center gap-2 text-sm" style={{ cursor: 'pointer' }}>
              <input type="checkbox" checked={allocForm.anonymous} onChange={(e) => setAllocForm((p) => ({ ...p, anonymous: e.target.checked }))} style={{ width: 16, height: 16, accentColor: 'var(--color-primary)' }} />
              Show as Anonymous Donor publicly
            </label>

            <Input label="Note / Dua (Optional)" name="message" value={allocForm.message} onChange={(e) => setAllocForm((p) => ({ ...p, message: e.target.value }))} placeholder="Donated via Admin Managed Fund" />

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setAllocFund(null)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={!activeReqsForMosque.length || maxAllowed <= 0}>
                <Send size={14} /> Confirm Donation
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Allocation History Modal */}
      <Modal
        isOpen={Boolean(historyFund)}
        onClose={() => setHistoryFund(null)}
        title={`Distribution History — ${historyFund?.donorName || ''}`}
      >
        {historyFund && (
          <div className="flex-col gap-3">
            <div className="flex justify-between text-sm" style={{ paddingBottom: 10, borderBottom: '1px solid var(--color-border)' }}>
              <span>Total: <strong>{formatPKR(historyFund.totalAmount)}</strong></span>
              <span>Used: <strong>{formatPKR(historyFund.usedAmount)}</strong></span>
              <span className="text-primary">Left: <strong>{formatPKR(historyFund.remainingAmount)}</strong></span>
            </div>
            {(historyFund.allocations || []).length === 0 ? (
              <p className="text-sm text-secondary text-center" style={{ padding: '18px 0' }}>No donations allocated from this fund yet.</p>
            ) : (
              <div className="activity-list">
                {historyFund.allocations.map((a) => (
                  <div key={a.id} className="activity-item">
                    <div style={{ flex: 1 }}>
                      <div className="text-sm font-medium">{a.mosqueName}</div>
                      <div className="text-xs text-secondary">{a.requirementTitle} • {a.donationId} • {formatDate(a.date)}</div>
                    </div>
                    <strong className="text-sm text-primary">{formatPKR(a.amount)}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
