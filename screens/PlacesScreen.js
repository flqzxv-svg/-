import Text from '../components/AppText';

import React, {
  useState,
  useMemo,
  useCallback,
} from 'react';

import {
  View,
  NativeText,
  TextInput,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as Speech from 'expo-speech';

import { places } from '../data/places';
import { colors, fonts } from '../theme/colors';
import { getProfile } from '../utils/profile';

const topics = [
  'Все темы',
  'Природа',
  'Культура',
  'История',
  'Город',
  'Промышленность',
];

function matchesTopic(place, topic) {
  if (topic === 'Все темы') return true;

  if (topic === 'Природа') {
    return [
      'Природа',
      'Заповедник',
    ].includes(place.category);
  }

  if (topic === 'Культура') {
    return [
      'Музей',
      'Культура',
    ].includes(place.category);
  }

  if (topic === 'История') {
    return [
      'История',
      'Музей',
    ].includes(place.category);
  }

  return place.category === topic;
}

export default function PlacesScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('Все темы');
  const [ulus, setUlus] = useState('Все районы');
  const [showRegions, setShowRegions] = useState(false);
  const [language, setLanguage] = useState('ru');
  const [speakingId, setSpeakingId] = useState(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getProfile()
        .then(profile => {
          if (active) {
            setLanguage(profile?.language || 'ru');
          }
        })
        .catch(console.error);

      return () => {
        active = false;
        Speech.stop().catch(console.error);
        setSpeakingId(null);
      };
    }, [])
  );

  const regions = useMemo(() => [
    'Все районы',
    ...new Set(
      places.map(place => place.ulus).filter(Boolean)
    ),
  ], []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return places.filter(place => {
      const text = [
        place.name,
        place.category,
        place.ulus,
        place.description,
        place.descriptionEn,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return (
        text.includes(query) &&
        matchesTopic(place, topic) &&
        (
          ulus === 'Все районы' ||
          place.ulus === ulus
        )
      );
    });
  }, [search, topic, ulus]);

  const featured = filtered.find(
    place => place.id === 1
  );

  const articles = filtered.filter(
    place => place.id !== featured?.id
  );

  function openArticle(place) {
    navigation.navigate('PlaceDetails', {
      id: place.id,
    });
  }

  async function playArticle(place) {
    try {
      await Speech.stop();

      if (speakingId === place.id) {
        setSpeakingId(null);
        return;
      }

      setSpeakingId(place.id);

      Speech.speak(place.description, {
        language: 'ru-RU',
        rate: 0.9,
        onDone: () => setSpeakingId(null),
        onStopped: () => setSpeakingId(null),
        onError: () => setSpeakingId(null),
      });
    } catch (error) {
      setSpeakingId(null);
      console.error(error);
    }
  }

  function resetFilters() {
    setSearch('');
    setTopic('Все темы');
    setUlus('Все районы');
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >

        <View style={styles.header}>
          <View style={styles.brand}>
            <Ionicons
              name="compass-outline"
              size={29}
              color={colors.accent}
            />
            <Text style={styles.logo}>Якутия</Text>
          </View>

          <TouchableOpacity
            style={styles.language}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.languageText}>
              {language.toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.eyebrow}>
          ПРИРОДА · КУЛЬТУРА · ИСТОРИЯ
        </Text>

        <Text style={styles.heading}>
          Энциклопедия
        </Text>

        <Text style={styles.subtitle}>
          Узнайте больше о родном крае
        </Text>

        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={22}
            color={colors.secondary}
          />

          <TextInput
            style={styles.input}
            placeholder="Поиск статей"
            placeholderTextColor={colors.secondary}
            value={search}
            onChangeText={setSearch}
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

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {topics.map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => setTopic(item)}
              style={[
                styles.chip,
                topic === item && styles.activeChip,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  topic === item &&
                    styles.activeChipText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity
          style={styles.regionButton}
          onPress={() => setShowRegions(!showRegions)}
        >
          <Ionicons
            name="options-outline"
            size={19}
            color={colors.secondary}
          />

          <Text style={styles.regionText}>
            {ulus}
          </Text>

          <Ionicons
            name={
              showRegions
                ? 'chevron-up'
                : 'chevron-down'
            }
            size={17}
            color={colors.secondary}
          />
        </TouchableOpacity>

        {showRegions && (
          <View style={styles.regions}>
            {regions.map(item => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.chip,
                  ulus === item && styles.activeChip,
                ]}
                onPress={() => {
                  setUlus(item);
                  setShowRegions(false);
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    ulus === item &&
                      styles.activeChipText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {featured && (
          <TouchableOpacity
            style={styles.featuredCard}
            activeOpacity={0.85}
            onPress={() => openArticle(featured)}
          >
            <Image
              source={featured.image}
              style={styles.featuredImage}
            />

            <View style={styles.featuredContent}>
              <Text style={styles.eyebrow}>
                РЕКОМЕНДУЕМАЯ СТАТЬЯ
              </Text>

              <Text style={styles.featuredTitle}>
                {featured.name}
              </Text>

              <Text
                style={styles.description}
                numberOfLines={3}
              >
                {featured.description}
              </Text>

              <View style={styles.readRow}>
                <Text style={styles.link}>
                  Читать статью
                </Text>

                <Ionicons
                  name="arrow-forward-outline"
                  size={20}
                  color={colors.accent}
                />
              </View>
            </View>
          </TouchableOpacity>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Все статьи
          </Text>

          <Text style={styles.count}>
            {filtered.length}
          </Text>
        </View>

        {articles.map(place => (
          <View
            key={place.id}
            style={styles.article}
          >
            <TouchableOpacity
              style={styles.articleMain}
              activeOpacity={0.7}
              onPress={() => openArticle(place)}
            >
              {place.image ? (
                <Image
                  source={place.image}
                  style={styles.thumbnail}
                />
              ) : (
                <View style={styles.placeholder}>
                  <Ionicons
                    name="image-outline"
                    size={25}
                    color={colors.secondary}
                  />
                </View>
              )}

              <View style={styles.articleInfo}>
                <Text style={styles.category}>
                  {place.category.toUpperCase()}
                </Text>

                <Text style={styles.articleTitle}>
                  {place.name}
                </Text>

                <Text
                  style={styles.articleSubtitle}
                  numberOfLines={2}
                >
                  {place.ulus || place.description}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={19}
                color={colors.secondary}
              />
            </TouchableOpacity>

            <View style={styles.articleActions}>
              <TouchableOpacity
                style={styles.smallButton}
                onPress={() => playArticle(place)}
              >
                <Ionicons
                  name={
                    speakingId === place.id
                      ? 'stop-circle-outline'
                      : 'headset-outline'
                  }
                  size={17}
                  color={colors.accent}
                />

                <Text style={styles.smallButtonText}>
                  {speakingId === place.id
                    ? 'Остановить'
                    : 'Слушать'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.smallButton}
                onPress={() =>
                  navigation.navigate('Map', {
                    selectedPlace: place.id,
                  })
                }
              >
                <Ionicons
                  name="map-outline"
                  size={17}
                  color={colors.accent}
                />

                <Text style={styles.smallButtonText}>
                  На карте
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Ionicons
              name="search-outline"
              size={42}
              color={colors.secondary}
            />

            <Text style={styles.articleTitle}>
              Ничего не найдено
            </Text>

            <Text style={styles.subtitle}>
              Попробуйте изменить параметры поиска
            </Text>

            <TouchableOpacity onPress={resetFilters}>
              <Text style={styles.link}>
                Сбросить фильтры
              </Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 30,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  logo: {
    fontFamily: fonts.heading,
    fontSize: 29,
    color: colors.text,
  },

  language: {
    backgroundColor: colors.chip,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 30,
  },

  languageText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 13,
  },

  eyebrow: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  heading: {
    fontFamily: fonts.heading,
    color: colors.text,
    fontSize: 36,
    marginTop: 8,
  },

  subtitle: {
    color: colors.secondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 5,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: 13,
    minHeight: 48,
    gap: 10,
    marginTop: 18,
    marginBottom: 13,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 10,
  },

  chips: {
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

  regionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 13,
  },

  regionText: {
    flex: 1,
    color: colors.secondary,
    fontSize: 13,
  },

  regions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 15,
  },

  featuredCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },

  featuredImage: {
  width: '100%',
  height: 220,
  backgroundColor: colors.placeholder,
  borderTopLeftRadius: 12,
  borderTopRightRadius: 12,
  },

  featuredContent: {
    padding: 16,
  },

  featuredTitle: {
    fontFamily: fonts.heading,
    fontSize: 29,
    color: colors.text,
    marginVertical: 7,
  },

  description: {
    color: colors.secondary,
    fontSize: 14,
    lineHeight: 21,
  },

  readRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 15,
  },

  link: {
    color: colors.accent,
    fontWeight: '600',
    fontSize: 14,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 23,
    marginBottom: 10,
  },

  sectionTitle: {
    fontFamily: fonts.heading,
    color: colors.text,
    fontSize: 26,
  },

  count: {
    color: colors.secondary,
    fontSize: 14,
  },

  article: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 12,
  },

  articleMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  thumbnail: {
    width: 78,
    height: 78,
    borderRadius: 12,
  },

  placeholder: {
    width: 78,
    height: 78,
    borderRadius: 12,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },

  articleInfo: {
    flex: 1,
  },

  category: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '700',
  },

  articleTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginVertical: 4,
  },

  articleSubtitle: {
    color: colors.secondary,
    fontSize: 12,
    lineHeight: 17,
  },

  articleActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },

  smallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 20,
    backgroundColor: colors.chip,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },

  smallButtonText: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '500',
  },

  empty: {
    alignItems: 'center',
    paddingVertical: 35,
    gap: 12,
  },
});
