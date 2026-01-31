import { useState, useEffect, useCallback } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  query,
  collection,
  where,
  getDocs,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { getSocket, emitUserJoin, disconnectSocket } from '@/lib/socket';

export interface UserProfile {
  uid: string;
  email: string;
  username: string;
  online: boolean;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
}

interface AuthActions {
  signup: (email: string, username: string, password: string) => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export function useAuth(): AuthState & AuthActions {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Updates the user's online/offline status in Firestore This is used during login, logout, and page unload
  const updateOnlineStatus = useCallback(async (uid: string, online: boolean) => {
    try {
      const userRef = doc(db, 'users', uid);
      await updateDoc(userRef, { online });
    } catch (err) {
      console.error('Failed to update online status:', err);
    }
  }, []);

  // Fetches the user's profile document from Firestore  Called after auth state changes or page refresh
  const fetchProfile = useCallback(async (uid: string): Promise<UserProfile | null> => {
    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        return userSnap.data() as UserProfile;
      }

      return null;
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      return null;
    }
  }, []);


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userProfile = await fetchProfile(firebaseUser.uid);

        if (userProfile) {
          await updateOnlineStatus(firebaseUser.uid, true);
          setProfile({ ...userProfile, online: true });

          // Start socket connection and inform backend
          getSocket();
          emitUserJoin(userProfile.username);
        }

        setUser(firebaseUser);
      } else {
        // User fully signed out here code
        setUser(null);
        setProfile(null);
        disconnectSocket();
      }

      setLoading(false);
    });

    // Best-effort cleanup when the browser tab is closed 
    const handleBeforeUnload = () => {
      if (user?.uid) {
        updateOnlineStatus(user.uid, false);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      unsubscribe();
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [fetchProfile, updateOnlineStatus, user?.uid]);

  // Creates a new account and user profile Also checks username uniqueness before signup
  const signup = useCallback(async (email: string, username: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      const usersRef = collection(db, 'users');
      const usernameQuery = query(usersRef, where('username', '==', username));
      const existingUsers = await getDocs(usernameQuery);

      if (!existingUsers.empty) {
        throw new Error('Username already taken');
      }

      const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password);

      const userProfile: UserProfile = {
        uid: newUser.uid,
        email,
        username,
        online: true,
      };

      await setDoc(doc(db, 'users', newUser.uid), userProfile);
      setProfile(userProfile);

      // Open socket connection immediately after signup
      getSocket();
      emitUserJoin(username);
    } catch (err: any) {
      const message =
        err.code === 'auth/email-already-in-use'
          ? 'Email already in use'
          : err.message || 'Signup failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Logs in using username instead of email
  const login = useCallback(async (username: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      const usersRef = collection(db, 'users');
      const usernameQuery = query(usersRef, where('username', '==', username));
      const userDocs = await getDocs(usernameQuery);

      if (userDocs.empty) {
        throw new Error('User not found');
      }

      const userData = userDocs.docs[0].data() as UserProfile;

      await signInWithEmailAndPassword(auth, userData.email, password);

      await updateOnlineStatus(userData.uid, true);
      setProfile({ ...userData, online: true });

      // Connect socket afte login or singup
      getSocket();
      emitUserJoin(username);
    } catch (err: any) {
      const message =
        err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential'
          ? 'Invalid password'
          : err.message || 'Login failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [updateOnlineStatus]);

  // Logs the user out and marks them offline and close connection
  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      if (user?.uid) {
        await updateOnlineStatus(user.uid, false);
      }

      disconnectSocket();
      await signOut(auth);

      setProfile(null);
    } catch (err: any) {
      setError(err.message || 'Logout failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user?.uid, updateOnlineStatus]);

  // Clears error state manually 
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    profile,
    loading,
    error,
    signup,
    login,
    logout,
    clearError,
  };
}
