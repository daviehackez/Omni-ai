import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, User, signInWithPopup } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleAuthProvider = new GoogleAuthProvider();

// Workspace scopes requested
googleAuthProvider.addScope('https://www.googleapis.com/auth/gmail.modify');
googleAuthProvider.addScope('https://www.googleapis.com/auth/calendar');
googleAuthProvider.addScope('https://www.googleapis.com/auth/drive');
googleAuthProvider.addScope('https://www.googleapis.com/auth/spreadsheets');
googleAuthProvider.addScope('https://www.googleapis.com/auth/documents');
googleAuthProvider.addScope('https://www.googleapis.com/auth/presentations');
googleAuthProvider.addScope('https://www.googleapis.com/auth/tasks');
googleAuthProvider.addScope('https://www.googleapis.com/auth/contacts');
googleAuthProvider.addScope('https://www.googleapis.com/auth/youtube.force-ssl');

let isSigningIn = false;
let cachedAccessToken: string | null = localStorage.getItem('demo_token') || localStorage.getItem('id_token') || null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  // Check for demo user session
  const storedUser = localStorage.getItem('demo_user');
  if (storedUser && cachedAccessToken) {
    if (onAuthSuccess) {
      setTimeout(() => {
        onAuthSuccess(JSON.parse(storedUser) as User, cachedAccessToken!);
      }, 50);
    }
  }

  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      if (!storedUser) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; idToken: string; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleAuthProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth');
    }

    const idToken = await result.user.getIdToken();
    cachedAccessToken = idToken; // We use the ID token for backend auth verification
    localStorage.removeItem('demo_user');
    localStorage.removeItem('demo_token');
    localStorage.setItem('id_token', idToken);
    return { user: result.user, idToken, accessToken: credential.accessToken };
  } catch (error: any) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const demoSignIn = async (): Promise<{ user: User; accessToken: string }> => {
  const mockUser = {
    uid: 'demo-user-id',
    email: 'demo@omniai.hub',
    displayName: 'Demo Administrator',
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
  } as any;
  cachedAccessToken = 'demo-access-token-xyz-123';
  localStorage.setItem('demo_user', JSON.stringify(mockUser));
  localStorage.setItem('demo_token', cachedAccessToken);
  return { user: mockUser, accessToken: cachedAccessToken };
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
  localStorage.removeItem('demo_user');
  localStorage.removeItem('demo_token');
};

