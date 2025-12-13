import { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useTransactionStore } from '@/store/useTransactionStore';
import {
  addUserWallet,
  updateUserWallet,
  deleteUserWallet,
  Wallet
} from '@/lib/userDataSupabase';
import { transactionService } from '@/lib/supabaseServices';

export function useWalletOperations() {
  const { user } = useAuthStore();
  const { triggerUpdate } = useTransactionStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createWallet = async (name: string, amount: number, icon: string): Promise<Wallet | null> => {
    if (!user?.id) {
      setError('User not authenticated');
      return null;
    }

    try {
      setLoading(true);
      setError(null);

      const newWallet = await addUserWallet(user.id, name, amount, icon);
      triggerUpdate();

      return newWallet;
    } catch (err) {
      setError('Failed to create wallet');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateWallet = async (id: number, name: string, amount: number, icon: string): Promise<boolean> => {
    if (!user?.id) {
      setError('User not authenticated');
      return false;
    }

    try {
      setLoading(true);
      setError(null);

      await updateUserWallet(user.id, id, name, amount, icon);
      triggerUpdate();

      return true;
    } catch (err) {
      setError('Failed to update wallet');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteWallet = async (id: number): Promise<boolean> => {
    if (!user?.id) {
      setError('User not authenticated');
      return false;
    }

    try {
      setLoading(true);
      setError(null);

      // First delete all transactions for this wallet
      const transactions = await transactionService.getTransactions(user.id);
      const walletTransactions = transactions.filter(tx => tx.wallet_id === id);

      for (const transaction of walletTransactions) {
        await transactionService.deleteTransaction(transaction.id, user.id);
      }

      // Then delete the wallet
      await deleteUserWallet(user.id, id);
      triggerUpdate();

      return true;
    } catch (err) {
      setError('Failed to delete wallet');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getTransactionCountForWallet = async (walletId: number): Promise<number> => {
    if (!user?.id) return 0;

    try {
      const transactions = await transactionService.getTransactions(user.id);
      return transactions.filter(tx => tx.wallet_id === walletId).length;
    } catch (err) {
      console.error('Error getting transaction count:', err);
      return 0;
    }
  };

  return {
    createWallet,
    updateWallet,
    deleteWallet,
    getTransactionCountForWallet,
    loading,
    error,
    clearError: () => setError(null)
  };
}