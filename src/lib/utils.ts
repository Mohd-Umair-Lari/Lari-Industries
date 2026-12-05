import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ProductCategory } from '@/types/product';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUSD(amount: number, unit?: string): string {
  if (amount === 0 && unit?.toLowerCase().includes('custom')) {
    return 'Custom Choice';
  }
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  return unit ? `${formatted} ${unit}` : formatted;
}

export const formatPrice = formatUSD;

export const VALID_PROMO_CODES: Record<string, { percent: number; label: string }> = {
  SAFETY10: { percent: 10, label: '10% Industrial Safety Discount' },
  LARI2026: { percent: 15, label: '15% New Year 2026 Privilege' },
  BULK20: { percent: 20, label: '20% Bulk Industrial Order Discount' },
};

export const CATEGORY_MIN_ORDER: Record<
  Exclude<ProductCategory, 'All'>,
  { minQty: number; unit: string }
> = {
  'Raw Hides': { minQty: 10, unit: 'pcs' },
  Aprons: { minQty: 5, unit: 'pcs' },
  'Asbestos Gloves': { minQty: 10, unit: 'pcs' },
  'Export Gloves': { minQty: 50, unit: 'pcs' },
  'Welder Gloves': { minQty: 20, unit: 'pcs' },
  'Leg Guards & Spats': { minQty: 50, unit: 'pcs' },
  'Harness Leather': { minQty: 50, unit: 'kg' },
  'Hosiery Gloves': { minQty: 100, unit: 'pcs' },
  'Kevlar Gloves': { minQty: 10, unit: 'pcs' },
  'Leather Sheets': { minQty: 50, unit: 'kg' },
  'Leather Washers': { minQty: 100, unit: 'pcs' },
  'Leather Straps': { minQty: 40, unit: 'pcs' },
  Tarpaulin: { minQty: 5, unit: 'pcs' },
};

export function getMinOrderQuantity(category: ProductCategory): number {
  if (category === 'All') return 1;
  return CATEGORY_MIN_ORDER[category]?.minQty ?? 1;
}

export function getMinOrderUnit(category: ProductCategory): string {
  if (category === 'All') return 'pcs';
  return CATEGORY_MIN_ORDER[category]?.unit ?? 'pcs';
}

export function getMinOrderLabel(category: ProductCategory): string {
  if (category === 'All') return '1 pcs';
  const entry = CATEGORY_MIN_ORDER[category];
  return entry ? `${entry.minQty} ${entry.unit}` : '1 pcs';
}
