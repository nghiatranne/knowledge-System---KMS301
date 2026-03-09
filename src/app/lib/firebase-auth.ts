// Firebase Authentication Service
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updatePassword as firebaseUpdatePassword,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth } from './firebase';
import { createUserProfile, getUserProfile } from './firebase-service';
import type { User } from '../contexts/AuthContext';

/**
 * Sign up a new user with email and password
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  name: string
): Promise<User> {
  if (!auth) throw new Error('Firebase not initialized');

  // Create auth user
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const firebaseUser = userCredential.user;

  // Create user profile in Firestore
  await createUserProfile(firebaseUser.uid, email, name, 'user');

  return {
    id: firebaseUser.uid,
    email: email,
    name: name,
    role: 'user',
  };
}

/**
 * Sign in with email and password
 */
export async function signInWithEmail(
  email: string,
  password: string
): Promise<User> {
  if (!auth) throw new Error('Firebase not initialized');

  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const firebaseUser = userCredential.user;

  // Get user profile from Firestore
  const profile = await getUserProfile(firebaseUser.uid);

  return profile;
}

/**
 * Sign out current user
 */
export async function signOutUser(): Promise<void> {
  if (!auth) throw new Error('Firebase not initialized');
  await signOut(auth);
}

/**
 * Send password reset email
 */
export async function sendPasswordReset(email: string): Promise<void> {
  if (!auth) throw new Error('Firebase not initialized');
  await sendPasswordResetEmail(auth, email);
}

/**
 * Update user password
 */
export async function updateUserPassword(newPassword: string): Promise<void> {
  if (!auth) throw new Error('Firebase not initialized');
  
  const user = auth.currentUser;
  if (!user) throw new Error('No user logged in');

  await firebaseUpdatePassword(user, newPassword);
}

/**
 * Get current Firebase user
 */
export function getCurrentUser(): FirebaseUser | null {
  if (!auth) return null;
  return auth.currentUser;
}
