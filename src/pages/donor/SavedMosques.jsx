import DashboardLayout from '../../components/dashboard/DashboardLayout';
import MosqueGrid from '../../components/mosque/MosqueGrid';
import RequirementGrid from '../../components/requirements/RequirementGrid';
import { useMosques } from '../../hooks/useMosques';
import { DONOR_NAV } from './donorNav';

export default function SavedMosques({ mode = 'mosques' }) {
  const { mosques, requirements, savedMosques, savedRequirements } = useMosques();
  if (mode === 'requirements') {
    return <DashboardLayout roleLabel="Donor Account" navItems={DONOR_NAV} pageTitle="Saved Requirements"><RequirementGrid requirements={requirements.filter((r) => savedRequirements.includes(r.id))} mosques={mosques} showStatus /></DashboardLayout>;
  }
  return <DashboardLayout roleLabel="Donor Account" navItems={DONOR_NAV} pageTitle="Saved Mosques"><MosqueGrid mosques={mosques.filter((m) => savedMosques.includes(m.id))} requirements={requirements} emptyTitle="No saved mosques yet" /></DashboardLayout>;
}
