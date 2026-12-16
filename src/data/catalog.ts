import rawCatalog from './catalog.json';
import { parseCatalogSnapshot } from '../lib/catalogImport';

export const catalog = parseCatalogSnapshot(rawCatalog);
export const products = catalog.products;
