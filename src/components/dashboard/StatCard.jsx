export default function StatCard({ icon: Icon, label, value, trend }) {
  return (
    <div className="dash-stat">
      <div>
        <div className="dash-stat-label">{label}</div>
        <div className="dash-stat-value">{value}</div>
        {trend && <div className="dash-stat-trend">{trend}</div>}
      </div>
      {Icon && <div className="dash-stat-icon"><Icon size={20} /></div>}
    </div>
  );
}
