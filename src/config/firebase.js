import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Firebase configuration for MASJID CONNECT
const firebaseConfig = {
  apiKey: 'AIzaSyCo5expdf53_zq60XzGT40XfTK0sSwsJWI',
  authDomain: 'mosque-s-donation.firebaseapp.com',
  projectId: 'mosque-s-donation',
  storageBucket: 'mosque-s-donation.firebasestorage.app',
  messagingSenderId: '342850968331',
  appId: '1:342850968331:web:49424b4c1fba4f6501e00e',
  measurementId: 'G-GGEDBMWP0V',
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Safely initialize Analytics only in supported browser environments
export let analytics = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics errors (e.g., blocked by browser extension)
    });
}
