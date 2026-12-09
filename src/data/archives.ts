export type Term = {
  slug: string;
  label: string;
  hiddenInFilter?: boolean;
};

/** Public categories from the live sitemap. uncategorized stays reachable and stays off the filter. */
export const categories: Term[] = [
  { slug: 'bieg', label: 'bieg' },
  { slug: 'konkurs', label: 'konkurs' },
  { slug: 'trening', label: 'trening' },
  { slug: 'uncategorized', label: 'uncategorized', hiddenInFilter: true },
];

/** Public tags from the live sitemap, with the names stored in WordPress. */
export const tags: Term[] = [
  { slug: '10edycja', label: '10edycja' },
  { slug: 'adammalysz', label: 'adammałysz' },
  { slug: 'aplikacja', label: 'aplikacja' },
  { slug: 'bieg', label: 'bieg' },
  { slug: 'globalworth', label: 'globalworth' },
  { slug: 'gokrew', label: 'gokrew' },
  { slug: 'kalendarz-ultrakrwi', label: 'kalendarz ultrakrwi' },
  { slug: 'konkurs', label: 'konkurs' },
  { slug: 'razemwgore', label: 'razemwgórę' },
  { slug: 'tdgsb', label: 'tdgsb' },
  { slug: 'ultrakrew', label: 'ultrakrew' },
  { slug: 'ultratrail', label: 'ultratrail' },
  { slug: 'zbiorka-krwi', label: 'zbiórka krwi' },
];

export const authors: Term[] = [
  { slug: 'jacek', label: 'jacek' },
  { slug: 'marcin', label: 'marcin' },
];
