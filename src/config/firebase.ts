import { getFirestore } from 'firebase/firestore';
import { auth } from './firebaseAuth';
import { app } from './firebaseApp';

const db = getFirestore(app);

export { auth, db };
