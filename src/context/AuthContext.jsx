import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { ADMIN_EMAILS, auth, db, googleProvider, isFirebaseConfigured } from '../config/firebase.js';

const AuthContext = createContext(null);
const LOCAL_USER_KEY = 'imstech_demo_user_v1';

function isAllowlistedAdmin(email) {
  return Boolean(email && ADMIN_EMAILS.includes(String(email).trim().toLowerCase()));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function ensureUserProfile(firebaseUser) {
    if (!firebaseUser || !db) return null;
    const userRef = doc(db, 'users', firebaseUser.uid);
    const defaultRole = isAllowlistedAdmin(firebaseUser.email) ? 'admin' : 'customer';

    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data();
        const resolvedRole = isAllowlistedAdmin(firebaseUser.email) ? 'admin' : data.role || 'customer';
        const existing = { id: snap.id, ...data, role: resolvedRole };
        setProfile(existing);
        return existing;
      }
      const newProfile = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || 'IMSTECH Customer',
        email: firebaseUser.email || '',
        phone: '',
        role: defaultRole,
        addresses: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      await setDoc(userRef, newProfile);
      const localProfile = { ...newProfile, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      setProfile(localProfile);
      return localProfile;
    } catch {
      try {
        const retrySnap = await getDoc(userRef);
        if (retrySnap.exists()) {
          const data = retrySnap.data();
          const resolvedRole = isAllowlistedAdmin(firebaseUser.email) ? 'admin' : data.role || 'customer';
          const existing = { id: retrySnap.id, ...data, role: resolvedRole };
          setProfile(existing);
          return existing;
        }
      } catch {
        // ignore retry error
      }
      const fallback = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || 'IMSTECH Customer',
        email: firebaseUser.email || '',
        phone: '',
        role: defaultRole,
        addresses: []
      };
      setProfile(fallback);
      return fallback;
    }
  }

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      try {
        const saved = localStorage.getItem(LOCAL_USER_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          setUser(parsed);
          setProfile(parsed);
        }
      } catch {
        // ignore storage parse error
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser && db) {
        await ensureUserProfile(firebaseUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  async function signUp({ name, phone, email, password }) {
    if (!isFirebaseConfigured || !auth) {
      const demo = {
        uid: `demo-${Date.now()}`,
        name: name?.trim() || 'IMSTECH Customer',
        email: email.trim(),
        phone: phone?.trim() || '',
        role: isAllowlistedAdmin(email) ? 'admin' : 'customer',
        addresses: [],
        createdAt: new Date().toISOString()
      };
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demo));
      setUser(demo);
      setProfile(demo);
      return demo;
    }

    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name?.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    const userRef = doc(db, 'users', cred.user.uid);
    const data = {
      uid: cred.user.uid,
      name: name?.trim() || 'IMSTECH Customer',
      email: cred.user.email || email.trim(),
      phone: phone?.trim() || '',
      role: isAllowlistedAdmin(email) ? 'admin' : 'customer',
      addresses: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    await setDoc(userRef, data, { merge: true });
    setProfile({ ...data, createdAt: new Date().toISOString() });
    return cred.user;
  }

  async function signIn({ email, password }) {
    if (!isFirebaseConfigured || !auth) {
      const demo = {
        uid: `demo-${Date.now()}`,
        name: isAllowlistedAdmin(email) ? 'IMSTECH Admin' : email.split('@')[0],
        email: email.trim(),
        phone: '+256 755 517 915',
        role: isAllowlistedAdmin(email) ? 'admin' : 'customer',
        addresses: [],
        createdAt: new Date().toISOString()
      };
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demo));
      setUser(demo);
      setProfile(demo);
      return demo;
    }

    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    await ensureUserProfile(cred.user);
    return cred.user;
  }

  async function signInWithGoogle() {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error('Google Sign-In requires Firebase credentials in .env');
    }
    const cred = await signInWithPopup(auth, googleProvider);
    await ensureUserProfile(cred.user);
    return cred.user;
  }

  async function resetPassword(email) {
    if (!isFirebaseConfigured || !auth) return;
    await sendPasswordResetEmail(auth, email.trim());
  }

  async function updateUserProfile(updates) {
    if (!user) return;
    if (!isFirebaseConfigured || !db) {
      const merged = { ...profile, ...updates, updatedAt: new Date().toISOString() };
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(merged));
      setUser(merged);
      setProfile(merged);
      return merged;
    }
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, { ...updates, updatedAt: serverTimestamp() });
    const merged = { ...profile, ...updates };
    setProfile(merged);
    return merged;
  }

  async function logOut() {
    if (!isFirebaseConfigured || !auth) {
      localStorage.removeItem(LOCAL_USER_KEY);
      setUser(null);
      setProfile(null);
      return;
    }
    await signOut(auth);
    setUser(null);
    setProfile(null);
  }

  const isAdmin = Boolean(
    user && (profile?.role === 'admin' || isAllowlistedAdmin(user?.email || profile?.email))
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        isFirebaseConfigured,
        signUp,
        signIn,
        signInWithGoogle,
        resetPassword,
        updateUserProfile,
        logOut
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
