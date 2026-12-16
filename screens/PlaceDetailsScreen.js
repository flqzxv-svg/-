import Text from '../components/AppText';

import React, {
  useState,
  useCallback,
} from 'react';

import {
  View,
  NativeText,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as Speech from 'expo-speech';

import { places } from '../data/places';
import { colors, fonts } from '../theme/colors';

import {
  getFavorites,
  toggleFavorite,
} from '../utils/favorites';

export default function PlaceDetailsScreen({
  route,
  navigation,
}) {
  const place = places.find(
    item =>
      String(item.id) === String(route.params?.id)
  );

  const [favorite, setFavorite] = useState(false);
  const [saving, setSaving] = useState(false);
  const [language, setLanguage] = useState('ru-RU');
  const [playing, setPlaying] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getFavorites()
        .then(items => {
          if (active) {
            setFavorite(items.includes(place?.id));
          }
        })
        .catch(console.error);

      return () => {
        active = false;
        Speech.stop().catch(console.error);
        setPlaying(false);
      };
    }, [place?.id])
  );

  if (!place) {
    return (
      <View style={styles.empty}>
        <Ionicons
          name="alert-circle-outline"
          size={45}
          color={colors.accent}
        />

        <Text style={styles.title}>
          Место не найдено
        </Text>

        <TouchableOpacity
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.link}>
            Вернуться назад
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  async function saveFavorite() {
    if (saving) return;

    setSaving(true);

    try {
      const result = await toggleFavorite(place.id);
      setFavorite(result);
    } catch (error) {
      Alert.alert(
        'Ошибка',
        'Не удалось сохранить место'
      );
    } finally {
      setSaving(false);
    }
  }

  async function stopAudio() {
    try {
      await Speech.stop();
    } catch (error) {
      console.error(error);
    } finally {
      setPlaying(false);
    }
  }

  async function changeLanguage(value) {
    await stopAudio();
    setLanguage(value);
  }

  async function playAudio() {
    if (playing) {
      await stopAudio();
      return;
    }

    const text = language === 'en-US'
      ? place.descriptionEn
      : place.description;

    if (!text) {
      Alert.alert(
        'Аудиогид',
        'Английский перевод пока не добавлен'
      );
      return;
    }

    try {
      await Speech.stop();

      setPlaying(true);

      Speech.speak(text, {
        language,
        rate: 0.9,

        onDone: () => setPlaying(false),
        onStopped: () => setPlaying(false),

        onError: () => {
          setPlaying(false);

          Alert.alert(
            'Аудиогид',
            'Не удалось воспроизвести аудио'
          );
        },
      });
    } catch (error) {
      setPlaying(false);
      console.error(error);
    }
  }

  function openMap() {
    navigation.navigate('Main', {
      screen: 'Map',
      params: {
        selectedPlace: place.id,
      },
    });
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >

      {place.image ? (
        <Image
          source={place.image}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.placeholder}>
          <Ionicons
            name="image-outline"
            size={50}
            color={colors.secondary}
          />
        </View>
      )}

      <View style={styles.content}>

        <Text style={styles.category}>
          {place.category.toUpperCase()}
        </Text>

        <View style={styles.titleRow}>
          <Text style={styles.title}>
            {place.name}
          </Text>

          <TouchableOpacity
            style={[
              styles.favoriteButton,
              favorite && styles.favoriteActive,
            ]}
            disabled={saving}
            onPress={saveFavorite}
            accessibilityLabel={
              favorite
                ? 'Удалить из избранного'
                : 'Добавить в избранное'
            }
          >
            <Ionicons
              name={
                favorite
                  ? 'heart'
                  : 'heart-outline'
              }
              size={26}
              color={colors.accent}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.location}>
          <Ionicons
            name="location-outline"
            size={18}
            color={colors.secondary}
          />

          <Text style={styles.subtitle}>
            {place.ulus ||
              'Республика Саха (Якутия)'}
          </Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.section}>
          Об этом месте
        </Text>

        <Text style={styles.description}>
          {place.description}
        </Text>

        <TouchableOpacity
          style={styles.mapButton}
          onPress={openMap}
        >
          <Ionicons
            name="map-outline"
            size={23}
            color={colors.text}
          />

          <Text style={styles.mapButtonText}>
            Показать на карте
          </Text>

          <Ionicons
            name="arrow-forward-outline"
            size={19}
            color={colors.text}
          />
        </TouchableOpacity>

        <View style={styles.audioCard}>

          <View style={styles.audioHeader}>
            <View style={styles.audioIcon}>
              <Ionicons
                name="headset-outline"
                size={27}
                color={colors.text}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.audioTitle}>
                Голосовой гид
              </Text>

              <Text style={styles.audioSubtitle}>
                Послушайте историю этого места
              </Text>
            </View>
          </View>

          <Text style={styles.languageLabel}>
            Язык озвучивания
          </Text>

          <View style={styles.languages}>
            {[
              ['ru-RU', 'Русский'],
              ['en-US', 'English'],
            ].map(([value, label]) => (
              <TouchableOpacity
                key={value}
                style={[
                  styles.language,
                  language === value &&
                    styles.activeLanguage,
                ]}
                onPress={() => changeLanguage(value)}
              >
                <Text
                  style={[
                    styles.languageText,
                    language === value &&
                      styles.activeLanguageText,
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {language === 'en-US' &&
            !place.descriptionEn && (
              <Text style={styles.notice}>
                Английская версия этой статьи
                пока недоступна.
              </Text>
          )}

          <TouchableOpacity
            style={[
              styles.playButton,
              language === 'en-US' &&
                !place.descriptionEn &&
                styles.disabledButton,
            ]}
            disabled={
              language === 'en-US' &&
              !place.descriptionEn
            }
            onPress={playAudio}
          >
            <Ionicons
              name={
                playing
                  ? 'stop-circle-outline'
                  : 'play-circle-outline'
              }
              size={27}
              color={colors.text}
            />

            <Text style={styles.playButtonText}>
              {playing
                ? 'Остановить аудио'
                : 'Прослушать экскурсию'}
            </Text>
          </TouchableOpacity>

          {playing && (
            <View style={styles.playingStatus}>
              <Ionicons
                name="volume-high-outline"
                size={18}
                color={colors.accent}
              />

              <Text style={styles.playingText}>
                Воспроизводится аудиогид
              </Text>
            </View>
          )}

        </View>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={saveFavorite}
          disabled={saving}
        >
          <Ionicons
            name={
              favorite
                ? 'heart'
                : 'heart-outline'
            }
            size={22}
            color={colors.accent}
          />

          <Text style={styles.link}>
            {favorite
              ? 'Удалить из избранного'
              : 'Сохранить в избранное'}
          </Text>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollContent: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingBottom: 25,
  },

  image: {
  width: 'auto',
  height: 260,
  marginHorizontal: 16,
  marginTop: 8,
  resizeMode: 'cover',
  borderRadius: 12,
  },

  placeholder: {
    height: 230,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    padding: 20,
  },

  category: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 10,
  },

  title: {
    flexShrink: 1,
    fontFamily: fonts.heading,
    color: colors.text,
    fontSize: 35,
  },

  favoriteButton: {
    marginLeft: 'auto',
    width: 46,
    height: 46,
    borderRadius: 24,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  favoriteActive: {
    backgroundColor: colors.active,
  },

  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  subtitle: {
    flexShrink: 1,
    color: colors.secondary,
    fontSize: 14,
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 20,
  },

  section: {
    fontFamily: fonts.heading,
    fontSize: 25,
    color: colors.text,
    marginBottom: 13,
  },

  description: {
    fontSize: 17,
    lineHeight: 28,
    color: colors.text,
  },

  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.accent,
    borderRadius: 13,
    padding: 16,
    marginTop: 24,
  },

  mapButtonText: {
    flex: 1,
    color: colors.text,
    fontFamily: 'Georgia',
    fontSize: 15,
    fontWeight: '600',
  },

  audioCard: {
    backgroundColor: colors.green,
    borderRadius: 18,
    padding: 16,
    marginTop: 20,
  },

  audioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  audioIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  audioTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '700',
  },

  audioSubtitle: {
    color: colors.secondary,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },

  languageLabel: {
    color: colors.secondary,
    fontSize: 13,
    marginTop: 18,
    marginBottom: 9,
  },

  languages: {
    flexDirection: 'row',
    gap: 8,
  },

  language: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    backgroundColor: colors.white,
    borderRadius: 30,
  },

  activeLanguage: {
    backgroundColor: colors.text,
  },

  languageText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
  },

  activeLanguageText: {
    color: colors.text,
    fontFamily: 'Georgia',
  },

  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: colors.text,
    borderRadius: 13,
    padding: 15,
    marginTop: 15,
  },

  disabledButton: {
    opacity: 0.45,
  },

  playButtonText: {
    flexShrink: 1,
    color: colors.text,
    fontFamily: 'Georgia',
    fontSize: 14,
    fontWeight: '600',
  },

  playingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 13,
  },

  playingText: {
    color: colors.accent,
    fontSize: 12,
  },

  notice: {
    color: colors.secondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
  },

  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: 13,
    padding: 15,
    marginTop: 16,
  },

  link: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },

  empty: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 15,
  },
});
