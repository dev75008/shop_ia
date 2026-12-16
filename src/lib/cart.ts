import type {
  CartLine,
  CartSummary,
  CatalogProduct,
  PricedCartLine,
  StorageLike,
} from '../types';

export const CART_STORAGE_KEY = 'rr.cart.v1';

function clampQuantity(quantity: unknown): number {
  if (typeof quantity !== 'number' || !Number.isFinite(quantity)) return 0;
  return Math.max(0, Math.floor(quantity));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function addToCart(
  lines: readonly CartLine[],
  product: CatalogProduct,
  quantity = 1,
): CartLine[] {
  const increment = clampQuantity(quantity);
  if (increment === 0 || product.stock <= 0) return [...lines];

  const existing = lines.find((line) => line.productId === product.id);
  const nextQuantity = Math.min(product.stock, (existing?.quantity ?? 0) + increment);

  if (existing) {
    return lines.map((line) =>
      line.productId === product.id ? { productId: product.id, quantity: nextQuantity } : line,
    );
  }
  return [...lines, { productId: product.id, quantity: nextQuantity }];
}

export function removeFromCart(lines: readonly CartLine[], productId: string): CartLine[] {
  return lines.filter((line) => line.productId !== productId);
}

export function setCartQuantity(
  lines: readonly CartLine[],
  product: CatalogProduct,
  quantity: number,
): CartLine[] {
  const requested = clampQuantity(quantity);
  if (requested === 0 || product.stock <= 0) return removeFromCart(lines, product.id);

  const nextQuantity = Math.min(requested, product.stock);
  const exists = lines.some((line) => line.productId === product.id);
  if (!exists) return [...lines, { productId: product.id, quantity: nextQuantity }];
  return lines.map((line) =>
    line.productId === product.id ? { productId: product.id, quantity: nextQuantity } : line,
  );
}

export function serializeCart(lines: readonly CartLine[]): string {
  return JSON.stringify({
    version: 1,
    lines: lines.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
    })),
  });
}

export function parseStoredCart(
  raw: string | null,
  products: readonly CatalogProduct[],
): CartLine[] {
  if (!raw) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!isRecord(parsed) || parsed['version'] !== 1 || !Array.isArray(parsed['lines'])) {
    return [];
  }

  const productById = new Map(products.map((product) => [product.id, product]));
  const merged = new Map<string, number>();

  for (const candidate of parsed['lines']) {
    if (!isRecord(candidate)) continue;
    const productId = candidate['productId'];
    const quantity = clampQuantity(candidate['quantity']);
    if (typeof productId !== 'string' || quantity === 0) continue;
    const product = productById.get(productId);
    if (!product || product.stock <= 0) continue;
    merged.set(productId, (merged.get(productId) ?? 0) + quantity);
  }

  return [...merged.entries()].map(([productId, quantity]) => {
    const product = productById.get(productId);
    return {
      productId,
      quantity: Math.min(quantity, product?.stock ?? 0),
    };
  });
}

export function loadCart(
  storage: Pick<StorageLike, 'getItem'> | undefined,
  products: readonly CatalogProduct[],
): CartLine[] {
  if (!storage) return [];
  try {
    return parseStoredCart(storage.getItem(CART_STORAGE_KEY), products);
  } catch {
    return [];
  }
}

export function saveCart(
  storage: Pick<StorageLike, 'setItem'> | undefined,
  lines: readonly CartLine[],
): void {
  if (!storage) return;
  try {
    storage.setItem(CART_STORAGE_KEY, serializeCart(lines));
  } catch {
    // Le panier reste utilisable en mémoire si le stockage est indisponible.
  }
}

export function summarizeCart(
  lines: readonly CartLine[],
  products: readonly CatalogProduct[],
): CartSummary {
  const productById = new Map(products.map((product) => [product.id, product]));
  const pricedLines: PricedCartLine[] = [];
  let itemCount = 0;
  let subtotalCents = 0;

  for (const line of lines) {
    const product = productById.get(line.productId);
    if (!product || product.stock <= 0) continue;
    const quantity = Math.min(clampQuantity(line.quantity), product.stock);
    if (quantity === 0) continue;
    const lineTotalCents = quantity * product.priceCents;
    pricedLines.push({ product, quantity, lineTotalCents });
    itemCount += quantity;
    subtotalCents += lineTotalCents;
  }

  return { lines: pricedLines, itemCount, subtotalCents };
}
