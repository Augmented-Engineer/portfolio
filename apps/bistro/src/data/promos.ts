export interface PromoItem {
  id: string;
  badge: string;
  title: string;
  highlight: string;
  subtitle: string;
  theme: 'dark' | 'warm' | 'wine';
}

export const PROMOS: PromoItem[] = [
  {
    id: 'khinkali-19',
    badge: 'Будни',
    title: 'Хинкали',
    highlight: 'по 19 ₽',
    subtitle: 'С понедельника по пятницу с 15:00 до 17:00',
    theme: 'dark',
  },
  {
    id: 'gift-dish',
    badge: 'Всем генацваликам',
    title: 'Блюдо',
    highlight: 'в подарок',
    subtitle: 'Спецпредложение для гостей ресторана. Подробности уточняйте у официанта',
    theme: 'warm',
  },
];
