
import { places } from './places';

const getStops = ids =>
  ids
    .map(id => places.find(place => place.id === id))
    .filter(Boolean);

export const audioTours = [
  {
    id: 'history',
    title: 'История Якутии',
    titleEn: 'History of Yakutia',
    description:
      'Познакомьтесь с историей городов, музеев и культурным наследием Якутии.',
    featured: true,
    image: places.find(p => p.id === 1)?.image,
    stops: getStops([2, 3, 6, 9, 10, 15]),
  },
  {
    id: 'nature',
    title: 'Природа Якутии',
    titleEn: 'Nature of Yakutia',
    description:
      'Путешествие по уникальным природным достопримечательностям.',
    image: places.find(p => p.id === 1)?.image,
    stops: getStops([1, 4, 5, 14]),
  },
];

export const individualTours = places.map(place => ({
  id: `place-${place.id}`,
  title: place.name,
  description: place.description,
  image: place.image,
  stops: [place],
}));

export function getTourStops(tour, language) {
  return tour.stops.filter(place =>
    language === 'en-US'
      ? Boolean(place.descriptionEn)
      : Boolean(place.description)
  );
}
