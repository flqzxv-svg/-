import Text from '../components/AppText';

import React, { useEffect, useState } from 'react';
import {
  View, NativeText, ScrollView,
  TouchableOpacity, StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  getPremium,
  activatePremium,
  cancelPremium
} from '../utils/premium';

export default function PremiumScreen({ navigation }) {
  const [plan, setPlan] = useState('year');
  const [subscription, setSubscription] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getPremium()
      .then(setSubscription)
      .catch(() => setError('Ошибка загрузки подписки'));
  }, []);

  const features = [
    'Расширенные офлайн-карты',
    'Офлайн-аудиоэкскурсии',
    'Эксклюзивные маршруты',
    'Расширенный путеводитель',
    'Дополнительные материалы',
  ];

  async function activate() {
    try {
      setSubscription(await activatePremium(plan));
      setError('');
    } catch {
      setError('Не удалось активировать подписку');
    }
  }

  async function cancel() {
    try {
      await cancelPremium();
      setSubscription(null);
    } catch {
      setError('Не удалось отключить подписку');
    }
  }

  return (
    <ScrollView style={styles.container}>

      <LinearGradient
        colors={['#A13C30', '#DCE7DF', '#F7F6F0']}
        style={styles.banner}
      >
        <Ionicons name="diamond-outline"
          size={65} color="#B58A42" />

        <Text style={styles.logo}>ААРТЫК</Text>
        <Text style={styles.gold}>PREMIUM</Text>

        <Text style={styles.subtitle}>
          Больше возможностей для путешествий
        </Text>
      </LinearGradient>

      {features.map(feature => (
        <View key={feature} style={styles.feature}>
          <Ionicons name="checkmark-circle"
            size={25} color="#A13C30" />

          <Text style={styles.text}>{feature}</Text>
        </View>
      ))}

      {!subscription ? (
        <>
          <Text style={styles.title}>
            Выберите подписку
          </Text>

          {[
            ['month', '1 месяц', '199 ₽'],
            ['year', '1 год', '1 490 ₽']
          ].map(([value, label, price]) => (
            <TouchableOpacity
              key={value}
              onPress={() => setPlan(value)}
              style={[
                styles.plan,
                plan === value && styles.active
              ]}
            >
              <Text style={styles.title}>{label}</Text>
              <Text style={styles.price}>{price}</Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={styles.button}
            onPress={activate}
          >
            <Text style={styles.buttonText}>
              Активировать демо-подписку
            </Text>
          </TouchableOpacity>

          <Text style={styles.subtitle}>
            Реальные деньги не списываются.
          </Text>
        </>
      ) : (
        <View style={styles.plan}>
          <Text style={styles.gold}>
            Premium активирован
          </Text>

          <Text style={styles.text}>
            Действует до:
            {' ' + new Date(subscription.expiresAt)
              .toLocaleDateString('ru-RU')}
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Offline')}
          >
            <Text style={styles.buttonText}>
              Офлайн-материалы
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancel}
            onPress={cancel}
          >
            <Text style={styles.subtitle}>
              Отключить демо-подписку
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.subtitle}>
        Офлайн-карты и дополнительные материалы
        находятся в разработке.
      </Text>

      {!!error && (
        <Text style={{ color: '#A13C30' }}>{error}</Text>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F6F0',
    padding: 18,
  },
  banner: {
    borderRadius: 26,
    alignItems: 'center',
    padding: 30,
    marginBottom: 25,
  },
  logo: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 4,
    marginTop: 15,
  },
  gold: {
    color: '#B58A42',
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#637371',
    fontSize: 14,
    marginVertical: 12,
    textAlign: 'center',
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  text: {
    flexShrink: 1,
    color: '#13292F',
    fontSize: 16,
  },
  title: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  plan: {
    backgroundColor: '#DCE7DF',
    borderWidth: 2,
    borderColor: '#DADDD5',
    borderRadius: 20,
    padding: 20,
    marginVertical: 8,
  },
  active: {
    borderColor: '#B58A42',
  },
  price: {
    color: '#B58A42',
    fontSize: 28,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#B58A42',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginTop: 15,
  },
  buttonText: {
    color: '#13292F',
    fontFamily: 'Georgia',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancel: {
    alignItems: 'center',
    padding: 10,
  },
});
