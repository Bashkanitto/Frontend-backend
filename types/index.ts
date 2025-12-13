// Core entity types
export interface User {
  id: string;
  username: string;
  email: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  userId: string;
}

export interface Wallet {
  id: number;
  name: string;
  amount: number;
  icon: string;
  userId: string;
}

export interface Transaction {
  id: string;
  type: 'expense' | 'income';
  amount: number;
  comment: string;
  walletId: number;
  categoryId?: string;
  date: string;
  userId: string;
}

// UI State types
export type TransactionType = Transaction['type'];
export type CurrencyType = 'USD' | 'EUR' | 'KZT';
export type Language = 'en' | 'ru' | 'kk';
export type TimePeriod = 'week' | 'month' | 'year' | 'all';
export type SortField = 'date' | 'amount';
export type SortOrder = 'asc' | 'desc';
export type DateFilterType = 'all' | 'week' | 'month' | 'year';

// Form types
export interface CreateTransactionData {
  type: TransactionType;
  amount: number;
  comment: string;
  walletId: number;
  categoryId?: string;
  date: string;
  userId: string;
}

export interface UpdateTransactionData {
  type?: TransactionType;
  amount?: number;
  comment?: string;
  walletId?: number;
  categoryId?: string;
  date?: string;
  userId?: string;
}

export interface CreateCategoryData {
  name: string;
  icon: string;
  userId: string;
}

export interface CreateWalletData {
  name: string;
  amount: number;
  icon: string;
  userId: string;
}

// Modal types
export interface ModalState {
  [key: string]: any;
  addTransaction?: boolean;
  editTransaction?: { transaction: Transaction };
  addCategory?: boolean;
  addWallet?: boolean;
  account?: boolean;
}

// Chart data types
export interface ChartDataPoint {
  date: string;
  balance: number;
}

export interface CategoryDataPoint {
  name: string;
  value: number;
  percentage: number;
  icon: string;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  success: boolean;
}

// Error types
export interface AppError {
  message: string;
  code?: string;
  details?: any;
}