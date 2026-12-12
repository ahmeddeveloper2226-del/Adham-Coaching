import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

// The Firebase web config is public by design. Access is enforced by the
// Firestore security rules (firestore.rules), not by hiding these values.
const firebaseConfig = {
  apiKey: 'AIzaSyC5XcCXNSmPJ4Z6kwewqUmiRyhBUg676i8',
  authDomain: 'adham-coaching.firebaseapp.com',
  projectId: 'adham-coaching',
  storageBucket: 'adham-coaching.firebasestorage.app',
  messagingSenderId: '1031325731446',
  appId: '1:1031325731446:web:730b13389157f7d152ad57',
  measurementId: 'G-8ZF70S89Y6',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

isSupported()
  .then((ok) => {
    if (ok) getAnalytics(app);
  })
  .catch(() => {});
