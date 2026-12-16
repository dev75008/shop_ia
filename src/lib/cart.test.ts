import { describe, expect, it, vi } from 'vitest';
import type { CatalogProduct, CartLine } from '../types';
import {
  CART_STORAGE_KEY,
  addToCart,
  loadCart,
  parseStoredCart,
  removeFromCart,
  saveCart,
  serializeCart,
  setCartQuantity,
  summarizeCart,
} from './cart';

function product(overrides: Partial<CatalogProduct> = {}): CatalogProduct {
  return {
    id: 'gradin',
    slug: 'gradin-lueur',
    name: 'Gradin Lueur',
    category: 'maison',
    priceCents: 890,
    short: 'Trois bougies, un seul pli.',
    description: 'Un bougeoir pliable.',
    details: ['Acier poudré'],
    badge: 'Se plie à plat',
    art: 'gradin',
    palette: { paper: '#F3DCA5', accent: '#AE3B28', detail: '#211B18' },
    stock: 3,
    featured: true,
    ...overrides,
  };
}

const gradin = product();
const galet = product({
  id: 'galet',
  slug: 'range-fils-galet',
  name: 'Range-fils Galet',
  category: 'bureau',
  priceCents: 290,
  stock: 10,
});
const rupture = product({
  id: 'rupture',
  slug: 'coussin-rupture',
  name: 'Coussin en rupture',
  stock: 0,
});
const products = [gradin, galet, rupture];

describe('addToCart', () => {
  it('crée une ligne à quantité 1', () => {
    expect(addToCart([], gradin)).toEqual([{ productId: 'gradin', quantity: 1 }]);
  });

  it('fusionne un ajout sur le même produit', () => {
    const once = addToCart([], gradin);
    const twice = addToCart(once, gradin);

    expect(twice).toEqual([{ productId: 'gradin', quantity: 2 }]);
  });

  it('plafonne à la quantité disponible', () => {
    const lines = addToCart([], gradin, 50);

    expect(lines).toEqual([{ productId: 'gradin', quantity: 3 }]);
  });

  it('ignore un produit en rupture et une quantité non positive', () => {
    expect(addToCart([], rupture)).toEqual([]);
    expect(addToCart([], gradin, 0)).toEqual([]);
    expect(addToCart([], gradin, -2)).toEqual([]);
  });

  it('tronque une quantité décimale', () => {
    expect(addToCart([], gradin, 1.9)).toEqual([{ productId: 'gradin', quantity: 1 }]);
  });

  it('ne modifie pas la liste reçue', () => {
    const source: CartLine[] = [{ productId: 'galet', quantity: 1 }];
    addToCart(source, gradin);

    expect(source).toEqual([{ productId: 'galet', quantity: 1 }]);
  });
});

describe('setCartQuantity', () => {
  it('met à jour la quantité sans dépasser le stock', () => {
    expect(setCartQuantity([{ productId: 'gradin', quantity: 1 }], gradin, 8)).toEqual([
      { productId: 'gradin', quantity: 3 },
    ]);
  });

  it('retire la ligne quand la quantité tombe à zéro ou devient invalide', () => {
    expect(setCartQuantity([{ productId: 'gradin', quantity: 1 }], gradin, 0)).toEqual([]);
    expect(setCartQuantity([{ productId: 'gradin', quantity: 1 }], gradin, -3)).toEqual([]);
    expect(
      setCartQuantity([{ productId: 'gradin', quantity: 1 }], gradin, Number.NaN),
    ).toEqual([]);
  });

  it('arrondit vers le bas une quantité décimale', () => {
    expect(setCartQuantity([{ productId: 'gradin', quantity: 1 }], gradin, 2.8)).toEqual([
      { productId: 'gradin', quantity: 2 },
    ]);
  });

  it('retire une ligne dont le stock est nul', () => {
    expect(setCartQuantity([{ productId: 'rupture', quantity: 1 }], rupture, 1)).toEqual([]);
  });
});

describe('removeFromCart', () => {
  it('retire uniquement le produit visé', () => {
    const lines: CartLine[] = [
      { productId: 'gradin', quantity: 2 },
      { productId: 'galet', quantity: 1 },
    ];

    expect(removeFromCart(lines, 'gradin')).toEqual([{ productId: 'galet', quantity: 1 }]);
  });
});

describe('persistance du panier', () => {
  it('sérialise et relit les lignes', () => {
    const lines: CartLine[] = [
      { productId: 'gradin', quantity: 2 },
      { productId: 'galet', quantity: 1 },
    ];

    expect(parseStoredCart(serializeCart(lines), products)).toEqual(lines);
  });

  it.each([null, '', 'pas-du-json', '{}', '{"version":2,"lines":[]}', 'null'])(
    'retourne un panier vide pour %s',
    (raw) => {
      expect(parseStoredCart(raw, products)).toEqual([]);
    },
  );

  it('ignore les lignes inconnues, fusionne les doublons et plafonne au stock', () => {
    const raw = JSON.stringify({
      version: 1,
      lines: [
        { productId: 'gradin', quantity: 2 },
        { productId: 'gradin', quantity: 4 },
        { productId: 'inconnu', quantity: 1 },
        { productId: 'galet', quantity: -2 },
        { productId: 'rupture', quantity: 1 },
        { productId: 'galet', quantity: 2.8 },
      ],
    });

    expect(parseStoredCart(raw, products)).toEqual([
      { productId: 'gradin', quantity: 3 },
      { productId: 'galet', quantity: 2 },
    ]);
  });

  it('charge et enregistre sans propager une erreur de stockage', () => {
    const storage = {
      getItem: vi.fn(() => JSON.stringify({ version: 1, lines: [{ productId: 'galet', quantity: 1 }] })),
      setItem: vi.fn(),
    };

    expect(loadCart(storage, products)).toEqual([{ productId: 'galet', quantity: 1 }]);
    saveCart(storage, [{ productId: 'galet', quantity: 1 }]);

    expect(storage.getItem).toHaveBeenCalledWith(CART_STORAGE_KEY);
    expect(storage.setItem).toHaveBeenCalledWith(
      CART_STORAGE_KEY,
      serializeCart([{ productId: 'galet', quantity: 1 }]),
    );
  });

  it('reste utilisable si le stockage lève une exception', () => {
    const storage = {
      getItem: vi.fn(() => {
        throw new Error('bloqué');
      }),
      setItem: vi.fn(() => {
        throw new Error('quota');
      }),
    };

    expect(loadCart(storage, products)).toEqual([]);
    expect(() => saveCart(storage, [{ productId: 'galet', quantity: 1 }])).not.toThrow();
    expect(loadCart(undefined, products)).toEqual([]);
    expect(() => saveCart(undefined, [])).not.toThrow();
  });
});

describe('summarizeCart', () => {
  it('calcule les totaux en centimes et ignore les lignes invalides', () => {
    const summary = summarizeCart(
      [
        { productId: 'gradin', quantity: 2 },
        { productId: 'galet', quantity: 1 },
        { productId: 'inconnu', quantity: 4 },
      ],
      products,
    );

    expect(summary.itemCount).toBe(3);
    expect(summary.subtotalCents).toBe(2 * 890 + 290);
    expect(summary.lines.map((line) => [line.product.id, line.quantity, line.lineTotalCents])).toEqual([
      ['gradin', 2, 1780],
      ['galet', 1, 290],
    ]);
  });

  it('retourne un résumé vide sans lignes', () => {
    expect(summarizeCart([], products)).toEqual({
      lines: [],
      itemCount: 0,
      subtotalCents: 0,
    });
  });
});
