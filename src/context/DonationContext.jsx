import { createContext, useCallback, useEffect, useState } from 'react';
import { ROLES, STORAGE_KEYS } from '../utils/constants';
import { generateId, isDonationConfirmed } from '../utils/currency';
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
  const { applyDonationToRequirement, getMosqueById, getRequirementById, isMosqueOwner } = useMosques();
  const [donations, setDonations] = useState(() => loadFromStorage(STORAGE_KEYS.DONATIONS, []));
  const [expenses, setExpenses] = useState(() => loadFromStorage(STORAGE_KEYS.EXPENSES, []));
  const [withdrawals, setWithdrawals] = useState(() => loadFromStorage(STORAGE_KEYS.WITHDRAWALS, []));
  const [auditLogs, setAuditLogs] = useState(() => loadFromStorage(STORAGE_KEYS.AUDIT_LOGS, []));
  const [notifications, setNotifications] = useState(() => loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, []));

  useEffect(() => {
    const unsubs = [
      subscribeCollection(COLLECTIONS.DONATIONS, (items) => {
        const sorted = [...items].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        setDonations(sorted); saveToStorage(STORAGE_KEYS.DONATIONS, sorted);
      }),
      subscribeCollection(COLLECTIONS.EXPENSES, (items) => {
        const sorted = [...items].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        setExpenses(sorted); saveToStorage(STORAGE_KEYS.EXPENSES, sorted);
      }),
      subscribeCollection(COLLECTIONS.WITHDRAWALS, (items) => {
        const sorted = [...items].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        setWithdrawals(sorted); saveToStorage(STORAGE_KEYS.WITHDRAWALS, sorted);
      }),
      subscribeCollection(COLLECTIONS.AUDIT_LOGS, (items) => {
        const sorted = [...items].sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
        setAuditLogs(sorted); saveToStorage(STORAGE_KEYS.AUDIT_LOGS, sorted);
      }),
      subscribeCollection(COLLECTIONS.NOTIFICATIONS, (items) => {
        const sorted = [...items].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        setNotifications(sorted); saveToStorage(STORAGE_KEYS.NOTIFICATIONS, sorted);
      }),
      subscribeRealtime((msg) => {
        if (msg.key === STORAGE_KEYS.DONATIONS) setDonations(loadFromStorage(STORAGE_KEYS.DONATIONS, []));
        if (msg.key === STORAGE_KEYS.EXPENSES) setExpenses(loadFromStorage(STORAGE_KEYS.EXPENSES, []));
        if (msg.key === STORAGE_KEYS.WITHDRAWALS) setWithdrawals(loadFromStorage(STORAGE_KEYS.WITHDRAWALS, []));
        if (msg.key === STORAGE_KEYS.AUDIT_LOGS) setAuditLogs(loadFromStorage(STORAGE_KEYS.AUDIT_LOGS, []));
        if (msg.key === STORAGE_KEYS.NOTIFICATIONS) setNotifications(loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, []));
      }),
    ];
    return () => unsubs.forEach((fn) => fn());
  }, []);

  const persist = (key, setter, updater) => {
    setter((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveToStorage(key, next);
      broadcastChange(key);
      return next;
    });
  };

  const logAudit = useCallback((action, target, details = '') => {
    const entry = {
      id: generateId('audit'),
      adminId: 'admin-master',
      action,
      target,
      details,
      timestamp: new Date().toISOString(),
    };
    persist(STORAGE_KEYS.AUDIT_LOGS, setAuditLogs, (prev) => [entry, ...prev]);
    saveDocument(COLLECTIONS.AUDIT_LOGS, entry.id, entry);
  }, []);

  // STAGE 1: Donor submits a Donation Request -> "Pending Approval"
  // Committee accounts are strictly blocked from submitting donations.
  const submitDonation = useCallback((payload, user = null) => {
    if (user?.role === ROLES.COMMITTEE) {
      return { blocked: true, error: 'Mosque Committee accounts cannot submit donations.' };
    }
    const amount = Number(payload.amount);
    const id = `DON-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const record = {
      id,
      mosqueId: payload.mosqueId,
      requirementId: payload.requirementId,
      donorId: payload.donorId || user?.id || null,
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
      confirmedBy: '',
    };
    persist(STORAGE_KEYS.DONATIONS, setDonations, (prev) => [record, ...prev]);
    saveDocument(COLLECTIONS.DONATIONS, record.id, record);

    const mosque = getMosqueById(payload.mosqueId);
    const newNotifs = [{
      id: generateId('notif'),
      role: 'admin',
      title: 'New donation request',
      message: `${id}: ${record.donorName} requested to donate Rs. ${amount.toLocaleString('en-PK')} to ${mosque?.name || 'Mosque'}. Approve & contact on WhatsApp.`,
      date: record.date,
      read: false,
    }];
    if (record.donorId) {
      newNotifs.push({
        id: generateId('notif'),
        role: 'donor',
        userId: record.donorId,
        title: 'Donation request submitted',
        message: `${id} (Rs. ${amount.toLocaleString('en-PK')}) is pending review. You will be contacted on WhatsApp once approved.`,
        date: record.date,
        read: false,
      });
    }
    persist(STORAGE_KEYS.NOTIFICATIONS, setNotifications, (prev) => [...newNotifs, ...prev]);
    newNotifs.forEach((n) => saveDocument(COLLECTIONS.NOTIFICATIONS, n.id, n));
    return record;
  }, [getMosqueById]);

  // STAGE 2: Admin approves the donor's request -> "Awaiting Payment" (progress does NOT change yet!)
  const approveDonationRequest = useCallback((donationId) => {
    const target = donations.find((d) => d.id === donationId);
    if (!target || target.status !== 'Pending Approval') return false;
    const now = new Date().toISOString();
    persist(STORAGE_KEYS.DONATIONS, setDonations, (prev) =>
      prev.map((d) => (d.id === donationId ? { ...d, status: 'Awaiting Payment', approvedAt: now } : d))
    );
    patchDocument(COLLECTIONS.DONATIONS, donationId, { status: 'Awaiting Payment', approvedAt: now });
    logAudit('DONATION_REQUEST_APPROVED', donationId, `Approved Rs. ${target.amount} request — awaiting WhatsApp payment`);

    const mosque = getMosqueById(target.mosqueId);
    const notifs = [{
      id: generateId('notif'),
      role: 'committee',
      mosqueId: target.mosqueId,
      title: 'Donor request approved (awaiting payment)',
      message: `${target.donorName} pledged Rs. ${Number(target.amount).toLocaleString('en-PK')}. Confirm once payment is received.`,
      date: now,
      read: false,
    }];
    if (target.donorId) {
      notifs.push({
        id: generateId('notif'),
        role: 'donor',
        userId: target.donorId,
        title: 'Request approved — check WhatsApp!',
        message: `Admin approved ${target.id} (Rs. ${Number(target.amount).toLocaleString('en-PK')}) for ${mosque?.name || 'Mosque'}. Account details will be sent on WhatsApp.`,
        date: now,
        read: false,
      });
    }
    persist(STORAGE_KEYS.NOTIFICATIONS, setNotifications, (prev) => [...notifs, ...prev]);
    notifs.forEach((n) => saveDocument(COLLECTIONS.NOTIFICATIONS, n.id, n));
    return true;
  }, [donations, getMosqueById, logAudit]);

  // STAGE 3: Admin OR responsible Mosque Committee confirms payment received -> "Confirmed"
  // Updates requirement collectedAmount (e.g. 10,000 goal - 5,000 received = 5,000 remaining).
  const confirmDonationPayment = useCallback((donationId, confirmerLabel = 'Admin', requester = null) => {
    const target = donations.find((d) => d.id === donationId);
    if (!target || isDonationConfirmed(target.status) || target.status === 'Rejected') return false;

    const mosque = getMosqueById(target.mosqueId);
    if (requester && !isMosqueOwner(mosque, requester)) {
      return false;
    }

    const now = new Date().toISOString();
    const updates = { status: 'Confirmed', confirmedAt: now, confirmedBy: confirmerLabel };
    persist(STORAGE_KEYS.DONATIONS, setDonations, (prev) =>
      prev.map((d) => (d.id === donationId ? { ...d, ...updates } : d))
    );
    patchDocument(COLLECTIONS.DONATIONS, donationId, updates);
    applyDonationToRequirement(target.requirementId, target.amount);
    logAudit('DONATION_PAYMENT_CONFIRMED', donationId, `Confirmed Rs. ${target.amount} by ${confirmerLabel}`);

    const req = getRequirementById(target.requirementId);
    const notifs = [{
      id: generateId('notif'),
      role: 'committee',
      mosqueId: target.mosqueId,
      title: 'Payment confirmed',
      message: `Rs. ${Number(target.amount).toLocaleString('en-PK')} from ${target.donorName} for ${req?.title || 'your mosque'} is confirmed (${confirmerLabel}).`,
      date: now,
      read: false,
    }];
    if (target.donorId) {
      notifs.push({
        id: generateId('notif'),
        role: 'donor',
        userId: target.donorId,
        title: 'Donation payment confirmed!',
        message: `JazakAllah Khair! ${target.id} (Rs. ${Number(target.amount).toLocaleString('en-PK')}) for ${mosque?.name || 'Mosque'} is confirmed.`,
        date: now,
        read: false,
      });
    }
    if (confirmerLabel !== 'Admin') {
      notifs.push({
        id: generateId('notif'),
        role: 'admin',
        title: 'Committee confirmed payment',
        message: `${mosque?.name || 'Committee'} confirmed ${target.id} (Rs. ${Number(target.amount).toLocaleString('en-PK')}).`,
        date: now,
        read: false,
      });
    }
    persist(STORAGE_KEYS.NOTIFICATIONS, setNotifications, (prev) => [...notifs, ...prev]);
    notifs.forEach((n) => saveDocument(COLLECTIONS.NOTIFICATIONS, n.id, n));
    return true;
  }, [donations, getMosqueById, getRequirementById, isMosqueOwner, applyDonationToRequirement, logAudit]);

  const rejectDonation = useCallback((donationId) => {
    const target = donations.find((d) => d.id === donationId);
    if (!target || target.status === 'Rejected') return;
    if (isDonationConfirmed(target.status)) applyDonationToRequirement(target.requirementId, -target.amount);
    persist(STORAGE_KEYS.DONATIONS, setDonations, (prev) => prev.map((d) => (d.id === donationId ? { ...d, status: 'Rejected' } : d)));
    patchDocument(COLLECTIONS.DONATIONS, donationId, { status: 'Rejected' });
    logAudit('DONATION_REJECTED', donationId, `Rejected Rs. ${target.amount}`);
  }, [donations, applyDonationToRequirement, logAudit]);

  const deleteDonation = useCallback((donationId) => {
    const target = donations.find((d) => d.id === donationId);
    if (target && isDonationConfirmed(target.status)) applyDonationToRequirement(target.requirementId, -target.amount);
    persist(STORAGE_KEYS.DONATIONS, setDonations, (prev) => prev.filter((d) => d.id !== donationId));
    removeDocument(COLLECTIONS.DONATIONS, donationId);
    logAudit('DONATION_DELETED', donationId, `Deleted donation record`);
  }, [donations, applyDonationToRequirement, logAudit]);

  const addExpense = useCallback((data) => {
    const record = {
      id: generateId('exp'),
      mosqueId: data.mosqueId,
      ownerId: data.ownerId || null,
      title: data.title.trim(),
      category: data.category,
      amount: Number(data.amount),
      notes: data.notes?.trim() || '',
      date: data.date || new Date().toISOString().slice(0, 10),
    };
    persist(STORAGE_KEYS.EXPENSES, setExpenses, (prev) => [record, ...prev]);
    saveDocument(COLLECTIONS.EXPENSES, record.id, record);
    return record;
  }, []);

  const deleteExpense = useCallback((expenseId) => {
    persist(STORAGE_KEYS.EXPENSES, setExpenses, (prev) => prev.filter((e) => e.id !== expenseId));
    removeDocument(COLLECTIONS.EXPENSES, expenseId);
  }, []);

  const requestWithdrawal = useCallback((data) => {
    const record = {
      id: `WDR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      mosqueId: data.mosqueId,
      ownerId: data.ownerId || null,
      amount: Number(data.amount),
      reason: data.reason.trim(),
      bankSummary: data.bankSummary || '',
      date: new Date().toISOString(),
      status: 'Pending',
      payoutRef: '',
    };
    persist(STORAGE_KEYS.WITHDRAWALS, setWithdrawals, (prev) => [record, ...prev]);
    saveDocument(COLLECTIONS.WITHDRAWALS, record.id, record);
    const notif = {
      id: generateId('notif'),
      role: 'admin',
      title: 'Withdrawal request',
      message: `${record.id}: Rs. ${record.amount.toLocaleString('en-PK')} requested.`,
      date: record.date,
      read: false,
    };
    persist(STORAGE_KEYS.NOTIFICATIONS, setNotifications, (prev) => [notif, ...prev]);
    saveDocument(COLLECTIONS.NOTIFICATIONS, notif.id, notif);
    return record;
  }, []);

  const updateWithdrawalStatus = useCallback((id, status, payoutRef = '') => {
    persist(STORAGE_KEYS.WITHDRAWALS, setWithdrawals, (prev) =>
      prev.map((w) => (w.id === id ? { ...w, status, payoutRef: payoutRef || w.payoutRef } : w))
    );
    patchDocument(COLLECTIONS.WITHDRAWALS, id, { status, payoutRef });
    logAudit(`WITHDRAWAL_${status.toUpperCase()}`, id, payoutRef ? `Payout ref: ${payoutRef}` : `Status set to ${status}`);
  }, [logAudit]);

  const deleteWithdrawal = useCallback((id) => {
    persist(STORAGE_KEYS.WITHDRAWALS, setWithdrawals, (prev) => prev.filter((w) => w.id !== id));
    removeDocument(COLLECTIONS.WITHDRAWALS, id);
  }, []);

  return (
    <DonationContext.Provider
      value={{
        donations,
        expenses,
        withdrawals,
        auditLogs,
        notifications,
        totalDonatedAll: donations.filter((d) => isDonationConfirmed(d.status)).reduce((s, d) => s + (Number(d.amount) || 0), 0),
        totalExpensesAll: expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0),
        totalDistributedAll: withdrawals.filter((w) => w.status === 'Approved').reduce((s, w) => s + (Number(w.amount) || 0), 0),
        pendingDonationsCount: donations.filter((d) => d.status === 'Pending Approval').length,
        awaitingPaymentCount: donations.filter((d) => d.status === 'Awaiting Payment').length,
        pendingWithdrawalsCount: withdrawals.filter((w) => w.status === 'Pending').length,
        submitDonation,
        approveDonationRequest,
        confirmDonationPayment,
        approveDonation: confirmDonationPayment, // backward-compatible alias
        rejectDonation,
        deleteDonation,
        addExpense,
        deleteExpense,
        requestWithdrawal,
        updateWithdrawalStatus,
        deleteWithdrawal,
        logAudit,
        markNotificationRead: useCallback((id) => {
          persist(STORAGE_KEYS.NOTIFICATIONS, setNotifications, (prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
          patchDocument(COLLECTIONS.NOTIFICATIONS, id, { read: true });
        }, []),
        deleteNotification: useCallback((id) => {
          persist(STORAGE_KEYS.NOTIFICATIONS, setNotifications, (prev) => prev.filter((n) => n.id !== id));
          removeDocument(COLLECTIONS.NOTIFICATIONS, id);
        }, []),
        markAllRead: useCallback((filterFn) => {
          const toUpdate = notifications.filter((n) => filterFn(n) && !n.read);
          persist(STORAGE_KEYS.NOTIFICATIONS, setNotifications, (prev) => prev.map((n) => (filterFn(n) ? { ...n, read: true } : n)));
          toUpdate.forEach((n) => patchDocument(COLLECTIONS.NOTIFICATIONS, n.id, { read: true }));
        }, [notifications]),
      }}
    >
      {children}
    </DonationContext.Provider>
  );
}
