import { LayoutDashboard, Users, Building2, ShieldCheck, ClipboardList, HandCoins, Layers, Wallet, Receipt, BarChart3, History, Bell, Settings } from 'lucide-react';
export const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/donors', label: 'Users & Approvals', icon: Users },
  { to: '/admin/mosques', label: 'Mosques', icon: Building2 },
  { to: '/admin/verifications', label: 'Mosque Approvals', icon: ShieldCheck },
  { to: '/admin/requirements', label: 'Campaigns', icon: ClipboardList },
  { to: '/admin/donations', label: 'Donations', icon: HandCoins },
  { to: '/admin/managed-funds', label: 'Managed Funds', icon: Layers },
  { to: '/admin/withdrawals', label: 'Withdrawals', icon: Wallet },
  { to: '/admin/expenses', label: 'Expenses', icon: Receipt },
  { to: '/admin/reports', label: 'Reports & Export', icon: BarChart3 },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: History },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];
