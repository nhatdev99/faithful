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
          email: string | null
          name: string | null
          image: string | null
          bio: string | null
          location: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email?: string | null
          name?: string | null
          image?: string | null
          bio?: string | null
          location?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          name?: string | null
          image?: string | null
          bio?: string | null
          location?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      accounts: {
        Row: {
          id: string
          user_id: string
          type: string
          provider: string
          provider_account_id: string
          refresh_token: string | null
          access_token: string | null
          expires_at: number | null
          token_type: string | null
          scope: string | null
          id_token: string | null
          session_state: string | null
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          provider: string
          provider_account_id: string
          refresh_token?: string | null
          access_token?: string | null
          expires_at?: number | null
          token_type?: string | null
          scope?: string | null
          id_token?: string | null
          session_state?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          provider?: string
          provider_account_id?: string
          refresh_token?: string | null
          access_token?: string | null
          expires_at?: number | null
          token_type?: string | null
          scope?: string | null
          id_token?: string | null
          session_state?: string | null
        }
      }
      sessions: {
        Row: {
          id: string
          session_token: string
          user_id: string
          expires: string
        }
        Insert: {
          id?: string
          session_token: string
          user_id: string
          expires: string
        }
        Update: {
          id?: string
          session_token?: string
          user_id?: string
          expires?: string
        }
      }
      reading_position: {
        Row: {
          id: string
          user_id: string
          book_id: string
          chapter: number
          verse: number
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          book_id: string
          chapter: number
          verse?: number
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          book_id?: string
          chapter?: number
          verse?: number
          updated_at?: string
        }
      }
      reading_history: {
        Row: {
          id: string
          user_id: string
          book_id: string
          book_name: string
          chapter: number
          timestamp: string
        }
        Insert: {
          id?: string
          user_id: string
          book_id: string
          book_name: string
          chapter: number
          timestamp?: string
        }
        Update: {
          id?: string
          user_id?: string
          book_id?: string
          book_name?: string
          chapter?: number
          timestamp?: string
        }
      }
      highlights: {
        Row: {
          id: string
          user_id: string
          book_id: string
          chapter: number
          verse: number
          selection_text: string | null
          color: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          book_id: string
          chapter: number
          verse: number
          selection_text?: string | null
          color?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          book_id?: string
          chapter?: number
          verse?: number
          selection_text?: string | null
          color?: string | null
          created_at?: string
        }
      }
      notes: {
        Row: {
          id: string
          user_id: string
          book_id: string
          chapter: number
          verse: number
          title: string | null
          content: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          book_id: string
          chapter: number
          verse: number
          title?: string | null
          content: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          book_id?: string
          chapter?: number
          verse?: number
          title?: string | null
          content?: string
          created_at?: string
          updated_at?: string
        }
      }
      verse_collections: {
        Row: {
          id: string
          user_id: string
          book_id: string
          chapter: number
          verse: number
          text: string | null
          collection_name: string
          pinned: boolean
          tags: string[]
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          book_id: string
          chapter: number
          verse: number
          text?: string | null
          collection_name?: string
          pinned?: boolean
          tags?: string[]
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          book_id?: string
          chapter?: number
          verse?: number
          text?: string | null
          collection_name?: string
          pinned?: boolean
          tags?: string[]
          created_at?: string
        }
      }
      streak: {
        Row: {
          id: string
          user_id: string
          current_streak: number
          longest_streak: number
          total_read_days: number
          last_read_date: string | null
          today_read_completed: boolean
        }
        Insert: {
          id?: string
          user_id: string
          current_streak?: number
          longest_streak?: number
          total_read_days?: number
          last_read_date?: string | null
          today_read_completed?: boolean
        }
        Update: {
          id?: string
          user_id?: string
          current_streak?: number
          longest_streak?: number
          total_read_days?: number
          last_read_date?: string | null
          today_read_completed?: boolean
        }
      }
      sermons: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          content: string
          verse_references: Json | null
          tags: string[]
          visibility: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          content: string
          verse_references?: Json | null
          tags?: string[]
          visibility?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          content?: string
          verse_references?: Json | null
          tags?: string[]
          visibility?: string
          created_at?: string
          updated_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          user_id: string
          content: string
          image_url: string | null
          likes: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          content: string
          image_url?: string | null
          likes?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          content?: string
          image_url?: string | null
          likes?: number
          created_at?: string
          updated_at?: string
        }
      }
      hymns: {
        Row: {
          id: string
          number: number | null
          title: string
          lyrics: string
          category: string | null
          created_at: string
        }
        Insert: {
          id?: string
          number?: number | null
          title: string
          lyrics: string
          category?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          number?: number | null
          title?: string
          lyrics?: string
          category?: string | null
          created_at?: string
        }
      }
      setlists: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          hymn_ids: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          hymn_ids?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          hymn_ids?: string[]
          created_at?: string
          updated_at?: string
        }
      }
      verification_tokens: {
        Row: {
          identifier: string
          token: string
          expires: string
        }
        Insert: {
          identifier: string
          token: string
          expires: string
        }
        Update: {
          identifier?: string
          token?: string
          expires?: string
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
      [_ in never]: never
    }
  }
}