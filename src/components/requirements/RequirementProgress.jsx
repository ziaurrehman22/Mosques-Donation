import { calculateProgress, calculateRemaining, formatPKR } from '../../utils/currency';

export default function RequirementProgress({ collected, target, showRemaining = false }) {
  const pct = calculateProgress(collected, target);
  return (
    <div className="req-progress-block">
      <div className="flex justify-between text-xs" style={{ marginBottom: 6 }}>
        <span className="font-semibold text-primary">{pct}% funded</span>
        {showRemaining && <span className="text-secondary">{pct >= 100 ? 'Goal reached' : `${formatPKR(calculateRemaining(collected, target))} remaining`}</span>}
      </div>
      <div className="progress-bar-track"><div className={`progress-bar-fill ${pct >= 100 ? 'complete' : ''}`} style={{ width: `${pct}%` }} /></div>
      <div className="req-amounts"><span>Raised: <strong>{formatPKR(collected)}</strong></span><span>Goal: <strong>{formatPKR(target)}</strong></span></div>
    </div>
  );
}
