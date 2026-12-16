
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'aartyk_demo_premium';

export async function getPremium() {
  const value = await AsyncStorage.getItem(KEY);

  if (!value) return null;

  const subscription = JSON.parse(value);

  if (subscription.expiresAt <= Date.now()) {
    await AsyncStorage.removeItem(KEY);
    return null;
  }

  return subscription;
}

export async function activatePremium(plan) {
  const days = plan === 'year' ? 365 : 30;

  const subscription = {
    plan,
    demo: true,
    activatedAt: Date.now(),
    expiresAt: Date.now() + days * 86400000,
  };

  await AsyncStorage.setItem(
    KEY,
    JSON.stringify(subscription)
  );

  return subscription;
}

export async function cancelPremium() {
  await AsyncStorage.removeItem(KEY);
}
