import Text from '../components/AppText';

import React, { useState } from 'react';

import {
  View,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts } from '../theme/colors';

import {
  audioTours,
  individualTours,
  getTourStops,
} from '../data/audioTours';

import AudioPlayer from './AudioPlayer';

export default function GuideScreen({ navigation }) {
  const [language, setLanguage] = useState('ru-RU');
  const [selectedTour, setSelectedTour] = useState(null);

  const tours = audioTours.filter(
    tour => getTourStops(tour, language).length > 0
  );

  const singles = individualTours.filter(
    tour => getTourStops(tour, language).length > 0
  );

  const featured = tours.find(tour => tour.featured);

  function stopCount(tour) {
    return getTourStops(tour, language).length;
  }

  function tourTitle(tour) {
    return language === 'en-US'
      ? tour.titleEn || tour.title
      : tour.title;
  }

  function renderTour(tour) {
    return (
      <TouchableOpacity
        key={tour.id}
        style={styles.tourRow}
        onPress={() => setSelectedTour(tour)}
      >
        {tour.image ? (
          <Image
            source={tour.image}
            style={styles.thumbnail}
          />
        ) : (
          <View style={styles.thumbnailPlaceholder}>
            <Ionicons
              name="headset-outline"
              size={26}
              color={colors.secondary}
            />
          </View>
        )}

        <View style={styles.tourInfo}>
          <Text style={styles.tourTitle}>
            {tourTitle(tour)}
          </Text>

          <Text style={styles.subtitle}>
            {stopCount(tour)} аудиофрагм.
          </Text>

          <Text style={styles.languageLabel}>
            {language === 'en-US'
              ? 'English'
              : 'Русский'}
          </Text>
        </View>

        <View style={styles.playCircle}>
          <Ionicons
            name="play"
            size={20}
            color={colors.accent}
          />
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        <View style={styles.header}>
          <View style={styles.brand}>
            <Ionicons
              name="compass-outline"
              size={29}
              color={colors.accent}
            />

            <Text style={styles.logo}>
              Якутия
            </Text>
          </View>

          <TouchableOpacity
            style={styles.headerLanguage}
            onPress={() =>
              navigation.navigate('Profile')
            }
          >
            <Text style={styles.chipText}>
              {language === 'en-US' ? 'EN' : 'RU'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.eyebrow}>
          ПУТЕШЕСТВУЙТЕ СО ЗВУКОМ
        </Text>

        <Text style={styles.heading}>
          Аудиотуры
        </Text>

        <Text style={styles.subtitle}>
          Слушайте истории, знакомьтесь с культурой
          и природой Якутии.
        </Text>

        <View style={styles.languages}>
          {[
            ['ru-RU', 'Русский'],
            ['en-US', 'English'],
          ].map(([value, label]) => (
            <TouchableOpacity
              key={value}
              onPress={() => setLanguage(value)}
              style={[
                styles.chip,
                language === value &&
                  styles.activeChip,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  language === value &&
                    styles.activeChipText,
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {featured && (
          <View style={styles.featuredCard}>

            <Image
              source={featured.image}
              style={styles.featuredImage}
              resizeMode="cover"
            />

            <View style={styles.featuredContent}>
              <Text style={styles.eyebrow}>
                РЕКОМЕНДУЕМЫЙ ТУР
              </Text>

              <Text style={styles.featuredTitle}>
                {tourTitle(featured)}
              </Text>

              <View style={styles.metadata}>
                <Ionicons
                  name="location-outline"
                  size={17}
                  color={colors.secondary}
                />

                <Text style={styles.subtitle}>
                  {stopCount(featured)} аудиофрагм.
                </Text>

                <Ionicons
                  name="headset-outline"
                  size={17}
                  color={colors.secondary}
                />

                <Text style={styles.subtitle}>
                  {language === 'en-US'
                    ? 'EN'
                    : 'RU'}
                </Text>
              </View>

              <Text style={styles.description}>
                {featured.description}
              </Text>

              <TouchableOpacity
                style={styles.startButton}
                onPress={() =>
                  setSelectedTour(featured)
                }
              >
                <Ionicons
                  name="play-circle-outline"
                  size={24}
                  color={colors.text}
                />

                <Text style={styles.startText}>
                  Начать экскурсию
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <Text style={styles.section}>
          Тематические маршруты
        </Text>

        {tours
          .filter(tour => tour.id !== featured?.id)
          .map(renderTour)}

        <TouchableOpacity
          style={styles.premiumCard}
          onPress={() =>
            navigation.navigate('Premium')
          }
        >
          <View style={styles.premiumIcon}>
            <Ionicons
              name="headset-outline"
              size={27}
              color={colors.text}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.tourTitle}>
              Аартык Плюс
            </Text>

            <Text style={styles.subtitle}>
              Дополнительные аудиоэкскурсии
              и офлайн-путеводители
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color={colors.text}
          />
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Все аудиогиды
          </Text>

          <Text style={styles.subtitle}>
            {singles.length}
          </Text>
        </View>

        {singles.map(renderTour)}

        {language === 'en-US' && (
          <Text style={styles.notice}>
            Здесь отображаются экскурсии,
            для которых уже добавлен английский
            перевод.
          </Text>
        )}

      </ScrollView>

      {selectedTour && (
        <AudioPlayer
          key={selectedTour.id}
          tour={selectedTour}
          initialLanguage={language}
          onClose={() => setSelectedTour(null)}
        />
      )}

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
    marginBottom: 24,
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

  headerLanguage: {
    backgroundColor: colors.chip,
    borderRadius: 30,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },

  eyebrow: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  heading: {
    fontFamily: fonts.heading,
    fontSize: 37,
    color: colors.text,
    marginTop: 7,
  },

  subtitle: {
    color: colors.secondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },

  languages: {
    flexDirection: 'row',
    gap: 9,
    marginVertical: 18,
  },

  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 30,
    backgroundColor: colors.chip,
  },

  activeChip: {
    backgroundColor: colors.accent,
  },

  chipText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },

  activeChipText: {
    color: colors.text,
    fontFamily: 'Georgia',
  },

  featuredCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },

featuredImage: {
  width: '100%',
  height: 210,
  borderRadius: 0,
  backgroundColor: '#E8E5D9',
},
  featuredContent: {
    padding: 17,
  },

  featuredTitle: {
    fontFamily: fonts.heading,
    fontSize: 29,
    color: colors.text,
    marginVertical: 9,
  },

  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
  },

  description: {
    color: colors.secondary,
    fontSize: 14,
    lineHeight: 21,
    marginVertical: 12,
  },

  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderRadius: 12,
    padding: 14,
    gap: 9,
  },

  startText: {
    color: colors.text,
    fontFamily: 'Georgia',
    fontSize: 15,
    fontWeight: '600',
  },

  section: {
    fontFamily: fonts.heading,
    fontSize: 24,
    color: colors.text,
    marginTop: 24,
    marginBottom: 12,
  },

  tourRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  thumbnail: {
    width: 74,
    height: 74,
    borderRadius: 11,
  },

  thumbnailPlaceholder: {
    width: 74,
    height: 74,
    borderRadius: 11,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tourInfo: {
    flex: 1,
  },

  tourTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },

  languageLabel: {
    color: colors.accent,
    fontSize: 11,
    marginTop: 4,
  },

  playCircle: {
    width: 43,
    height: 43,
    borderRadius: 25,
    backgroundColor: colors.active,
    alignItems: 'center',
    justifyContent: 'center',
  },

  premiumCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 15,
    borderRadius: 15,
    backgroundColor: colors.green,
    marginTop: 20,
  },

  premiumIcon: {
    width: 47,
    height: 47,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 5,
  },

  sectionTitle: {
    fontFamily: fonts.heading,
    fontSize: 25,
    color: colors.text,
  },

  notice: {
    color: colors.secondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 18,
  },
});
