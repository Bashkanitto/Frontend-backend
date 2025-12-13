'use client';

import { create } from 'zustand';

export type TransactionType = 'expense' | 'income';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  comment: string;
  walletId: number;
  categoryId?: string;
  date: string;
  userId: string;
}

interface TransactionState {
  transactionUpdated: boolean;
  addTransaction: (
    transaction: Omit<Transaction, 'id'> & { date?: string }
  ) => Promise<void>;
  updateTransaction: (
    id: string,
    transaction: Partial<Transaction>
  ) => Promise<void>;
  deleteTransaction: (id: string, userId: string) => Promise<void>;
  triggerUpdate: () => void;
}

export const useTransactionStore = create<TransactionState>()(
  (set) => ({
    transactionUpdated: false,

    addTransaction: async (transaction) => {
      try {
        // Import transactionService dynamically to avoid circular dependencies
        const { transactionService } = await import('@/lib/supabaseServices');

        await transactionService.createTransaction({
          type: transaction.type,
          amount: transaction.amount,
          comment: transaction.comment,
          wallet_id: transaction.walletId,
          category_id: transaction.categoryId,
          date: transaction.date || new Date().toISOString().split('T')[0],
          user_id: transaction.userId,
        });

        set((state) => ({
          transactionUpdated: !state.transactionUpdated,
        }));
      } catch (error) {
        console.error('Error adding transaction:', error);
        // Log additional details for debugging
        if (error instanceof Error) {
          console.error('Error message:', error.message);
          console.error('Error stack:', error.stack);
        }
        throw error; // Re-throw to allow caller to handle
      }
    },

    updateTransaction: async (id, updatedData) => {
      try {
        const { transactionService } = await import('@/lib/supabaseServices');

        // Get user ID from somewhere - this is a limitation of the new architecture
        // Consider passing userId as a parameter or getting it from auth store
        const userId = updatedData.userId || '';

        const updateData: Record<string, unknown> = {};
        if (updatedData.type) updateData.type = updatedData.type;
        if (updatedData.amount !== undefined)
          updateData.amount = updatedData.amount;
        if (updatedData.comment !== undefined)
          updateData.comment = updatedData.comment;
        if (updatedData.walletId !== undefined)
          updateData.wallet_id = updatedData.walletId;
        if (updatedData.categoryId !== undefined)
          updateData.category_id = updatedData.categoryId;
        if (updatedData.date !== undefined)
          updateData.date = updatedData.date;

        await transactionService.updateTransaction(id, userId, updateData);

        set((state) => ({
          transactionUpdated: !state.transactionUpdated,
        }));
      } catch (error) {
        console.error('Error updating transaction:', error);
      }
    },

    deleteTransaction: async (id, userId) => {
      try {
        const { transactionService } = await import('@/lib/supabaseServices');
        await transactionService.deleteTransaction(id, userId);

        set((state) => ({
          transactionUpdated: !state.transactionUpdated,
        }));
      } catch (error) {
        console.error('Error deleting transaction:', error);
      }
    },

    triggerUpdate: () => {
      set((state) => ({
        transactionUpdated: !state.transactionUpdated,
      }));
    },
  })
);
