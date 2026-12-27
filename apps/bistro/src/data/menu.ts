export interface MenuCategory {
  id: string;
  label: string;
}

export interface DishItem {
  id: string;
  categoryId: string;
  title: string;
  price: number;
  weight?: string;
  description: string;
  tag?: 'Хит' | 'Острое' | 'Вег';
  featured?: boolean;
  story?: string;
  image?: string;
}

export const MENU_CATEGORIES: MenuCategory[] = [
  { id: 'starters', label: 'Горячие и холодные закуски' },
  { id: 'salads', label: 'Салаты' },
  { id: 'soups', label: 'Супы и горячее' },
  { id: 'grill', label: 'Гриль и шашлык' },
  { id: 'bakery', label: 'Выпечка и десерты' },
  { id: 'drinks', label: 'Напитки и бар' },
  { id: 'kids', label: 'Детское меню' },
];

export const DISHES: DishItem[] = [
  {
    id: 'pkhali-beet',
    categoryId: 'starters',
    title: 'Пхали из свеклы',
    price: 355,
    description:
      'Традиционная закуска: перетёртые грецкие орехи с пряностями, зеленью и свеклой.',
    tag: 'Вег',
  },
  {
    id: 'pkhali-spinach',
    categoryId: 'starters',
    title: 'Пхали из шпината',
    price: 385,
    description:
      'Нежный шпинат с грецким орехом, чесноком и грузинскими специями.',
    tag: 'Вег',
  },
  {
    id: 'solnce-tbilisi',
    categoryId: 'salads',
    title: 'Солнце Тбилиси',
    price: 490,
    description:
      'Ароматные овощи, нежная говядина и пикантный хрустящий картофель в фирменном соусе.',
    tag: 'Хит',
    featured: true,
    story:
      'Традиционный грузинский салат шеф-повара, рецепт которого передаётся из поколения в поколение.',
  },
  {
    id: 'ojakhuri',
    categoryId: 'soups',
    title: 'Оджахури',
    price: 540,
    description:
      'Нежные куски свинины, обжаренные с картофелем, луком и пикантными специями.',
    tag: 'Хит',
    featured: true,
    story:
      'В переводе с грузинского «оджахури» означает «семейный, домашний» — блюдо для большого стола.',
  },
  {
    id: 'khinkali',
    categoryId: 'soups',
    title: 'Хинкали',
    price: 95,
    description:
      'Мягкое тесто с сочной начинкой. Подаётся с молотым чёрным перцем.',
    tag: 'Хит',
    featured: true,
    story:
      'Есть легенда, что хинкали символизируют горные вершины, а чёрный перец напоминает о жгучем характере горцев.',
  },
  {
    id: 'khachapuri',
    categoryId: 'bakery',
    title: 'Хачапури',
    price: 460,
    description:
      'Горячая выпечка в форме лепёшки или лодочки с тягучим сыром.',
    tag: 'Хит',
    featured: true,
    story:
      'Название вобрало в себя два понятия: «хача» — сыр и «пури» — хлеб.',
  },
  {
    id: 'bar-wine',
    categoryId: 'drinks',
    title: 'Домашнее вино и лимонады',
    price: 290,
    description:
      'В барной карте центральное место занимает вино, настоящие грузинские лимонады и пиво.',
  },
];
