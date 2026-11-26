export default function StatCard({ title, value, icon: Icon, subtitle }) {
  return (
    <div className="admin-stat-card">
      <div className="flex items-center justify-between gap-3">
        <h3 className="admin-stat-label">{title}</h3>
        <div className="admin-stat-icon">
          <Icon size={18} strokeWidth={1.6} />
        </div>
      </div>
      <div className="admin-stat-value">{value}</div>
      {subtitle && <p className="admin-stat-subtitle">{subtitle}</p>}
    </div>
  );
}
