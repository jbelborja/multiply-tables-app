import { getApp, getApps, initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: 'AIzaSyD7su_RoIbAjYZYRR2esR4_DT_7SlgLHdw',
  authDomain: 'multitable-hero.firebaseapp.com',
  projectId: 'multitable-hero',
  storageBucket: 'multitable-hero.firebasestorage.app',
  messagingSenderId: '215785578868',
  appId: '1:215785578868:web:39a3d7d286f2750d5d0c21',
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
