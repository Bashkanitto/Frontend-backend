'use client';

import { create } from 'zustand';
import { dataService } from '@/lib/data-service';
import type { Transaction } from '@/types';

interface TransactionState {
  transactionUpdated: boolean;
  addTransaction: (
    transaction: Omit<Transaction, 'id'> & { date?: string }
  ) => Promise<void>;
  updateTransaction: (
    id: string,
    userId: string,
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
        await dataService.createTransaction({
          type: transaction.type,
          amount: transaction.amount,
          comment: transaction.comment,
          walletId: transaction.walletId,
          categoryId: transaction.categoryId,
          date: transaction.date || new Date().toISOString().split('T')[0],
          userId: transaction.userId,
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

    updateTransaction: async (id, userId, updatedData) => {
      try {
        await dataService.updateTransaction(id, userId, updatedData);

        set((state) => ({
          transactionUpdated: !state.transactionUpdated,
        }));
      } catch (error) {
        console.error('Error updating transaction:', error);
      }
    },

    deleteTransaction: async (id, userId) => {
      try {
        await dataService.deleteTransaction(id, userId);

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
