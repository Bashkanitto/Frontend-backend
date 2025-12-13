'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useUserSync } from '@/hooks/useUserSync';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { initializeAuth } = useAuthStore();
  const { syncUserToDatabase, needsSync } = useUserSync();

  useEffect(() => {
    // Initialize auth state on component mount
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    // Sync user to database after auth is initialized and user is available
    if (needsSync) {
      const syncUser = async () => {
        try {
          await syncUserToDatabase();
        } catch (error) {
          console.warn('Failed to sync user to database:', error);
        }
      };

      // Add a small delay to ensure auth state is fully loaded
      const timer = setTimeout(syncUser, 1000);
      return () => clearTimeout(timer);
    }
  }, [needsSync, syncUserToDatabase]);

  return <>{children}</>;
}