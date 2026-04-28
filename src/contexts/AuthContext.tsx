import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  User, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export type UserRole = 'admin' | 'field_worker' | 'volunteer' | 'organizer';

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  verified?: boolean;
  isNew?: boolean;
  photoURL?: string;
  createdAt?: any;
  organizerData?: {
    orgName: string;
    regNumber: string;
    officialEmail: string;
    address: string;
    website?: string;
    docUrl?: string;
  };
  volunteerData?: {
    skills: string[];
    location: string;
    availability: string;
    idProofData?: string;
  };
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string, role: UserRole, extraData?: any) => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const profileRef = doc(db, 'users', user.uid);
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
          setProfile(profileSnap.data() as UserProfile);
        } else {
          // New user (likely Google)
          const newProfile: UserProfile = {
            userId: user.uid,
            name: user.displayName || '',
            email: user.email || '',
            role: 'volunteer', // Default, will be asked to change if isNew
            isNew: true,
            verified: false,
            photoURL: user.photoURL || undefined,
            createdAt: serverTimestamp(),
          };
          await setDoc(profileRef, newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const signInWithEmail = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signUpWithEmail = async (email: string, pass: string, name: string, role: UserRole, extraData?: any) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const newUser = userCredential.user;
    
    await updateProfile(newUser, { displayName: name });

    const newProfile: UserProfile = {
      userId: newUser.uid,
      name,
      email,
      role,
      verified: false,
      isNew: false, // Form allows filling all initial data
      ...extraData,
      createdAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', newUser.uid), newProfile);
    setProfile(newProfile);
  };

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    const profileRef = doc(db, 'users', user.uid);
    await setDoc(profileRef, { ...data, updatedAt: serverTimestamp() }, { merge: true });
    setProfile(prev => prev ? { ...prev, ...data } : null);
  };

  const sendPasswordReset = async (email: string) => {
    await (await import('firebase/auth')).sendPasswordResetEmail(auth, email);
  };

  const logOut = () => signOut(auth);

  const value = {
    user,
    profile,
    loading,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    updateUserProfile,
    sendPasswordReset,
    logOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
