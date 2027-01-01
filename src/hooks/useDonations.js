import { useContext } from 'react';
import { DonationContext } from '../context/DonationContext';
export function useDonations() {
  const ctx = useContext(DonationContext);
  if (!ctx) throw new Error('useDonations must be used inside DonationProvider');
  return ctx;
}
