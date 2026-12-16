
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'aartyk_favorites';

export async function getFavorites() {
  const value = await AsyncStorage.getItem(KEY);
  return value ? JSON.parse(value) : [];
}

export async function toggleFavorite(id) {
  const favorites = await getFavorites();

  const updated = favorites.includes(id)
    ? favorites.filter(item => item !== id)
    : [...favorites, id];

  await AsyncStorage.setItem(
    KEY,
    JSON.stringify(updated)
  );

  return updated.includes(id);
}
