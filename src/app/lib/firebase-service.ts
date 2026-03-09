// Firebase Firestore Service
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { User } from '../contexts/AuthContext';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FirebaseUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface RepositoryItem {
  id: string;
  title: string;
  type: 'template' | 'lesson' | 'checklist';
  category: string;
  tags: string[];
  description: string;
  content: any;
  authorId: string;
  authorName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  views: number;
}

export interface Bookmark {
  id: string;
  userId: string;
  itemId: string;
  createdAt: Timestamp;
}

// ─── User Operations ──────────────────────────────────────────────────────────

/**
 * Create a new user profile in Firestore
 */
export async function createUserProfile(
  userId: string,
  email: string,
  name: string,
  role: 'admin' | 'user' = 'user'
): Promise<void> {
  if (!db) throw new Error('Firebase not initialized');

  const userRef = doc(db, 'user', userId);
  await setDoc(userRef, {
    email,
    name,
    role,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Get user profile from Firestore
 */
export async function getUserProfile(userId: string): Promise<User> {
  if (!db) throw new Error('Firebase not initialized');

  const userRef = doc(db, 'user', userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    throw new Error('User profile not found');
  }

  const data = userSnap.data() as FirebaseUser;
  return {
    id: userSnap.id,
    email: data.email,
    name: data.name,
    role: data.role,
  };
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<Pick<FirebaseUser, 'name' | 'role'>>
): Promise<void> {
  if (!db) throw new Error('Firebase not initialized');

  const userRef = doc(db, 'user', userId);
  await updateDoc(userRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

// ─── Repository Items Operations ──────────────────────────────────────────────

/**
 * Create a new repository item
 */
export async function createRepositoryItem(
  item: Omit<RepositoryItem, 'id' | 'createdAt' | 'updatedAt' | 'views'>
): Promise<string> {
  if (!db) throw new Error('Firebase not initialized');

  const itemsRef = collection(db, 'repository_items');
  const newItemRef = doc(itemsRef);

  await setDoc(newItemRef, {
    ...item,
    views: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return newItemRef.id;
}

/**
 * Get all repository items
 */
export async function getRepositoryItems(): Promise<RepositoryItem[]> {
  if (!db) throw new Error('Firebase not initialized');

  const itemsRef = collection(db, 'repository_items');
  const q = query(itemsRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  } as RepositoryItem));
}

/**
 * Get repository item by ID
 */
export async function getRepositoryItem(itemId: string): Promise<RepositoryItem> {
  if (!db) throw new Error('Firebase not initialized');

  const itemRef = doc(db, 'repository_items', itemId);
  const itemSnap = await getDoc(itemRef);

  if (!itemSnap.exists()) {
    throw new Error('Item not found');
  }

  return {
    id: itemSnap.id,
    ...itemSnap.data(),
  } as RepositoryItem;
}

/**
 * Update repository item
 */
export async function updateRepositoryItem(
  itemId: string,
  updates: Partial<Omit<RepositoryItem, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  if (!db) throw new Error('Firebase not initialized');

  const itemRef = doc(db, 'repository_items', itemId);
  await updateDoc(itemRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Delete repository item
 */
export async function deleteRepositoryItem(itemId: string): Promise<void> {
  if (!db) throw new Error('Firebase not initialized');

  const itemRef = doc(db, 'repository_items', itemId);
  await deleteDoc(itemRef);
}

/**
 * Increment item views
 */
export async function incrementItemViews(itemId: string): Promise<void> {
  if (!db) throw new Error('Firebase not initialized');

  const itemRef = doc(db, 'repository_items', itemId);
  const itemSnap = await getDoc(itemRef);

  if (itemSnap.exists()) {
    const currentViews = itemSnap.data().views || 0;
    await updateDoc(itemRef, {
      views: currentViews + 1,
    });
  }
}

// ─── Bookmarks Operations ─────────────────────────────────────────────────────

/**
 * Add bookmark
 */
export async function addBookmark(userId: string, itemId: string): Promise<string> {
  if (!db) throw new Error('Firebase not initialized');

  const bookmarksRef = collection(db, 'bookmarks');
  const newBookmarkRef = doc(bookmarksRef);

  await setDoc(newBookmarkRef, {
    userId,
    itemId,
    createdAt: serverTimestamp(),
  });

  return newBookmarkRef.id;
}

/**
 * Remove bookmark
 */
export async function removeBookmark(bookmarkId: string): Promise<void> {
  if (!db) throw new Error('Firebase not initialized');

  const bookmarkRef = doc(db, 'bookmarks', bookmarkId);
  await deleteDoc(bookmarkRef);
}

/**
 * Get user bookmarks
 */
export async function getUserBookmarks(userId: string): Promise<Bookmark[]> {
  if (!db) throw new Error('Firebase not initialized');

  const bookmarksRef = collection(db, 'bookmarks');
  const q = query(bookmarksRef, where('userId', '==', userId));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  } as Bookmark));
}

/**
 * Check if item is bookmarked by user
 */
export async function isItemBookmarked(userId: string, itemId: string): Promise<boolean> {
  if (!db) throw new Error('Firebase not initialized');

  const bookmarksRef = collection(db, 'bookmarks');
  const q = query(
    bookmarksRef,
    where('userId', '==', userId),
    where('itemId', '==', itemId)
  );
  const querySnapshot = await getDocs(q);

  return !querySnapshot.empty;
}
