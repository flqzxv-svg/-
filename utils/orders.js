
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'aartyk_orders';

let pending = Promise.resolve();

function runExclusive(task) {
  const result = pending.then(task);
  pending = result.catch(() => {});
  return result;
}

export async function getOrders() {
  const value = await AsyncStorage.getItem(KEY);

  if (!value) return [];

  const orders = JSON.parse(value);

  if (!Array.isArray(orders)) {
    throw new Error('Invalid orders data');
  }

  return orders;
}

export async function addOrder(order) {
  return runExclusive(async () => {
    const orders = await getOrders();

    const id = order.id ||
      'DEMO-' + Date.now() + '-' +
      Math.random().toString(36).slice(2, 8);

    const existing = orders.find(
      item => item.id === id
    );

    if (existing) return existing;

    const newOrder = {
      ...order,

      id,

      number: order.number || id,

      type: order.type || order.kind,

      name: order.name || order.title,

      createdAt:
        order.createdAt ||
        new Date().toISOString(),

      status: 'active',

      paid: false,

      demo: true,
    };

    await AsyncStorage.setItem(
      KEY,
      JSON.stringify([newOrder, ...orders])
    );

    return newOrder;
  });
}

export async function cancelOrder(id) {
  return runExclusive(async () => {
    const orders = await getOrders();

    const updated = orders.map(order =>
      order.id === id
        ? {
            ...order,
            status: 'cancelled',
            cancelledAt: new Date().toISOString(),
          }
        : order
    );

    await AsyncStorage.setItem(
      KEY,
      JSON.stringify(updated)
    );

    return updated;
  });
}
