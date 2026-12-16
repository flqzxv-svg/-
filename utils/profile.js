
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'aartyk_profile';

export async function getProfile() {
  const value = await AsyncStorage.getItem(KEY);
  return value ? JSON.parse(value) : null;
}

export async function saveProfile(profile) {
  await AsyncStorage.setItem(
    KEY,
    JSON.stringify(profile)
  );

  return profile;
}

export async function removeProfile() {
  await AsyncStorage.removeItem(KEY);
}
