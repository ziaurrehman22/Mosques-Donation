import { createContext, useCallback, useEffect, useState } from 'react';
import { getCategoryImage, IMAGES } from '../assets/images';
import { DUMMY_MOSQUES, DUMMY_REQUIREMENTS } from '../data/initialData';
import { STORAGE_KEYS } from '../utils/constants';
import { generateId } from '../utils/currency';
import { loadFromStorage, saveToStorage } from '../utils/localStorage';
import { broadcastChange, subscribeRealtime } from '../services/realtime';

export const MosqueContext = createContext(null);

export function MosqueProvider({ children }) {
  const [mosques, setMosques] = useState(() => loadFromStorage(STORAGE_KEYS.MOSQUES, DUMMY_MOSQUES));
  const [requirements, setRequirements] = useState(() => loadFromStorage(STORAGE_KEYS.REQUIREMENTS, DUMMY_REQUIREMENTS));
  const [savedMosques, setSavedMosques] = useState(() => loadFromStorage(STORAGE_KEYS.SAVED_MOSQUES, []));
  const [savedRequirements, setSavedRequirements] = useState(() => loadFromStorage(STORAGE_KEYS.SAVED_REQUIREMENTS, []));

  useEffect(() => { saveToStorage(STORAGE_KEYS.SAVED_MOSQUES, savedMosques); }, [savedMosques]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.SAVED_REQUIREMENTS, savedRequirements); }, [savedRequirements]);

  useEffect(() => subscribeRealtime((msg) => {
    if (msg.key === STORAGE_KEYS.MOSQUES) setMosques(loadFromStorage(STORAGE_KEYS.MOSQUES, []));
    if (msg.key === STORAGE_KEYS.REQUIREMENTS) setRequirements(loadFromStorage(STORAGE_KEYS.REQUIREMENTS, []));
  }), []);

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

  const registerMosque = useCallback((formData) => {
    const newMosque = {
      id: generateId('mosque'),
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
    return newMosque;
  }, []);

  const updateMosque = useCallback((mosqueId, updates) => {
    persistMosques((prev) => prev.map((m) => (m.id === mosqueId ? { ...m, ...updates } : m)));
  }, []);

  const updateMosqueStatus = useCallback((mosqueId, status) => {
    persistMosques((prev) => prev.map((m) => (m.id === mosqueId ? { ...m, status, verified: status === 'Verified' } : m)));
  }, []);

  const deleteMosque = useCallback((mosqueId) => {
    persistMosques((prev) => prev.filter((m) => m.id !== mosqueId));
    persistRequirements((prev) => prev.filter((r) => r.mosqueId !== mosqueId));
    setSavedMosques((prev) => prev.filter((id) => id !== mosqueId));
  }, []);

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
    return newReq;
  }, []);

  const updateRequirement = useCallback((reqId, updates) => {
    persistRequirements((prev) => prev.map((r) => (r.id === reqId ? { ...r, ...updates } : r)));
  }, []);

  const deleteRequirement = useCallback((reqId) => {
    persistRequirements((prev) => prev.filter((r) => r.id !== reqId));
    setSavedRequirements((prev) => prev.filter((id) => id !== reqId));
  }, []);

  const applyDonationToRequirement = useCallback((reqId, deltaAmount) => {
    const delta = Number(deltaAmount) || 0;
    persistRequirements((prev) => prev.map((r) => {
      if (r.id !== reqId) return r;
      const nextCollected = Math.max(0, (Number(r.collectedAmount) || 0) + delta);
      const completed = nextCollected >= Number(r.targetAmount);
      return { ...r, collectedAmount: nextCollected, status: completed ? 'Completed' : r.status === 'Completed' ? 'Active' : r.status };
    }));
  }, []);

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
