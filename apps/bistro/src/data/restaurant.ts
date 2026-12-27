export interface RestaurantInfo {
  name: string;
  tagline: string;
  city: string;
  address: string;
  phoneDisplay: string;
  phoneHref: string;
  hours: string;
  legal: {
    entity: string;
    inn: string;
    kpp: string;
    ogrn: string;
    address: string;
  };
  map: {
    lat: number;
    lng: number;
    zoom: number;
  };
}

export const RESTAURANT: RestaurantInfo = {
  name: 'Грузинский дом',
  tagline: 'Ресторан грузинской кухни в центре города',
  city: 'Москва',
  address: 'г. Москва, ул. Примерная, д. 12',
  phoneDisplay: '+7 (999) 000-00-00',
  phoneHref: 'tel:+79990000000',
  hours: 'ПН–ВС с 12:00 до 00:00',
  legal: {
    entity: 'ООО «Милано-4»',
    inn: '7329005929',
    kpp: '130001001',
    ogrn: '1117329003780',
    address: '101000, г. Москва, ул. Примерная, д. 12',
  },
  map: {
    lat: 54.1867,
    lng: 45.1839,
    zoom: 16,
  },
};
