
import React, { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import Text from '../components/AppText';

import {
  View,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import {
  registerUser,
  loginUser,
  resetPassword,
} from '../utils/auth';

export default function AuthScreen() {
  const { width } = useWindowDimensions();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  function getError(code) {
    const errors = {
      'auth/email-already-in-use': 'Этот email уже зарегистрирован.',
      'auth/invalid-email': 'Неправильный формат email.',
      'auth/weak-password': 'Пароль должен содержать минимум 6 символов.',
      'auth/invalid-credential': 'Неверный email или пароль.',
      'auth/user-not-found': 'Пользователь не найден.',
      'auth/wrong-password': 'Неверный пароль.',
      'auth/network-request-failed': 'Проверьте интернет.',
      'auth/too-many-requests': 'Слишком много попыток. Попробуйте позже.',
      'auth/operation-not-allowed': 'В Firebase не включена авторизация Email/Password.',
      'auth/unauthorized-domain': 'Добавьте localhost в разрешённые домены Firebase.',
      'auth/invalid-api-key': 'Проверьте Firebase API key.',
      'auth/configuration-not-found': 'Проверьте настройки Firebase Authentication.',
    };

    return errors[code] || `Ошибка: ${code || 'неизвестная ошибка'}`;
  }

  // ВХОД И РЕГИСТРАЦИЯ
  async function handleAuth() {
    setError('');
    setMessage('');

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError('Заполните email и пароль.');
      return;
    }

    if (isRegister && !name.trim()) {
      setError('Введите ваше имя.');
      return;
    }

    if (password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов.');
      return;
    }

    try {
      setLoading(true);

      if (isRegister) {
        await registerUser(name, cleanEmail, password);

        setMessage(
          'Аккаунт создан! Письмо для подтверждения отправлено на вашу почту.'
        );
      } else {
        await loginUser(cleanEmail, password);
      }

    } catch (e) {
      console.error('AUTH ERROR:', e);
      setError(getError(e.code));
    } finally {
      setLoading(false);
    }
  }

  // ВОССТАНОВЛЕНИЕ ПАРОЛЯ
  async function handleResetPassword() {
    setError('');
    setMessage('');

    if (!email.trim()) {
      setError('Сначала введите email.');
      return;
    }

    try {
      setLoading(true);
      await resetPassword(email.trim().toLowerCase());

      setMessage('Письмо для восстановления пароля отправлено.');
    } catch (e) {
      console.error('RESET ERROR:', e);
      setError(getError(e.code));
    } finally {
      setLoading(false);
    }
  }

  // ПЕРЕКЛЮЧЕНИЕ РЕЖИМОВ
  function switchMode() {
    setIsRegister(previous => !previous);
    setError('');
    setMessage('');
    setPassword('');
  }

  return (
    <View style={styles.screen}>

      {/* ВЕРХНИЙ ОРНАМЕНТ */}
      <Image
        source={require('../assets/images/aartyk-auth-top.png')}
        style={[
          styles.topDecoration,
          {
            height: width * (193 / 971),
          },
        ]}
        resizeMode="stretch"
        pointerEvents="none"
      />

      {/* НИЖНИЙ ПЕЙЗАЖ */}
      <Image
        source={require('../assets/images/aartyk-auth-bottom.png')}
        style={[
          styles.bottomDecoration,
          {
            height: width * (534 / 971),
          },
        ]}
        resizeMode="stretch"
        pointerEvents="none"
      />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* ЕДИНЫЙ ЦЕНТРАЛЬНЫЙ БЛОК */}
          <View style={styles.mainContent}>

            {/* ЛОГОТИП */}
            <View style={styles.logoContainer}>
              <Image
                source={require('../assets/images/aartyk-logo-cropped.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            {/* КАРТОЧКА */}
            <View style={styles.card}>

              <Text style={styles.heading}>
                {isRegister ? 'Создать аккаунт' : 'С возвращением!'}
              </Text>

              <Text style={styles.description}>
                {isRegister
                  ? 'Зарегистрируйтесь, чтобы открыть все возможности Аартык.'
                  : 'Войдите в свой аккаунт, чтобы продолжить путешествие.'}
              </Text>

              {isRegister && (
                <TextInput
                  style={styles.input}
                  placeholder="Ваше имя"
                  placeholderTextColor="#84918A"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              )}

              <TextInput
                style={styles.input}
                placeholder="Электронная почта"
                placeholderTextColor="#84918A"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <TextInput
                style={styles.input}
                placeholder="Пароль"
                placeholderTextColor="#84918A"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
              />

              {!!error && (
                <Text style={styles.error}>
                  {error}
                </Text>
              )}

              {!!message && (
                <Text style={styles.success}>
                  {message}
                </Text>
              )}

              {/* КНОПКА ВХОДА */}
              <TouchableOpacity
                style={[
                  styles.mainButton,
                  loading && styles.disabledButton,
                ]}
                onPress={handleAuth}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.mainButtonText}>
                    {isRegister ? 'Зарегистрироваться' : 'Войти'}
                  </Text>
                )}
              </TouchableOpacity>

              {/* ЗАБЫЛИ ПАРОЛЬ */}
              {!isRegister && (
                <TouchableOpacity
                  onPress={handleResetPassword}
                  disabled={loading}
                  style={styles.forgotButton}
                >
                  <Text style={styles.forgot}>
                    Забыли пароль?
                  </Text>
                </TouchableOpacity>
              )}

              <View style={styles.divider} />

              {/* РЕГИСТРАЦИЯ */}
              <TouchableOpacity
                onPress={switchMode}
                disabled={loading}
              >
                <Text style={styles.switchText}>
                  {isRegister
                    ? 'Уже есть аккаунт? Войти'
                    : 'Нет аккаунта? Зарегистрироваться'}
                </Text>
              </TouchableOpacity>

            </View>

            {/* ПОДПИСЬ */}
            <Text style={styles.footer}>
              ААРТЫК · Путешествуй по Якутии
            </Text>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({

  screen: {
    flex: 1,
    backgroundColor: '#F7F2E8',
    overflow: 'hidden',
  },

  keyboardContainer: {
    flex: 1,
    zIndex: 1,
  },

  // ГЛАВНОЕ: ЦЕНТРИРОВАНИЕ
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
  },

  mainContent: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    justifyContent: 'center',
  },

  // ОРНАМЕНТ СВЕРХУ
  topDecoration: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    zIndex: 0,
  },

  // ПЕЙЗАЖ СНИЗУ
  bottomDecoration: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    zIndex: 0,
  },

  // ЛОГОТИП
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  logo: {
    width: 145,
    height: 115,
  },

  // КАРТОЧКА АВТОРИЗАЦИИ
  card: {
    width: '100%',
    backgroundColor: 'rgba(250, 249, 243, 0.96)',
    borderColor: '#E4E0D4',
    borderWidth: 1,
    borderRadius: 25,
    paddingHorizontal: 22,
    paddingVertical: 23,

    shadowColor: '#233E35',
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.10,
    shadowRadius: 15,
    elevation: 5,
  },

  heading: {
    color: '#17342F',
    fontFamily: 'Georgia',
    fontSize: 25,
    fontWeight: 'bold',
  },

  description: {
    color: '#697872',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
    marginBottom: 18,
  },

  // ПОЛЯ
  input: {
    width: '100%',
    backgroundColor: '#F0F1EA',
    color: '#17342F',
    fontFamily: 'Georgia',
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E4DA',
    marginBottom: 13,
  },

  // КНОПКА
  mainButton: {
    backgroundColor: '#A13C30',
    borderRadius: 15,
    minHeight: 52,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 7,
  },

  mainButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Georgia',
    fontSize: 16,
    fontWeight: 'bold',
  },

  disabledButton: {
    opacity: 0.6,
  },

  forgotButton: {
    paddingVertical: 14,
  },

  forgot: {
    color: '#A13C30',
    textAlign: 'center',
    fontSize: 14,
  },

  divider: {
    height: 1,
    backgroundColor: '#DFE0D7',
    marginVertical: 17,
  },

  switchText: {
    color: '#A13C30',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },

  error: {
    color: '#A13C30',
    fontSize: 13,
    marginVertical: 9,
    lineHeight: 19,
  },

  success: {
    color: '#527B70',
    fontSize: 13,
    marginVertical: 9,
    lineHeight: 19,
  },

  footer: {
    color: '#718078',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 17,
  },

});
