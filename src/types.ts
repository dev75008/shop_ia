export type CategoryId = 'maison' | 'bureau' | 'cuisine' | 'accessoires' | 'voyage';

export interface CategoryInfo {
  id: CategoryId;
  label: string;
  index: string;
  blurb: string;
}

export interface ProductPalette {
  paper: string;
  accent: string;
  detail: string;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  priceCents: number;
  short: string;
  description: string;
  details: string[];
  badge: string;
  art: string;
  palette: ProductPalette;
  stock: number;
  featured: boolean;
}

export interface CatalogSnapshot {
  version: 1;
  generatedAt: string;
  source: 'demo' | 'csv';
  currency: 'EUR';
  products: CatalogProduct[];
}

export type SortKey = 'selection' | 'price-asc' | 'price-desc' | 'name-asc';

export interface CatalogFilters {
  query: string;
  category: CategoryId | 'tous';
  sort: SortKey;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface PricedCartLine {
  product: CatalogProduct;
  quantity: number;
  lineTotalCents: number;
}

export interface CartSummary {
  lines: PricedCartLine[];
  itemCount: number;
  subtotalCents: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
