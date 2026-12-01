const CART_KEY = 'freshsave_cart_v1';
const ORDERS_KEY = 'freshsave_orders_v1';

export function parseStockCount(availableQuantity) {
  if (typeof availableQuantity === 'number') return availableQuantity;
  const match = String(availableQuantity || '').match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

export function formatStockLabel(originalLabel, remainingCount) {
  const safeCount = Math.max(0, remainingCount);
  if (safeCount === 0) return 'Sold out';
  const unitMatch = String(originalLabel || '').match(/^\d+\s+(.+?)\s+left$/i);
  const unit = unitMatch ? unitMatch[1] : 'items';
  return `${safeCount} ${unit} left`;
}

export function getStoredCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveStoredCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage errors
  }
}

export function getStoredOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveStoredOrders(orders) {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage errors
  }
}

export function generatePickupOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function createOrder({ user, cartEntries, paymentMethod }) {
  const totalAmount = cartEntries.reduce(
    (sum, entry) => sum + entry.product.discountedPrice * entry.quantity,
    0
  );
  const totalOriginal = cartEntries.reduce(
    (sum, entry) => sum + entry.product.originalPrice * entry.quantity,
    0
  );

  const newOrder = {
    id: `FS-${String(Date.now()).slice(-6)}`,
    customerEmail: user.email,
    customerName: user.fullName,
    paymentMethod,
    pickupOtp: generatePickupOtp(),
    status: 'Ready for Pickup',
    createdAt: new Date().toISOString(),
    totalAmount,
    totalSavings: Math.max(0, totalOriginal - totalAmount),
    items: cartEntries.map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      image: product.image,
      vendorName: product.vendorName,
      vendorEmail: product.vendorEmail || '',
      vendorType: product.vendorType,
      vendorLocation: product.vendorLocation,
      pickupWindow: product.pickupWindow,
      discountedPrice: product.discountedPrice,
      originalPrice: product.originalPrice,
      quantity,
    })),
  };

  const existing = getStoredOrders();
  const updated = [newOrder, ...existing];
  saveStoredOrders(updated);
  return newOrder;
}
