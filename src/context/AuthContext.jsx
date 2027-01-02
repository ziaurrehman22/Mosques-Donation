import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../config/firebase';
import { ADMIN_PASSKEY } from '../config/adminConfig';
import { ROLES, STORAGE_KEYS } from '../utils/constants';
import { generateId } from '../utils/currency';
import { loadFromStorage, removeFromStorage, saveToStorage } from '../utils/localStorage';
import { broadcastChange, subscribeRealtime } from '../services/realtime';
import {
  COLLECTIONS,
  patchDocument,
  removeDocument,
  saveDocument,
  subscribeCollection,
} from '../services/firestore';

export const AuthContext = createContext(null);

const DEFAULT_ADMIN = {
  id: 'admin-master',
  name: 'Admin',
  email: 'admin',
  role: ROLES.ADMIN,
  phone: '',
  city: '',
  bio: 'Administrator',
};

function getPasskeySignature(key) {
  const str = `mc::${String(key).trim()}::admin`;
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  return `sig_${Math.abs(hash)}`;
}

function getAuthErrorMessage(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase Authentication.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Console → Authentication → Settings.';
    default:
      return error?.message || 'Authentication failed. Please try again.';
  }
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => loadFromStorage(STORAGE_KEYS.USERS, []));
  const [currentUser, setCurrentUser] = useState(() => loadFromStorage(STORAGE_KEYS.CURRENT_USER, null));
  const [authLoading, setAuthLoading] = useState(true);
  const [adminUser, setAdminUser] = useState(() => {
    const saved = loadFromStorage(STORAGE_KEYS.ADMIN_SESSION, null);
    return saved && saved.sig === getPasskeySignature(ADMIN_PASSKEY) ? saved.user || DEFAULT_ADMIN : null;
  });

  const pendingProfileRef = useRef(null);

  useEffect(() => { saveToStorage(STORAGE_KEYS.USERS, users); }, [users]);
  useEffect(() => {
    if (currentUser) saveToStorage(STORAGE_KEYS.CURRENT_USER, currentUser);
    else removeFromStorage(STORAGE_KEYS.CURRENT_USER);
  }, [currentUser]);

  // Real-time Firestore users listener (keeps committee approval status synced live!)
  useEffect(() => {
    const unsubFirestore = subscribeCollection(COLLECTIONS.USERS, (items) => {
      const sorted = [...items].sort((a, b) => (b.joinedAt || '').localeCompare(a.joinedAt || ''));
      setUsers(sorted);
      saveToStorage(STORAGE_KEYS.USERS, sorted);
      // Keep active session synced when Admin approves/rejects/suspends a committee account live
      setCurrentUser((prev) => {
        if (!prev) return null;
        const fresh = sorted.find((u) => u.id === prev.id);
        return fresh ? { ...prev, ...fresh } : prev;
      });
    });
    const unsubTab = subscribeRealtime((msg) => {
      if (msg.key === STORAGE_KEYS.USERS) setUsers(loadFromStorage(STORAGE_KEYS.USERS, []));
    });
    return () => {
      unsubFirestore();
      unsubTab();
    };
  }, []);

  const syncUserProfile = useCallback(async (fbUser, overrides = null) => {
    const userRef = doc(db, COLLECTIONS.USERS, fbUser.uid);
    let existing = null;
    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) existing = { id: snap.id, ...snap.data() };
    } catch (err) {
      console.warn('Could not read Firestore user profile:', err?.message || err);
    }

    if (existing) {
      const merged = {
        ...existing,
        accountStatus: existing.accountStatus || (existing.role === ROLES.COMMITTEE ? 'Active' : 'Active'),
        photoURL: existing.photoURL || fbUser.photoURL || '',
      };
      if (!existing.photoURL && fbUser.photoURL) {
        patchDocument(COLLECTIONS.USERS, fbUser.uid, { photoURL: fbUser.photoURL });
      }
      return merged;
    }

    const base = overrides || (pendingProfileRef.current?.uid === fbUser.uid ? pendingProfileRef.current.data : null);
    const chosenRole = base?.role === ROLES.COMMITTEE ? ROLES.COMMITTEE : ROLES.DONOR;
    // Donors get instant access; Mosque Committee accounts require Admin approval
    const accountStatus = chosenRole === ROLES.COMMITTEE ? 'Pending Approval' : 'Active';

    const profile = {
      id: fbUser.uid,
      name: base?.name || fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
      email: (fbUser.email || base?.email || '').toLowerCase(),
      role: chosenRole,
      accountStatus,
      mosqueId: base?.mosqueId || null,
      phone: base?.phone || '',
      city: base?.city || '',
      photoURL: fbUser.photoURL || '',
      provider: base?.provider || fbUser.providerData?.[0]?.providerId || 'password',
      joinedAt: new Date().toISOString().slice(0, 10),
      bio: base?.bio || '',
    };

    await saveDocument(COLLECTIONS.USERS, fbUser.uid, profile);

    if (chosenRole === ROLES.COMMITTEE) {
      const notif = {
        id: generateId('notif'),
        role: 'admin',
        title: 'New Mosque Committee account',
        message: `${profile.name} (${profile.email}) requested a Mosque Committee account and is awaiting approval.`,
        date: new Date().toISOString(),
        read: false,
      };
      saveDocument(COLLECTIONS.NOTIFICATIONS, notif.id, notif);
    }

    setUsers((prev) => {
      const exists = prev.some((u) => u.id === profile.id);
      const next = exists ? prev.map((u) => (u.id === profile.id ? profile : u)) : [profile, ...prev];
      saveToStorage(STORAGE_KEYS.USERS, next);
      broadcastChange(STORAGE_KEYS.USERS);
      return next;
    });
    return profile;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        setAuthLoading(false);
        return;
      }
      const profile = await syncUserProfile(fbUser);
      setCurrentUser(profile);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, [syncUserProfile]);

  useEffect(() => {
    const saved = loadFromStorage(STORAGE_KEYS.ADMIN_SESSION, null);
    if (saved && saved.sig !== getPasskeySignature(ADMIN_PASSKEY)) {
      removeFromStorage(STORAGE_KEYS.ADMIN_SESSION);
      setAdminUser(null);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const normalized = String(email || '').trim().toLowerCase();
      const cred = await signInWithEmailAndPassword(auth, normalized, password);
      const profile = await syncUserProfile(cred.user);
      setCurrentUser(profile);
      return { success: true, user: profile };
    } catch (error) {
      return { success: false, error: getAuthErrorMessage(error) };
    }
  }, [syncUserProfile]);

  const signInWithGoogle = useCallback(async (preferredRole = ROLES.DONOR) => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const role = preferredRole === ROLES.COMMITTEE ? ROLES.COMMITTEE : ROLES.DONOR;
      const profile = await syncUserProfile(cred.user, {
        name: cred.user.displayName || cred.user.email?.split('@')[0] || 'User',
        email: cred.user.email,
        role,
        provider: 'google.com',
      });
      setCurrentUser(profile);
      return { success: true, user: profile };
    } catch (error) {
      return { success: false, error: getAuthErrorMessage(error) };
    }
  }, [syncUserProfile]);

  const registerUser = useCallback(async (userData) => {
    try {
      const normalized = String(userData.email || '').trim().toLowerCase();
      const role = userData.role === ROLES.COMMITTEE ? ROLES.COMMITTEE : ROLES.DONOR;
      const draft = {
        name: userData.name.trim(),
        email: normalized,
        role,
        mosqueId: userData.mosqueId || null,
        phone: userData.phone || '',
        city: userData.city || '',
        provider: 'password',
        bio: userData.bio || '',
      };

      const cred = await createUserWithEmailAndPassword(auth, normalized, userData.password);
      pendingProfileRef.current = { uid: cred.user.uid, data: draft };

      if (draft.name) {
        updateFirebaseProfile(cred.user, { displayName: draft.name }).catch(() => {});
      }

      const profile = await syncUserProfile(cred.user, draft);
      pendingProfileRef.current = null;
      setCurrentUser(profile);
      return { success: true, user: profile };
    } catch (error) {
      pendingProfileRef.current = null;
      return { success: false, error: getAuthErrorMessage(error) };
    }
  }, [syncUserProfile]);

  const updateUserStatus = useCallback((userId, accountStatus, reason = '') => {
    const updates = { accountStatus, statusReason: reason || '' };
    setUsers((prev) => {
      const next = prev.map((u) => (u.id === userId ? { ...u, ...updates } : u));
      saveToStorage(STORAGE_KEYS.USERS, next);
      broadcastChange(STORAGE_KEYS.USERS);
      return next;
    });
    patchDocument(COLLECTIONS.USERS, userId, updates);
    const notif = {
      id: generateId('notif'),
      role: 'committee',
      userId,
      title: `Account ${accountStatus}`,
      message: reason
        ? `Your account status is now ${accountStatus}. Note: ${reason}`
        : `Your Mosque Committee account status is now ${accountStatus}.`,
      date: new Date().toISOString(),
      read: false,
    };
    saveDocument(COLLECTIONS.NOTIFICATIONS, notif.id, notif);
    const audit = {
      id: generateId('audit'),
      adminId: 'admin-master',
      action: `USER_STATUS_${accountStatus.toUpperCase().replace(/\s+/g, '_')}`,
      target: userId,
      details: reason || `Updated account status to ${accountStatus}`,
      timestamp: new Date().toISOString(),
    };
    saveDocument(COLLECTIONS.AUDIT_LOGS, audit.id, audit);
  }, []);

  const resetPassword = useCallback(async (email) => {
    try {
      await sendPasswordResetEmail(auth, String(email || '').trim().toLowerCase());
      return { success: true };
    } catch (error) {
      return { success: false, error: getAuthErrorMessage(error) };
    }
  }, []);

  const deleteUser = useCallback((userId) => {
    setUsers((prev) => {
      const next = prev.filter((u) => u.id !== userId);
      saveToStorage(STORAGE_KEYS.USERS, next);
      broadcastChange(STORAGE_KEYS.USERS);
      return next;
    });
    removeDocument(COLLECTIONS.USERS, userId);
  }, []);

  const updateProfile = useCallback((updates) => {
    if (!currentUser) return { success: false };
    setUsers((prev) => {
      const next = prev.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u));
      saveToStorage(STORAGE_KEYS.USERS, next);
      broadcastChange(STORAGE_KEYS.USERS);
      return next;
    });
    patchDocument(COLLECTIONS.USERS, currentUser.id, updates);
    if (auth.currentUser && updates.name) {
      updateFirebaseProfile(auth.currentUser, { displayName: updates.name }).catch(() => {});
    }
    setCurrentUser((prev) => ({ ...prev, ...updates }));
    return { success: true };
  }, [currentUser]);

  const logout = useCallback(async () => {
    try { await signOut(auth); } catch (err) { console.warn('Sign out warning:', err?.message || err); }
    setCurrentUser(null);
  }, []);

  const loginAdminWithPasskey = useCallback((enteredPasskey) => {
    if (String(enteredPasskey || '').trim() !== String(ADMIN_PASSKEY).trim()) {
      return { success: false, error: 'Incorrect passkey. Please try again.' };
    }
    saveToStorage(STORAGE_KEYS.ADMIN_SESSION, { sig: getPasskeySignature(ADMIN_PASSKEY), user: DEFAULT_ADMIN });
    setAdminUser(DEFAULT_ADMIN);
    return { success: true, user: DEFAULT_ADMIN };
  }, []);

  const updateAdminProfile = useCallback((updates) => {
    setAdminUser((prev) => {
      const next = { ...(prev || DEFAULT_ADMIN), ...updates };
      saveToStorage(STORAGE_KEYS.ADMIN_SESSION, { sig: getPasskeySignature(ADMIN_PASSKEY), user: next });
      return next;
    });
    return { success: true };
  }, []);

  const logoutAdmin = useCallback(() => {
    removeFromStorage(STORAGE_KEYS.ADMIN_SESSION);
    setAdminUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        users,
        donors: users.filter((u) => u.role === ROLES.DONOR),
        committees: users.filter((u) => u.role === ROLES.COMMITTEE),
        pendingCommitteesCount: users.filter((u) => u.role === ROLES.COMMITTEE && u.accountStatus === 'Pending Approval').length,
        currentUser,
        authLoading,
        isAuthenticated: Boolean(currentUser),
        login,
        signInWithGoogle,
        logout,
        registerUser,
        resetPassword,
        updateUserStatus,
        deleteUser,
        updateProfile,
        adminUser,
        isAdminUnlocked: Boolean(adminUser),
        loginAdminWithPasskey,
        updateAdminProfile,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
