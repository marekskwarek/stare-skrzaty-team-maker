import { initializeApp } from 'firebase/app';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

/**
 * Konfiguracja aplikacji webowej Firebase dla projektu "Stare skrzaty team maker".
 * Klucze klienta Firebase Web SDK są publiczne i zabezpieczane przez reguły Firestore.
 */
const firebaseConfig = {
  apiKey: 'AIzaSyAkBD5fbBK1AGtX5ud-xV-L6kpm-WuF_gY',
  authDomain: 'stare-skrzaty-team-mp.firebaseapp.com',
  projectId: 'stare-skrzaty-team-mp',
  storageBucket: 'stare-skrzaty-team-mp.firebasestorage.app',
  messagingSenderId: '738067338868',
  appId: '1:738067338868:web:ef1be0f6506ad676bea321',
};

export const app = initializeApp(firebaseConfig);

/**
 * Instancja Cloud Firestore z trwałą pamięcią podręczną w przeglądarce (obsługa wielu kart)
 * oraz automatycznym ignorowaniem opcjonalnych pól o wartości undefined.
 */
export const db = initializeFirestore(app, {
  ignoreUndefinedProperties: true,
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
