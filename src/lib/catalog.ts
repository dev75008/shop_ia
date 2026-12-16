import type { CatalogFilters, CatalogProduct, SortKey } from '../types';

const priceFormatter = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
});

const nameCollator = new Intl.Collator('fr', { sensitivity: 'base' });

export function formatPrice(cents: number): string {
  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new RangeError('Le montant doit être un entier positif ou nul de centimes.');
  }
  return priceFormatter.format(cents / 100);
}

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

function compareByName(left: CatalogProduct, right: CatalogProduct): number {
  return nameCollator.compare(left.name, right.name) || left.id.localeCompare(right.id);
}

function compareForSort(left: CatalogProduct, right: CatalogProduct, sort: SortKey): number {
  switch (sort) {
    case 'selection':
      return 0;
    case 'price-asc':
      return left.priceCents - right.priceCents || compareByName(left, right);
    case 'price-desc':
      return right.priceCents - left.priceCents || compareByName(left, right);
    case 'name-asc':
      return compareByName(left, right);
  }
}

export function filterAndSortProducts(
  products: readonly CatalogProduct[],
  filters: CatalogFilters,
): CatalogProduct[] {
  const query = normalizeText(filters.query);
  const filtered = products.filter((product) => {
    if (filters.category !== 'tous' && product.category !== filters.category) {
      return false;
    }
    if (query === '') return true;
    const haystack = normalizeText(
      [product.name, product.short, product.description, product.badge].join(' '),
    );
    return haystack.includes(query);
  });

  return [...filtered].sort((left, right) => compareForSort(left, right, filters.sort));
}
