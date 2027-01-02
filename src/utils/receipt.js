import { formatDate, formatPKR, isDonationConfirmed } from './currency';

export function printDonationReceipt({ donation, mosque, requirement }) {
  if (!donation) return;
  const win = window.open('', '_blank', 'width=760,height=820');
  if (!win) {
    window.print();
    return;
  }

  const donorLabel = donation.anonymous ? 'Anonymous Donor' : donation.donorName || 'Donor';
  const confirmed = isDonationConfirmed(donation.status);
  const statusColor = confirmed
    ? '#16A34A'
    : donation.status === 'Awaiting Payment'
      ? '#2563EB'
      : donation.status === 'Rejected'
        ? '#DC2626'
        : '#D97706';

  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Receipt ${donation.id} — MASJID CONNECT</title>
  <style>
    body { font-family: 'Inter', -apple-system, sans-serif; background: #F8F7F2; color: #1F2937; margin: 0; padding: 32px; }
    .receipt { max-width: 620px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 16px; overflow: hidden; }
    .head { background: #064E3B; color: #FFFFFF; padding: 28px 32px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-size: 20px; font-weight: 800; letter-spacing: 0.04em; }
    .sub { font-size: 12px; color: #D4AF37; margin-top: 2px; letter-spacing: 0.06em; text-transform: uppercase; }
    .badge { padding: 5px 12px; border-radius: 999px; background: rgba(255,255,255,0.14); font-size: 12px; font-weight: 600; color: #fff; border: 1px solid ${statusColor}; }
    .body { padding: 28px 32px; }
    .amount-box { background: #E6F2EC; border: 1px solid rgba(6,78,59,0.14); border-radius: 12px; padding: 18px 20px; text-align: center; margin-bottom: 24px; }
    .amount-label { font-size: 12px; color: #064E3B; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 600; }
    .amount-val { font-size: 30px; font-weight: 800; color: #022C22; margin-top: 4px; }
    .row { display: flex; justify-content: space-between; gap: 16px; padding: 11px 0; border-bottom: 1px solid #E5E7EB; font-size: 14px; }
    .row:last-child { border-bottom: none; }
    .k { color: #6B7280; }
    .v { font-weight: 600; text-align: right; }
    .foot { background: #F8F7F2; padding: 20px 32px; text-align: center; font-size: 12px; color: #6B7280; border-top: 1px solid #E5E7EB; }
    .btn { display: inline-block; margin-top: 18px; padding: 10px 22px; background: #064E3B; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
    @media print { body { padding: 0; background: #fff; } .receipt { border: none; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="head">
      <div>
        <div class="brand">MASJID CONNECT</div>
        <div class="sub">${confirmed ? 'Official Donation Receipt' : 'Donation Request Summary'}</div>
      </div>
      <div class="badge">${donation.status}</div>
    </div>
    <div class="body">
      <div class="amount-box">
        <div class="amount-label">${confirmed ? 'Confirmed Contribution' : 'Requested Donation Amount'}</div>
        <div class="amount-val">${formatPKR(donation.amount)}</div>
      </div>
      <div class="row"><span class="k">Receipt / Request ID</span><span class="v">${donation.id}</span></div>
      <div class="row"><span class="k">Date</span><span class="v">${formatDate(donation.date)}</span></div>
      <div class="row"><span class="k">Donor Name</span><span class="v">${donorLabel}</span></div>
      ${donation.phone ? `<div class="row"><span class="k">WhatsApp Number</span><span class="v">${donation.phone}</span></div>` : ''}
      <div class="row"><span class="k">Mosque</span><span class="v">${mosque?.name || '—'}</span></div>
      <div class="row"><span class="k">Campaign / Need</span><span class="v">${requirement?.title || 'General Support'}</span></div>
      <div class="row"><span class="k">Preferred Method</span><span class="v">${donation.paymentMethod || '—'}</span></div>
      ${donation.referenceId ? `<div class="row"><span class="k">Transaction Reference</span><span class="v">${donation.referenceId}</span></div>` : ''}
      ${donation.confirmedBy ? `<div class="row"><span class="k">Confirmed By</span><span class="v">${donation.confirmedBy}</span></div>` : ''}
      <div class="row"><span class="k">Verification Status</span><span class="v" style="color:${statusColor}">${donation.status}</span></div>
    </div>
    <div class="foot">
      <div><strong>JazakAllah Khair!</strong> May Allah accept your contribution and reward you abundantly.</div>
      <div class="no-print"><button class="btn" onclick="window.print()">Print / Save PDF</button></div>
    </div>
  </div>
</body>
</html>`);
  win.document.close();
}
