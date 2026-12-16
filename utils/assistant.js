
import { places } from '../data/places';
import { museums } from '../data/museums';
import { hotels } from '../data/hotels';

export function getAssistantAnswer(question, language = 'ru') {
  const q = question.toLowerCase().trim();
  const en = language === 'en';

  if (/билет|заказ|ticket|order/.test(q)) {
    return {
      text: en
        ? 'You can find your tickets and bookings in My Orders.'
        : 'Ваши билеты и бронирования находятся в разделе «Мои заказы».',
      route: 'Orders',
    };
  }

  if (/карт|map/.test(q)) {
    return {
      text: en
        ? 'Open the map to explore Yakutia.'
        : 'На карте вы можете посмотреть достопримечательности Якутии.',
      route: 'Main',
      params: { screen: 'Map' },
    };
  }

  if (/музе|museum/.test(q)) {
    const found = q.includes('якутск')
      ? museums.filter(m => m.city === 'Якутск')
      : museums;

    return {
      text: en
        ? `Museums in our guide: ${found.map(m => m.name).join(', ')}.`
        : `В нашем путеводителе представлены: ${found.map(m => m.name).join(', ')}.`,
      route: 'Tickets',
    };
  }

  if (/отел|гостиниц|hotel/.test(q)) {
    return {
      text: en
        ? `Our demo hotel catalog contains ${hotels.length} accommodation options.`
        : `В нашем каталоге ${hotels.length} вариантов проживания. Стоимость от ${Math.min(...hotels.map(h => h.price))} рублей за ночь.`,
      route: 'Hotels',
    };
  }

  if (/аудио|экскурси|audio|tour/.test(q)) {
    return {
      text: en
        ? 'Audio tours are available in the Listen section.'
        : 'Аудиоэкскурсии доступны в разделе «Слушать».',
      route: 'Main',
      params: { screen: 'Guide' },
    };
  }

  if (/ысыах|ysyakh/.test(q)) {
    return {
      text: en
        ? 'Ysyakh is a traditional summer festival of the Sakha people.'
        : 'Ысыах — традиционный летний праздник народа саха, посвящённый обновлению природы и началу лета.',
      route: 'History',
    };
  }

  const place = places.find(item => {
    const name = item.name || item.title || '';

    return name.length > 2 &&
      q.includes(name.toLowerCase());
  }) || places.find(item =>
    /ленск|lena pillars/.test(q) &&
    /ленские столбы/i.test(item.name || item.title || '')
  );

  if (place) {
    return {
      text: en
        ? place.descriptionEn ||
          'This attraction is available in our travel guide.'
        : place.description ||
          place.text ||
          place.name ||
          place.title,
      route: 'PlaceDetails',
      params: { id: place.id },
    };
  }

  if (/привет|здравствуй|hello|hi\b/.test(q)) {
    return {
      text: en
        ? 'Hello! I am Aartyk, your guide to Yakutia.'
        : 'Здравствуйте! Я Аартык, ваш помощник в путешествии по Якутии.',
    };
  }

  return {
    text: en
      ? 'Ask me about museums, hotels, attractions or audio tours.'
      : 'Спросите меня о музеях, гостиницах, достопримечательностях или аудиоэкскурсиях Якутии.',
  };
}
