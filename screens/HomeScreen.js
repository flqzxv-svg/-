import Text from '../components/AppText';

import React, { useState, useCallback } from 'react';

import {
  View,
  NativeText,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { colors, fonts } from '../theme/colors';
import { places } from '../data/places';
import { getProfile } from '../utils/profile';

export default function HomeScreen({ navigation }) {
  const [language, setLanguage] = useState('ru');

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
      };
    }, [])
  );

  const featuredPlace = places.find(place =>
    String(place.name || '')
      .toLowerCase()
      .includes('ленские столбы')
  );

  const menu = [
    {
      title: 'Музеи',
      icon: 'business-outline',
      screen: 'Tickets',
    },
    {
      title: 'Отели',
      icon: 'bed-outline',
      screen: 'Hotels',
    },
    {
      title: 'Туры',
      icon: 'headset-outline',
      screen: 'Guide',
    },
    {
      title: 'Справочник',
      icon: 'library-outline',
      screen: 'Reference',
    },
  ];

  function openFeaturedPlace() {
    if (featuredPlace) {
      navigation.navigate('PlaceDetails', {
        id: featuredPlace.id,
      });
    } else {
      navigation.navigate('Places');
    }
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
              size={30}
              color={colors.accent}
            />

            <Text style={styles.logo}>
              Якутия
            </Text>
          </View>

          <TouchableOpacity
            style={styles.language}
            onPress={() =>
              navigation.navigate('Profile')
            }
          >
            <Text style={styles.languageText}>
              {language.toUpperCase()}
            </Text>
          </TouchableOpacity>

        </View>

        <Text style={styles.eyebrow}>
          ПОЛЕВОЙ ПУТЕВОДИТЕЛЬ / РЕСПУБЛИКА САХА
        </Text>

        <Text style={styles.heading}>
          Якутия
        </Text>

        <Text style={styles.description}>
          Откройте для себя этот регион
          и спланируйте поездку
        </Text>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.featuredCard}
          onPress={openFeaturedPlace}
        >

          <Image
            source={
              featuredPlace?.image ||
              require('../assets/images/yakutia.jpg')
            }
            style={styles.featuredImage}
            resizeMode="cover"
          />

          <View style={styles.featuredInfo}>

            <Text style={styles.eyebrow}>
              ГЛАВНАЯ ДОСТОПРИМЕЧАТЕЛЬНОСТЬ
            </Text>

            <Text style={styles.featuredTitle}>
              Ленские столбы
            </Text>

            <Text style={styles.cardDescription}>
              Природный парк · Река Лена
            </Text>

          </View>

        </TouchableOpacity>

        <Text style={styles.sectionTitle}>
          Спланируйте свой визит
        </Text>

        <View style={styles.menu}>

          {menu.map(item => (
            <TouchableOpacity
              key={item.screen}
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() =>
                navigation.navigate(item.screen)
              }
            >

              <Ionicons
                name={item.icon}
                size={25}
                color={colors.text}
              />

              <Text style={styles.menuText}>
                {item.title}
              </Text>

            </TouchableOpacity>
          ))}

        </View>

        <TouchableOpacity
          style={styles.premiumCard}
          activeOpacity={0.7}
          onPress={() =>
            navigation.navigate('Premium')
          }
        >

          <View style={styles.smallIcon}>
            <Ionicons
              name="star-outline"
              size={25}
              color={colors.text}
            />
          </View>

          <View style={styles.premiumInfo}>

            <Text style={styles.premiumTitle}>
              Аартык Плюс
            </Text>

            <Text style={styles.cardDescription}>
              Офлайн-путеводитель и бонусные
              аудиоэкскурсии
            </Text>

          </View>

          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.secondary}
          />

        </TouchableOpacity>

        <TouchableOpacity
          style={styles.extraLink}
          onPress={() =>
            navigation.navigate('Services')
          }
        >
          <Text style={styles.extraLinkText}>
            Все услуги
          </Text>

          <Ionicons
            name="arrow-forward-outline"
            size={17}
            color={colors.accent}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.referenceButton}
          activeOpacity={0.82}
          onPress={() => navigation.navigate('Reference')}
        >
          <Ionicons
            name="library-outline"
            size={21}
            color={colors.white}
          />
          <Text style={styles.referenceButtonText}>
            Открыть справочник Якутии
          </Text>
          <Ionicons
            name="arrow-forward-outline"
            size={19}
            color={colors.white}
          />
        </TouchableOpacity>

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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 30,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 25,
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  logo: {
    fontSize: 31,
    fontFamily: fonts.heading,
    color: colors.text,
  },

  language: {
    backgroundColor: colors.chip,
    borderRadius: 30,
    minWidth: 42,
    paddingVertical: 9,
    paddingHorizontal: 13,
    alignItems: 'center',
  },

  languageText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },

  eyebrow: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  heading: {
    fontFamily: fonts.heading,
    color: colors.text,
    fontSize: 43,
    marginTop: 8,
  },

  description: {
    color: colors.secondary,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 4,
    marginBottom: 18,
  },

  featuredCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },

  featuredImage: {
  width: '100%',
  height: 220,
  backgroundColor: colors.placeholder,
  borderTopLeftRadius: 12,
  borderTopRightRadius: 12,
  },

  featuredInfo: {
    padding: 16,
  },

  featuredTitle: {
    fontFamily: fonts.heading,
    fontSize: 27,
    color: colors.text,
    marginTop: 6,
    marginBottom: 4,
  },

  cardDescription: {
    color: colors.secondary,
    fontSize: 14,
    lineHeight: 19,
  },

  sectionTitle: {
    fontFamily: fonts.heading,
    fontSize: 27,
    color: colors.text,
    marginTop: 20,
    marginBottom: 14,
  },

  menu: {
    flexDirection: 'row',
    gap: 9,
  },

  menuItem: {
    flex: 1,
    backgroundColor: colors.green,
    borderRadius: 15,
    padding: 13,
    minHeight: 75,
    justifyContent: 'space-between',
  },

  menuText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginTop: 9,
  },

  premiumCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    gap: 12,
    marginTop: 17,
  },

  smallIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.green,
    justifyContent: 'center',
    alignItems: 'center',
  },

  premiumInfo: {
    flex: 1,
  },

  premiumTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 3,
  },

  extraLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 20,
  },

  extraLinkText: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },

  referenceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    backgroundColor: colors.accent,
    borderRadius: 16,
    minHeight: 56,
    paddingHorizontal: 18,
    marginTop: 4,
    marginBottom: 12,
  },

  referenceButtonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },

});
