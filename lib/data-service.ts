import { supabase } from './supabase';
import type {
  User,
  Category,
  Wallet,
  Transaction,
  CreateTransactionData,
  CreateCategoryData,
  CreateWalletData
} from '@/types';

class DataService {
  // User operations
  async getUserById(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async createUser(userData: Omit<User, 'created_at'>): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .insert(userData)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Category operations
  async getCategories(userId: string): Promise<Category[]> {
    // Check if user exists first
    try {
      const existingUser = await this.getUserById(userId);
      if (!existingUser) {
        console.warn(`User ${userId} not found in database. Please re-authenticate.`);
        return [];
      }
    } catch (error: any) {
      if (error.code === '23503') {
        console.warn(`User ${userId} not found in database. Please re-authenticate.`);
        return [];
      }
      throw error;
    }

    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    // Create default categories if none exist
    if (data.length === 0) {
      return await this.createDefaultCategories(userId);
    }

    return data.map(cat => ({
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      userId: cat.user_id,
    }));
  }

  private async createDefaultCategories(userId: string): Promise<Category[]> {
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

    return data.map(cat => ({
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      userId: cat.user_id,
    }));
  }

  async createCategory(categoryData: CreateCategoryData): Promise<Category> {
    const { data, error } = await supabase
      .from('categories')
      .insert({
        name: categoryData.name,
        icon: categoryData.icon,
        user_id: categoryData.userId,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      name: data.name,
      icon: data.icon,
      userId: data.user_id,
    };
  }

  async updateCategory(id: string, userId: string, updateData: Partial<Category>): Promise<void> {
    const { error } = await supabase
      .from('categories')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  }

  async deleteCategory(id: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  }

  // Wallet operations
  async getWallets(userId: string): Promise<Wallet[]> {
    // Check if user exists first
    try {
      const existingUser = await this.getUserById(userId);
      if (!existingUser) {
        console.warn(`User ${userId} not found in database. Please re-authenticate.`);
        return [];
      }
    } catch (error: any) {
      if (error.code === '23503') {
        console.warn(`User ${userId} not found in database. Please re-authenticate.`);
        return [];
      }
      throw error;
    }

    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    // Create default wallets if none exist
    if (data.length === 0) {
      return await this.createDefaultWallets(userId);
    }

    return data.map(wallet => ({
      id: wallet.id,
      name: wallet.name,
      amount: wallet.amount,
      icon: wallet.icon,
      userId: wallet.user_id,
    }));
  }

  private async createDefaultWallets(userId: string): Promise<Wallet[]> {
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

    return data.map(wallet => ({
      id: wallet.id,
      name: wallet.name,
      amount: wallet.amount,
      icon: wallet.icon,
      userId: wallet.user_id,
    }));
  }

  async createWallet(walletData: CreateWalletData): Promise<Wallet> {
    const { data, error } = await supabase
      .from('wallets')
      .insert({
        name: walletData.name,
        amount: walletData.amount,
        icon: walletData.icon,
        user_id: walletData.userId,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      name: data.name,
      amount: data.amount,
      icon: data.icon,
      userId: data.user_id,
    };
  }

  async updateWallet(id: number, userId: string, updateData: Partial<Wallet>): Promise<void> {
    const { error } = await supabase
      .from('wallets')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  }

  async deleteWallet(id: number, userId: string): Promise<void> {
    const { error } = await supabase
      .from('wallets')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  }

  // Transaction operations
  async getTransactions(userId: string): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error) throw error;

    return data.map(tx => ({
      id: tx.id,
      type: tx.type,
      amount: tx.amount,
      comment: tx.comment,
      walletId: tx.wallet_id,
      categoryId: tx.category_id,
      date: tx.date,
      userId: tx.user_id,
    }));
  }

  async createTransaction(transactionData: CreateTransactionData): Promise<Transaction> {
    // First, get current wallet balance
    const { data: wallet, error: walletError } = await supabase
      .from('wallets')
      .select('amount')
      .eq('id', transactionData.walletId)
      .eq('user_id', transactionData.userId)
      .single();

    if (walletError) throw walletError;

    // Calculate new balance
    const currentBalance = wallet.amount;
    const newBalance = transactionData.type === 'income'
      ? currentBalance + transactionData.amount
      : currentBalance - transactionData.amount;

    // Check for insufficient funds for expenses
    if (transactionData.type === 'expense' && newBalance < 0) {
      throw new Error('Insufficient funds in wallet');
    }

    // Update wallet balance
    const { error: updateError } = await supabase
      .from('wallets')
      .update({ amount: newBalance })
      .eq('id', transactionData.walletId)
      .eq('user_id', transactionData.userId);

    if (updateError) throw updateError;

    // Create transaction record
    const { data, error } = await supabase
      .from('transactions')
      .insert({
        type: transactionData.type,
        amount: transactionData.amount,
        comment: transactionData.comment,
        wallet_id: transactionData.walletId,
        category_id: transactionData.categoryId,
        date: transactionData.date,
        user_id: transactionData.userId,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      type: data.type,
      amount: data.amount,
      comment: data.comment,
      walletId: data.wallet_id,
      categoryId: data.category_id,
      date: data.date,
      userId: data.user_id,
    };
  }

  async updateTransaction(id: string, userId: string, updateData: Partial<Transaction>): Promise<Transaction> {
    // First, get the original transaction
    const { data: originalTx, error: fetchError } = await supabase
      .from('transactions')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (fetchError) throw fetchError;

    // If wallet or amount changed, we need to update wallet balances
    const walletChanged = updateData.walletId && updateData.walletId !== originalTx.wallet_id;
    const amountChanged = updateData.amount && updateData.amount !== originalTx.amount;
    const typeChanged = updateData.type && updateData.type !== originalTx.type;

    if (walletChanged || amountChanged || typeChanged) {
      // Get current balance of old wallet to reverse the transaction effect
      const { data: oldWallet, error: oldWalletFetchError } = await supabase
        .from('wallets')
        .select('amount')
        .eq('id', originalTx.wallet_id)
        .single();

      if (oldWalletFetchError) throw oldWalletFetchError;

      // Reverse original transaction effect on old wallet
      const reversedBalance = originalTx.type === 'income'
        ? oldWallet.amount - originalTx.amount
        : oldWallet.amount + originalTx.amount;

      const { error: reverseError } = await supabase
        .from('wallets')
        .update({ amount: reversedBalance })
        .eq('id', originalTx.wallet_id);

      if (reverseError) throw reverseError;

      // Apply new transaction effect to new wallet
      const newWalletId = updateData.walletId || originalTx.wallet_id;
      const newAmount = updateData.amount || originalTx.amount;
      const newType = updateData.type || originalTx.type;

      // Get current balance of new wallet
      const { data: newWallet, error: walletFetchError } = await supabase
        .from('wallets')
        .select('amount')
        .eq('id', newWalletId)
        .single();

      if (walletFetchError) throw walletFetchError;

      const newBalance = newType === 'income'
        ? newWallet.amount + newAmount
        : newWallet.amount - newAmount;

      if (newType === 'expense' && newBalance < 0) {
        throw new Error('Insufficient funds in wallet');
      }

      const { error: updateError } = await supabase
        .from('wallets')
        .update({ amount: newBalance })
        .eq('id', newWalletId);

      if (updateError) throw updateError;
    }

    // Update the transaction record
    const { data, error } = await supabase
      .from('transactions')
      .update({
        type: updateData.type,
        amount: updateData.amount,
        comment: updateData.comment,
        wallet_id: updateData.walletId,
        category_id: updateData.categoryId,
        date: updateData.date,
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      type: data.type,
      amount: data.amount,
      comment: data.comment,
      walletId: data.wallet_id,
      categoryId: data.category_id,
      date: data.date,
      userId: data.user_id,
    };
  }

  async deleteTransaction(id: string, userId: string): Promise<void> {
    // First, get the transaction to reverse its effect on wallet balance
    const { data: transaction, error: fetchError } = await supabase
      .from('transactions')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (fetchError) throw fetchError;

    // Get current wallet balance
    const { data: wallet, error: walletFetchError } = await supabase
      .from('wallets')
      .select('amount')
      .eq('id', transaction.wallet_id)
      .single();

    if (walletFetchError) throw walletFetchError;

    // Reverse the transaction effect on wallet balance
    const newBalance = transaction.type === 'income'
      ? wallet.amount - transaction.amount
      : wallet.amount + transaction.amount;

    const { error: walletError } = await supabase
      .from('wallets')
      .update({ amount: newBalance })
      .eq('id', transaction.wallet_id);

    if (walletError) throw walletError;

    // Delete the transaction record
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
  }

  // Utility methods
  deduplicateById<T extends { id: string | number }>(array: T[]): T[] {
    return Array.from(
      new Map(array.map((item) => [item.id, item])).values()
    );
  }
}

export const dataService = new DataService();