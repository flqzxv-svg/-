
import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
} from 'react';

import { StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

import {
  mapItems,
  getMarkerColor,
} from '../data/mapItems';

import MapLayout, {
  filterPlaces,
  hasCoordinates,
} from './MapLayout';

export default function MapScreen({
  route,
  navigation,
}) {
  const mapRef = useRef(null);

  const [permission, setPermission] = useState(false);
  const [ready, setReady] = useState(false);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Все места');
  const [selected, setSelected] = useState(null);

  const selectedPlace = route.params?.selectedPlace;

  const results = useMemo(
    () => filterPlaces(mapItems, search, filter),
    [search, filter]
  );

  useEffect(() => {
    Location.requestForegroundPermissionsAsync()
      .then(result => {
        setPermission(result.status === 'granted');
      })
      .catch(console.error);
  }, []);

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

  useEffect(() => {
    if (!ready || !selected) return;
    if (!hasCoordinates(selected)) return;

    mapRef.current?.animateToRegion(
      {
        latitude: Number(selected.latitude),
        longitude: Number(selected.longitude),
        latitudeDelta: 0.08,
        longitudeDelta: 0.08,
      },
      800
    );
  }, [selected, ready]);

  function changeFilter(value) {
    setFilter(value);
    setSelected(null);
  }

  function changeSearch(value) {
    setSearch(value);
    setSelected(null);
  }

  function openDetails(item) {
    if (item.type === 'museum') {
      navigation.navigate('Tickets', {
        museumId: item.museumId,
      });
    } else if (item.type === 'hotel') {
      navigation.navigate('Hotels', {
        hotelId: item.hotelId,
      });
    } else {
      navigation.navigate('PlaceDetails', {
        id: item.placeId,
      });
    }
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
      <MapView
        ref={mapRef}
        style={styles.map}
        onMapReady={() => setReady(true)}
        showsUserLocation={permission}
        showsMyLocationButton={permission}
        initialRegion={{
          latitude: 64.5,
          longitude: 129.5,
          latitudeDelta: 15,
          longitudeDelta: 25,
        }}
      >
        {results
          .filter(hasCoordinates)
          .map(item => (
            <Marker
              key={item.mapId}
              coordinate={{
                latitude: Number(item.latitude),
                longitude: Number(item.longitude),
              }}
              title={item.name}
              description={
                item.city ||
                item.ulus ||
                item.category
              }
              pinColor={getMarkerColor(item)}
              onPress={() => setSelected(item)}
              onCalloutPress={() => openDetails(item)}
            />
          ))}
      </MapView>
    </MapLayout>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
    width: '100%',
  },
});
