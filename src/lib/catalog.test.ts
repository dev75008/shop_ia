import { describe, expect, it } from 'vitest';
import type { CatalogProduct } from '../types';
import { filterAndSortProducts, formatPrice, normalizeText } from './catalog';

function product(overrides: Partial<CatalogProduct> = {}): CatalogProduct {
  return {
    id: 'etagere',
    slug: 'etagere-pliante',
    name: 'Étagère Pliante',
    category: 'maison',
    priceCents: 890,
    short: 'Deux étages, un seul geste.',
    description: 'Une petite étagère murale qui se déplie.',
    details: ['Deux étages', 'Fixation aimantée'],
    badge: 'Se plie',
    art: 'etagere',
    palette: { paper: '#F3DCA5', accent: '#AE3B28', detail: '#211B18' },
    stock: 8,
    featured: false,
    ...overrides,
  };
}

const products = [
  product(),
  product({
    id: 'bol',
    slug: 'bol-matin',
    name: 'Bol Matin',
    category: 'cuisine',
    priceCents: 490,
    short: 'Le bol qui reste dans la main.',
    description: 'Un bol simple pour le petit-déjeuner.',
    featured: true,
  }),
  product({
    id: 'carnet',
    slug: 'carnet-poche',
    name: 'Carnet de Poche',
    category: 'bureau',
    priceCents: 390,
    short: 'Pour noter ce qui presse.',
    description: 'Un carnet fin à glisser dans une poche.',
  }),
];

describe('formatPrice', () => {
  it('formate les centimes en euros français', () => {
    expect(formatPrice(0).replace(/[\u00a0\u202f]/g, ' ')).toBe('0,00 €');
    expect(formatPrice(890).replace(/[\u00a0\u202f]/g, ' ')).toBe('8,90 €');
    expect(formatPrice(123450).replace(/[\u00a0\u202f]/g, ' ')).toBe('1 234,50 €');
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'refuse le montant invalide %s',
    (cents) => {
      expect(() => formatPrice(cents)).toThrow(RangeError);
    },
  );
});

describe('normalizeText', () => {
  it('retire casse, accents et espaces superflus', () => {
    expect(normalizeText('  Étagère CÉLESTE  ')).toBe('etagere celeste');
    expect(normalizeText('Crème brûlée')).toBe('creme brulee');
  });
});

describe('filterAndSortProducts', () => {
  it('retrouve un produit sans exiger ses accents', () => {
    const result = filterAndSortProducts(products, {
      query: 'etagere',
      category: 'tous',
      sort: 'selection',
    });

    expect(result.map((item) => item.name)).toEqual(['Étagère Pliante']);
  });

  it('cherche aussi dans l’accroche et la description', () => {
    expect(
      filterAndSortProducts(products, {
        query: 'murale',
        category: 'tous',
        sort: 'selection',
      }).map((item) => item.id),
    ).toEqual(['etagere']);
    expect(
      filterAndSortProducts(products, {
        query: 'PRESSE',
        category: 'tous',
        sort: 'selection',
      }).map((item) => item.id),
    ).toEqual(['carnet']);
  });

  it('combine catégorie et recherche en ET', () => {
    const result = filterAndSortProducts(products, {
      query: 'bol',
      category: 'maison',
      sort: 'selection',
    });

    expect(result).toEqual([]);
  });

  it('conserve l’ordre de sélection par défaut', () => {
    const result = filterAndSortProducts(products, {
      query: '',
      category: 'tous',
      sort: 'selection',
    });

    expect(result.map((item) => item.id)).toEqual(['etagere', 'bol', 'carnet']);
  });

  it('trie par prix croissant puis nom', () => {
    const result = filterAndSortProducts(products, {
      query: '',
      category: 'tous',
      sort: 'price-asc',
    });

    expect(result.map((item) => item.id)).toEqual(['carnet', 'bol', 'etagere']);
  });

  it('trie par prix décroissant', () => {
    const result = filterAndSortProducts(products, {
      query: '',
      category: 'tous',
      sort: 'price-desc',
    });

    expect(result.map((item) => item.id)).toEqual(['etagere', 'bol', 'carnet']);
  });

  it('trie par nom français', () => {
    const result = filterAndSortProducts(products, {
      query: '',
      category: 'tous',
      sort: 'name-asc',
    });

    expect(result.map((item) => item.id)).toEqual(['bol', 'carnet', 'etagere']);
  });

  it('ne modifie jamais le tableau source', () => {
    const source = [...products];
    filterAndSortProducts(source, { query: '', category: 'tous', sort: 'price-desc' });

    expect(source.map((item) => item.id)).toEqual(['etagere', 'bol', 'carnet']);
  });
});
