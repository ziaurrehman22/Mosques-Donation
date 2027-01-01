import { useContext } from 'react';
import { MosqueContext } from '../context/MosqueContext';
export function useMosques() {
  const ctx = useContext(MosqueContext);
  if (!ctx) throw new Error('useMosques must be used inside MosqueProvider');
  return ctx;
}
