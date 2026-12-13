// Параметри каталогу
export const PAGE_SIZE = 10;

export const CATEGORIES = ['Смартфони', 'Ноутбуки', 'Планшети', 'Аудіо', 'Смарт-годинники', 'Аксесуари'] as const;

export type SortKey = 'new' | 'price_asc' | 'price_desc';

export const SORTS: { key: SortKey; label: string }[] = [
  { key: 'new', label: 'Новинки' },
  { key: 'price_asc', label: 'Дешевші' },
  { key: 'price_desc', label: 'Дорожчі' },
];

export type CatalogFilters = {
  search: string;
  categories: string[];
  priceFrom: string;
  priceTo: string;
  inStockOnly: boolean;
  sort: SortKey;
};

export const DEFAULT_FILTERS: CatalogFilters = {
  search: '',
  categories: [],
  priceFrom: '',
  priceTo: '',
  inStockOnly: false,
  sort: 'new',
};

// Екранування символів шаблону LIKE (% і _), щоб шукати їх буквально
export function likePattern(text: string): string {
  return `%${text.trim().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

export function activeFilterCount(f: CatalogFilters): number {
  return (
    (f.categories.length ? 1 : 0) + (f.priceFrom ? 1 : 0) + (f.priceTo ? 1 : 0) + (f.inStockOnly ? 1 : 0)
  );
}
