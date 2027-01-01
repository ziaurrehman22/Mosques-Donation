import { LayoutDashboard, Building2, ShieldCheck, ClipboardList, Users, HandCoins, BarChart3, Bell, Settings } from 'lucide-react';
export const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/mosques', label: 'Mosques', icon: Building2 },
  { to: '/admin/verifications', label: 'Verification Requests', icon: ShieldCheck },
  { to: '/admin/donations', label: 'Donation Approvals', icon: HandCoins },
  { to: '/admin/requirements', label: 'Requirements', icon: ClipboardList },
  { to: '/admin/donors', label: 'Donors', icon: Users },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];
