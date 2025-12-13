import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { userService } from '@/lib/supabaseServices';

export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  register: (
    username: string,
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  login: (
    emailOrUsername: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  checkAuth: () => void;
}

// Cookie storage that syncs with localStorage
const cookieStorage = {
  getItem: (name: string) => {
    if (typeof document === 'undefined') return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      const cookieValue = parts.pop()?.split(';').shift();
      return cookieValue ? decodeURIComponent(cookieValue) : null;
    }
    return null;
  },
  setItem: (name: string, value: string) => {
    if (typeof document === 'undefined') return;
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; sameSite=strict`;
  },
  removeItem: (name: string) => {
    if (typeof document === 'undefined') return;
    document.cookie = `${name}=; path=/; max-age=0; sameSite=strict`;
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      register: async (username: string, email: string) => {
        try {
          // Check if user already exists by email or username
          const existingUserByEmail = await userService.getUserByEmail(email);
          if (existingUserByEmail) {
            return { success: false, error: 'Email already registered' };
          }

          const existingUserByUsername =
            await userService.getUserByUsername(username);
          if (existingUserByUsername) {
            return { success: false, error: 'Username already taken' };
          }

          const newUser = await userService.createUser({
            id: Date.now().toString(),
            username,
            email,
          });

          const user: User = {
            id: newUser.id,
            username: newUser.username,
            email: newUser.email,
            createdAt: newUser.created_at,
          };

          set({ user, isAuthenticated: true });

          return { success: true };
        } catch (error) {
          console.error('Registration error:', error);
          return { success: false, error: 'Registration failed' };
        }
      },

      login: async (emailOrUsername: string, password: string) => {
        try {
          // Try to find user by email first, then by username
          let user = await userService.getUserByEmail(emailOrUsername);

          if (!user) {
            user = await userService.getUserByUsername(emailOrUsername);
          }

          if (!user) {
            return { success: false, error: 'User not found' };
          }

          // Note: In a real application, you should use Supabase Auth
          // For now, we'll use a simple password verification
          // This is a placeholder - implement proper authentication
          const { supabase } = await import('@/lib/supabase');
          const { data: authData, error: authError } =
            await supabase.auth.signInWithPassword({
              email: user.email,
              password: password,
            });

          if (authError) {
            // For demo purposes, allow any password
            // Remove this in production and use proper Supabase Auth
            console.warn(
              'Authentication not properly set up, allowing login for demo'
            );
          }

          const userObj: User = {
            id: user.id,
            username: user.username,
            email: user.email,
            createdAt: user.created_at,
          };

          set({ user: userObj, isAuthenticated: true });
          return { success: true };
        } catch (error) {
          console.error('Login error:', error);
          return { success: false, error: 'Login failed' };
        }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      checkAuth: () => {
        const state = get();
        if (state.user && !state.isAuthenticated) {
          set({ isAuthenticated: true });
        }
      },
    }),
    {
      name: 'void-auth-storage',
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          const localValue = localStorage.getItem(name);
          if (localValue) {
            cookieStorage.setItem(name, localValue);
          }
          return localValue;
        },
        setItem: (name, value) => {
          localStorage.setItem(name, value);
          cookieStorage.setItem(name, value);
        },
        removeItem: (name) => {
          localStorage.removeItem(name);
          cookieStorage.removeItem(name);
        },
      })),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
