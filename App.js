
import React, { useEffect, useState } from 'react';

import {
  View,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';

import {
  NavigationContainer,
  DefaultTheme,
} from '@react-navigation/native';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './config/firebase';

import AuthScreen from './screens/AuthScreen';

import OrdersScreen from './screens/OrdersScreen';
import HomeScreen from './screens/HomeScreen';
import MapScreen from './screens/MapScreen';
import GuideScreen from './screens/GuideScreen';
import PlacesScreen from './screens/PlacesScreen';
import HistoryScreen from './screens/HistoryScreen';
import OfflineScreen from './screens/OfflineScreen';
import PlaceDetailsScreen from './screens/PlaceDetailsScreen';
import FavoritesScreen from './screens/FavoritesScreen';
import ServicesScreen from './screens/ServicesScreen';
import HotelsScreen from './screens/HotelsScreen';
import TicketsScreen from './screens/TicketsScreen';
import PremiumScreen from './screens/PremiumScreen';
import ProfileScreen from './screens/ProfileScreen';
import VoiceAssistantScreen from './screens/VoiceAssistantScreen';
import ReferenceScreen from './screens/ReferenceScreen';

import { colors } from './theme/colors';
import { LanguageProvider, useAppLanguage, translate } from './i18n/LanguageContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const AartykTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.white,
    text: colors.text,
    border: colors.border,
    notification: colors.accent,
  },
};

function MainTabs() {
  const { language } = useAppLanguage();
  const icons = {
    Home: 'compass-outline',
    Map: 'map-outline',
    Places: 'book-outline',
    Guide: 'headset-outline',
    Profile: 'person-outline',
  };

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.secondary,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, focused }) => (
          <View
            style={[
              styles.iconContainer,
              focused && styles.activeIcon,
            ]}
          >
            <Ionicons
              name={icons[route.name]}
              size={24}
              color={color}
            />
          </View>
        ),
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: translate('Исследовать', language) }}
      />

      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{ title: translate('Карта', language) }}
      />

      <Tab.Screen
        name="Places"
        component={PlacesScreen}
        options={{ title: translate('Читать', language) }}
      />

      <Tab.Screen
        name="Guide"
        component={GuideScreen}
        options={{ title: translate('Слушать', language) }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: translate('Профиль', language) }}
      />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { language } = useAppLanguage();
  return (
    <NavigationContainer theme={AartykTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTintColor: colors.text,
          headerTitleStyle: {
            fontSize: 17,
            fontWeight: '600',
          },
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="Reference"
          component={ReferenceScreen}
          options={{ title: translate('Справочник Аартык', language) }}
        />

        <Stack.Screen
          name="History"
          component={HistoryScreen}
          options={{ title: translate('История и культура', language) }}
        />

        <Stack.Screen
          name="Offline"
          component={OfflineScreen}
          options={{ title: translate('Офлайн-путеводитель', language) }}
        />

        <Stack.Screen
          name="PlaceDetails"
          component={PlaceDetailsScreen}
          options={{ title: translate('Энциклопедия', language) }}
        />

        <Stack.Screen
          name="Favorites"
          component={FavoritesScreen}
          options={{ title: translate('Избранное', language) }}
        />

        <Stack.Screen
          name="Services"
          component={ServicesScreen}
          options={{ title: translate('Услуги', language) }}
        />

        <Stack.Screen
          name="Hotels"
          component={HotelsScreen}
          options={{ title: translate('Отели', language) }}
        />

        <Stack.Screen
          name="Tickets"
          component={TicketsScreen}
          options={{ title: translate('Музеи', language) }}
        />

        <Stack.Screen
          name="Premium"
          component={PremiumScreen}
          options={{ title: translate('Аартык Плюс', language) }}
        />

        <Stack.Screen
          name="Orders"
          component={OrdersScreen}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="VoiceAssistant"
          component={VoiceAssistantScreen}
          options={{ title: translate('Голосовой помощник', language) }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      currentUser => {
        setUser(currentUser);
        setCheckingAuth(false);
      },
      error => {
        console.error('AUTH STATE ERROR:', error);
        setCheckingAuth(false);
      }
    );

    return unsubscribe;
  }, []);

  if (checkingAuth) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color={colors.accent}
        />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <LanguageProvider>
      <StatusBar style="dark" />

      {user ? (
        <AppNavigator />
      ) : (
        <AuthScreen />
      )}
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },

  tabBar: {
    backgroundColor: colors.white,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: 6,
  },

  iconContainer: {
    width: 44,
    height: 32,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeIcon: {
    backgroundColor: colors.active,
  },
});
