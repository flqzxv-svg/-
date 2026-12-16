
import React, {
  useState,
  useMemo,
  useEffect,
} from 'react';

import { mapItems } from '../data/mapItems';

import MapLayout, {
  filterPlaces,
  hasCoordinates,
} from './MapLayout';

export default function MapScreen({
  route,
  navigation,
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Все места');
  const [selected, setSelected] = useState(null);

  const selectedPlace = route.params?.selectedPlace;

  const results = useMemo(
    () => filterPlaces(mapItems, search, filter),
    [search, filter]
  );

  useEffect(() => {
    if (selectedPlace == null) return;

    const id =
      typeof selectedPlace === 'object'
        ? selectedPlace.id
        : selectedPlace;

    const place = mapItems.find(
      item =>
        item.placeId != null &&
        String(item.placeId) === String(id)
    );

    if (place) {
      setSearch('');
      setFilter('Все места');
      setSelected(place);
    }
  }, [selectedPlace]);

  const mapUrl = useMemo(() => {
    const base =
      'https://www.openstreetmap.org/export/embed.html';

    if (!selected || !hasCoordinates(selected)) {
      return base +
        '?bbox=105,55,160,75&layer=mapnik';
    }

    const lat = Number(selected.latitude);
    const lon = Number(selected.longitude);

    const bbox = [
      lon - 0.08,
      lat - 0.04,
      lon + 0.08,
      lat + 0.04,
    ].join(',');

    return (
      base +
      '?bbox=' +
      encodeURIComponent(bbox) +
      '&layer=mapnik&marker=' +
      encodeURIComponent(`${lat},${lon}`)
    );
  }, [selected]);

  function changeFilter(value) {
    setFilter(value);
    setSelected(null);
  }

  function changeSearch(value) {
    setSearch(value);
    setSelected(null);
  }

  return (
    <MapLayout
      navigation={navigation}
      search={search}
      setSearch={changeSearch}
      filter={filter}
      setFilter={changeFilter}
      selected={selected}
      results={results}
      onSelect={setSelected}
    >
      <iframe
        title="Карта Якутии"
        src={mapUrl}
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          flex: 1,
        }}
      />
    </MapLayout>
  );
}

