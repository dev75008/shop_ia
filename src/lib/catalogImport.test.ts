import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildCatalogFromCsv,
  parseCatalogSnapshot,
  parseCsv,
  parsePriceToCents,
  sanitizeText,
  slugify,
} from './catalogImport';

const header =
  'id,name,category,price,short,description,details,badge,art,palette,stock,featured';

const csv = `${header}
gradin,Gradin Lueur,maison,8.90,Trois bougies.,Un bougeoir pliable.,Acier poudré|Se replie à plat,Se plie à plat,gradin,#F3DCA5|#AE3B28|#211B18,6,true
galet,Range-fils Galet,bureau,2.90,"Fini, les câbles.","Lot de 2 guides, pour le bureau.",Silicone|Adhésif,Lot de 2,galet,#8B9A9B|#6A8E7F|#E7E1D6,12,false`;

describe('parseCsv', () => {
  it('gère guillemets, virgules, retours ligne et guillemets échappés', () => {
    expect(parseCsv('a,b\r\n"x, y","dit ""bonjour"""\r\n"ligne 1\nligne 2",z')).toEqual([
      ['a', 'b'],
      ['x, y', 'dit "bonjour"'],
      ['ligne 1\nligne 2', 'z'],
    ]);
  });

  it('tolère un BOM et les lignes vides terminales', () => {
    expect(parseCsv('\ufeffa,b\n1,2\n\n')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('refuse un guillemet non fermé', () => {
    expect(() => parseCsv('a,b\n"x,y')).toThrow(/guillemet/i);
  });
});

describe('parsePriceToCents', () => {
  it.each([
    ['8.90', 890],
    ['9,90', 990],
    ['2.9', 290],
    ['0.99', 99],
    ['9.99', 999],
  ])('convertit %s en %i centimes', (raw, expected) => {
    expect(parsePriceToCents(raw)).toBe(expected);
  });

  it.each(['10.00', '10', '12.50'])('refuse le prix %s car il n’est pas sous 10 €', (raw) => {
    expect(() => parsePriceToCents(raw)).toThrow(/moins de 10/);
  });

  it.each(['0', '-1', '9.999', 'abc', '', 'Infinity'])('refuse le prix %s', (raw) => {
    expect(() => parsePriceToCents(raw)).toThrow(RangeError);
  });
});

describe('normalisation des textes', () => {
  it('génère un slug ASCII stable', () => {
    expect(slugify('Étagère Céleste — édition 2026')).toBe('etagere-celeste-edition-2026');
    expect(slugify('  Déjà   vu  ')).toBe('deja-vu');
  });

  it('retire les balises et le contenu de script', () => {
    expect(sanitizeText('<script>alert(1)</script><b>Lot</b> de 2')).toBe('Lot de 2');
    expect(sanitizeText('<img src=x onerror=alert(1)>Ami')).toBe('Ami');
    expect(sanitizeText('  un   texte\n simple ')).toBe('un texte simple');
  });
});

describe('buildCatalogFromCsv', () => {
  it('transforme un CSV valide en catalogue normalisé', () => {
    const snapshot = buildCatalogFromCsv(csv, '2026-12-17T00:00:00.000Z');

    expect(snapshot.version).toBe(1);
    expect(snapshot.currency).toBe('EUR');
    expect(snapshot.source).toBe('csv');
    expect(snapshot.generatedAt).toBe('2026-12-17T00:00:00.000Z');
    expect(snapshot.products).toHaveLength(2);
    expect(snapshot.products[0]).toEqual({
      id: 'gradin',
      slug: 'gradin-lueur',
      name: 'Gradin Lueur',
      category: 'maison',
      priceCents: 890,
      short: 'Trois bougies.',
      description: 'Un bougeoir pliable.',
      details: ['Acier poudré', 'Se replie à plat'],
      badge: 'Se plie à plat',
      art: 'gradin',
      palette: { paper: '#F3DCA5', accent: '#AE3B28', detail: '#211B18' },
      stock: 6,
      featured: true,
    });
    expect(snapshot.products[1]?.priceCents).toBe(290);
    expect(parseCatalogSnapshot(snapshot)).toEqual(snapshot);
  });

  it('applique des valeurs par défaut sûres', () => {
    const minimal = `${header}
objet,Objet Simple,maison,3.50,Une accroche.,Une description.,Un détail.,, , , ,`;
    const snapshot = buildCatalogFromCsv(minimal, '2026-12-17T00:00:00.000Z');

    expect(snapshot.products[0]).toMatchObject({
      id: 'objet',
      slug: 'objet-simple',
      badge: 'Trouvaille',
      art: 'objet',
      palette: { paper: '#F3DCA5', accent: '#AE3B28', detail: '#211B18' },
      stock: 10,
      featured: false,
    });
  });

  it('refuse les doublons de slug et d’identifiant', () => {
    const duplicate = `${header}
a,Objet Simple,maison,3.50,Accroche.,Description.,Détail.,Badge,objet,,5,false
b,Objet Simple,bureau,4.50,Accroche.,Description.,Détail.,Badge,objet,,5,false`;

    expect(() => buildCatalogFromCsv(duplicate)).toThrow(/slugs?|identifiants?|doublon/i);
  });

  it('signale la ligne fautive', () => {
    const invalid = `${header}
ok,Objet Simple,maison,3.50,Accroche.,Description.,Détail.,Badge,objet,,5,false
bad,Objet Cher,maison,12.00,Accroche.,Description.,Détail.,Badge,objet,,5,false`;

    expect(() => buildCatalogFromCsv(invalid)).toThrow(/Ligne 3.*moins de 10/);
  });

  it('refuse une catégorie inconnue, une couleur invalide et un en-tête manquant', () => {
    expect(() =>
      buildCatalogFromCsv(
        `${header}\na,Objet,inconnue,3.50,Accroche.,Description.,Détail.,Badge,objet,,5,false`,
      ),
    ).toThrow(/catégorie/i);
    expect(() =>
      buildCatalogFromCsv(
        `${header}\na,Objet,maison,3.50,Accroche.,Description.,Détail.,Badge,objet,#FFF|#AE3B28|#211B18,5,false`,
      ),
    ).toThrow(/palette|couleur/i);
    expect(() => buildCatalogFromCsv('name,category,price\nobjet,maison,3.50')).toThrow(/colonne|en-tête/i);
  });
});

describe('parseCatalogSnapshot', () => {
  it('refuse une version ou une structure invalide', () => {
    expect(() => parseCatalogSnapshot(null)).toThrow(/catalogue/i);
    expect(() => parseCatalogSnapshot({ version: 2, currency: 'EUR', products: [] })).toThrow(
      /catalogue/i,
    );
    expect(() =>
      parseCatalogSnapshot({ version: 1, currency: 'EUR', generatedAt: 'x', source: 'csv', products: [{}] }),
    ).toThrow(/catalogue/i);
  });
});

describe('catalogue de démonstration', () => {
  it('contient 12 produits originaux sous 10 € et les 5 catégories', () => {
    const demoCsv = readFileSync(resolve(process.cwd(), 'data/demo-catalog.csv'), 'utf8');
    const snapshot = buildCatalogFromCsv(demoCsv, '2026-12-17T00:00:00.000Z');

    expect(snapshot.products).toHaveLength(12);
    expect(new Set(snapshot.products.map((item) => item.category))).toEqual(
      new Set(['maison', 'bureau', 'cuisine', 'accessoires', 'voyage']),
    );
    expect(snapshot.products.every((item) => item.priceCents > 0 && item.priceCents < 1000)).toBe(
      true,
    );
    expect(snapshot.products.filter((item) => item.featured).length).toBeGreaterThanOrEqual(3);
  });
});
