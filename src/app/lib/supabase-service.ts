import { supabase } from './supabase';
import type { RepositoryItem } from '../types';

// ─── Repository Items ─────────────────────────────────────────────────────────

/**
 * Get all repository items
 */
export async function getAllItems(): Promise<RepositoryItem[]> {
  const { data, error } = await supabase
    .from('repository_items')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Get repository item by ID
 */
export async function getItemById(id: string): Promise<RepositoryItem | null> {
  const { data, error } = await supabase
    .from('repository_items')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    throw error;
  }
  return data;
}

/**
 * Create new repository item
 */
export async function createItem(item: Omit<RepositoryItem, 'id' | 'createdAt' | 'updatedAt' | 'views'>): Promise<RepositoryItem> {
  const { data, error } = await supabase
    .from('repository_items')
    .insert({
      title: item.title,
      type: item.type,
      category: item.category,
      tags: item.tags,
      description: item.description,
      content: item.content as any,
      author_id: item.authorId,
      author_name: item.authorName,
    })
    .select()
    .single();

  if (error) throw error;
  return transformDbItemToRepositoryItem(data);
}

/**
 * Update repository item
 */
export async function updateItem(id: string, updates: Partial<RepositoryItem>): Promise<RepositoryItem> {
  const updateData: any = {};
  
  if (updates.title) updateData.title = updates.title;
  if (updates.type) updateData.type = updates.type;
  if (updates.category) updateData.category = updates.category;
  if (updates.tags) updateData.tags = updates.tags;
  if (updates.description) updateData.description = updates.description;
  if (updates.content) updateData.content = updates.content;

  const { data, error } = await supabase
    .from('repository_items')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return transformDbItemToRepositoryItem(data);
}

/**
 * Delete repository item
 */
export async function deleteItem(id: string): Promise<void> {
  const { error } = await supabase
    .from('repository_items')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

/**
 * Increment item views
 */
export async function incrementViews(id: string): Promise<void> {
  const { error } = await supabase.rpc('increment_views', { item_id: id });
  
  // If RPC doesn't exist, fallback to manual increment
  if (error) {
    const { data } = await supabase
      .from('repository_items')
      .select('views')
      .eq('id', id)
      .single();
    
    if (data) {
      await supabase
        .from('repository_items')
        .update({ views: (data.views || 0) + 1 })
        .eq('id', id);
    }
  }
}

// ─── Bookmarks ────────────────────────────────────────────────────────────────

/**
 * Get user bookmarks
 */
export async function getUserBookmarks(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('bookmarks')
    .select('item_id')
    .eq('user_id', userId);

  if (error) throw error;
  return (data || []).map(b => b.item_id);
}

/**
 * Add bookmark
 */
export async function addBookmark(userId: string, itemId: string): Promise<void> {
  const { error } = await supabase
    .from('bookmarks')
    .insert({ user_id: userId, item_id: itemId });

  if (error) throw error;
}

/**
 * Remove bookmark
 */
export async function removeBookmark(userId: string, itemId: string): Promise<void> {
  const { error } = await supabase
    .from('bookmarks')
    .delete()
    .eq('user_id', userId)
    .eq('item_id', itemId);

  if (error) throw error;
}

/**
 * Get bookmarked items for user
 */
export async function getBookmarkedItems(userId: string): Promise<RepositoryItem[]> {
  const { data, error } = await supabase
    .from('bookmarks')
    .select('item_id, repository_items(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map((b: any) => transformDbItemToRepositoryItem(b.repository_items));
}

// ─── Users ────────────────────────────────────────────────────────────────────

/**
 * Get user profile by ID
 */
export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update user profile
 */
export async function updateUserProfile(userId: string, updates: { name?: string; role?: 'admin' | 'user' }) {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ─── Helper Functions ─────────────────────────────────────────────────────────

/**
 * Transform database item to RepositoryItem type
 */
function transformDbItemToRepositoryItem(dbItem: any): RepositoryItem {
  return {
    id: dbItem.id,
    title: dbItem.title,
    type: dbItem.type,
    category: dbItem.category,
    tags: dbItem.tags || [],
    description: dbItem.description,
    content: dbItem.content,
    authorId: dbItem.author_id,
    authorName: dbItem.author_name,
    createdAt: dbItem.created_at,
    updatedAt: dbItem.updated_at,
    views: dbItem.views || 0,
  };
}

// ─── Real-time Subscriptions ──────────────────────────────────────────────────

/**
 * Subscribe to repository items changes
 */
export function subscribeToItems(callback: (items: RepositoryItem[]) => void) {
  const channel = supabase
    .channel('repository_items_changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'repository_items' },
      async () => {
        const items = await getAllItems();
        callback(items);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Subscribe to user bookmarks changes
 */
export function subscribeToBookmarks(userId: string, callback: (bookmarks: string[]) => void) {
  const channel = supabase
    .channel('bookmarks_changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'bookmarks', filter: `user_id=eq.${userId}` },
      async () => {
        const bookmarks = await getUserBookmarks(userId);
        callback(bookmarks);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
