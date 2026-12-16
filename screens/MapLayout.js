import Text from '../components/AppText';

import React from 'react';

import {
  View,
  NativeText,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
} from 'react-native';
import {
  getMarkerColor,
  getMarkerIcon,
} from '../data/mapItems';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme/colors';

const filters = [
  'Все места',
  'Музеи',
  'Отели',
  'Природа',
];


export function filterPlaces(items, search, filter) {
  const query = search.trim().toLowerCase();

  return items.filter(item => {
    const text = [
      item.name,
      item.category,
      item.ulus,
      item.city,
      item.description,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const matchesSearch = text.includes(query);

    let matchesFilter = true;

    if (filter === 'Музеи') {
      matchesFilter =
        item.type === 'museum' ||
        item.category === 'Музей';
    }

    if (filter === 'Отели') {
      matchesFilter = item.type === 'hotel';
    }

    if (filter === 'Природа') {
      matchesFilter =
        item.category === 'Природа' ||
        item.category === 'Заповедник';
    }

    return matchesSearch && matchesFilter;
  });
}

export function hasCoordinates(item) {
  return (
    item.latitude != null &&
    item.longitude != null &&
    Number.isFinite(Number(item.latitude)) &&
    Number.isFinite(Number(item.longitude)) &&
    Math.abs(Number(item.latitude)) <= 90 &&
    Math.abs(Number(item.longitude)) <= 180
  );
}

export default function MapLayout({
  navigation,
  search,
  setSearch,
  filter,
  setFilter,
  selected,
  results,
  onSelect,
  children,
}) {
 
function openDetails() {
  if (!selected) return;

  if (selected.type === 'museum') {
    navigation.navigate('Tickets', {
      museumId: selected.museumId,
    });
    return;
  }

  if (selected.type === 'hotel') {
    navigation.navigate('Hotels', {
      hotelId: selected.hotelId,
    });
    return;
  }

  navigation.navigate('PlaceDetails', {
    id: selected.placeId ?? selected.id,
  });
}

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <View style={styles.header}>
        <View style={styles.brand}>
          <Ionicons
            name="compass-outline"
            size={28}
            color={colors.accent}
          />

          <Text style={styles.logo}>Якутия</Text>
        </View>

        <TouchableOpacity
          style={styles.language}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.languageText}>RU</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.eyebrow}>
        ИССЛЕДУЙТЕ РЕСПУБЛИКУ
      </Text>

      <Text style={styles.title}>
        Карта Якутии
      </Text>

      <View style={styles.searchBox}>
        <Ionicons
          name="search-outline"
          size={21}
          color={colors.secondary}
        />

        <TextInput
          style={styles.input}
          value={search}
          onChangeText={setSearch}
          placeholder="Найти место"
          placeholderTextColor={colors.secondary}
        />

        {search.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearch('')}
          >
            <Ionicons
              name="close-circle-outline"
              size={22}
              color={colors.secondary}
            />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filtersContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {filters.map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => setFilter(item)}
              style={[
                styles.chip,
                filter === item && styles.activeChip,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  filter === item &&
                    styles.activeChipText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {(search.length > 0 ||
        filter !== 'Все места') && (
        <View style={styles.results}>
          <ScrollView
            style={{ maxHeight: 125 }}
            keyboardShouldPersistTaps="handled"
          >
            {results.length === 0 && (
              <Text style={styles.empty}>
                Ничего не найдено
              </Text>
            )}

            {results.map(item => (
              <TouchableOpacity
                key={item.mapId}
                style={styles.resultItem}
                onPress={() => onSelect(item)}
              >
                <Ionicons
  name={getMarkerIcon(item)}
  size={20}
  color={getMarkerColor(item)}
/>

                <Text style={styles.resultText}>
                  {item.name}
                </Text>

                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={colors.secondary}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.mapContainer}>
        {children}
      </View>

      {selected && (
        <TouchableOpacity
          style={styles.selectedCard}
          onPress={openDetails}
        >
          {selected.image ? (
            <Image
              source={selected.image}
              style={styles.photo}
            />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons
                name="location-outline"
                size={27}
                color={colors.text}
              />
            </View>
          )}

          
<View style={styles.selectedInfo}>
  <Text style={styles.selectedTitle}>
    {selected.name}
  </Text>

  <Text style={styles.subtitle}>
    {selected.city ||
      selected.ulus ||
      selected.category ||
      'Якутия'}
  </Text>

  {selected.price != null && (
    <Text
      style={{
        color: colors.accent,
        fontSize: 15,
        fontWeight: '700',
        marginTop: 5,
      }}
    >
      {selected.price} ₽
      {selected.type === 'hotel'
        ? ' / ночь'
        : ' / билет'}
    </Text>
  )}

  {selected.rating != null && (
    <Text style={styles.subtitle}>
      ★ {selected.rating}
    </Text>
  )}

  {!hasCoordinates(selected) && (
    <Text style={styles.subtitle}>
      Точные координаты не указаны
    </Text>
  )}
</View>


          <Ionicons
            name="chevron-forward"
            size={22}
            color={colors.accent}
          />
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 16,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  logo: {
    fontFamily: fonts.heading,
    fontSize: 28,
    color: colors.text,
  },

  language: {
    backgroundColor: colors.chip,
    borderRadius: 30,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },

  languageText: {
    color: colors.text,
    fontWeight: '600',
  },

  eyebrow: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginTop: 6,
  },

  title: {
    fontFamily: fonts.heading,
    fontSize: 34,
    color: colors.text,
    marginVertical: 8,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: 12,
    minHeight: 46,
    gap: 9,
  },

  input: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    paddingVertical: 10,
  },

  filtersContainer: {
    marginVertical: 12,
  },

  filters: {
    gap: 7,
    alignItems: 'center',
  },

  chip: {
    backgroundColor: colors.chip,
    borderRadius: 30,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },

  activeChip: {
    backgroundColor: colors.accent,
  },

  chipText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '500',
  },

  activeChipText: {
    color: colors.text,
    fontFamily: 'Georgia',
  },

  results: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },

  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    gap: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  resultText: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
  },

  empty: {
    padding: 12,
    color: colors.secondary,
  },

  mapContainer: {
    flex: 1,
    minHeight: 120,
    borderRadius: 17,
    overflow: 'hidden',
    backgroundColor: colors.green,
    borderWidth: 1,
    borderColor: colors.border,
  },

  selectedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    padding: 12,
    gap: 12,
    marginVertical: 12,
  },

  photo: {
    width: 65,
    height: 65,
    borderRadius: 10,
  },

  placeholder: {
    width: 65,
    height: 65,
    borderRadius: 10,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectedInfo: {
    flex: 1,
  },

  selectedTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
  },

  subtitle: {
    color: colors.secondary,
    fontSize: 13,
    marginTop: 4,
  },
});
