import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CatalogProduct, CartLine } from '../types';
import {
  CART_STORAGE_KEY,
  addToCart,
  loadCart,
  removeFromCart,
  saveCart,
  setCartQuantity,
  summarizeCart,
} from '../lib/cart';

interface UseCartOptions {
  products: readonly CatalogProduct[];
  onAnnounce: (message: string) => void;
}

function browserStorage(): Storage | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export function useCart({ products, onAnnounce }: UseCartOptions) {
  const [lines, setLines] = useState<CartLine[]>(() => loadCart(browserStorage(), products));

  const summary = useMemo(() => summarizeCart(lines, products), [lines, products]);

  useEffect(() => {
    saveCart(browserStorage(), lines);
  }, [lines]);

  useEffect(() => {
    function handleStorage(event: StorageEvent): void {
      if (event.key === null || event.key === CART_STORAGE_KEY) {
        setLines(loadCart(browserStorage(), products));
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [products]);

  const add = useCallback(
    (product: CatalogProduct, quantity = 1): void => {
      setLines((current) => addToCart(current, product, quantity));
      onAnnounce(`${product.name} ajouté au panier.`);
    },
    [onAnnounce],
  );

  const setQuantity = useCallback(
    (product: CatalogProduct, quantity: number): void => {
      setLines((current) => setCartQuantity(current, product, quantity));
      if (quantity <= 0) {
        onAnnounce(`${product.name} retiré du panier.`);
      } else {
        const nextQuantity = Math.min(Math.floor(quantity), product.stock);
        onAnnounce(`Quantité de ${product.name} mise à jour : ${nextQuantity}.`);
      }
    },
    [onAnnounce],
  );

  const remove = useCallback(
    (productId: string): void => {
      setLines((current) => removeFromCart(current, productId));
      const name = products.find((product) => product.id === productId)?.name ?? 'Article';
      onAnnounce(`${name} retiré du panier.`);
    },
    [onAnnounce, products],
  );

  const clear = useCallback((): void => {
    setLines([]);
  }, []);

  return { lines, summary, add, setQuantity, remove, clear };
}
