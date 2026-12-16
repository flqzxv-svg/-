import Text from '../components/AppText';

import React, {
  useState,
  useCallback,
} from 'react';

import {
  View,
  NativeText,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts } from '../theme/colors';
import { museums } from '../data/museums';
import { hotels } from '../data/hotels';

import {
  getOrders,
  cancelOrder,
} from '../utils/orders';

const filters = [
  ['all', 'Все'],
  ['ticket', 'Билеты'],
  ['hotel', 'Отели'],
];

function formatPrice(value) {
  return Number(value || 0)
    .toLocaleString('ru-RU') + ' ₽';
}

function formatDate(value) {
  if (!value) return 'Не указана';

  if (/^\d{2}\.\d{2}\.\d{4}$/.test(value)) {
    return value;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('ru-RU');
}

function InfoRow({ label, value }) {
  if (
    value === undefined ||
    value === null ||
    value === ''
  ) return null;

  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>
        {label}
      </Text>

      <Text style={styles.infoValue}>
        {value}
      </Text>
    </View>
  );
}

export default function OrdersScreen({
  route,
  navigation,
}) {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const [confirmId, setConfirmId] =
    useState(null);

  const [cancelling, setCancelling] =
    useState(false);

  const requestedType = route?.params?.type;

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setLoading(true);
      setMessage('');
      setConfirmId(null);

      setFilter(
        ['ticket', 'hotel'].includes(requestedType)
          ? requestedType
          : 'all'
      );

      getOrders()
        .then(value => {
          if (active) setOrders(value);
        })
        .catch(() => {
          if (active) {
            setMessage('Ошибка загрузки заказов');
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });

      return () => {
        active = false;
      };
    }, [requestedType])
  );

  const filtered = orders.filter(order =>
    filter === 'all' ||
    (order.type || order.kind) === filter
  );

  async function cancel(id) {
    if (cancelling) return;

    setCancelling(true);
    setMessage('');

    try {
      const updated = await cancelOrder(id);

      setOrders(updated);
      setConfirmId(null);
      setMessage('Заказ успешно отменён');
    } catch {
      setMessage('Не удалось отменить заказ');
    } finally {
      setCancelling(false);
    }
  }

  function renderOrder(order) {
    const type = order.type || order.kind;

    const isTicket = type === 'ticket';

    const cancelled =
      order.status === 'cancelled';

    const catalog = isTicket ? museums : hotels;

    const item = catalog.find(entry =>
      String(entry.id) === String(
        isTicket ? order.museumId : order.hotelId
      ) ||
      entry.name === (order.name || order.title)
    );

    const image = item?.image || order.image;

    return (
      <View
        key={order.id}
        style={[
          styles.card,
          cancelled && styles.cancelledCard,
        ]}
      >
        <View style={styles.row}>

          {image ? (
            <Image
              source={image}
              style={styles.thumbnail}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.thumbnail}>
              <Ionicons
                name={
                  isTicket
                    ? 'ticket-outline'
                    : 'bed-outline'
                }
                size={32}
                color={colors.accent}
              />
            </View>
          )}

          <View style={styles.flex}>
            <Text style={styles.eyebrow}>
              {isTicket
                ? 'МУЗЕЙНЫЙ БИЛЕТ'
                : 'БРОНИРОВАНИЕ'}
            </Text>

            <Text style={styles.title}>
              {order.name || order.title}
            </Text>

            {!!(order.city || item?.city) && (
              <Text style={styles.subtitle}>
                {order.city || item?.city}
              </Text>
            )}
          </View>
        </View>

        <View style={[
          styles.status,
          cancelled && styles.cancelledStatus,
        ]}>
          <Ionicons
            name={
              cancelled
                ? 'close-circle-outline'
                : 'checkmark-circle-outline'
            }
            size={18}
            color={
              cancelled
                ? colors.accent
                : '#DCE7DF'
            }
          />

          <Text style={[
            styles.statusText,
            cancelled && {
              color: colors.accent,
            },
          ]}>
            {cancelled
              ? 'Заказ отменён'
              : 'Демо-заказ оформлен'}
          </Text>
        </View>

        <View style={styles.divider} />

        <InfoRow
          label="Номер заказа"
          value={order.number || order.id}
        />

        <InfoRow
          label="Дата оформления"
          value={formatDate(order.createdAt)}
        />

        {isTicket && (
          <>
            <InfoRow
              label="Дата посещения"
              value={
                order.date
                  ? formatDate(order.date)
                  : undefined
              }
            />

            <InfoRow
              label="Количество билетов"
              value={order.quantity}
            />
          </>
        )}

        {!isTicket && (
          <>
            <InfoRow
              label="Дата заезда"
              value={
                order.checkIn
                  ? formatDate(order.checkIn)
                  : undefined
              }
            />

            <InfoRow
              label="Дата выезда"
              value={
                order.checkOut
                  ? formatDate(order.checkOut)
                  : undefined
              }
            />

            <InfoRow
              label="Количество ночей"
              value={order.nights}
            />

            <InfoRow
              label="Количество гостей"
              value={order.guests}
            />

            <InfoRow
              label="Имя гостя"
              value={order.guestName}
            />
          </>
        )}

        <InfoRow
          label="Электронная почта"
          value={order.email}
        />

        {cancelled && order.cancelledAt && (
          <InfoRow
            label="Дата отмены"
            value={formatDate(order.cancelledAt)}
          />
        )}

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.subtitle}>
            Стоимость
          </Text>

          <Text style={styles.price}>
            {formatPrice(order.total)}
          </Text>
        </View>

        {isTicket && !cancelled && (
          <View style={styles.ticketBox}>
            <Ionicons
              name="ticket-outline"
              size={42}
              color={colors.accent}
            />

            <Text style={styles.ticketNumber}>
              {order.number || order.id}
            </Text>

            <Text style={styles.notice}>
              Демонстрационный билет
            </Text>
          </View>
        )}

        {!cancelled && confirmId !== order.id && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => setConfirmId(order.id)}
          >
            <Text style={styles.cancelText}>
              Отменить заказ
            </Text>
          </TouchableOpacity>
        )}

        {!cancelled && confirmId === order.id && (
          <View style={styles.confirmBox}>
            <Text style={styles.title}>
              Отменить заказ?
            </Text>

            <Text style={styles.subtitle}>
              Заказ останется в истории,
              но будет отмечен как отменённый.
            </Text>

            <View style={styles.row}>
              <TouchableOpacity
                style={styles.keepButton}
                disabled={cancelling}
                onPress={() => setConfirmId(null)}
              >
                <Text style={styles.keepText}>
                  Оставить
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmButton}
                disabled={cancelling}
                onPress={() => cancel(order.id)}
              >
                <Text style={styles.buttonText}>
                  {cancelling
                    ? 'Отмена...'
                    : 'Подтвердить'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <Text style={styles.notice}>
          Демонстрационный заказ.
          Оплата не производилась.
          {isTicket
            ? ' Недействителен для посещения.'
            : ' Не является реальной бронью.'}
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <TouchableOpacity
          style={styles.back}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back-outline"
            size={24}
            color={colors.text}
          />

          <Text style={styles.backText}>
            Назад
          </Text>
        </TouchableOpacity>

        <Text style={styles.eyebrow}>
          ВАШИ ПУТЕШЕСТВИЯ
        </Text>

        <Text style={styles.heading}>
          Мои заказы
        </Text>

        <Text style={styles.subtitle}>
          Билеты и бронирования по Якутии
        </Text>

        <View style={styles.filters}>
          {filters.map(([value, label]) => (
            <TouchableOpacity
              key={value}
              onPress={() => {
                setFilter(value);
                setConfirmId(null);
              }}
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
        </View>

        {!!message && (
          <View style={styles.messageBox}>
            <Text style={styles.text}>
              {message}
            </Text>
          </View>
        )}

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.accent}
            style={{ marginVertical: 40 }}
          />
        ) : (
          <>
            <Text style={styles.subtitle}>
              Заказов: {filtered.length}
            </Text>

            {filtered.length === 0 && (
              <View style={styles.empty}>
                <Ionicons
                  name="receipt-outline"
                  size={64}
                  color={colors.secondary}
                />

                <Text style={styles.title}>
                  Пока нет заказов
                </Text>

                <Text style={[
                  styles.subtitle,
                  { textAlign: 'center' },
                ]}>
                  Здесь будут отображаться
                  ваши билеты и бронирования.
                </Text>

                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() =>
                    navigation.navigate('Tickets')
                  }
                >
                  <Text style={styles.buttonText}>
                    Посмотреть музеи
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.keepButton}
                  onPress={() =>
                    navigation.navigate('Hotels')
                  }
                >
                  <Text style={styles.keepText}>
                    Посмотреть гостиницы
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {filtered.map(renderOrder)}
          </>
        )}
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
    gap: 12,
  },

  flex: {
    flex: 1,
  },

  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 10,
  },

  backText: {
    color: colors.text,
    fontSize: 15,
  },

  eyebrow: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },

  heading: {
    fontFamily: fonts.heading,
    fontSize: 36,
    color: colors.text,
  },

  subtitle: {
    color: colors.secondary,
    fontSize: 14,
    lineHeight: 21,
  },

  filters: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 10,
  },

  filter: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 30,
    backgroundColor: colors.chip,
    alignItems: 'center',
  },

  activeFilter: {
    backgroundColor: colors.accent,
  },

  filterText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
  },

  activeText: {
    color: colors.text,
    fontFamily: 'Georgia',
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 17,
    gap: 13,
    marginBottom: 6,
  },

  cancelledCard: {
    backgroundColor: '#F7F6F0',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  thumbnail: {
    width: 76,
    height: 76,
    borderRadius: 12,
    backgroundColor: colors.green,
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    fontFamily: fonts.heading,
    color: colors.text,
    fontSize: 22,
    marginVertical: 4,
  },

  text: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    backgroundColor: colors.green,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },

  statusText: {
    color: '#DCE7DF',
    fontSize: 12,
    fontWeight: '600',
  },

  cancelledStatus: {
    backgroundColor: '#EEDAD3',
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },

  infoLabel: {
    flex: 1,
    color: colors.secondary,
    fontSize: 13,
  },

  infoValue: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'right',
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 3,
  },

  price: {
    color: colors.accent,
    fontSize: 27,
    fontWeight: '700',
  },

  ticketBox: {
    alignItems: 'center',
    gap: 9,
    padding: 20,
    backgroundColor: colors.background,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },

  ticketNumber: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },

  cancelButton: {
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },

  cancelText: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },

  confirmBox: {
    backgroundColor: colors.background,
    padding: 13,
    borderRadius: 12,
    gap: 10,
  },

  keepButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 13,
    alignItems: 'center',
  },

  keepText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },

  confirmButton: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: 12,
    padding: 13,
    alignItems: 'center',
  },

  primaryButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },

  buttonText: {
    color: colors.text,
    fontFamily: 'Georgia',
    fontSize: 14,
    fontWeight: '600',
  },

  empty: {
    alignItems: 'center',
    paddingVertical: 35,
    gap: 15,
  },

  notice: {
    color: colors.secondary,
    fontSize: 12,
    lineHeight: 18,
  },

  messageBox: {
    backgroundColor: colors.green,
    padding: 13,
    borderRadius: 12,
  },
});
