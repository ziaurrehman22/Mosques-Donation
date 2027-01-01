import { LayoutDashboard, Compass, HandCoins, Heart, Bookmark, Bell, User, Settings } from 'lucide-react';
export const DONOR_NAV = [
  { to: '/donor', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/mosques', label: 'Explore Mosques', icon: Compass },
  { to: '/donor/my-donations', label: 'My Donations', icon: HandCoins },
  { to: '/donor/saved-mosques', label: 'Saved Mosques', icon: Heart },
  { to: '/donor/saved-requirements', label: 'Saved Needs', icon: Bookmark },
  { to: '/donor/notifications', label: 'Notifications', icon: Bell },
  { to: '/donor/profile', label: 'Profile', icon: User },
  { to: '/donor/settings', label: 'Settings', icon: Settings },
];
