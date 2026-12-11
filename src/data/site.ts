export const site = {
  name: 'Ultrakrew',
  url: 'https://ultrakrew.pl',
  description: 'Strona stowarzyszenia Ultrakrew. Promujemy oddawanie krwi i aktywność fizyczną.',
  measurementId: 'G-983C021M3S',
  measurementNote:
    'Liczymy odwiedziny i otwarte strony. Odbiorcą jest Google. Zgodę możesz wycofać w stopce.',
  bankAccount: '61 1140 2004 0000 3102 7724 0348',
  email: 'mail@ultrakrew.pl',
  phone: '534 106 539',
  address: ['Gen. Kazimierza Sosnkowskiego 1C/8', '80-041 Gdańsk'],
  registration: {
    form: 'Stowarzyszenie rejestrowe',
    krs: '0000700359',
    regon: '36857218000000',
    nip: '5833269214',
  },
  mission:
    'Misją Ultrakrwi jest promocja honorowego oddawania krwi i aktywności na świeżym powietrzu. Co roku organizujemy ogólnopolskie kampanie społeczne, zimową i letnią Ultrakrew.',
} as const;

export type MenuLink = { href: string; label: string };
export type MenuItem = MenuLink | { label: string; children: MenuLink[] };

export const menu: MenuItem[] = [
  { href: '/wsparcie/', label: 'Wesprzyj akcję' },
  { href: '/blog/', label: 'blog' },
  { href: '/nasz-team/', label: 'nasz team' },
  {
    label: 'Dokumenty',
    children: [
      { href: '/regulamin/', label: 'Regulamin' },
      { href: '/statut/', label: 'Statut' },
      { href: '/aplikacja/', label: 'Aplikacja' },
    ],
  },
  { href: '/o-nas/', label: 'O nas' },
  { href: '/konkurs-kalendarzowy-2027/', label: 'Konkurs kalendarzowy 2027' },
];

export function isMenuGroup(item: MenuItem): item is { label: string; children: MenuLink[] } {
  return 'children' in item;
}
