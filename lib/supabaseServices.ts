import { supabase, DatabaseUser, DatabaseCategory, DatabaseWallet, DatabaseTransaction } from './supabase';

// User services
export const userService = {
  async createUser(userData: Omit<DatabaseUser, 'created_at'>) {
    const { data, error } = await supabase
      .from('users')
      .insert(userData)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getUserById(id: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getUserByEmail(email: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getUserByUsername(username: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }
};

// Category services
export const categoryService = {
  async getCategories(userId: string) {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  },

  async createCategory(categoryData: Omit<DatabaseCategory, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('categories')
      .insert(categoryData)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateCategory(id: string, userId: string, updateData: Partial<DatabaseCategory>) {
    const { data, error } = await supabase
      .from('categories')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteCategory(id: string, userId: string) {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  },

  async createDefaultCategories(userId: string) {
    const defaultCategories = [
      { name: 'Food', icon: 'ShoppingCart', user_id: userId },
      { name: 'Transport', icon: 'Bus', user_id: userId },
      { name: 'Health', icon: 'Heart', user_id: userId },
      { name: 'Shopping', icon: 'ShoppingBag', user_id: userId },
      { name: 'Entertainment', icon: 'Gamepad2', user_id: userId },
      { name: 'Travel', icon: 'Plane', user_id: userId },
    ];

    const { data, error } = await supabase
      .from('categories')
      .insert(defaultCategories)
      .select();

    if (error) throw error;
    return data;
  }
};

// Wallet services
export const walletService = {
  async getWallets(userId: string) {
    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  },

  async createWallet(walletData: Omit<DatabaseWallet, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('wallets')
      .insert(walletData)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateWallet(id: number, userId: string, updateData: Partial<DatabaseWallet>) {
    const { data, error } = await supabase
      .from('wallets')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteWallet(id: number, userId: string) {
    const { error } = await supabase
      .from('wallets')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  },

  async createDefaultWallets(userId: string) {
    const defaultWallets = [
      { name: 'Wallet', amount: 0, icon: 'Wallet', user_id: userId },
      { name: 'Cash', amount: 0, icon: 'Banknote', user_id: userId },
      { name: 'Savings', amount: 0, icon: 'Landmark', user_id: userId },
    ];

    const { data, error } = await supabase
      .from('wallets')
      .insert(defaultWallets)
      .select();

    if (error) throw error;
    return data;
  }
};

// Transaction services
export const transactionService = {
  async getTransactions(userId: string) {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error) throw error;
    return data;
  },

  async createTransaction(transactionData: Omit<DatabaseTransaction, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('transactions')
      .insert(transactionData)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateTransaction(id: string, userId: string, updateData: Partial<DatabaseTransaction>) {
    const { data, error } = await supabase
      .from('transactions')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteTransaction(id: string, userId: string) {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  },

  async getTransactionsByDateRange(userId: string, startDate: Date, endDate: Date) {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .gte('date', startDate.toISOString().split('T')[0])
      .lte('date', endDate.toISOString().split('T')[0])
      .order('date', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getTransactionsByCategory(userId: string, categoryId: string) {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .eq('category_id', categoryId)
      .order('date', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getTransactionsByWallet(userId: string, walletId: number) {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .eq('wallet_id', walletId)
      .order('date', { ascending: false });

    if (error) throw error;
    return data;
  }
};