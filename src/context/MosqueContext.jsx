import { createContext, useCallback, useEffect, useState } from 'react';
import { getCategoryImage, IMAGES } from '../assets/images';
import { STORAGE_KEYS } from '../utils/constants';
import { generateId } from '../utils/currency';
import { loadFromStorage, saveToStorage } from '../utils/localStorage';
import { broadcastChange, subscribeRealtime } from '../services/realtime';
import {
  COLLECTIONS,
  patchDocument,
  removeDocument,
  saveDocument,
  subscribeCollection,
} from '../services/firestore';

export const MosqueContext = createContext(null);

export function MosqueProvider({ children }) {
  const [mosques, setMosques] = useState(() => loadFromStorage(STORAGE_KEYS.MOSQUES, []));
  const [requirements, setRequirements] = useState(() => loadFromStorage(STORAGE_KEYS.REQUIREMENTS, []));
  const [savedMosques, setSavedMosques] = useState(() => loadFromStorage(STORAGE_KEYS.SAVED_MOSQUES, []));
  const [savedRequirements, setSavedRequirements] = useState(() => loadFromStorage(STORAGE_KEYS.SAVED_REQUIREMENTS, []));

  useEffect(() => { saveToStorage(STORAGE_KEYS.SAVED_MOSQUES, savedMosques); }, [savedMosques]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.SAVED_REQUIREMENTS, savedRequirements); }, [savedRequirements]);

  // Real-time Firestore listeners + BroadcastChannel sync
  useEffect(() => {
    const unsubMosques = subscribeCollection(COLLECTIONS.MOSQUES, (items) => {
      const sorted = [...items].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setMosques(sorted);
      saveToStorage(STORAGE_KEYS.MOSQUES, sorted);
    });
    const unsubReqs = subscribeCollection(COLLECTIONS.REQUIREMENTS, (items) => {
      const sorted = [...items].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setRequirements(sorted);
      saveToStorage(STORAGE_KEYS.REQUIREMENTS, sorted);
    });
    const unsubTab = subscribeRealtime((msg) => {
      if (msg.key === STORAGE_KEYS.MOSQUES) setMosques(loadFromStorage(STORAGE_KEYS.MOSQUES, []));
      if (msg.key === STORAGE_KEYS.REQUIREMENTS) setRequirements(loadFromStorage(STORAGE_KEYS.REQUIREMENTS, []));
    });
    return () => {
      unsubMosques();
      unsubReqs();
      unsubTab();
    };
  }, []);

  const persistMosques = (updater) => {
    setMosques((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveToStorage(STORAGE_KEYS.MOSQUES, next);
      broadcastChange(STORAGE_KEYS.MOSQUES);
      return next;
    });
  };

  const persistRequirements = (updater) => {
    setRequirements((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveToStorage(STORAGE_KEYS.REQUIREMENTS, next);
      broadcastChange(STORAGE_KEYS.REQUIREMENTS);
      return next;
    });
  };

  const registerMosque = useCallback((formData, ownerId = null) => {
    const newMosque = {
      id: generateId('mosque'),
      ownerId: ownerId || null,
      name: formData.mosqueName.trim(),
      registrationNumber: formData.registrationNumber?.trim() || `PK-${Date.now().toString().slice(-5)}`,
      city: formData.city,
      area: formData.area.trim(),
      address: formData.address.trim(),
      shortDescription: formData.description.trim().slice(0, 120) + (formData.description.trim().length > 120 ? '…' : ''),
      description: formData.description.trim(),
      coverImage: formData.coverPreview || IMAGES.heroMosque,
      profileImage: formData.profilePreview || formData.coverPreview || IMAGES.mosqueKarachi,
      status: 'Pending Verification',
      verified: false,
      presidentName: formData.presidentName.trim(),
      representativeName: formData.representativeName.trim(),
      contactNumber: formData.contactNumber.trim(),
      contactEmail: formData.contactEmail.trim(),
      capacity: Number(formData.capacity) || 500,
      establishedYear: Number(formData.establishedYear) || new Date().getFullYear(),
      createdAt: new Date().toISOString().slice(0, 10),
      certificateName: formData.certificateName || '',
      supportingDocName: formData.supportingDocName || '',
      bankAccount: {
        bankName: formData.bankName,
        accountTitle: formData.accountTitle.trim(),
        accountNumber: formData.accountNumber.trim(),
        branchName: formData.branchName?.trim() || '',
        accountHolderCnic: formData.accountHolderCnic?.trim() || '',
        registeredMobile: formData.accountHolderMobile.trim(),
      },
    };
    persistMosques((prev) => [newMosque, ...prev]);
    saveDocument(COLLECTIONS.MOSQUES, newMosque.id, newMosque);
    return newMosque;
  }, []);

  const updateMosque = useCallback((mosqueId, updates) => {
    persistMosques((prev) => prev.map((m) => (m.id === mosqueId ? { ...m, ...updates } : m)));
    patchDocument(COLLECTIONS.MOSQUES, mosqueId, updates);
  }, []);

  const updateMosqueStatus = useCallback((mosqueId, status) => {
    const updates = { status, verified: status === 'Verified' };
    persistMosques((prev) => prev.map((m) => (m.id === mosqueId ? { ...m, ...updates } : m)));
    patchDocument(COLLECTIONS.MOSQUES, mosqueId, updates);
  }, []);

  const deleteMosque = useCallback((mosqueId) => {
    const linkedReqs = requirements.filter((r) => r.mosqueId === mosqueId);
    persistMosques((prev) => prev.filter((m) => m.id !== mosqueId));
    persistRequirements((prev) => prev.filter((r) => r.mosqueId !== mosqueId));
    setSavedMosques((prev) => prev.filter((id) => id !== mosqueId));
    removeDocument(COLLECTIONS.MOSQUES, mosqueId);
    linkedReqs.forEach((r) => removeDocument(COLLECTIONS.REQUIREMENTS, r.id));
  }, [requirements]);

  const addRequirement = useCallback((data) => {
    const newReq = {
      id: generateId('req'),
      mosqueId: data.mosqueId,
      title: data.title.trim(),
      category: data.category,
      description: data.description.trim(),
      image: data.imagePreview || getCategoryImage(data.category),
      targetAmount: Number(data.targetAmount),
      collectedAmount: 0,
      createdAt: new Date().toISOString().slice(0, 10),
      status: data.status || 'Active',
    };
    persistRequirements((prev) => [newReq, ...prev]);
    saveDocument(COLLECTIONS.REQUIREMENTS, newReq.id, newReq);
    return newReq;
  }, []);

  const updateRequirement = useCallback((reqId, updates) => {
    persistRequirements((prev) => prev.map((r) => (r.id === reqId ? { ...r, ...updates } : r)));
    patchDocument(COLLECTIONS.REQUIREMENTS, reqId, updates);
  }, []);

  const deleteRequirement = useCallback((reqId) => {
    persistRequirements((prev) => prev.filter((r) => r.id !== reqId));
    setSavedRequirements((prev) => prev.filter((id) => id !== reqId));
    removeDocument(COLLECTIONS.REQUIREMENTS, reqId);
  }, []);

  const applyDonationToRequirement = useCallback((reqId, deltaAmount) => {
    const delta = Number(deltaAmount) || 0;
    const target = requirements.find((r) => r.id === reqId);
    if (target) {
      const nextCollected = Math.max(0, (Number(target.collectedAmount) || 0) + delta);
      const completed = nextCollected >= Number(target.targetAmount);
      const nextStatus = completed ? 'Completed' : target.status === 'Completed' ? 'Active' : target.status;
      patchDocument(COLLECTIONS.REQUIREMENTS, reqId, { collectedAmount: nextCollected, status: nextStatus });
    }
    persistRequirements((prev) => prev.map((r) => {
      if (r.id !== reqId) return r;
      const nextCollected = Math.max(0, (Number(r.collectedAmount) || 0) + delta);
      const completed = nextCollected >= Number(r.targetAmount);
      return { ...r, collectedAmount: nextCollected, status: completed ? 'Completed' : r.status === 'Completed' ? 'Active' : r.status };
    }));
  }, [requirements]);

  const toggleSaveMosque = useCallback((mosqueId) => {
    setSavedMosques((prev) => (prev.includes(mosqueId) ? prev.filter((id) => id !== mosqueId) : [...prev, mosqueId]));
  }, []);

  const toggleSaveRequirement = useCallback((reqId) => {
    setSavedRequirements((prev) => (prev.includes(reqId) ? prev.filter((id) => id !== reqId) : [...prev, reqId]));
  }, []);

  return (
    <MosqueContext.Provider
      value={{
        mosques,
        requirements,
        savedMosques,
        savedRequirements,
        registerMosque,
        updateMosque,
        updateMosqueStatus,
        deleteMosque,
        addRequirement,
        updateRequirement,
        deleteRequirement,
        applyDonationToRequirement,
        toggleSaveMosque,
        toggleSaveRequirement,
        getMosqueById: useCallback((id) => mosques.find((m) => m.id === id) || null, [mosques]),
        getRequirementById: useCallback((id) => requirements.find((r) => r.id === id) || null, [requirements]),
      }}
    >
      {children}
    </MosqueContext.Provider>
  );
}
