
import { places } from './places';
import { museums } from './museums';
import { hotels } from './hotels';

const normalize = value =>
  String(value || '').trim().toLowerCase();

const placeItems = places.map(place => {
  const museum = museums.find(
    item => normalize(item.name) === normalize(place.name)
  );

  return {
    ...place,
    mapId: `place-${place.id}`,
    placeId: place.id,
    museumId: museum?.id,
    price: museum?.price,
    city: museum?.city || place.ulus,
    type: museum ? 'museum' : 'place',
  };
});

const museumItems = museums
  .filter(museum =>
    !places.some(
      place =>
        normalize(place.name) === normalize(museum.name)
    )
  )
  .map(museum => ({
    ...museum,
    mapId: `museum-${museum.id}`,
    museumId: museum.id,
    type: 'museum',
    category: 'Музей',
    ulus: museum.city,
  }));

const hotelItems = hotels.map(hotel => ({
  ...hotel,
  mapId: `hotel-${hotel.id}`,
  hotelId: hotel.id,
  type: 'hotel',
  category: 'Отель',
  ulus: hotel.city,
}));

export const mapItems = [
  ...placeItems,
  ...museumItems,
  ...hotelItems,
];

export function getMarkerColor(item) {
  if (
    item.type === 'museum' ||
    item.category === 'Музей'
  ) {
    return '#A13C30';
  }

  if (item.type === 'hotel') {
    return '#426C91';
  }

  return '#527B70';
}

export function getMarkerIcon(item) {
  if (
    item.type === 'museum' ||
    item.category === 'Музей'
  ) {
    return 'business-outline';
  }

  if (item.type === 'hotel') {
    return 'bed-outline';
  }

  return 'location-outline';
}
