import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { getUserWallets, Wallet } from '@/lib/userDataSupabase';

export function useWallets() {
  const { user } = useAuthStore();
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWallets = async () => {
    if (!user?.id) {
      setWallets([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const userWallets = await getUserWallets(user.id);
      setWallets(userWallets);
    } catch (err) {
      setError('Failed to fetch wallets');
      setWallets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallets();
  }, [user?.id]);

  const refetch = () => fetchWallets();

  return { wallets, loading, error, refetch };
}