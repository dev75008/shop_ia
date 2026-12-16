import type { CategoryId, CategoryInfo } from '../types';

export const CATEGORIES: readonly CategoryInfo[] = [
  {
    id: 'maison',
    label: 'Maison',
    index: '01',
    blurb: 'Éclairer, ranger, faire de la place.',
  },
  {
    id: 'bureau',
    label: 'Bureau',
    index: '02',
    blurb: 'Écrire, poser, garder les câbles au calme.',
  },
  {
    id: 'cuisine',
    label: 'Cuisine',
    index: '03',
    blurb: 'Préparer, mesurer, servir sans encombre.',
  },
  {
    id: 'accessoires',
    label: 'Accessoires',
    index: '04',
    blurb: 'Sortir léger, les mains disponibles.',
  },
  {
    id: 'voyage',
    label: 'Voyage',
    index: '05',
    blurb: 'Emporter juste ce qu’il faut.',
  },
];

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  maison: 'Maison',
  bureau: 'Bureau',
  cuisine: 'Cuisine',
  accessoires: 'Accessoires',
  voyage: 'Voyage',
};

export const CATEGORY_IDS: readonly CategoryId[] = CATEGORIES.map((category) => category.id);
