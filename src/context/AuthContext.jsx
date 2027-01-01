import { createContext, useCallback, useEffect, useState } from 'react';
import { ADMIN_PASSKEY } from '../config/adminConfig';
import { DUMMY_USERS } from '../data/initialData';
import { ROLES, STORAGE_KEYS } from '../utils/constants';
import { generateId } from '../utils/currency';
import { loadFromStorage, removeFromStorage, saveToStorage } from '../utils/localStorage';
import { broadcastChange, subscribeRealtime } from '../services/realtime';

export const AuthContext = createContext(null);

const DEFAULT_ADMIN = { id: 'admin-master', name: 'Admin', email: 'admin', role: ROLES.ADMIN, phone: '', city: '', bio: 'Administrator' };

function getPasskeySignature(key) {
  const str = `mc::${String(key).trim()}::admin`;
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  return `sig_${Math.abs(hash)}`;
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => loadFromStorage(STORAGE_KEYS.USERS, DUMMY_USERS));
  const [currentUser, setCurrentUser] = useState(() => loadFromStorage(STORAGE_KEYS.CURRENT_USER, null));
  const [adminUser, setAdminUser] = useState(() => {
    const saved = loadFromStorage(STORAGE_KEYS.ADMIN_SESSION, null);
    return saved && saved.sig === getPasskeySignature(ADMIN_PASSKEY) ? saved.user || DEFAULT_ADMIN : null;
  });

  useEffect(() => { saveToStorage(STORAGE_KEYS.USERS, users); }, [users]);
  useEffect(() => {
    if (currentUser) saveToStorage(STORAGE_KEYS.CURRENT_USER, currentUser);
    else removeFromStorage(STORAGE_KEYS.CURRENT_USER);
  }, [currentUser]);

  useEffect(() => subscribeRealtime((msg) => {
    if (msg.key === STORAGE_KEYS.USERS) setUsers(loadFromStorage(STORAGE_KEYS.USERS, []));
  }), []);

  useEffect(() => {
    const saved = loadFromStorage(STORAGE_KEYS.ADMIN_SESSION, null);
    if (saved && saved.sig !== getPasskeySignature(ADMIN_PASSKEY)) {
      removeFromStorage(STORAGE_KEYS.ADMIN_SESSION);
      setAdminUser(null);
    }
  }, []);

  const login = useCallback((email, password) => {
    const normalized = String(email || '').trim().toLowerCase();
    const matched = users.find((u) => u.email.toLowerCase() === normalized && u.password === password);
    if (!matched) return { success: false, error: 'Invalid email or password.' };
    const { password: _pw, ...safeUser } = matched;
    setCurrentUser(safeUser);
    return { success: true, user: safeUser };
  }, [users]);

  const registerUser = useCallback((userData) => {
    const normalized = String(userData.email || '').trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalized)) {
      return { success: false, error: 'An account with this email already exists.' };
    }
    const newUser = {
      id: generateId('user'),
      name: userData.name.trim(),
      email: normalized,
      password: userData.password,
      role: userData.role || ROLES.DONOR,
      mosqueId: userData.mosqueId || null,
      phone: userData.phone || '',
      city: userData.city || '',
      joinedAt: new Date().toISOString().slice(0, 10),
      bio: userData.bio || '',
    };
    setUsers((prev) => {
      const next = [...prev, newUser];
      saveToStorage(STORAGE_KEYS.USERS, next);
      broadcastChange(STORAGE_KEYS.USERS);
      return next;
    });
    return { success: true, user: newUser };
  }, [users]);

  const deleteUser = useCallback((userId) => {
    setUsers((prev) => {
      const next = prev.filter((u) => u.id !== userId);
      saveToStorage(STORAGE_KEYS.USERS, next);
      broadcastChange(STORAGE_KEYS.USERS);
      return next;
    });
  }, []);

  const updateProfile = useCallback((updates) => {
    if (!currentUser) return { success: false };
    setUsers((prev) => {
      const next = prev.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u));
      saveToStorage(STORAGE_KEYS.USERS, next);
      broadcastChange(STORAGE_KEYS.USERS);
      return next;
    });
    setCurrentUser((prev) => ({ ...prev, ...updates }));
    return { success: true };
  }, [currentUser]);

  const logout = useCallback(() => setCurrentUser(null), []);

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
        currentUser,
        isAuthenticated: Boolean(currentUser),
        login,
        logout,
        registerUser,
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
