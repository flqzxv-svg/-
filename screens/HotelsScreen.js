import Text from '../components/AppText';
import React, { useState } from 'react';

import { addOrder } from '../utils/orders';
import {
  View,
  NativeText,
  Image,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { hotels } from '../data/hotels';
import { colors, fonts } from '../theme/colors';


function formatInputDate(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');

  return `${day}.${month}.${date.getFullYear()}`;
}

function futureDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatInputDate(date);
}

function parseDate(value) {
  if (!/^\d{2}\.\d{2}\.\d{4}$/.test(value)) {
    return null;
  }

  const [day, month, year] = value.split('.').map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCDate() !== day ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCFullYear() !== year
  ) {
    return null;
  }

  return date;
}

const filters = [
  ['all', 'Все'],
  ['cheap', 'Сначала дешевле'],
  ['rating', 'По рейтингу'],
];

function formatPrice(value) {
  return Number(value).toLocaleString('ru-RU') + ' ₽';
}

function HotelImage({ hotel, small = false }) {
  const [failed, setFailed] = useState(false);

  const imageStyle = small
    ? styles.thumbnail
    : styles.heroImage;

  if (hotel.image && !failed) {
    return (
      <Image
        source={hotel.image}
        style={imageStyle}
        resizeMode="cover"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <View style={[imageStyle, styles.placeholder]}>
      <Ionicons
        name="bed-outline"
        size={small ? 30 : 65}
        color="#637371"
      />
    </View>
  );
}

function Counter({
  label,
  value,
  setter,
  max = 30,
}) {
  return (
    <View style={styles.counterRow}>
      <Text style={styles.counterLabel}>
        {label}
      </Text>

      <TouchableOpacity
        style={styles.counter}
        disabled={value <= 1}
        onPress={() =>
          setter(v => Math.max(1, v - 1))
        }
      >
        <Ionicons
          name="remove"
          size={21}
          color={colors.text}
        />
      </TouchableOpacity>

      <Text style={styles.counterValue}>
        {value}
      </Text>

      <TouchableOpacity
        style={styles.counter}
        disabled={value >= max}
        onPress={() =>
          setter(v => Math.min(max, v + 1))
        }
      >
        <Ionicons
          name="add"
          size={21}
          color={colors.text}
        />
      </TouchableOpacity>
    </View>
  );
}

export default function HotelsScreen({
  navigation,
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const [nights, setNights] = useState(1);
  const [guests, setGuests] = useState(1);

  const [selected, setSelected] = useState(null);
  const [screen, setScreen] = useState('catalog');

const [checkIn, setCheckIn] = useState(futureDate(0));
const [checkOut, setCheckOut] = useState(futureDate(1));

const [guestName, setGuestName] = useState('');
const [email, setEmail] = useState('');
const [error, setError] = useState('');
const [saving, setSaving] = useState(false);
const [booking, setBooking] = useState(null);

const arrival = parseDate(checkIn);
const departure = parseDate(checkOut);

const bookingNights =
  arrival && departure
    ? Math.round(
        (departure.getTime() - arrival.getTime()) /
        86400000
      )
    : 0;

const bookingTotal =
  selected && bookingNights > 0
    ? selected.price * bookingNights
    : 0;


  const filtered = hotels.filter(hotel =>
    (
      hotel.name + ' ' +
      hotel.city + ' ' +
      hotel.description
    )
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  if (filter === 'cheap') {
    filtered.sort((a, b) => a.price - b.price);
  }

  if (filter === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  const featured = filtered[0];

  function openHotel(hotel) {
    setSelected(hotel);
    setScreen('details');
  }

  function goBack() {
  if (saving) return;

  if (screen === 'confirmation') {
    setBooking(null);
    setSelected(null);
    setScreen('catalog');
    return;
  }

  if (screen === 'booking') {
    setError('');
    setScreen('details');
    return;
  }

  if (screen === 'details') {
    setScreen('catalog');
    setSelected(null);
    return;
  }

  if (navigation?.canGoBack()) {
    navigation.goBack();
  }
}


  function renderHeader() {
    return (
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.back}
          onPress={goBack}
        >
          <Ionicons
            name="arrow-back-outline"
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>

        <View style={styles.brand}>
          <Ionicons
            name="compass-outline"
            size={28}
            color={colors.accent}
          />

          <Text style={styles.logo}>
            Якутия
          </Text>
        </View>

        <View style={styles.language}>
          <Text style={styles.text}>RU</Text>
        </View>
      </View>
    );
  }

  function renderRating(hotel) {
    return (
      <View style={styles.ratingRow}>
        <Ionicons
          name="star"
          size={15}
          color="#B58A42"
        />

        <Text style={styles.text}>
          {hotel.rating}
        </Text>

        <Text style={styles.subtitle}>
          · Демо-рейтинг
        </Text>
      </View>
    );
  }

  function renderHotel(hotel) {
    return (
      <TouchableOpacity
        key={hotel.id}
        style={styles.listCard}
        onPress={() => openHotel(hotel)}
      >
        <HotelImage hotel={hotel} small />

        <View style={styles.flex}>
          <Text style={styles.listTitle}>
            {hotel.name}
          </Text>

          <Text style={styles.subtitle}>
            {hotel.city}
          </Text>

          {renderRating(hotel)}

          <Text style={styles.listPrice}>
            {formatPrice(hotel.price)} / ночь
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={20}
          color={colors.secondary}
        />
      </TouchableOpacity>
    );
  }

  function renderCatalog() {
    return (
      <>
        <Text style={styles.eyebrow}>
          ПЛАНИРУЙТЕ ПОЕЗДКУ
        </Text>

        <Text style={styles.heading}>
          Гостиницы
        </Text>

        <Text style={styles.subtitle}>
          Найдите место для проживания в Якутии
        </Text>

        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={22}
            color={colors.secondary}
          />

          <TextInput
            style={styles.input}
            placeholder="Город или гостиница"
            placeholderTextColor={colors.secondary}
            value={search}
            onChangeText={setSearch}
          />

          {!!search && (
            <TouchableOpacity
              onPress={() => setSearch('')}
            >
              <Ionicons
                name="close-circle-outline"
                size={21}
                color={colors.secondary}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.card}>
          <Counter
            label="Количество ночей"
            value={nights}
            setter={setNights}
          />

          <View style={styles.divider} />

          <Counter
            label="Количество гостей"
            value={guests}
            setter={setGuests}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {filters.map(([value, label]) => (
            <TouchableOpacity
              key={value}
              onPress={() => setFilter(value)}
              style={[
                styles.filter,
                filter === value &&
                  styles.activeFilter,
              ]}
            >
              <Text style={[
                styles.filterText,
                filter === value &&
                  styles.activeText,
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.subtitle}>
          Найдено гостиниц: {filtered.length}
        </Text>

        {featured && (
          <View style={styles.featuredCard}>
            <HotelImage
              key={featured.id}
              hotel={featured}
            />

            <View style={styles.cardContent}>
              <Text style={styles.eyebrow}>
                ПРОЖИВАНИЕ В ЯКУТИИ
              </Text>

              <Text style={styles.cardTitle}>
                {featured.name}
              </Text>

              <Text style={styles.subtitle}>
                {featured.city}
              </Text>

              {renderRating(featured)}

              <Text style={styles.text}>
                {featured.description}
              </Text>

              <Text style={styles.price}>
                {formatPrice(featured.price)}
              </Text>

              <Text style={styles.subtitle}>
                За ночь
              </Text>

              <TouchableOpacity
                style={styles.button}
                onPress={() => openHotel(featured)}
              >
                <Text style={styles.buttonText}>
                  Подробнее
                </Text>

                <Ionicons
                  name="arrow-forward-outline"
                  size={20}
                  color={colors.text}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {filtered.length > 1 && (
          <Text style={styles.section}>
            Другие гостиницы
          </Text>
        )}

        {filtered.slice(1).map(renderHotel)}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Ionicons
              name="search-outline"
              size={50}
              color={colors.secondary}
            />

            <Text style={styles.cardTitle}>
              Ничего не найдено
            </Text>

            <Text style={styles.subtitle}>
              Попробуйте изменить запрос
            </Text>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => {
                setSearch('');
                setFilter('all');
              }}
            >
              <Text style={styles.secondaryText}>
                Сбросить поиск
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.notice}>
          Названия, цены и рейтинги представлены
          в демонстрационных целях.
        </Text>
      </>
    );
  }

  function renderDetails() {
    if (!selected) return null;

    return (
      <>
        <HotelImage
          key={selected.id}
          hotel={selected}
        />

        <Text style={styles.eyebrow}>
          ПРОЖИВАНИЕ
        </Text>

        <Text style={styles.heading}>
          {selected.name}
        </Text>

        <View style={styles.ratingRow}>
          <Ionicons
            name="location-outline"
            size={20}
            color={colors.accent}
          />

          <Text style={styles.subtitle}>
            {selected.city}
          </Text>
        </View>

        {renderRating(selected)}

        <View style={styles.divider} />

        <Text style={styles.section}>
          О гостинице
        </Text>

        <Text style={styles.description}>
          {selected.description}
        </Text>

        <View style={styles.card}>
          <Text style={styles.eyebrow}>
            ВАШЕ ПРОЖИВАНИЕ
          </Text>

          <View style={styles.ratingRow}>
            <Ionicons
              name="bed-outline"
              size={26}
              color={colors.accent}
            />

            <Text style={styles.cardTitle}>
              Проживание в гостинице
            </Text>
          </View>

          <Counter
            label="Количество ночей"
            value={nights}
            setter={setNights}
          />

          <Counter
            label="Количество гостей"
            value={guests}
            setter={setGuests}
          />

          <View style={styles.divider} />

          <Text style={styles.subtitle}>
            Стоимость за ночь
          </Text>

          <Text style={styles.price}>
            {formatPrice(selected.price)}
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              setCheckIn(futureDate(0));
              setCheckOut(futureDate(nights));
              setError('');
              setScreen('booking');
            }}
          >
            <Text style={styles.buttonText}>
              Выбрать даты
            </Text>

            <Ionicons
              name="calendar-outline"
              size={21}
              color={colors.text}
            />
          </TouchableOpacity>
        </View>
      </>
    );
  }


async function confirmBooking() {
  if (saving || !selected) return;

  setError('');

  if (!arrival || !departure) {
    setError('Введите даты в формате ДД.ММ.ГГГГ');
    return;
  }

  const today = parseDate(futureDate(0));

  if (arrival < today) {
    setError('Дата заезда не может быть в прошлом');
    return;
  }

  if (bookingNights < 1) {
    setError('Дата выезда должна быть позже даты заезда');
    return;
  }

  if (bookingNights > 30) {
    setError('Максимальный срок проживания — 30 ночей');
    return;
  }

  if (guestName.trim().length < 2) {
    setError('Введите имя гостя');
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    setError('Введите правильную электронную почту');
    return;
  }

  setSaving(true);

  try {
    const order = await addOrder({
      type: 'hotel',
      hotelId: selected.id,
      name: selected.name,
      city: selected.city,
      checkIn,
      checkOut,
      nights: bookingNights,
      guests,
      guestName: guestName.trim(),
      email: email.trim(),
      price: selected.price,
      total: bookingTotal,
    });

    setBooking(order);
    setScreen('confirmation');
  } catch {
    setError('Не удалось сохранить бронирование');
  } finally {
    setSaving(false);
  }
}

 
function renderBooking() {
  if (!selected) return null;

  return (
    <>
      <Text style={styles.eyebrow}>
        БРОНИРОВАНИЕ
      </Text>

      <Text style={styles.heading}>
        Ваше проживание
      </Text>

      <View style={styles.listCard}>
        <HotelImage
          key={selected.id}
          hotel={selected}
          small
        />

        <View style={styles.flex}>
          <Text style={styles.listTitle}>
            {selected.name}
          </Text>

          <Text style={styles.subtitle}>
            {selected.city}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>
          Даты проживания
        </Text>

        <Text style={styles.subtitle}>
          Дата заезда
        </Text>

        <View style={styles.searchBox}>
          <Ionicons
            name="calendar-outline"
            size={22}
            color={colors.accent}
          />

          <TextInput
            style={styles.input}
            value={checkIn}
            onChangeText={setCheckIn}
            placeholder="ДД.ММ.ГГГГ"
            placeholderTextColor={colors.secondary}
            maxLength={10}
          />
        </View>

        <Text style={styles.subtitle}>
          Дата выезда
        </Text>

        <View style={styles.searchBox}>
          <Ionicons
            name="calendar-outline"
            size={22}
            color={colors.accent}
          />

          <TextInput
            style={styles.input}
            value={checkOut}
            onChangeText={setCheckOut}
            placeholder="ДД.ММ.ГГГГ"
            placeholderTextColor={colors.secondary}
            maxLength={10}
          />
        </View>

        <Text style={styles.text}>
          Количество ночей: {Math.max(0, bookingNights)}
        </Text>

        <Counter
          label="Количество гостей"
          value={guests}
          setter={setGuests}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>
          Данные гостя
        </Text>

        <Text style={styles.subtitle}>
          Имя и фамилия
        </Text>

        <View style={styles.searchBox}>
          <Ionicons
            name="person-outline"
            size={21}
            color={colors.secondary}
          />

          <TextInput
            style={styles.input}
            placeholder="Имя гостя"
            placeholderTextColor={colors.secondary}
            value={guestName}
            onChangeText={setGuestName}
          />
        </View>

        <Text style={styles.subtitle}>
          Электронная почта
        </Text>

        <View style={styles.searchBox}>
          <Ionicons
            name="mail-outline"
            size={21}
            color={colors.secondary}
          />

          <TextInput
            style={styles.input}
            placeholder="example@mail.ru"
            placeholderTextColor={colors.secondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>
          Стоимость проживания
        </Text>

        <Text style={styles.text}>
          {Math.max(0, bookingNights)} ноч. × {
            formatPrice(selected.price)
          }
        </Text>

        <View style={styles.divider} />

        <Text style={styles.subtitle}>
          Итого
        </Text>

        <Text style={styles.price}>
          {formatPrice(bookingTotal)}
        </Text>

        <View style={styles.ratingRow}>
          <Ionicons
            name="wallet-outline"
            size={25}
            color={colors.accent}
          />

          <Text style={styles.text}>
            Без онлайн-оплаты
          </Text>
        </View>

        {!!error && (
          <Text style={{
            color: colors.accent,
            fontSize: 14,
          }}>
            {error}
          </Text>
        )}

        <TouchableOpacity
          style={[
            styles.button,
            saving && { opacity: 0.6 },
          ]}
          disabled={saving}
          onPress={confirmBooking}
        >
          <Text style={styles.buttonText}>
            {saving
              ? 'Сохранение...'
              : 'Забронировать'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.notice}>
          Демонстрационное бронирование.
          Реальная бронь не создаётся.
          Оплата не производится.
        </Text>
      </View>
    </>
  );
}

function renderConfirmation() {
  if (!booking) return null;

  return (
    <>
      <View style={{
        alignItems: 'center',
        gap: 12,
        paddingVertical: 25,
      }}>
        <Ionicons
          name="checkmark-circle-outline"
          size={85}
          color="#DCE7DF"
        />

        <Text style={[
          styles.heading,
          { textAlign: 'center', fontSize: 30 },
        ]}>
          Бронирование оформлено
        </Text>

        <Text style={styles.subtitle}>
          Заказ сохранён в личном кабинете
        </Text>
      </View>

      <View style={styles.card}>
        {selected && (
          <HotelImage hotel={selected} />
        )}

        <Text style={styles.eyebrow}>
          ААРТЫК · БРОНИРОВАНИЕ
        </Text>

        <Text style={styles.cardTitle}>
          {booking.name}
        </Text>

        <Text style={styles.subtitle}>
          {booking.city}
        </Text>

        <View style={styles.divider} />

        {[
          ['Номер заказа', booking.number || booking.id],
          ['Имя гостя', booking.guestName],
          ['Заезд', booking.checkIn],
          ['Выезд', booking.checkOut],
          ['Количество ночей', booking.nights],
          ['Количество гостей', booking.guests],
          ['Электронная почта', booking.email],
        ].map(([label, value]) => (
          <View key={label} style={styles.counterRow}>
            <Text style={styles.counterLabel}>
              {label}
            </Text>

            <Text style={[
              styles.text,
              {
                flexShrink: 1,
                textAlign: 'right',
                fontWeight: '600',
              },
            ]}>
              {value}
            </Text>
          </View>
        ))}

        <View style={styles.divider} />

        <Text style={styles.subtitle}>
          Общая стоимость
        </Text>

        <Text style={styles.price}>
          {formatPrice(booking.total)}
        </Text>

        <Text style={styles.notice}>
          Демонстрационное бронирование.
          Не является подтверждением реальной брони.
          Оплата не производилась.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          navigation.navigate('Orders', {
            type: 'hotel',
          });
        }}
      >
        <Ionicons
          name="receipt-outline"
          size={22}
          color={colors.text}
        />

        <Text style={styles.buttonText}>
          Мои заказы
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => {
          setBooking(null);
          setSelected(null);
          setGuestName('');
          setEmail('');
          setError('');
          setScreen('catalog');
        }}
      >
        <Text style={styles.secondaryText}>
          Вернуться в каталог
        </Text>
      </TouchableOpacity>
    </>
  );
}


  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        key={screen}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {renderHeader()}

        {screen === 'catalog' && renderCatalog()}

        {screen === 'details' && renderDetails()}

        {screen === 'booking' && renderBooking()}

        {screen === 'confirmation' && renderConfirmation()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    padding: 18,
    paddingBottom: 45,
    gap: 13,
  },

  flex: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 15,
  },

  back: {
    padding: 6,
  },

  brand: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  logo: {
    fontFamily: fonts.heading,
    fontSize: 24,
    color: colors.text,
  },

  language: {
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 30,
  },

  eyebrow: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },

  heading: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 38,
  },

  subtitle: {
    color: colors.secondary,
    fontSize: 14,
    lineHeight: 21,
  },

  text: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },

  description: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 26,
  },

  section: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 25,
    marginTop: 6,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    padding: 14,
    borderRadius: 12,
  },

  input: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    minWidth: 0,
  },

  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    gap: 13,
  },

  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  counterLabel: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },

  counter: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.green,
    borderRadius: 10,
  },

  counterValue: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },

  filters: {
    gap: 8,
    paddingVertical: 4,
  },

  filter: {
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 30,
    backgroundColor: colors.chip,
  },

  activeFilter: {
    backgroundColor: colors.accent,
  },

  filterText: {
    color: colors.text,
    fontSize: 13,
  },

  activeText: {
    color: colors.text,
    fontFamily: 'Georgia',
    fontWeight: '600',
  },

  featuredCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },

  heroImage: {
    width: '100%',
    height: 235,
    borderRadius: 14,
    backgroundColor: colors.green,
  },

  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardContent: {
    padding: 17,
    gap: 9,
  },

  cardTitle: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 24,
    flexShrink: 1,
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },

  price: {
    color: colors.accent,
    fontSize: 30,
    fontWeight: '700',
  },

  listPrice: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '600',
  },

  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.white,
  },

  thumbnail: {
    width: 90,
    height: 95,
    borderRadius: 10,
    backgroundColor: colors.green,
  },

  listTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },

  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.accent,
    borderRadius: 12,
    padding: 15,
    marginTop: 6,
  },

  buttonText: {
    color: colors.text,
    fontFamily: 'Georgia',
    fontSize: 15,
    fontWeight: '600',
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },

  secondaryText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 5,
  },

  notice: {
    color: colors.secondary,
    fontSize: 12,
    lineHeight: 19,
  },

  empty: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
});