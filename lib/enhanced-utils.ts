import { CURRENCY_CONFIG, DATE_FORMATS, VALIDATION_RULES } from './constants'
import type { CurrencyType } from '@/types'

// Enhanced currency utilities
export function formatCurrency(amount: number | undefined | null, currency: CurrencyType): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    amount = 0
  }
  const symbol = CURRENCY_CONFIG[currency].symbol
  return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

// Validation utilities
export function validateAmount(value: string): boolean {
  const numValue = parseFloat(value)
  return !isNaN(numValue) && numValue >= VALIDATION_RULES.MIN_AMOUNT
}

export function validateName(name: string): boolean {
  return name.length >= VALIDATION_RULES.MIN_NAME_LENGTH &&
         name.length <= VALIDATION_RULES.MAX_NAME_LENGTH
}

export function validateComment(comment: string): boolean {
  return comment.length <= VALIDATION_RULES.MAX_COMMENT_LENGTH
}

// Error handling utilities
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  return 'An unknown error occurred'
}

export function isNetworkError(error: unknown): boolean {
  return error instanceof Error && (
    error.message.includes('Network Error') ||
    error.message.includes('fetch')
  )
}

// Date utilities
export function getDaysAgo(days: number): Date {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date
}

export function isToday(date: Date): boolean {
  const today = new Date()
  return date.toDateString() === today.toDateString()
}

export function isThisWeek(date: Date): boolean {
  const weekAgo = getDaysAgo(7)
  return date >= weekAgo
}

export function isThisMonth(date: Date): boolean {
  const monthAgo = getDaysAgo(30)
  return date >= monthAgo
}

export function isThisYear(date: Date): boolean {
  const yearAgo = getDaysAgo(365)
  return date >= yearAgo
}

// Local storage utilities
export function storageGet<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue

  try {
    const item = window.localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

export function storageSet<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Silent fail
  }
}

export function storageRemove(key: string): void {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.removeItem(key)
  } catch {
    // Silent fail
  }
}

// Debounce utility
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substr(2, 9)
}

// Format file size
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Copy to clipboard
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof window === 'undefined') return false

  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for older browsers
    const textArea = document.createElement('textarea')
    textArea.value = text
    document.body.appendChild(textArea)
    textArea.select()
    const successful = document.execCommand('copy')
    document.body.removeChild(textArea)
    return successful
  }
}

// Format percentage
export function formatPercentage(value: number, total: number): number {
  if (total === 0) return 0
  return Math.round((value / total) * 100)
}

// Email validation that matches Supabase requirements
export function validateEmail(email: string): boolean {
  // More strict email validation that matches Supabase's requirements
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

  if (!emailRegex.test(email)) {
    return false;
  }

  // Additional checks to match Supabase requirements
  const domain = email.split('@')[1];
  if (!domain || domain.length < 4) {
    return false;
  }

  // Common invalid patterns that Supabase blocks
  const invalidPatterns = [
    '@test.com',
    '@example.com',
    '@mailinator.com',
    '@tempmail.org',
    '@10minutemail.com'
  ];

  return !invalidPatterns.some(pattern => email.toLowerCase().includes(pattern));
}

// Generate test email suggestions for development
export function generateTestEmail(): string[] {
  return [
    'john.doe@gmail.com',
    'jane.smith@yahoo.com',
    'test.user@outlook.com',
    'demo.account@hotmail.com',
    'sample.email@protonmail.com'
  ];
}

// Calculate relative time
export function getRelativeTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffInMs = now.getTime() - dateObj.getTime()
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))

  if (diffInDays === 0) return 'Today'
  if (diffInDays === 1) return 'Yesterday'
  if (diffInDays < 7) return `${diffInDays} days ago`
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`
  if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`
  return `${Math.floor(diffInDays / 365)} years ago`
}