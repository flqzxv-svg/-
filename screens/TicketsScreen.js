import Text from '../components/AppText';


import React, { useState, useEffect } from 'react';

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

import { museums } from '../data/museums';
import { colors, fonts } from '../theme/colors';
import { addOrder } from '../utils/orders';


const categories = [
  'Все',
  'Наука',
  'История',
  'Культура',
];

const museumCategories = {
  1: 'Наука',
  2: 'Наука',
  3: 'История',
  4: 'Культура',
  5: 'История',
  6: 'Культура',
};

function formatPrice(value) {
  return String(value).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ' '
  ) + ' ₽';
}

function getDate(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');

  return `${day}.${month}.${date.getFullYear()}`;
}

function validDate(value) {
  if (!/^\d{2}\.\d{2}\.\d{4}$/.test(value)) {
    return false;
  }

  const [day, month, year] = value
    .split('.')
    .map(Number);

  const date = new Date(year, month - 1, day);
  const today = new Date();

  today.setHours(0, 0, 0, 0);

  return (
    date.getDate() === day &&
    date.getMonth() === month - 1 &&
    date.getFullYear() === year &&
    date >= today
  );
}

function PrimaryButton({
  title,
  icon,
  onPress,
  disabled = false,
}) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        disabled && { opacity: 0.5 },
      ]}
      disabled={disabled}
      onPress={onPress}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={22}
          color={colors.text}
        />
      )}

      <Text style={styles.buttonText}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export default function TicketsScreen({
  route,
  navigation,
}) {
  const [screen, setScreen] = useState('catalog');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Все');

  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [date, setDate] = useState(getDate());
  const [email, setEmail] = useState('');

  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const museumId = route.params?.museumId;

  useEffect(() => {
    if (museumId == null) return;

    const museum = museums.find(
      item => String(item.id) === String(museumId)
    );

    if (museum) {
      openMuseum(museum);
    }
  }, [museumId]);

  const filtered = museums.filter(museum => {
    const query = search.trim().toLowerCase();

    const text = [
      museum.name,
      museum.city,
      museum.description,
    ].join(' ').toLowerCase();

    return (
      text.includes(query) &&
      (
        category === 'Все' ||
        museumCategories[museum.id] === category
      )
    );
  });

  const featured = filtered.find(
    museum => museum.id === 1
  );

  const total = selected
    ? selected.price * quantity
    : 0;

  function openMuseum(museum) {
    setSelected(museum);
    setQuantity(1);
    setDate(getDate());
    setError('');
    setTicket(null);
    setScreen('details');
  }

  function goBack() {
    setError('');

    if (screen === 'checkout') {
      setScreen('details');
    } else if (
      screen === 'details' ||
      screen === 'confirmation'
    ) {
      setScreen('catalog');
    } else {
      navigation.goBack();
    }
  }

  async function createTicket() {
    if (!selected || saving) return;

    setError('');

    if (!validDate(date)) {
      setError(
        'Укажите действительную дату посещения в формате ДД.ММ.ГГГГ.'
      );
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email.trim()
      )
    ) {
      setError(
        'Укажите корректный адрес электронной почты.'
      );
      return;
    }

    const number = 'ART-DEMO-' + Date.now();

    const newTicket = {
      id: number,
      number,
      type: 'ticket',
      kind: 'ticket',
      title: selected.name,
      name: selected.name,
      museumId: selected.id,
      city: selected.city,
      quantity,
      price: selected.price,
      total,
      date,
      email: email.trim(),
      status: 'demo',
      paid: false,
      demo: true,
      createdAt: new Date().toISOString(),
    };

    setSaving(true);

    try {
      await addOrder(newTicket);

      setTicket(newTicket);
      setScreen('confirmation');
    } catch (e) {
      console.error(e);

      setError(
        'Не удалось сохранить билет. Попробуйте ещё раз.'
      );
    } finally {
      setSaving(false);
    }
  }

  function renderMuseum(museum) {
    return (
      <TouchableOpacity
        key={museum.id}
        style={styles.museumRow}
        onPress={() => openMuseum(museum)}
      >
        
<Image
  source={museum.image}
  style={styles.thumbnail}
  resizeMode="cover"
/>


        <View style={styles.flex}>
          <Text style={styles.eyebrow}>
            {museumCategories[museum.id]?.toUpperCase()}
          </Text>

          <Text style={styles.museumTitle}>
            {museum.name}
          </Text>

          <Text style={styles.subtitle}>
            {museum.city}
          </Text>

          <Text style={styles.smallPrice}>
            {formatPrice(museum.price)}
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
      <View style={styles.brand}>
        <Ionicons
          name="compass-outline"
          size={29}
          color={colors.accent}
        />

        <Text style={styles.logo}>Якутия</Text>
      </View>


        <Text style={styles.eyebrow}>
          КУЛЬТУРА И НАСЛЕДИЕ
        </Text>

        <Text style={styles.heading}>
          Музеи
        </Text>

        <Text style={styles.subtitle}>
          Откройте историю и культуру Якутии
        </Text>

        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={21}
            color={colors.secondary}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Найти музей"
            placeholderTextColor={colors.secondary}
            value={search}
            onChangeText={setSearch}
          />

          {search.length > 0 && (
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

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {categories.map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => setCategory(item)}
              style={[
                styles.chip,
                category === item &&
                  styles.activeChip,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  category === item &&
                    styles.activeText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

     
{featured && (
  <View style={styles.card}>
    <Image
      source={featured.image}
      style={styles.heroImage}
      resizeMode="cover"
    />

    <View style={styles.cardContent}>
      <Text style={styles.eyebrow}>
        РЕКОМЕНДУЕМЫЙ МУЗЕЙ
      </Text>

      <Text style={styles.cardTitle}>
        {featured.name}
      </Text>

      <Text style={styles.subtitle}>
        {featured.city}
      </Text>

              <Text style={styles.description}>
                {featured.description}
              </Text>

              <Text style={styles.price}>
                {formatPrice(featured.price)}
              </Text>

              <PrimaryButton
                title="Подробнее"
                icon="arrow-forward-outline"
                onPress={() => openMuseum(featured)}
              />
            </View>
          </View>
        )}

        <View style={styles.row}>
          <Text style={styles.section}>
            Все музеи
          </Text>

          <Text style={styles.subtitle}>
            {filtered.length}
          </Text>
        </View>

        {filtered
          .filter(item => item.id !== featured?.id)
          .map(renderMuseum)}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Ionicons
              name="search-outline"
              size={42}
              color={colors.secondary}
            />

            <Text style={styles.subtitle}>
              Музеи не найдены
            </Text>

            <TouchableOpacity
              onPress={() => {
                setSearch('');
                setCategory('Все');
              }}
            >
              <Text style={styles.link}>
                Сбросить фильтры
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() =>
            navigation.navigate('Orders')
          }
        >
          <Ionicons
            name="ticket-outline"
            size={22}
            color={colors.accent}
          />

          <Text style={styles.link}>
            Мои билеты и бронирования
          </Text>
        </TouchableOpacity>
      </>
    );
  }

 
function renderDetails() {
  if (!selected) return null;

  return (
    <>
      <Image
        source={selected.image}
        style={styles.heroImage}
        resizeMode="cover"
      />

      <Text style={styles.eyebrow}>
        {museumCategories[selected.id]?.toUpperCase()}
      </Text>

      <Text style={styles.heading}>
        {selected.name}
      </Text>


        <View style={styles.inline}>
          <Ionicons
            name="location-outline"
            size={20}
            color={colors.secondary}
          />

          <Text style={styles.subtitle}>
            {selected.city}
          </Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.section}>
          О музее
        </Text>

        <Text style={styles.description}>
          {selected.description}
        </Text>

        <View style={styles.infoCard}>
          <Ionicons
            name="ticket-outline"
            size={28}
            color={colors.accent}
          />

          <View style={styles.flex}>
            <Text style={styles.museumTitle}>
              Входной билет
            </Text>

            <Text style={styles.subtitle}>
              Демонстрационное оформление
            </Text>
          </View>
        </View>

        <Text style={styles.subtitle}>
          Стоимость одного билета
        </Text>

        <Text style={styles.price}>
          {formatPrice(selected.price)}
        </Text>

        <PrimaryButton
          title="Выбрать билеты"
          icon="ticket-outline"
          onPress={() => {
            setError('');
            setScreen('checkout');
          }}
        />
      </>
    );
  }

  function renderCheckout() {
    if (!selected) return null;

    return (
      <>
        <Text style={styles.eyebrow}>
          ОФОРМЛЕНИЕ БИЛЕТОВ
        </Text>

        <Text style={styles.heading}>
          Ваши билеты
        </Text>

        <Text style={styles.cardTitle}>
          {selected.name}
        </Text>

        <Text style={styles.subtitle}>
          {selected.city}
        </Text>

        <Text style={styles.section}>
          Дата посещения
        </Text>

        <View style={styles.chips}>
          {[
            ['Сегодня', getDate()],
            ['Завтра', getDate(1)],
          ].map(([label, value]) => (
            <TouchableOpacity
              key={label}
              style={[
                styles.chip,
                date === value && styles.activeChip,
              ]}
              onPress={() => setDate(value)}
            >
              <Text
                style={[
                  styles.chipText,
                  date === value && styles.activeText,
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.inputBox}>
          <Ionicons
            name="calendar-outline"
            size={22}
            color={colors.secondary}
          />

          <TextInput
            style={styles.searchInput}
            value={date}
            onChangeText={setDate}
            placeholder="ДД.ММ.ГГГГ"
            placeholderTextColor={colors.secondary}
            maxLength={10}
          />
        </View>

        <Text style={styles.section}>
          Количество билетов
        </Text>

        <View style={styles.infoCard}>
          <View style={styles.flex}>
            <Text style={styles.museumTitle}>
              Входной билет
            </Text>

            <Text style={styles.subtitle}>
              {formatPrice(selected.price)}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.counter}
            disabled={quantity <= 1}
            onPress={() =>
              setQuantity(q => Math.max(1, q - 1))
            }
          >
            <Ionicons
              name="remove"
              size={23}
              color={colors.text}
            />
          </TouchableOpacity>

          <Text style={styles.quantity}>
            {quantity}
          </Text>

          <TouchableOpacity
            style={styles.counter}
            disabled={quantity >= 20}
            onPress={() =>
              setQuantity(q => Math.min(20, q + 1))
            }
          >
            <Ionicons
              name="add"
              size={23}
              color={colors.text}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.section}>
          Контактные данные
        </Text>

        <Text style={styles.subtitle}>
          Электронная почта
        </Text>

        <View style={styles.inputBox}>
          <Ionicons
            name="mail-outline"
            size={21}
            color={colors.secondary}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="example@mail.ru"
            placeholderTextColor={colors.secondary}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <Text style={styles.section}>
          Способ оплаты
        </Text>

        <View style={styles.infoCard}>
          <Ionicons
            name="card-outline"
            size={27}
            color={colors.accent}
          />

          <View style={styles.flex}>
            <Text style={styles.museumTitle}>
              Демонстрационный режим
            </Text>

            <Text style={styles.subtitle}>
              Реальные деньги не списываются
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.section}>
            Итого
          </Text>

          <Text style={styles.price}>
            {formatPrice(total)}
          </Text>
        </View>

        {error.length > 0 && (
          <Text style={styles.error}>
            {error}
          </Text>
        )}

        <PrimaryButton
          title={
            saving
              ? 'Сохранение...'
              : 'Оформить демо-билет'
          }
          icon="ticket-outline"
          disabled={saving}
          onPress={createTicket}
        />

        <Text style={styles.notice}>
          Билет создаётся только для демонстрации
          работы приложения. Оплата и отправка
          письма не выполняются.
        </Text>
      </>
    );
  }

  function renderConfirmation() {
    if (!ticket) return null;

    return (
      <>
        <View style={styles.success}>
          <Ionicons
            name="checkmark-circle-outline"
            size={76}
            color="#637371"
          />

          <Text style={styles.heading}>
            Билет оформлен
          </Text>

          <Text style={styles.subtitle}>
            Демонстрационный билет сохранён
          </Text>
        </View>

        <View style={styles.ticketCard}>
          <Text style={styles.eyebrow}>
            ДЕМОНСТРАЦИОННЫЙ БИЛЕТ
          </Text>

          <Text style={styles.cardTitle}>
            {ticket.name}
          </Text>

          <Text style={styles.subtitle}>
            {ticket.city}
          </Text>

          <View style={styles.divider} />

          {[
            ['Дата посещения', ticket.date],
            ['Количество', ticket.quantity],
            ['Сумма', formatPrice(ticket.total)],
            ['Почта', ticket.email],
          ].map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.subtitle}>
                {label}
              </Text>

              <Text style={styles.ticketValue}>
                {value}
              </Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.ticketSymbol}>
            <Ionicons
              name="ticket-outline"
              size={70}
              color={colors.text}
            />

            <Text style={styles.ticketNumber}>
              {ticket.number}
            </Text>
          </View>

          <View style={styles.demoNotice}>
            <Text style={styles.notice}>
              Недействителен для посещения музея.
              Оплата не производилась.
            </Text>
          </View>
        </View>

        <PrimaryButton
          title="Мои билеты"
          icon="ticket-outline"
          onPress={() => navigation.navigate('Orders')}
        />

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => setScreen('catalog')}
        >
          <Text style={styles.link}>
            Вернуться к музеям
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
        <TouchableOpacity
          style={styles.back}
          onPress={goBack}
        >
          <Ionicons
            name="arrow-back-outline"
            size={23}
            color={colors.text}
          />

          <Text style={styles.link}>
            Назад
          </Text>
        </TouchableOpacity>

        {screen === 'catalog' && renderCatalog()}
        {screen === 'details' && renderDetails()}
        {screen === 'checkout' && renderCheckout()}
        {screen === 'confirmation' &&
          renderConfirmation()}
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
    paddingBottom: 35,
    gap: 12,
  },

  flex: {
    flex: 1,
  },

  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 10,
  },

  logo: {
    fontFamily: fonts.heading,
    fontSize: 29,
    color: colors.text,
  },

  eyebrow: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  heading: {
    fontFamily: fonts.heading,
    color: colors.text,
    fontSize: 35,
  },

  subtitle: {
    color: colors.secondary,
    fontSize: 13,
    lineHeight: 20,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: 13,
    minHeight: 48,
  },

  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    paddingVertical: 12,
  },

  chips: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },

  chip: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: colors.chip,
    borderRadius: 30,
  },

  activeChip: {
    backgroundColor: colors.accent,
  },

  chipText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '500',
  },

  activeText: {
    color: colors.text,
    fontFamily: 'Georgia',
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },

  heroImage: {
    width: '100%',
    aspectRatio: 1.8,
    backgroundColor: colors.green,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 15,
  },

  cardContent: {
    padding: 17,
    gap: 10,
  },

  cardTitle: {
    fontFamily: fonts.heading,
    color: colors.text,
    fontSize: 27,
  },

  description: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 25,
  },

  price: {
    color: colors.accent,
    fontSize: 26,
    fontWeight: '700',
  },

  smallPrice: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: '600',
    marginTop: 4,
  },

  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderRadius: 13,
    padding: 16,
    gap: 9,
  },

  buttonText: {
    color: colors.text,
    fontFamily: 'Georgia',
    fontSize: 15,
    fontWeight: '600',
  },

  section: {
    fontFamily: fonts.heading,
    color: colors.text,
    fontSize: 23,
    marginTop: 5,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },

  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  museumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  thumbnail: {
    width: 75,
    height: 75,
    borderRadius: 12,
    backgroundColor: colors.green,
    justifyContent: 'center',
    alignItems: 'center',
  },

  museumTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
    marginVertical: 3,
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 15,
    borderRadius: 14,
    backgroundColor: colors.green,
  },

  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 13,
    gap: 10,
  },

  counter: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },

  quantity: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '600',
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 10,
  },

  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
    backgroundColor: colors.white,
    marginTop: 8,
  },

  link: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },

  empty: {
    alignItems: 'center',
    paddingVertical: 30,
    gap: 12,
  },

  success: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 20,
  },

  ticketCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    gap: 12,
  },

  ticketValue: {
    flexShrink: 1,
    textAlign: 'right',
    color: colors.text,
    fontWeight: '600',
    fontSize: 14,
  },

  ticketSymbol: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 18,
  },

  ticketNumber: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },

  demoNotice: {
    backgroundColor: colors.chip,
    padding: 13,
    borderRadius: 10,
  },

  notice: {
    color: colors.secondary,
    fontSize: 12,
    lineHeight: 19,
  },

  error: {
    color: colors.accent,
    fontSize: 14,
    lineHeight: 21,
  },
});
