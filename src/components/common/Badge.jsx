export default function Badge({ children, variant = 'neutral', className = '' }) {
  return <span className={`badge badge-${variant} ${className}`.trim()}>{children}</span>;
}

export function getStatusBadgeVariant(status) {
  switch (status) {
    case 'Verified':
    case 'Active':
    case 'Completed':
    case 'Confirmed':
    case 'Approved':
      return 'success';
    case 'Awaiting Payment':
      return 'info';
    case 'Pending':
    case 'Pending Verification':
    case 'Pending Approval':
    case 'Under Review':
      return 'warning';
    case 'Rejected':
    case 'Suspended':
    case 'Failed':
      return 'danger';
    default:
      return 'neutral';
  }
}
