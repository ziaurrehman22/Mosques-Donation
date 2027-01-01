import ProfileSettingsPage from '../ProfileSettingsPage';
import { DONOR_NAV } from './donorNav';
export default function DonorProfile({ pageTitle = 'Profile' }) {
  return <ProfileSettingsPage roleLabel="Donor Account" navItems={DONOR_NAV} pageTitle={pageTitle} />;
}
