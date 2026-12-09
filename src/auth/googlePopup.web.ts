import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../config/firebase';

export async function signInWithGooglePopup(): Promise<void> {
  await signInWithPopup(auth, new GoogleAuthProvider());
}
