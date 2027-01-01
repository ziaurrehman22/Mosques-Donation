import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import RequirementForm from '../../components/requirements/RequirementForm';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useToast } from '../../hooks/useToast';
import { COMMITTEE_NAV } from './committeeNav';

export default function AddRequirement() {
  const { currentUser } = useAuth();
  const { mosques, addRequirement } = useMosques();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const mosque = mosques.find((m) => m.id === currentUser?.mosqueId);

  if (!mosque) return <DashboardLayout roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} pageTitle="Add Requirement"><EmptyState title="No mosque linked" /></DashboardLayout>;

  return (
    <DashboardLayout roleLabel="Mosque Committee" navItems={COMMITTEE_NAV} pageTitle="Add Requirement">
      <div style={{ maxWidth: 720 }}>
        <div className="card card-body">
          <RequirementForm onSubmit={(f) => { addRequirement({ ...f, mosqueId: mosque.id, status: mosque.verified ? 'Active' : 'Pending' }); showToast(mosque.verified ? 'Published!' : 'Submitted as Pending.', 'success'); navigate('/committee/requirements'); }} onCancel={() => navigate('/committee/requirements')} />
        </div>
      </div>
    </DashboardLayout>
  );
}
