import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { getUserCategories, Category } from '@/lib/userDataSupabase';

export function useCategories() {
  const { user } = useAuthStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    if (!user?.id) {
      setCategories([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const userCategories = await getUserCategories(user.id);
      setCategories(userCategories);
    } catch (err) {
      setError('Failed to fetch categories');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [user?.id]);

  const refetch = () => fetchCategories();

  return { categories, loading, error, refetch };
}