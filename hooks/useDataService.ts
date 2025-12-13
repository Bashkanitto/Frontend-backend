import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { dataService } from '@/lib/data-service';
import type { Category, Wallet, Transaction } from '@/types';

// Generic hook for data fetching with loading and error states
function useDataFetcher<T extends { id: string | number }>(
  fetcher: (userId: string) => Promise<T[]>,
  dependencies: any[] = []
) {
  const { user } = useAuthStore();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!user?.id) {
      setData([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const result = await fetcher(user.id);
      setData(dataService.deduplicateById(result) as T[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.id, ...dependencies]);

  return { data, loading, error, refetch: fetchData };
}

export function useCategories() {
  return useDataFetcher<Category>(
    (userId) => dataService.getCategories(userId)
  );
}

export function useWallets() {
  return useDataFetcher<Wallet>(
    (userId) => dataService.getWallets(userId)
  );
}

export function useTransactions() {
  return useDataFetcher<Transaction>(
    (userId) => dataService.getTransactions(userId)
  );
}

export function useUserData() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createCategory = async (name: string, icon: string) => {
    if (!user?.id) throw new Error('User not authenticated');

    try {
      setLoading(true);
      setError(null);
      await dataService.createCategory({ name, icon, userId: user.id });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create category');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateCategory = async (id: string, name: string, icon: string) => {
    if (!user?.id) throw new Error('User not authenticated');

    try {
      setLoading(true);
      setError(null);
      await dataService.updateCategory(id, user.id, { name, icon });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update category');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id: string) => {
    if (!user?.id) throw new Error('User not authenticated');

    try {
      setLoading(true);
      setError(null);
      await dataService.deleteCategory(id, user.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete category');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createWallet = async (name: string, amount: number, icon: string) => {
    if (!user?.id) throw new Error('User not authenticated');

    try {
      setLoading(true);
      setError(null);
      await dataService.createWallet({ name, amount, icon, userId: user.id });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create wallet');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateWallet = async (id: number, name: string, amount: number, icon: string) => {
    if (!user?.id) throw new Error('User not authenticated');

    try {
      setLoading(true);
      setError(null);
      await dataService.updateWallet(id, user.id, { name, amount, icon });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update wallet');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteWallet = async (id: number) => {
    if (!user?.id) throw new Error('User not authenticated');

    try {
      setLoading(true);
      setError(null);
      await dataService.deleteWallet(id, user.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete wallet');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createCategory,
    updateCategory,
    deleteCategory,
    createWallet,
    updateWallet,
    deleteWallet,
  };
}