'use client';

import { create } from 'zustand';
import { dataService } from '@/lib/data-service';
import { useAuthStore } from './useAuthStore';
import type { CreateTransactionData, UpdateTransactionData } from '@/types';

interface UnifiedStoreState {
  // Transaction state
  transactionUpdated: boolean;

  // Actions
  createTransaction: (data: CreateTransactionData) => Promise<void>;
  updateTransaction: (id: string, data: UpdateTransactionData) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  triggerUpdate: () => void;
}

export const useUnifiedStore = create<UnifiedStoreState>((set, get) => ({
  transactionUpdated: false,

  createTransaction: async (transactionData) => {
    try {
      await dataService.createTransaction(transactionData);

      // Trigger update for components listening to changes
      set((state) => ({
        transactionUpdated: !state.transactionUpdated,
      }));
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  },

  updateTransaction: async (id, updateData) => {
    try {
      const { user } = useAuthStore.getState();
      if (!user) throw new Error('User not authenticated');

      await dataService.updateTransaction(id, user.id, updateData);

      // Trigger update for components listening to changes
      set((state) => ({
        transactionUpdated: !state.transactionUpdated,
      }));
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  },

  deleteTransaction: async (id) => {
    try {
      const { user } = useAuthStore.getState();
      if (!user) throw new Error('User not authenticated');

      await dataService.deleteTransaction(id, user.id);

      // Trigger update for components listening to changes
      set((state) => ({
        transactionUpdated: !state.transactionUpdated,
      }));
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  },

  triggerUpdate: () => {
    set((state) => ({
      transactionUpdated: !state.transactionUpdated,
    }));
  },
}));