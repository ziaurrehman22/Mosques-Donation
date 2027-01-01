import { createContext, useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../utils/constants';
import { generateId } from '../utils/currency';
import { loadFromStorage, saveToStorage } from '../utils/localStorage';
import { useMosques } from '../hooks/useMosques';
import { broadcastChange, subscribeRealtime } from '../services/realtime';
import {
  COLLECTIONS,
  patchDocument,
  removeDocument,
  saveDocument,
  subscribeCollection,
} from '../services/firestore';

export const DonationContext = createContext(null);

export function DonationProvider({ children }) {
  const { applyDonationToRequirement, getMosqueById, getRequirementById } = useMosques();
  const [donations, setDonations] = useState(() => loadFromStorage(STORAGE_KEYS.DONATIONS, []));
  const [notifications, setNotifications] = useState(() => loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, []));

  // Real-time Firestore listeners + BroadcastChannel sync
  useEffect(() => {
    const unsubDonations = subscribeCollection(COLLECTIONS.DONATIONS, (items) => {
      const sorted = [...items].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      setDonations(sorted);
      saveToStorage(STORAGE_KEYS.DONATIONS, sorted);
    });
    const unsubNotifs = subscribeCollection(COLLECTIONS.NOTIFICATIONS, (items) => {
      const sorted = [...items].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      setNotifications(sorted);
      saveToStorage(STORAGE_KEYS.NOTIFICATIONS, sorted);
    });
    const unsubTab = subscribeRealtime((msg) => {
      if (msg.key === STORAGE_KEYS.DONATIONS) setDonations(loadFromStorage(STORAGE_KEYS.DONATIONS, []));
      if (msg.key === STORAGE_KEYS.NOTIFICATIONS) setNotifications(loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, []));
    });
    return () => {
      unsubDonations();
      unsubNotifs();
      unsubTab();
    };
  }, []);

  const persistDonations = (updater) => {
    setDonations((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveToStorage(STORAGE_KEYS.DONATIONS, next);
      broadcastChange(STORAGE_KEYS.DONATIONS);
      return next;
    });
  };

  const persistNotifications = (updater) => {
    setNotifications((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveToStorage(STORAGE_KEYS.NOTIFICATIONS, next);
      broadcastChange(STORAGE_KEYS.NOTIFICATIONS);
      return next;
    });
  };

  const submitDonation = useCallback((payload) => {
    const amount = Number(payload.amount);
    const id = `DON-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const record = {
      id,
      mosqueId: payload.mosqueId,
      requirementId: payload.requirementId,
      donorId: payload.donorId || null,
      donorName: payload.anonymous ? 'Anonymous Donor' : payload.donorName.trim(),
      actualDonorName: payload.donorName?.trim() || 'Guest Donor',
      email: payload.email.trim(),
      phone: payload.phone?.trim() || '',
      amount,
      paymentMethod: payload.paymentMethod || 'Bank Transfer',
      referenceId: payload.referenceId?.trim() || '',
      anonymous: Boolean(payload.anonymous),
      message: payload.message?.trim() || '',
      date: new Date().toISOString(),
      status: 'Pending Approval',
    };
    persistDonations((prev) => [record, ...prev]);
    saveDocument(COLLECTIONS.DONATIONS, record.id, record);

    const mosque = getMosqueById(payload.mosqueId);
    const newNotifs = [{
      id: generateId('notif'),
      role: 'admin',
      title: 'Donation pending approval',
      message: `${id}: Rs. ${amount.toLocaleString('en-PK')} for ${mosque?.name || 'Mosque'} needs review.`,
      date: record.date,
      read: false,
    }];
    if (payload.donorId) {
      newNotifs.push({
        id: generateId('notif'),
        role: 'donor',
        userId: payload.donorId,
        title: 'Donation submitted for approval',
        message: `Receipt ${id} (Rs. ${amount.toLocaleString('en-PK')}) is pending admin approval.`,
        date: record.date,
        read: false,
      });
    }
    persistNotifications((prev) => [...newNotifs, ...prev]);
    newNotifs.forEach((n) => saveDocument(COLLECTIONS.NOTIFICATIONS, n.id, n));
    return record;
  }, [getMosqueById]);

  const approveDonation = useCallback((donationId) => {
    const target = donations.find((d) => d.id === donationId);
    if (!target || target.status === 'Approved') return;
    persistDonations((prev) => prev.map((d) => (d.id === donationId ? { ...d, status: 'Approved' } : d)));
    patchDocument(COLLECTIONS.DONATIONS, donationId, { status: 'Approved' });
    applyDonationToRequirement(target.requirementId, target.amount);

    const mosque = getMosqueById(target.mosqueId);
    const req = getRequirementById(target.requirementId);
    const now = new Date().toISOString();
    const notifs = [{
      id: generateId('notif'),
      role: 'committee',
      mosqueId: target.mosqueId,
      title: 'Donation approved',
      message: `${target.donorName} contributed Rs. ${Number(target.amount).toLocaleString('en-PK')} for ${req?.title || 'your mosque'}.`,
      date: now,
      read: false,
    }];
    if (target.donorId) {
      notifs.push({
        id: generateId('notif'),
        role: 'donor',
        userId: target.donorId,
        title: 'Donation approved!',
        message: `Your donation ${target.id} to ${mosque?.name || 'Mosque'} is approved.`,
        date: now,
        read: false,
      });
    }
    persistNotifications((prev) => [...notifs, ...prev]);
    notifs.forEach((n) => saveDocument(COLLECTIONS.NOTIFICATIONS, n.id, n));
  }, [donations, applyDonationToRequirement, getMosqueById, getRequirementById]);

  const rejectDonation = useCallback((donationId) => {
    const target = donations.find((d) => d.id === donationId);
    if (!target || target.status === 'Rejected') return;
    if (target.status === 'Approved') applyDonationToRequirement(target.requirementId, -target.amount);
    persistDonations((prev) => prev.map((d) => (d.id === donationId ? { ...d, status: 'Rejected' } : d)));
    patchDocument(COLLECTIONS.DONATIONS, donationId, { status: 'Rejected' });
    if (target.donorId) {
      const notif = {
        id: generateId('notif'),
        role: 'donor',
        userId: target.donorId,
        title: 'Donation rejected',
        message: `Donation ${target.id} could not be verified.`,
        date: new Date().toISOString(),
        read: false,
      };
      persistNotifications((prev) => [notif, ...prev]);
      saveDocument(COLLECTIONS.NOTIFICATIONS, notif.id, notif);
    }
  }, [donations, applyDonationToRequirement]);

  const deleteDonation = useCallback((donationId) => {
    const target = donations.find((d) => d.id === donationId);
    if (target && target.status === 'Approved') applyDonationToRequirement(target.requirementId, -target.amount);
    persistDonations((prev) => prev.filter((d) => d.id !== donationId));
    removeDocument(COLLECTIONS.DONATIONS, donationId);
  }, [donations, applyDonationToRequirement]);

  const markNotificationRead = useCallback((id) => {
    persistNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    patchDocument(COLLECTIONS.NOTIFICATIONS, id, { read: true });
  }, []);

  const deleteNotification = useCallback((id) => {
    persistNotifications((prev) => prev.filter((n) => n.id !== id));
    removeDocument(COLLECTIONS.NOTIFICATIONS, id);
  }, []);

  const markAllRead = useCallback((filterFn) => {
    const toUpdate = notifications.filter((n) => filterFn(n) && !n.read);
    persistNotifications((prev) => prev.map((n) => (filterFn(n) ? { ...n, read: true } : n)));
    toUpdate.forEach((n) => patchDocument(COLLECTIONS.NOTIFICATIONS, n.id, { read: true }));
  }, [notifications]);

  return (
    <DonationContext.Provider
      value={{
        donations,
        notifications,
        totalDonatedAll: donations.filter((d) => d.status === 'Approved').reduce((s, d) => s + (Number(d.amount) || 0), 0),
        pendingDonationsCount: donations.filter((d) => d.status === 'Pending Approval').length,
        submitDonation,
        approveDonation,
        rejectDonation,
        deleteDonation,
        markNotificationRead,
        deleteNotification,
        markAllRead,
      }}
    >
      {children}
    </DonationContext.Provider>
  );
}
