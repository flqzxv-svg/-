
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getPremium } from '../utils/premium';

const ads = [
  {
    title: 'Отдых в Якутии',
    description: 'Найдите уютную гостиницу',
    icon: 'bed-outline',
    screen: 'Hotels',
    color: '#A13C30',
  },
  {
    title: 'Открой историю Якутии',
    description: 'Посетите уникальные музеи',
    icon: 'ticket-outline',
    screen: 'Tickets',
    color: '#B58A42',
  },
  {
    title: 'Путешествуй по Якутии',
    description: 'Исследуйте новые места',
    icon: 'compass-outline',
    screen: 'Places',
    color: '#527B70',
  },
];

export default function AdBanner({ navigation }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [premium, setPremium] = useState(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getPremium()
        .then(value => {
          if (active) setPremium(value);
        })
        .catch(console.error)
        .finally(() => {
          if (active) setLoading(false);
        });

      return () => {
        active = false;
      };
    }, [])
  );

  useEffect(() => {
    if (!visible || premium || loading) return;

    const timer = setInterval(() => {
      setIndex(previous => (previous + 1) % ads.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [visible, premium, loading]);

  if (!visible || premium || loading) return null;

  const ad = ads[index];

  return (
    <View style={styles.banner}>
      <View style={styles.header}>
        <Text style={styles.label}>Реклама · Демо</Text>

        <TouchableOpacity onPress={() => setVisible(false)}>
          <Ionicons name="close" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.iconBox}>
          <Ionicons
            name={ad.icon}
            size={42}
            color={ad.color}
          />
        </View>

        <View style={styles.info}>
          <Text style={styles.title}>{ad.title}</Text>

          <Text style={styles.description}>
            {ad.description}
          </Text>

          <TouchableOpacity
            style={[styles.button, {
              backgroundColor: ad.color
            }]}
            onPress={() => navigation.navigate(ad.screen)}
          >
            <Text style={styles.buttonText}>
              Подробнее
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.dots}>
        {ads.map((item, i) => (
          <TouchableOpacity
            key={item.title}
            onPress={() => setIndex(i)}
            accessibilityLabel={`Баннер ${i + 1}`}
            style={[
              styles.dot,
              index === i && {
                backgroundColor: ad.color,
                width: 22,
              }
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#DCE7DF',
    borderRadius: 24,
    padding: 18,
    marginVertical: 15,
    borderWidth: 1,
    borderColor: '#DADDD5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  label: {
    color: '#637371',
    fontSize: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  iconBox: {
    width: 80,
    height: 110,
    borderRadius: 18,
    backgroundColor: '#F7F6F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
  },
  title: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontSize: 20,
    fontWeight: 'bold',
  },
  description: {
    color: '#13292F',
    fontSize: 14,
    marginVertical: 10,
  },
  button: {
    padding: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontWeight: 'bold',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: '#527083',
  },
});
