import { CATEGORIES } from '../data/categories.ts';
import type {
  CatalogProduct,
  CatalogSnapshot,
  CategoryId,
  ProductPalette,
} from '../types';

const EXPECTED_COLUMNS = [
  'id',
  'name',
  'category',
  'price',
  'short',
  'description',
  'details',
  'badge',
  'art',
  'palette',
  'stock',
  'featured',
] as const;

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
const DEFAULT_PALETTE: ProductPalette = {
  paper: '#F3DCA5',
  accent: '#AE3B28',
  detail: '#211B18',
};
const CATEGORY_VALUES = new Set<string>(CATEGORIES.map((category) => category.id));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseCsv(text: string): string[][] {
  const source = text.replace(/^\ufeff/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      if (field.length > 0) {
        throw new Error('Guillemet inattendu dans le CSV.');
      }
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[index + 1] === '\n') index += 1;
      row.push(field);
      field = '';
      rows.push(row);
      row = [];
    } else {
      field += char;
    }
  }

  if (quoted) throw new Error('Guillemet non fermé dans le CSV.');
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((candidate) => candidate.some((cell) => cell.trim() !== ''));
}

export function parsePriceToCents(raw: string): number {
  const value = raw.trim().replace(/\s/g, '');
  if (!/^\d+(?:[.,]\d+)?$/.test(value)) {
    throw new RangeError(`Prix invalide « ${raw.trim()} ».`);
  }
  const [eurosPart, centsPart = ''] = value.split(/[.,]/);
  if (centsPart.length > 2) {
    throw new RangeError(`Prix invalide « ${raw.trim()} » : deux décimales au maximum.`);
  }
  const total = Number(eurosPart) * 100 + Number(centsPart.padEnd(2, '0'));
  if (!Number.isSafeInteger(total) || total <= 0) {
    throw new RangeError(`Prix invalide « ${raw.trim()} » : le montant doit être positif.`);
  }
  if (total >= 1000) {
    throw new RangeError(
      `Prix invalide « ${raw.trim()} » : chaque produit doit coûter moins de 10 €.`,
    );
  }
  return total;
}

export function sanitizeText(value: string): string {
  return value
    .replace(/<\s*(script|style)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseBoolean(raw: string, lineNumber: number): boolean {
  const value = raw.trim().toLowerCase();
  if (value === '' || ['false', '0', 'non', 'no'].includes(value)) return false;
  if (['true', '1', 'oui', 'yes'].includes(value)) return true;
  throw new Error(`Ligne ${lineNumber} : valeur booléenne invalide « ${raw.trim()} ».`);
}

function parsePalette(raw: string, lineNumber: number): ProductPalette {
  if (raw.trim() === '') return DEFAULT_PALETTE;
  const parts = raw.split('|').map((part) => part.trim());
  if (parts.length !== 3 || !parts.every((part) => COLOR_PATTERN.test(part))) {
    throw new Error(
      `Ligne ${lineNumber} : palette invalide, trois couleurs hexadécimales sont attendues.`,
    );
  }
  const [paper, accent, detail] = parts as [string, string, string];
  return { paper, accent, detail };
}

function parseStock(raw: string, lineNumber: number): number {
  if (raw.trim() === '') return 10;
  if (!/^\d+$/.test(raw.trim())) {
    throw new Error(`Ligne ${lineNumber} : stock invalide « ${raw.trim()} ».`);
  }
  const stock = Number(raw.trim());
  if (!Number.isSafeInteger(stock) || stock > 9999) {
    throw new Error(`Ligne ${lineNumber} : stock hors limites.`);
  }
  return stock;
}

function parseDetails(raw: string): string[] {
  return raw
    .split('|')
    .map((detail) => sanitizeText(detail))
    .filter((detail) => detail !== '');
}

export function buildCatalogFromCsv(
  csvText: string,
  generatedAt = new Date().toISOString(),
): CatalogSnapshot {
  const rows = parseCsv(csvText);
  if (rows.length < 2) {
    throw new Error('Catalogue invalide : le CSV doit contenir un en-tête et au moins une ligne.');
  }

  const headers = rows[0]?.map((header) => header.trim()) ?? [];
  const known = new Set<string>(EXPECTED_COLUMNS);
  for (const header of headers) {
    if (!known.has(header)) {
      throw new Error(`En-tête CSV invalide : colonne inconnue « ${header} ».`);
    }
  }
  for (const column of EXPECTED_COLUMNS) {
    if (!headers.includes(column)) {
      throw new Error(`En-tête CSV invalide : colonne manquante « ${column} ».`);
    }
  }
  if (new Set(headers).size !== headers.length) {
    throw new Error('En-tête CSV invalide : une colonne est répétée.');
  }

  const indexByHeader = new Map(headers.map((header, index) => [header, index]));
  const cell = (row: string[], column: (typeof EXPECTED_COLUMNS)[number]): string => {
    const index = indexByHeader.get(column);
    return index === undefined ? '' : (row[index] ?? '');
  };

  const ids = new Set<string>();
  const slugs = new Set<string>();
  const products: CatalogProduct[] = [];

  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const lineNumber = rowIndex + 1;
    const row = rows[rowIndex] ?? [];
    if (row.length !== headers.length) {
      throw new Error(
        `Ligne ${lineNumber} : ${row.length} colonnes reçues au lieu de ${headers.length}.`,
      );
    }

    const name = sanitizeText(cell(row, 'name'));
    const short = sanitizeText(cell(row, 'short'));
    const description = sanitizeText(cell(row, 'description'));
    const category = cell(row, 'category').trim().toLowerCase();
    if (name === '' || short === '' || description === '') {
      throw new Error(`Ligne ${lineNumber} : nom, accroche et description sont obligatoires.`);
    }
    if (!CATEGORY_VALUES.has(category)) {
      throw new Error(`Ligne ${lineNumber} : catégorie inconnue « ${category} ».`);
    }

    let priceCents: number;
    try {
      priceCents = parsePriceToCents(cell(row, 'price'));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'prix invalide';
      throw new Error(`Ligne ${lineNumber} : ${message}`, { cause: error });
    }

    const rawId = cell(row, 'id').trim().toLowerCase();
    const id = rawId === '' ? slugify(name) : rawId;
    const slug = slugify(name);
    if (!ID_PATTERN.test(id) || !ID_PATTERN.test(slug)) {
      throw new Error(`Ligne ${lineNumber} : identifiant ou slug invalide.`);
    }
    if (ids.has(id) || slugs.has(slug)) {
      throw new Error(`Ligne ${lineNumber} : doublon d’identifiant ou de slug « ${id} / ${slug} ».`);
    }
    ids.add(id);
    slugs.add(slug);

    const rawArt = cell(row, 'art').trim().toLowerCase();
    const art = rawArt === '' ? 'objet' : rawArt;
    if (!ID_PATTERN.test(art)) {
      throw new Error(`Ligne ${lineNumber} : nom d’illustration invalide « ${art} ».`);
    }

    const rawBadge = cell(row, 'badge').trim();
    const badge = rawBadge === '' ? 'Trouvaille' : sanitizeText(rawBadge);

    products.push({
      id,
      slug,
      name,
      category: category as CategoryId,
      priceCents,
      short,
      description,
      details: parseDetails(cell(row, 'details')),
      badge,
      art,
      palette: parsePalette(cell(row, 'palette'), lineNumber),
      stock: parseStock(cell(row, 'stock'), lineNumber),
      featured: parseBoolean(cell(row, 'featured'), lineNumber),
    });
  }

  return {
    version: 1,
    generatedAt,
    source: 'csv',
    currency: 'EUR',
    products,
  };
}

function invalidCatalog(reason: string): never {
  throw new Error(`Catalogue invalide : ${reason}`);
}

function assertHexColor(value: unknown, label: string): string {
  if (typeof value !== 'string' || !COLOR_PATTERN.test(value)) {
    return invalidCatalog(`${label} n’est pas une couleur hexadécimale valide.`);
  }
  return value;
}

function assertProduct(value: unknown, index: number): CatalogProduct {
  if (!isRecord(value)) return invalidCatalog(`produit ${index} absent.`);
  const product = value;
  if (
    typeof product['id'] !== 'string' ||
    !ID_PATTERN.test(product['id']) ||
    typeof product['slug'] !== 'string' ||
    !ID_PATTERN.test(product['slug']) ||
    typeof product['name'] !== 'string' ||
    product['name'] === '' ||
    typeof product['short'] !== 'string' ||
    typeof product['description'] !== 'string' ||
    typeof product['badge'] !== 'string' ||
    typeof product['art'] !== 'string' ||
    !ID_PATTERN.test(product['art'])
  ) {
    return invalidCatalog(`produit ${index} : champs texte invalides.`);
  }
  if (typeof product['category'] !== 'string' || !CATEGORY_VALUES.has(product['category'])) {
    return invalidCatalog(`produit ${index} : catégorie invalide.`);
  }
  if (
    typeof product['priceCents'] !== 'number' ||
    !Number.isSafeInteger(product['priceCents']) ||
    product['priceCents'] <= 0 ||
    product['priceCents'] >= 1000
  ) {
    return invalidCatalog(`produit ${index} : prix invalide.`);
  }
  if (
    typeof product['stock'] !== 'number' ||
    !Number.isSafeInteger(product['stock']) ||
    product['stock'] < 0 ||
    product['stock'] > 9999
  ) {
    return invalidCatalog(`produit ${index} : stock invalide.`);
  }
  if (typeof product['featured'] !== 'boolean') {
    return invalidCatalog(`produit ${index} : featured invalide.`);
  }
  if (
    !Array.isArray(product['details']) ||
    !product['details'].every((detail) => typeof detail === 'string')
  ) {
    return invalidCatalog(`produit ${index} : détails invalides.`);
  }
  if (!isRecord(product['palette'])) {
    return invalidCatalog(`produit ${index} : palette invalide.`);
  }
  const palette = product['palette'];
  return {
    id: product['id'],
    slug: product['slug'],
    name: product['name'],
    category: product['category'] as CategoryId,
    priceCents: product['priceCents'],
    short: product['short'],
    description: product['description'],
    details: product['details'],
    badge: product['badge'],
    art: product['art'],
    palette: {
      paper: assertHexColor(palette['paper'], 'palette.paper'),
      accent: assertHexColor(palette['accent'], 'palette.accent'),
      detail: assertHexColor(palette['detail'], 'palette.detail'),
    },
    stock: product['stock'],
    featured: product['featured'],
  };
}

export function parseCatalogSnapshot(raw: unknown): CatalogSnapshot {
  if (
    !isRecord(raw) ||
    raw['version'] !== 1 ||
    raw['currency'] !== 'EUR' ||
    (raw['source'] !== 'csv' && raw['source'] !== 'demo') ||
    typeof raw['generatedAt'] !== 'string' ||
    !Array.isArray(raw['products']) ||
    raw['products'].length === 0
  ) {
    return invalidCatalog('version, devise ou structure inattendue.');
  }

  const products = raw['products'].map((entry, index) => assertProduct(entry, index + 1));
  const ids = new Set(products.map((product) => product.id));
  const slugs = new Set(products.map((product) => product.slug));
  if (ids.size !== products.length || slugs.size !== products.length) {
    return invalidCatalog('identifiants ou slugs en doublon.');
  }

  return {
    version: 1,
    generatedAt: raw['generatedAt'],
    source: raw['source'],
    currency: 'EUR',
    products,
  };
}
