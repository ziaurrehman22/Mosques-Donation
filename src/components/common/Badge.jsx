export default function Badge({ children, variant = 'neutral', className = '' }) {
  return <span className={`badge badge-${variant} ${className}`.trim()}>{children}</span>;
}

export function getStatusBadgeVariant(status) {
  switch (status) {
    case 'Verified':
    case 'Active':
    case 'Completed':
    case 'Approved':
      return 'success';
    case 'Pending':
    case 'Pending Verification':
    case 'Pending Approval':
      return 'warning';
    case 'Rejected':
    case 'Suspended':
      return 'danger';
    default:
      return 'neutral';
  }
}
