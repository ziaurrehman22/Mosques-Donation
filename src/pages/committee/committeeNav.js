import { LayoutDashboard, Building2, ClipboardList, PlusCircle, HandCoins, Users, Bell, Settings } from 'lucide-react';
export const COMMITTEE_NAV = [
  { to: '/committee', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/committee/my-mosque', label: 'My Mosque', icon: Building2 },
  { to: '/committee/requirements', label: 'Donation Requests', icon: ClipboardList },
  { to: '/committee/add-requirement', label: 'Request Donation', icon: PlusCircle },
  { to: '/committee/donations', label: 'Donations', icon: HandCoins },
  { to: '/committee/donors', label: 'Donors', icon: Users },
  { to: '/committee/notifications', label: 'Notifications', icon: Bell },
  { to: '/committee/settings', label: 'Settings', icon: Settings },
];
