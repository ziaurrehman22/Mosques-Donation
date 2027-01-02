import { LayoutDashboard, Building2, ClipboardList, PlusCircle, HandCoins, Wallet, Receipt, Users, Bell, Settings } from 'lucide-react';
export const COMMITTEE_NAV = [
  { to: '/committee', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/committee/my-mosque', label: 'My Mosque', icon: Building2 },
  { to: '/committee/requirements', label: 'Campaigns', icon: ClipboardList },
  { to: '/committee/add-requirement', label: 'Request Donation', icon: PlusCircle },
  { to: '/committee/donations', label: 'Donations', icon: HandCoins },
  { to: '/committee/withdrawals', label: 'Withdrawals', icon: Wallet },
  { to: '/committee/expenses', label: 'Expenses', icon: Receipt },
  { to: '/committee/donors', label: 'Donors', icon: Users },
  { to: '/committee/notifications', label: 'Notifications', icon: Bell },
  { to: '/committee/settings', label: 'Settings', icon: Settings },
];
