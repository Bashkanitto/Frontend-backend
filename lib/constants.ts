// Currency configuration
export const CURRENCY_CONFIG = {
  USD: { symbol: '$', name: 'US Dollar' },
  EUR: { symbol: '€', name: 'Euro' },
  KZT: { symbol: '₸', name: 'Kazakhstan Tenge' },
} as const;

// Default categories
export const DEFAULT_CATEGORIES = [
  { name: 'Food', icon: 'ShoppingCart' },
  { name: 'Transport', icon: 'Bus' },
  { name: 'Health', icon: 'Heart' },
  { name: 'Shopping', icon: 'ShoppingBag' },
  { name: 'Entertainment', icon: 'Gamepad2' },
  { name: 'Travel', icon: 'Plane' },
  { name: 'Home', icon: 'Home' },
  { name: 'Coffee', icon: 'Coffee' },
  { name: 'Car', icon: 'Car' },
  { name: 'Education', icon: 'GraduationCap' },
  { name: 'Work', icon: 'Briefcase' },
  { name: 'Food & Dining', icon: 'Utensils' },
] as const;

// Default wallets
export const DEFAULT_WALLETS = [
  { name: 'Wallet', amount: 0, icon: 'Wallet' },
  { name: 'Cash', amount: 0, icon: 'Banknote' },
  { name: 'Savings', amount: 0, icon: 'Landmark' },
] as const;

// Validation constants
export const VALIDATION_RULES = {
  MIN_AMOUNT: 1,
  MAX_COMMENT_LENGTH: 255,
  MIN_NAME_LENGTH: 1,
  MAX_NAME_LENGTH: 50,
} as const;

// Date formatting options
export const DATE_FORMATS = {
  SHORT_DATE: 'en-US',
  DATE_TIME: {
    hour: '2-digit',
    minute: '2-digit',
  } as const,
} as const;