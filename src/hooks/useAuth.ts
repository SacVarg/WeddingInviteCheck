import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInAnonymously, type User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../services/firebase';
interface AuthState { user: User | null; ready: boolean; error: string | null; }
export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ user: null, ready: false, error: null });
  useEffect(() => {
    const firebaseAuth = auth;
    if (!isFirebaseConfigured || !firebaseAuth) {
      setState({ user: null, ready: true, error: null }); return;
    }
    let active = true; let signingIn = false;
    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      if (!active) return;
      if (user) setState({ user, ready: true, error: null });
      else if (!signingIn) {
        signingIn = true;
        void signInAnonymously(firebaseAuth).catch((error: unknown) => {
          if (!active) return;
          setState({ user: null, ready: true, error: error instanceof Error ? error.message : 'Anonymous sign-in failed.' });
        });
      }
    }, (error) => {
      if (active) setState({ user: null, ready: true, error: error.message });
    });
    return () => { active = false; unsubscribe(); };
  }, []);
  return state;
}