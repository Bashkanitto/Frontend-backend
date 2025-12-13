import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { Transaction } from '@/store/useTransactionStore';
import { transactionService } from '@/lib/supabaseServices';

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
      const userTransactions = await transactionService.getTransactions(user.id);
      const formattedTransactions = userTransactions.map((tx) => ({
        id: tx.id,
        type: tx.type,
        amount: tx.amount,
        comment: tx.comment || '',
        walletId: tx.wallet_id,
        categoryId: tx.category_id,
        date: tx.date,
        userId: tx.user_id,
      }));
      setTransactions(formattedTransactions);
    } catch (err) {
      setError('Failed to fetch transactions');
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const getTransactionsByDateRange = async (startDate: Date, endDate: Date) => {
    if (!user?.id) return [];

    try {
      const transactionsInRange = await transactionService.getTransactionsByDateRange(
        user.id,
        startDate,
        endDate
      );
      return transactionsInRange.map((tx) => ({
        id: tx.id,
        type: tx.type,
        amount: tx.amount,
        comment: tx.comment || '',
        walletId: tx.wallet_id,
        categoryId: tx.category_id,
        date: tx.date,
        userId: tx.user_id,
      }));
    } catch (err) {
      console.error('Error fetching transactions by date range:', err);
      return [];
    }
  };

  const getTransactionCountByWallet = async (walletId: number) => {
    if (!user?.id) return 0;

    try {
      const allTransactions = await transactionService.getTransactions(user.id);
      return allTransactions.filter(tx => tx.wallet_id === walletId).length;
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
    getTransactionsByDateRange,
    getTransactionCountByWallet
  };
}