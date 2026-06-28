import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, fmt: string = 'MMM d, yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, fmt);
}

export function formatTime(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'h:mm a');
}

export function formatRelative(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function truncate(str: string, length: number = 100): string {
  if (str.length <= length) return str;
  return str.slice(0, length).trimEnd() + '...';
}

export function generateInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    food: '#ef4444',
    attraction: '#3b82f6',
    transport: '#f59e0b',
    accommodation: '#8b5cf6',
    shopping: '#ec4899',
    entertainment: '#14b8a6',
    outdoor: '#22c55e',
    culture: '#f97316',
    nightlife: '#6366f1',
    other: '#6b7280',
  };
  return colors[category.toLowerCase()] || colors.other;
}

export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    food: '🍽️',
    attraction: '🏛️',
    transport: '🚗',
    accommodation: '🏨',
    shopping: '🛍️',
    entertainment: '🎭',
    outdoor: '🌲',
    culture: '🎨',
    nightlife: '🌙',
    other: '📍',
  };
  return icons[category.toLowerCase()] || icons.other;
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'An unexpected error occurred';
}
