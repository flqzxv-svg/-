import Text from '../components/AppText';
import React, { useCallback, useState } from 'react';
import {
  View,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { updateProfile } from 'firebase/auth';
import { useAppLanguage } from '../i18n/LanguageContext';

import { auth } from '../config/firebase';
import { logoutUser } from '../utils/auth';
import { getPremium } from '../utils/premium';
import { colors, fonts, radius } from '../theme/colors';

const menuItems = [
  { title: 'Избранное', icon: 'heart-outline', screen: 'Favorites' },
  { title: 'Музеи и билеты', icon: 'ticket-outline', screen: 'Tickets' },
  { title: 'Отели и гостиницы', icon: 'bed-outline', screen: 'Hotels' },
  { title: 'Офлайн-материалы', icon: 'download-outline', screen: 'Offline' },
  { title: 'Мои заказы', icon: 'receipt-outline', screen: 'Orders' },
  { title: 'Голосовой помощник', icon: 'mic-outline', screen: 'VoiceAssistant' },
];

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(auth.currentUser);
  const [name, setName] = useState(auth.currentUser?.displayName || '');
  const [email, setEmail] = useState(auth.currentUser?.email || '');
  const { language, setLanguage } = useAppLanguage();
  const [premium, setPremium] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [message, setMessage] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const currentUser = auth.currentUser;
      setUser(currentUser);
      setName(currentUser?.displayName || '');
      setEmail(currentUser?.email || '');
      setEditing(false);
      setMessage('');

      getPremium().catch(() => false).then(subscription => {
        if (active) setPremium(!!subscription);
      });

      return () => { active = false; };
    }, [])
  );

  async function handleSaveProfile() {
    const cleanName = name.trim();
    if (!cleanName) {
      setMessage('Введите имя.');
      return;
    }
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setMessage('Необходимо войти в аккаунт.');
      return;
    }

    try {
      setSaving(true);
      await updateProfile(currentUser, { displayName: cleanName });
      setUser(currentUser);
      setEditing(false);
      setMessage('Имя профиля обновлено.');
    } catch (error) {
      console.error('FIREBASE PROFILE UPDATE ERROR:', error);
      setMessage('Не удалось обновить профиль. Проверьте подключение.');
    } finally {
      setSaving(false);
    }
  }

  async function changeLanguage(value) {
    try { await setLanguage(value); }
    catch (error) { setMessage('Не удалось сохранить язык на устройстве.'); }
  }

  async function handleLogout() {
    if (loggingOut) return;
    try {
      setLoggingOut(true);
      await logoutUser();
      // App.js слушает onAuthStateChanged и автоматически открывает экран входа.
    } catch (error) {
      console.error('LOGOUT ERROR:', error);
      setMessage('Не удалось выйти из аккаунта. Проверьте подключение и повторите попытку.');
      setLoggingOut(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageHeader}>
          <View style={styles.headerMark}>
            <Ionicons name="person-circle-outline" size={27} color={colors.accent} />
          </View>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>ВАШ ПРОФИЛЬ</Text>
            <Text style={styles.heading}>Личный кабинет</Text>
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.profileTopLine}>
            <View style={styles.avatar}>
              <Ionicons name="person-outline" size={38} color={colors.accent} />
            </View>
            <View style={styles.accountBadge}>
              <Ionicons name="shield-checkmark-outline" size={14} color={colors.accent} />
              <Text style={styles.accountBadgeText}>Аккаунт Firebase</Text>
            </View>
          </View>

          {editing ? (
            <View style={styles.editForm}>
              <Text style={styles.cardTitle}>Редактирование профиля</Text>
              <Text style={styles.fieldLabel}>Ваше имя</Text>
              <TextInput
                style={styles.input}
                placeholder="Введите имя"
                placeholderTextColor={colors.secondary}
                value={name}
                onChangeText={setName}
                maxLength={40}
                autoCapitalize="words"
              />
              <View style={styles.formActions}>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={handleSaveProfile}
                  disabled={saving}
                  activeOpacity={0.8}
                >
                  {saving ? <ActivityIndicator color={colors.text} /> : (
                    <Text style={styles.primaryButtonText}>Сохранить</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setName(user?.displayName || '');
                    setEditing(false);
                    setMessage('');
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.cancelButtonText}>Отмена</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.displayName || 'Пользователь Аартык'}</Text>
              <Text style={styles.email}>{email || 'Email не указан'}</Text>
              <View style={styles.verificationRow}>
                <Ionicons
                  name={user?.emailVerified ? 'checkmark-circle' : 'time-outline'}
                  size={16}
                  color={colors.accent}
                />
                <Text style={styles.verificationText}>
                  {user?.emailVerified ? 'Электронная почта подтверждена' : 'Ожидает подтверждения почты'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => {
                  setName(user?.displayName || '');
                  setEditing(true);
                  setMessage('');
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="create-outline" size={17} color={colors.accent} />
                <Text style={styles.editButtonText}>Редактировать профиль</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.premiumCard}
          onPress={() => navigation.navigate('Premium')}
          activeOpacity={0.82}
        >
          <View style={styles.premiumIcon}>
            <Ionicons name="diamond-outline" size={25} color={colors.accent} />
          </View>
          <View style={styles.premiumInfo}>
            <Text style={styles.premiumTitle}>Аартык Плюс</Text>
            <Text style={styles.premiumSubtitle}>
              {premium ? 'Подписка активна' : 'Офлайн-путеводитель и дополнительные возможности'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.secondary} />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Мои разделы</Text>
        <View style={styles.menuList}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.screen}
              style={[
                styles.menuItem,
                index === menuItems.length - 1 && styles.lastMenuItem,
              ]}
              onPress={() => navigation.navigate(item.screen)}
              activeOpacity={0.75}
            >
              <View style={styles.menuIconBox}>
                <Ionicons name={item.icon} size={21} color={colors.accent} />
              </View>
              <Text style={styles.menuText}>{item.title}</Text>
              <Ionicons name="chevron-forward" size={19} color={colors.secondary} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.languageCard}>
          <View style={styles.languageHeader}>
            <View style={styles.languageIcon}>
              <Ionicons name="language-outline" size={20} color={colors.accent} />
            </View>
            <View style={styles.languageCopy}>
              <Text style={styles.cardTitle}>Язык приложения</Text>
              <Text style={styles.cardHint}>Выберите предпочтительный язык</Text>
            </View>
          </View>
          <View style={styles.languages}>
            {[
              ['ru', 'Русский'],
              ['en', 'English'],
              ['sah', 'Сахалыы'],
            ].map(([value, label]) => (
              <TouchableOpacity
                key={value}
                onPress={() => changeLanguage(value)}
                style={[styles.languageOption, language === value && styles.activeLanguage]}
                activeOpacity={0.8}
              >
                <Text style={[styles.languageText, language === value && styles.activeLanguageText]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.cardHint}>{language === 'ru' ? 'Язык применяется ко всем основным экранам приложения.' : language === 'en' ? 'Language is applied across the main app screens.' : 'Тыл программа сүрүн экраннарыгар туттуллар.'}</Text>
        </View>

        <TouchableOpacity
          style={[styles.logoutButton, loggingOut && styles.disabledButton]}
          onPress={handleLogout}
          activeOpacity={0.8}
          disabled={loggingOut}
        >
          {loggingOut ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={19} color={colors.text} />
              <Text style={styles.logoutText}>Выйти из аккаунта</Text>
            </>
          )}
        </TouchableOpacity>

        {!!message && <Text style={styles.message}>{message}</Text>}
        <Text style={styles.footer}>Аартык · Путешествуй по Якутии</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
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
    paddingBottom: 36,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 22,
  },
  headerMark: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: colors.active,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: { flex: 1 },
  eyebrow: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 3,
  },
  heading: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 31,
    lineHeight: 38,
  },
  profileCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.large,
    padding: 20,
    marginBottom: 16,
  },
  profileTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.chip,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  accountBadgeText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
  },
  profileInfo: { alignItems: 'flex-start' },
  profileName: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 25,
    marginBottom: 4,
  },
  email: {
    color: colors.secondary,
    fontSize: 14,
    lineHeight: 20,
  },
  verificationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 10,
  },
  verificationText: {
    color: colors.secondary,
    fontSize: 12,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.green,
    borderRadius: radius.medium,
    paddingHorizontal: 13,
    paddingVertical: 11,
    marginTop: 17,
  },
  editButtonText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 13,
  },
  editForm: { gap: 10 },
  cardTitle: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 19,
  },
  fieldLabel: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },
  input: {
    width: '100%',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: colors.text,
    fontSize: 15,
  },
  formActions: { gap: 9, marginTop: 3 },
  primaryButton: {
    minHeight: 46,
    backgroundColor: colors.accent,
    borderRadius: radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primaryButtonText: { color: colors.text, fontFamily: fonts.heading, fontSize: 14, fontWeight: '700' },
  cancelButton: {
    minHeight: 42,
    backgroundColor: colors.chip,
    borderRadius: radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: { color: colors.text, fontSize: 14, fontWeight: '600' },
  premiumCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.green,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.large,
    padding: 15,
    gap: 12,
    marginBottom: 22,
  },
  premiumIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumInfo: { flex: 1 },
  premiumTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 3 },
  premiumSubtitle: { color: colors.secondary, fontSize: 12, lineHeight: 17 },
  sectionTitle: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 25,
    marginBottom: 12,
  },
  menuList: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.large,
    overflow: 'hidden',
    marginBottom: 18,
  },
  menuItem: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  lastMenuItem: { borderBottomWidth: 0 },
  menuIconBox: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '600' },
  languageCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.large,
    padding: 16,
  },
  languageHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  languageIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  languageCopy: { flex: 1 },
  cardHint: { color: colors.secondary, fontSize: 12, lineHeight: 17, marginTop: 5 },
  languages: { flexDirection: 'row', gap: 8, marginTop: 15, marginBottom: 7 },
  languageOption: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.small,
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  activeLanguage: { backgroundColor: colors.accent },
  languageText: { color: colors.text, fontSize: 12, fontWeight: '600' },
  activeLanguageText: { color: colors.text },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    backgroundColor: colors.active,
    borderRadius: radius.medium,
    marginTop: 16,
  },
  logoutText: { color: colors.text, fontFamily: fonts.heading, fontWeight: '700', fontSize: 14 },
  disabledButton: { opacity: 0.65 },
  message: { color: colors.accent, textAlign: 'center', fontSize: 13, marginTop: 12 },
  footer: { color: colors.secondary, textAlign: 'center', marginTop: 22, fontSize: 11 },
});
