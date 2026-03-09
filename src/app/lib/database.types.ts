export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          role: 'admin' | 'user'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          role?: 'admin' | 'user'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: 'admin' | 'user'
          created_at?: string
          updated_at?: string
        }
      }
      repository_items: {
        Row: {
          id: string
          title: string
          type: 'template' | 'lesson' | 'checklist'
          category: string
          tags: string[]
          description: string
          content: Json
          author_id: string
          author_name: string
          created_at: string
          updated_at: string
          views: number
        }
        Insert: {
          id?: string
          title: string
          type: 'template' | 'lesson' | 'checklist'
          category: string
          tags?: string[]
          description: string
          content: Json
          author_id: string
          author_name: string
          created_at?: string
          updated_at?: string
          views?: number
        }
        Update: {
          id?: string
          title?: string
          type?: 'template' | 'lesson' | 'checklist'
          category?: string
          tags?: string[]
          description?: string
          content?: Json
          author_id?: string
          author_name?: string
          created_at?: string
          updated_at?: string
          views?: number
        }
      }
      bookmarks: {
        Row: {
          id: string
          user_id: string
          item_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          item_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          item_id?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'admin' | 'user'
      item_type: 'template' | 'lesson' | 'checklist'
    }
  }
}
