import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface DatabaseUser {
  id: string;
  username: string;
  email: string;
  created_at: string;
}

export interface DatabaseTransaction {
  id: string;
  type: 'expense' | 'income';
  amount: number;
  comment: string;
  wallet_id: number;
  category_id?: string;
  date: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseCategory {
  id: string;
  name: string;
  icon: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseWallet {
  id: number;
  name: string;
  amount: number;
  icon: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export type Database = {
  public: {
    Tables: {
      users: {
        Row: DatabaseUser;
        Insert: Omit<DatabaseUser, 'id' | 'created_at'>;
        Update: Partial<DatabaseUser>;
      };
      transactions: {
        Row: DatabaseTransaction;
        Insert: Omit<DatabaseTransaction, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<DatabaseTransaction>;
      };
      categories: {
        Row: DatabaseCategory;
        Insert: Omit<DatabaseCategory, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<DatabaseCategory>;
      };
      wallets: {
        Row: DatabaseWallet;
        Insert: Omit<DatabaseWallet, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<DatabaseWallet>;
      };
    };
  };
};
