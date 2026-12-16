import Text from '../components/AppText';

import React from 'react';
import {
  View, NativeText, ScrollView,
  TouchableOpacity, StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ServicesScreen({ navigation }) {
  const services = [
    {
      title: 'Отели и гостиницы',
      description: 'Найти место для проживания',
      icon: 'bed-outline',
      screen: 'Hotels',
      color: '#A13C30',
    },
    {
      title: 'Музеи и билеты',
      description: 'Посещение культурных объектов',
      icon: 'ticket-outline',
      screen: 'Tickets',
      color: '#A13C30',
    },
    {
      title: 'Аартык Premium',
      description: 'Расширенные возможности',
      icon: 'diamond-outline',
      screen: 'Premium',
      color: '#B58A42',
    },
    {
      title: 'Офлайн-режим',
      description: 'Путешествия без интернета',
      icon: 'cloud-offline-outline',
      screen: 'Offline',
      color: '#A13C30',
    },
    {
      title: 'Избранное',
      description: 'Ваши сохранённые места',
      icon: 'heart-outline',
      screen: 'Favorites',
      color: '#A13C30',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>

        <Text style={styles.heading}>Услуги</Text>

        <Text style={styles.subtitle}>
          Всё необходимое для путешествия
        </Text>

        {services.map(service => (
          <TouchableOpacity
            key={service.screen}
            style={styles.card}
            onPress={() =>
              navigation.navigate(service.screen)
            }
          >
            <View style={styles.iconBox}>
              <Ionicons
                name={service.icon}
                size={32}
                color={service.color}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.title}>
                {service.title}
              </Text>

              <Text style={styles.subtitle}>
                {service.description}
              </Text>
            </View>

            <Ionicons name="chevron-forward"
              size={22} color="#637371" />

          </TouchableOpacity>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F6F0',
    padding: 18,
  },
  heading: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 15,
  },
  subtitle: {
    color: '#637371',
    fontSize: 14,
    marginVertical: 8,
  },
  card: {
    backgroundColor: '#DCE7DF',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginVertical: 8,
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: '#F7F6F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
