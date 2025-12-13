import { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useUnifiedStore } from '@/store/useUnifiedStore';
import { dataService } from '@/lib/data-service';
import { getErrorMessage } from '@/lib/enhanced-utils';
import type { Wallet } from '@/types';

export function useWalletOperations() {
  const { user } = useAuthStore();
  const { triggerUpdate } = useUnifiedStore();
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

      const newWallet = await dataService.createWallet({ name, amount, icon, userId: user.id });
      triggerUpdate();

      return newWallet;
    } catch (err) {
      setError(getErrorMessage(err));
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

      await dataService.updateWallet(id, user.id, { name, amount, icon });
      triggerUpdate();

      return true;
    } catch (err) {
      setError(getErrorMessage(err));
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
      const transactions = await dataService.getTransactions(user.id);
      const walletTransactions = transactions.filter(tx => tx.walletId === id);

      for (const transaction of walletTransactions) {
        await dataService.deleteTransaction(transaction.id, user.id);
      }

      // Then delete the wallet
      await dataService.deleteWallet(id, user.id);
      triggerUpdate();

      return true;
    } catch (err) {
      setError(getErrorMessage(err));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getTransactionCountForWallet = async (walletId: number): Promise<number> => {
    if (!user?.id) return 0;

    try {
      const transactions = await dataService.getTransactions(user.id);
      return transactions.filter(tx => tx.walletId === walletId).length;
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