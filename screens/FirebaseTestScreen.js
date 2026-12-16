import Text from '../components/AppText';

import React, { useEffect, useState } from 'react';
import {
  View,
  NativeText,
  ActivityIndicator,
} from 'react-native';

import { observeAuth } from '../utils/auth';

export default function FirebaseTestScreen() {
  const [status, setStatus] = useState('Проверяем Firebase...');

  useEffect(() => {
    const unsubscribe = observeAuth(user => {
      setStatus(
        user
          ? 'Firebase подключён. Пользователь авторизован.'
          : 'Firebase подключён. Пользователь не вошёл.'
      );
    });

    return unsubscribe;
  }, []);

  return (
    <View style={{
      flex: 1,
      backgroundColor: '#F7F6F0',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 25,
    }}>
      <ActivityIndicator
        color="#DCE7DF"
        size="large"
      />

      <Text style={{
        color: '#DCE7DF',
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 20,
        textAlign: 'center',
      }}>
        {status}
      </Text>
    </View>
  );
}
