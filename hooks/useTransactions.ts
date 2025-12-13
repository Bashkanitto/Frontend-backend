import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { dataService } from '@/lib/data-service';
import type { Transaction } from '@/types';

export function useTransactions() {
  const { user } = useAuthStore();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = async () => {
    if (!user?.id) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const userTransactions = await dataService.getTransactions(user.id);
      setTransactions(userTransactions);
    } catch (err) {
      setError('Failed to fetch transactions');
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const getTransactionCountByWallet = async (walletId: number) => {
    if (!user?.id) return 0;

    try {
      const allTransactions = await dataService.getTransactions(user.id);
      return allTransactions.filter(tx => tx.walletId === walletId).length;
    } catch (err) {
      console.error('Error getting transaction count by wallet:', err);
      return 0;
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [user?.id]);

  return {
    transactions,
    loading,
    error,
    refetch: fetchTransactions,
    getTransactionCountByWallet
  };
}