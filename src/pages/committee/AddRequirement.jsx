import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Clock } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import RequirementForm from '../../components/requirements/RequirementForm';
import EmptyState from '../../components/common/EmptyState';
import Alert from '../../components/common/Alert';
import Badge, { getStatusBadgeVariant } from '../../components/common/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useToast } from '../../hooks/useToast';
import { COMMITTEE_NAV } from './committeeNav';

export default function AddRequirement() {
  const { currentUser } = useAuth();
  const { getUserMosque, addRequirement } = useMosques();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const mosque = getUserMosque(currentUser);

  if (!mosque) {
    return (
      <DashboardLayout roleLabel="Masjid Owner" navItems={COMMITTEE_NAV} pageTitle="Request Donation">
        <EmptyState
          title="No mosque linked to this account"
          description="Only the person who registered a mosque can submit donation requests for it."
          action={<Link to="/register-mosque" className="btn btn-primary btn-sm">Register Mosque</Link>}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout roleLabel="Masjid Owner" navItems={COMMITTEE_NAV} pageTitle="Request Donation">
      <div style={{ maxWidth: 720 }}>
        <div className="card card-body mb-4 flex justify-between items-center flex-wrap gap-3">
          <div>
            <div className="text-xs text-secondary">Responsible Mosque</div>
            <h2 style={{ fontSize: '1.18rem' }}>{mosque.name}</h2>
          </div>
          <Badge variant={getStatusBadgeVariant(mosque.status)}>
            {mosque.verified ? <ShieldCheck size={12} /> : <Clock size={12} />}
            {mosque.status}
          </Badge>
        </div>

        {!mosque.verified && (
          <Alert variant="warning" className="mb-4">
            Your mosque is currently <strong>{mosque.status}</strong>. Any donation request you submit will stay <strong>Pending</strong> until Admin verifies your mosque.
          </Alert>
        )}

        <div className="card card-body">
          <RequirementForm
            onSubmit={(f) => {
              const created = addRequirement(
                { ...f, mosqueId: mosque.id, status: mosque.verified ? 'Active' : 'Pending' },
                currentUser
              );
              if (!created) {
                showToast('Only the responsible mosque owner can submit donation requests.', 'error');
                return;
              }
              showToast(
                mosque.verified ? 'Donation request published!' : 'Request submitted as Pending until verified.',
                'success'
              );
              navigate('/committee/requirements');
            }}
            onCancel={() => navigate('/committee/requirements')}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
