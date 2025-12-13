import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { dataService } from '@/lib/data-service';
import type { User } from '@/types';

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
  initializeAuth: () => void;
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

      register: async (username: string, email: string, password: string) => {
        try {
          const response = await fetch('/api/auth/signup', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              username,
              email,
              password,
            }),
          });

          const result = await response.json();

          if (result.success) {
            // Auth state will be set by cookie persistence
            return { success: true };
          } else {
            return { success: false, error: result.error || 'Registration failed' };
          }
        } catch (error) {
          console.error('Registration error:', error);
          return { success: false, error: 'Registration failed' };
        }
      },

      login: async (emailOrUsername: string, password: string) => {
        try {
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: emailOrUsername,
              password,
            }),
          });

          const result = await response.json();

          if (result.success) {
            // Auth state will be set by cookie persistence
            return { success: true };
          } else {
            return { success: false, error: result.error || 'Login failed' };
          }
        } catch (error) {
          console.error('Login error:', error);
          return { success: false, error: 'Login failed' };
        }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
        // Clear auth cookies
        document.cookie = 'sb-access-token=; path=/; max-age=0; sameSite=strict';
        document.cookie = 'sb-refresh-token=; path=/; max-age=0; sameSite=strict';
        document.cookie = 'void-auth-storage=; path=/; max-age=0; sameSite=strict';
        localStorage.removeItem('void-auth-storage');
      },

      checkAuth: () => {
        const state = get();
        if (state.user && !state.isAuthenticated) {
          set({ isAuthenticated: true });
        }
      },

      initializeAuth: () => {
        // Try to initialize auth state from cookies/localStorage
        if (typeof document !== 'undefined') {
          try {
            // Check for cookie first
            const cookieValue = cookieStorage.getItem('void-auth-storage');
            if (cookieValue) {
              const authData = JSON.parse(cookieValue);
              if (authData.state?.user && authData.state.isAuthenticated) {
                set({
                  user: authData.state.user,
                  isAuthenticated: true,
                });
                return;
              }
            }

            // Fallback to localStorage
            const localValue = localStorage.getItem('void-auth-storage');
            if (localValue) {
              const authData = JSON.parse(localValue);
              if (authData.state?.user && authData.state.isAuthenticated) {
                set({
                  user: authData.state.user,
                  isAuthenticated: true,
                });
                // Sync to cookie
                cookieStorage.setItem('void-auth-storage', localValue);
              }
            }
          } catch (error) {
            console.error('Error initializing auth state:', error);
          }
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
