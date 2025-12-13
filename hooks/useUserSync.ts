import { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { dataService } from '@/lib/data-service';
import { supabase } from '@/lib/supabase';

export function useUserSync() {
  const { user } = useAuthStore();
  const [syncing, setSyncing] = useState(false);

  const syncUserToDatabase = async (): Promise<boolean> => {
    if (!user?.id) return false;

    try {
      setSyncing(true);

      // Check if user exists in database
      const existingUser = await dataService.getUserById(user.id);

      if (!existingUser) {
        // Create user record in database using current auth user data
        await dataService.createUser({
          id: user.id,
          username: user.username || user.email?.split('@')[0] || '',
          email: user.email,
          created_at: user.createdAt,
        });

        console.log('User record created in database');
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error syncing user to database:', error);
      return false;
    } finally {
      setSyncing(false);
    }
  };

  return {
    syncUserToDatabase,
    syncing,
    needsSync: !!user?.id
  };
}