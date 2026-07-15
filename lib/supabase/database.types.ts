export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      comments: {
        Row: {
          author_id: string;
          body: string;
          created_at: string;
          id: string;
          post_id: string;
        };
        Insert: {
          author_id?: string;
          body: string;
          created_at?: string;
          id?: string;
          post_id: string;
        };
        Update: {
          author_id?: string;
          body?: string;
          created_at?: string;
          id?: string;
          post_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "comments_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comments_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      posts: {
        Row: {
          author_avatar_url: string | null;
          author_handle: string;
          author_name: string;
          caption: string;
          created_at: string;
          id: string;
          image_alt: string;
          image_url: string;
        };
        Insert: {
          author_avatar_url?: string | null;
          author_handle: string;
          author_name: string;
          caption: string;
          created_at?: string;
          id?: string;
          image_alt: string;
          image_url: string;
        };
        Update: {
          author_avatar_url?: string | null;
          author_handle?: string;
          author_name?: string;
          caption?: string;
          created_at?: string;
          id?: string;
          image_alt?: string;
          image_url?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          id: string;
          username: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          id: string;
          username: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          id?: string;
          username?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      list_feed_posts: {
        Args: {
          p_cursor_created_at?: string | null;
          p_cursor_id?: string | null;
          p_limit?: number;
        };
        Returns: {
          author_avatar_url: string | null;
          author_handle: string;
          author_name: string;
          caption: string;
          comment_count: number;
          created_at: string;
          id: string;
          image_alt: string;
          image_url: string;
          recent_comments: Json;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
