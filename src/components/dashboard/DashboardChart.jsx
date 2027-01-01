import { formatCompactPKR } from '../../utils/currency';

export default function DashboardChart({ title, subtitle, data = [] }) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="card card-body">
      <div className="mb-3">
        <h3 style={{ fontSize: '1.05rem' }}>{title}</h3>
        {subtitle && <p className="text-xs text-secondary">{subtitle}</p>}
      </div>
      {!data.length ? (
        <p className="text-sm text-secondary" style={{ padding: '40px 0', textAlign: 'center' }}>No data yet.</p>
      ) : (
        <div className="bar-chart" role="img" aria-label={title}>
          {data.map((item) => (
            <div key={item.label} className="bar-chart-col">
              <span className="bar-chart-val">{formatCompactPKR(item.value).replace('Rs. ', '')}</span>
              <div className="bar-chart-bar" style={{ height: `${Math.max(8, Math.round((item.value / maxVal) * 100))}%` }} />
              <span className="bar-chart-label">{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
