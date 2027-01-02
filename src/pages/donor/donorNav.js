import { LayoutDashboard, Compass, HandCoins, Users, Heart, Bookmark, Bell, Settings } from 'lucide-react';
export const DONOR_NAV = [
  { to: '/donor', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/mosques', label: 'Explore Mosques', icon: Compass },
  { to: '/donor/my-donations', label: 'My Donations', icon: HandCoins },
  { to: '/donor/all-donors', label: 'All Donors', icon: Users },
  { to: '/donor/saved-mosques', label: 'Saved Mosques', icon: Heart },
  { to: '/donor/saved-requirements', label: 'Saved Campaigns', icon: Bookmark },
  { to: '/donor/notifications', label: 'Notifications', icon: Bell },
  { to: '/donor/settings', label: 'Profile & Settings', icon: Settings },
];
