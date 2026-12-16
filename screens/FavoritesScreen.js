import Text from '../components/AppText';

import React, { useState, useCallback } from 'react';
import {
  View,
  NativeText,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { places } from '../data/places';
import { getFavorites } from '../utils/favorites';

export default function FavoritesScreen({ navigation }) {
  const [items, setItems] = useState([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getFavorites().then(ids => {
        if (active) {
          setItems(
            places.filter(place => ids.includes(place.id))
          );
        }
      }).catch(console.error);

      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Избранное</Text>

      <Text style={styles.subtitle}>
        Сохранено мест: {items.length}
      </Text>

      <FlatList
        data={items}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate(
              'PlaceDetails', { id: item.id }
            )}
          >
            {item.image && (
              <Image
                source={item.image}
                style={styles.image}
                resizeMode="cover"
              />
            )}

            <View style={styles.content}>
              <Text style={styles.title}>
                {item.name}
              </Text>
              <Text style={styles.subtitle}>
                {item.ulus}
              </Text>
            </View>

            <Ionicons name="heart"
              size={24} color="#A13C30" />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="heart-outline"
              size={75} color="#A13C30" />
            <Text style={styles.title}>
              Пока нет любимых мест
            </Text>
            <Text style={styles.subtitle}>
              Добавляйте интересные места в избранное
            </Text>
          </View>
        }
      />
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
    marginVertical: 15,
  },
  subtitle: {
    color: '#637371',
    fontSize: 14,
    marginVertical: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCE7DF',
    padding: 12,
    borderRadius: 18,
    gap: 12,
    marginBottom: 15,
  },
image: {
  width: '100%',
  aspectRatio: 16 / 9,
  borderRadius: 18,
},
  content: {
    flex: 1,
  },
  title: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontSize: 18,
    fontWeight: 'bold',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 70,
    gap: 15,
  },
});
