import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import FeaturedProducts from './components/FeaturedProducts.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import WhyFreshSave from './components/WhyFreshSave.jsx';
import FoodPartnerSection from './components/FoodPartnerSection.jsx';
import Footer from './components/Footer.jsx';
import NoticeModal from './components/NoticeModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import AdminAuthModal from './components/AdminAuthModal.jsx';
import AccountModal from './components/AccountModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import OrdersModal from './components/OrdersModal.jsx';
import PaymentGatewayModal from './components/PaymentGatewayModal.jsx';
import PartnerDashboard from './components/PartnerDashboard.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import {
  getActiveSession,
  getSafeStoredUsers,
  logoutUser,
  updateUserProfile,
} from './data/authStorage.js';
import { SAMPLE_PRODUCTS } from './data/products.js';
import { resolveProductImage } from './data/imagePresets.js';
import {
  createOrder,
  formatStockLabel,
  getStoredCart,
  getStoredOrders,
  parseStockCount,
  saveStoredCart,
  saveStoredOrders,
} from './data/orderStorage.js';
import {
  getCustomListings,
  getListingOverrides,
  getRemovedListingIds,
  getVendorStatuses,
  saveCustomListings,
  saveListingOverrides,
  saveRemovedListingIds,
  saveVendorStatuses,
} from './data/marketplaceStorage.js';

function defaultViewForUser(user) {
  if (user?.role === 'partner') return 'partner-dashboard';
  if (user?.role === 'admin') return 'admin-dashboard';
  return 'marketplace';
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getActiveSession());
  const [activeView, setActiveView] = useState(() =>
    defaultViewForUser(getActiveSession())
  );
  const [authModal, setAuthModal] = useState(null);
  const [adminAuthOpen, setAdminAuthOpen] = useState(
    () =>
      window.location.hash === '#admin' &&
      getActiveSession()?.role !== 'admin'
  );
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [modalState, setModalState] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const [cart, setCart] = useState(() => getStoredCart());
  const [orders, setOrders] = useState(() => getStoredOrders());
  const [customListings, setCustomListings] = useState(() => getCustomListings());
  const [listingOverrides, setListingOverrides] = useState(() =>
    getListingOverrides()
  );
  const [removedListingIds, setRemovedListingIds] = useState(() =>
    getRemovedListingIds()
  );
  const [vendorStatuses, setVendorStatuses] = useState(() =>
    getVendorStatuses()
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [paymentModal, setPaymentModal] = useState(null);
  const [highlightedOrderId, setHighlightedOrderId] = useState(null);
  const [selectedVendor, setSelectedVendor] = useState('');

  useEffect(() => {
    saveStoredCart(cart);
  }, [cart]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const registeredUsers = useMemo(
    () => getSafeStoredUsers(),
    // Re-read whenever user session or vendor statuses change
    [currentUser, vendorStatuses]
  );

  const orderedQtyByProduct = useMemo(() => {
    const map = {};
    for (const order of orders) {
      for (const item of order.items) {
        map[item.productId] = (map[item.productId] || 0) + item.quantity;
      }
    }
    return map;
  }, [orders]);

  const allCatalogProducts = useMemo(() => {
    const combined = [...customListings, ...SAMPLE_PRODUCTS];
    return combined.map((rawProduct) => {
      const override = listingOverrides[rawProduct.id] || {};
      const merged = { ...rawProduct, ...override };
      const initialCount =
        typeof merged.stockCount === 'number'
          ? merged.stockCount
          : parseStockCount(merged.availableQuantity);
      const ordered = orderedQtyByProduct[merged.id] || 0;
      const remainingCount = Math.max(0, initialCount - ordered);
      const vendorKey = merged.vendorEmail || merged.vendorName;
      const vendorStatus = vendorStatuses[vendorKey] || 'Approved';

      return {
        ...merged,
        image: resolveProductImage(merged.image),
        remainingCount,
        vendorStatus,
        availableQuantity: formatStockLabel(
          merged.stockUnit
            ? `1 ${merged.stockUnit} left`
            : merged.availableQuantity,
          remainingCount
        ),
      };
    });
  }, [customListings, listingOverrides, orderedQtyByProduct, vendorStatuses]);

  const publicProducts = useMemo(() => {
    return allCatalogProducts.filter(
      (p) => !removedListingIds.includes(p.id) && p.vendorStatus === 'Approved'
    );
  }, [allCatalogProducts, removedListingIds]);

  const partnerListings = useMemo(() => {
    if (!currentUser || currentUser.role !== 'partner') return [];
    const biz = (currentUser.businessName || '').toLowerCase();
    return allCatalogProducts.filter(
      (p) =>
        !removedListingIds.includes(p.id) &&
        (p.vendorEmail === currentUser.email ||
          p.vendorName.toLowerCase() === biz)
    );
  }, [allCatalogProducts, removedListingIds, currentUser]);

  const vendorsList = useMemo(() => {
    const map = new Map();

    for (const item of SAMPLE_PRODUCTS) {
      const key = item.vendorName;
      if (!map.has(key)) {
        map.set(key, {
          key,
          name: item.vendorName,
          type: item.vendorType,
          location: item.vendorLocation,
          owner: 'Featured Marketplace Vendor',
          source: 'Marketplace',
          status: vendorStatuses[key] || 'Approved',
          listingCount: 0,
        });
      }
    }

    for (const user of registeredUsers) {
      if (user.role !== 'partner') continue;
      const key = user.email;
      map.set(key, {
        key,
        name: user.businessName || user.fullName,
        type: user.vendorType || 'Food Business',
        location: user.vendorLocation || 'Local Area',
        owner: `${user.fullName} (${user.email})`,
        source: 'Registered Partner',
        status: vendorStatuses[key] || user.vendorStatus || 'Approved',
        listingCount: 0,
      });
    }

    for (const product of allCatalogProducts) {
      if (removedListingIds.includes(product.id)) continue;
      const key = product.vendorEmail || product.vendorName;
      const entry = map.get(key);
      if (entry) entry.listingCount += 1;
    }

    return Array.from(map.values());
  }, [registeredUsers, vendorStatuses, allCatalogProducts, removedListingIds]);

  const cartEntries = useMemo(() => {
    return cart
      .map((entry) => {
        const product = publicProducts.find((p) => p.id === entry.productId);
        if (!product || product.remainingCount <= 0) return null;
        return {
          product,
          quantity: Math.min(entry.quantity, product.remainingCount),
        };
      })
      .filter(Boolean);
  }, [cart, publicProducts]);

  const cartCount = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartEntries]
  );

  const userOrderCount = useMemo(() => {
    if (!currentUser) return 0;
    return orders.filter(
      (o) =>
        o.customerEmail === currentUser.email &&
        o.status === 'Ready for Pickup'
    ).length;
  }, [orders, currentUser]);

  const openNotice = (type) => setModalState({ type });
  const openProductDetails = (product) =>
    setModalState({ type: 'product', product });
  const closeModal = () => setModalState(null);

  const openAuth = (mode = 'login', role = 'customer') => {
    setModalState(null);
    setAccountModalOpen(false);
    setAdminAuthOpen(false);
    setCartOpen(false);
    setOrdersOpen(false);
    setAuthModal({ mode, role });
  };

  const openAdminPortal = () => {
    setModalState(null);
    setAccountModalOpen(false);
    setAuthModal(null);
    setCartOpen(false);
    setOrdersOpen(false);
    if (currentUser?.role === 'admin') {
      setActiveView('admin-dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setAdminAuthOpen(true);
  };

  const handleAuthSuccess = (user, action) => {
    setCurrentUser(user);
    setAuthModal(null);
    setAdminAuthOpen(false);
    setActiveView(defaultViewForUser(user));
    const label = user.businessName || user.fullName;
    setToastMessage(
      action === 'register'
        ? `Account created! Welcome to BiteBox, ${label}.`
        : `Signed in as ${label}.`
    );
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setActiveView('marketplace');
    setCartOpen(false);
    setOrdersOpen(false);
    setPaymentModal(null);
    setToastMessage('You have been logged out.');
  };

  const handleAddToCart = (product, quantity = 1) => {
    if (!currentUser) {
      setToastMessage('Please sign in or sign up to add items to your bag.');
      openAuth('login', 'customer');
      return;
    }
    if (currentUser.role !== 'customer') {
      setToastMessage(
        'Switch to a Customer account to reserve surplus food for pickup.'
      );
      return;
    }
    if (product.remainingCount <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        const nextQty = Math.min(
          product.remainingCount,
          existing.quantity + quantity
        );
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          quantity: Math.min(product.remainingCount, quantity),
        },
      ];
    });
    setToastMessage(`Added ${quantity} × ${product.name} to your bag.`);
  };

  const handleUpdateCartQty = (productId, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    const product = publicProducts.find((p) => p.id === productId);
    const maxQty = product ? product.remainingCount : nextQty;
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(maxQty, nextQty) }
          : item
      )
    );
  };

  const handleRemoveCartItem = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleClearCart = () => setCart([]);

  const handleOpenGateway = (paymentMethod) => {
    if (!currentUser) {
      openAuth('login', 'customer');
      return;
    }
    if (cartEntries.length === 0) return;
    const totalAmount = cartEntries.reduce(
      (sum, entry) => sum + entry.product.discountedPrice * entry.quantity,
      0
    );
    setCartOpen(false);
    setPaymentModal({ paymentMethod, totalAmount });
  };

  const handlePlaceOrder = (paymentMethod) => {
    if (!currentUser) {
      openAuth('login', 'customer');
      return;
    }
    if (cartEntries.length === 0) return;
    const newOrder = createOrder({
      user: currentUser,
      cartEntries,
      paymentMethod,
    });
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setPaymentModal(null);
    setHighlightedOrderId(newOrder.id);
    setOrdersOpen(true);
    setToastMessage(
      `Order #${newOrder.id} confirmed! Pickup OTP: ${newOrder.pickupOtp}`
    );
  };

  const handleMarkPickedUp = (orderId) => {
    setOrders((prev) => {
      const updated = prev.map((order) =>
        order.id === orderId ? { ...order, status: 'Picked Up' } : order
      );
      saveStoredOrders(updated);
      return updated;
    });
    setToastMessage(`Order #${orderId} marked as picked up.`);
  };

  // Partner listing handlers
  const handleSavePartnerListing = (payload, editingId) => {
    if (!currentUser || currentUser.role !== 'partner') return;
    const expiresAt = new Date(
      Date.now() + payload.expiresInHours * 60 * 60 * 1000
    ).toISOString();

    if (editingId) {
      const ordered = orderedQtyByProduct[editingId] || 0;
      const patch = {
        name: payload.name,
        category: payload.category,
        originalPrice: payload.originalPrice,
        discountedPrice: payload.discountedPrice,
        discountPercentage: payload.discountPercentage,
        stockCount: payload.stockCount + ordered,
        stockUnit: payload.stockUnit,
        pickupWindow: payload.pickupWindow,
        expiresAt,
        image: payload.image,
        description: payload.description,
      };
      setListingOverrides((prev) => {
        const next = {
          ...prev,
          [editingId]: { ...(prev[editingId] || {}), ...patch },
        };
        saveListingOverrides(next);
        return next;
      });
      setToastMessage(`Updated "${payload.name}".`);
      return;
    }

    const newItem = {
      id: `custom-${Date.now()}`,
      name: payload.name,
      category: payload.category,
      vendorEmail: currentUser.email,
      vendorName: currentUser.businessName || currentUser.fullName,
      vendorType: currentUser.vendorType || 'Food Business',
      vendorLocation: currentUser.vendorLocation || 'Local Area',
      vendorBio:
        currentUser.vendorBio ||
        'Local food vendor offering daily surplus food for self-pickup.',
      originalPrice: payload.originalPrice,
      discountedPrice: payload.discountedPrice,
      discountPercentage: payload.discountPercentage,
      stockCount: payload.stockCount,
      stockUnit: payload.stockUnit,
      availableQuantity: `${payload.stockCount} ${payload.stockUnit} left`,
      pickupWindow: payload.pickupWindow,
      expiresAt,
      image: payload.image,
      description: payload.description,
    };

    setCustomListings((prev) => {
      const next = [newItem, ...prev];
      saveCustomListings(next);
      return next;
    });
    setToastMessage(`Published "${payload.name}" to the marketplace!`);
  };

  const handleDeletePartnerListing = (productId) => {
    const isCustom = customListings.some((c) => c.id === productId);
    if (isCustom) {
      setCustomListings((prev) => {
        const next = prev.filter((c) => c.id !== productId);
        saveCustomListings(next);
        return next;
      });
    } else {
      setRemovedListingIds((prev) => {
        const next = [...prev, productId];
        saveRemovedListingIds(next);
        return next;
      });
    }
    setToastMessage('Surplus listing deleted.');
  };

  const handleExtendExpiry = (productId, extraHours) => {
    const target = allCatalogProducts.find((p) => p.id === productId);
    if (!target) return;
    const baseTime = Math.max(Date.now(), new Date(target.expiresAt).getTime());
    const nextExpiry = new Date(
      baseTime + extraHours * 60 * 60 * 1000
    ).toISOString();

    setListingOverrides((prev) => {
      const next = {
        ...prev,
        [productId]: { ...(prev[productId] || {}), expiresAt: nextExpiry },
      };
      saveListingOverrides(next);
      return next;
    });
    setToastMessage(`Extended expiry by +${extraHours}h for "${target.name}".`);
  };

  const handleSetListingStock = (productId, nextRemainingCount) => {
    const ordered = orderedQtyByProduct[productId] || 0;
    setListingOverrides((prev) => {
      const next = {
        ...prev,
        [productId]: {
          ...(prev[productId] || {}),
          stockCount: nextRemainingCount + ordered,
        },
      };
      saveListingOverrides(next);
      return next;
    });
    setToastMessage(
      nextRemainingCount === 0
        ? 'Listing marked as Sold Out.'
        : `Restocked to ${nextRemainingCount} available.`
    );
  };

  const handleVerifyOrderOtp = (orderId, enteredOtp) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return { ok: false, error: 'Order not found.' };
    if (!enteredOtp || enteredOtp !== order.pickupOtp) {
      return {
        ok: false,
        error: 'Invalid 6-digit OTP. Please verify the code with the customer.',
      };
    }
    handleMarkPickedUp(orderId);
    setToastMessage(`OTP verified! Order #${orderId} handed over.`);
    return { ok: true };
  };

  const handleUpdatePartnerProfile = (updates) => {
    if (!currentUser) return;
    const prevName = currentUser.businessName;
    const res = updateUserProfile(currentUser.id, updates);
    if (!res.ok) {
      setToastMessage(res.error);
      return;
    }
    setCurrentUser(res.user);

    // Sync updated vendor metadata across custom listings
    setCustomListings((prev) => {
      const next = prev.map((item) =>
        item.vendorEmail === currentUser.email || item.vendorName === prevName
          ? {
              ...item,
              vendorName: updates.businessName,
              vendorType: updates.vendorType,
              vendorLocation: updates.vendorLocation,
              vendorBio: updates.vendorBio,
            }
          : item
      );
      saveCustomListings(next);
      return next;
    });

    setToastMessage('Business profile updated!');
  };

  // Admin handlers
  const handleChangeVendorStatus = (vendorKey, nextStatus) => {
    setVendorStatuses((prev) => {
      const next = { ...prev, [vendorKey]: nextStatus };
      saveVendorStatuses(next);
      return next;
    });
    setToastMessage(`Vendor status updated to ${nextStatus}.`);
  };

  const handleToggleListingRemoval = (productId) => {
    setRemovedListingIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      saveRemovedListingIds(next);
      setToastMessage(
        exists ? 'Listing restored to marketplace.' : 'Listing hidden by Admin.'
      );
      return next;
    });
  };

  const currentPartnerStatus =
    currentUser?.role === 'partner'
      ? vendorStatuses[currentUser.email] ||
        currentUser.vendorStatus ||
        'Approved'
      : 'Approved';

  return (
    <>
      <Navbar
        currentUser={currentUser}
        activeView={activeView}
        cartCount={cartCount}
        orderCount={userOrderCount}
        onSwitchView={setActiveView}
        onOpenAuth={openAuth}
        onOpenAccount={() => setAccountModalOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => {
          setHighlightedOrderId(null);
          setOrdersOpen(true);
        }}
        onLogout={handleLogout}
      />

      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckCircle2 size={18} />
          <span>{toastMessage}</span>
          <button
            type="button"
            className="toast-close"
            aria-label="Dismiss notification"
            onClick={() => setToastMessage('')}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {activeView === 'partner-dashboard' && currentUser?.role === 'partner' ? (
        <main>
          <PartnerDashboard
            currentUser={currentUser}
            listings={partnerListings}
            orders={orders}
            vendorStatus={currentPartnerStatus}
            onSaveListing={handleSavePartnerListing}
            onDeleteListing={handleDeletePartnerListing}
            onExtendExpiry={handleExtendExpiry}
            onSetListingStock={handleSetListingStock}
            onVerifyOrderOtp={handleVerifyOrderOtp}
            onUpdateProfile={handleUpdatePartnerProfile}
            onBackToMarketplace={() => setActiveView('marketplace')}
          />
        </main>
      ) : activeView === 'admin-dashboard' && currentUser?.role === 'admin' ? (
        <main>
          <AdminDashboard
            allProducts={allCatalogProducts}
            removedListingIds={removedListingIds}
            vendors={vendorsList}
            orders={orders}
            users={registeredUsers}
            onChangeVendorStatus={handleChangeVendorStatus}
            onToggleListingRemoval={handleToggleListingRemoval}
            onBackToMarketplace={() => setActiveView('marketplace')}
          />
        </main>
      ) : (
        <main>
          <Hero onJoinPartner={() => openAuth('register', 'partner')} />
          <FeaturedProducts
            products={publicProducts}
            selectedVendor={selectedVendor}
            onSelectVendor={setSelectedVendor}
            onViewDetails={openProductDetails}
            onAddToCart={handleAddToCart}
          />
          <HowItWorks />
          <WhyFreshSave />
          <FoodPartnerSection
            onBecomePartner={() => openAuth('register', 'partner')}
          />
        </main>
      )}

      <Footer
        onOpenNotice={openNotice}
        onOpenPartnerRegister={() => openAuth('register', 'partner')}
        onOpenAdminPortal={openAdminPortal}
      />

      <NoticeModal
        modalState={modalState}
        onClose={closeModal}
        onAddToCart={handleAddToCart}
        onSelectVendor={setSelectedVendor}
      />
      <AuthModal
        modalState={authModal}
        onClose={() => setAuthModal(null)}
        onAuthSuccess={handleAuthSuccess}
      />
      <AdminAuthModal
        isOpen={adminAuthOpen}
        onClose={() => setAdminAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
      <AccountModal
        user={accountModalOpen ? currentUser : null}
        onClose={() => setAccountModalOpen(false)}
        onLogout={handleLogout}
      />
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartEntries={cartEntries}
        currentUser={currentUser}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onRequireAuth={() => openAuth('login', 'customer')}
        onPlaceOrder={handleOpenGateway}
      />
      <PaymentGatewayModal
        isOpen={Boolean(paymentModal)}
        totalAmount={paymentModal?.totalAmount || 0}
        initialMethod={paymentModal?.paymentMethod}
        currentUser={currentUser}
        onClose={() => setPaymentModal(null)}
        onPaymentSuccess={handlePlaceOrder}
      />
      <OrdersModal
        isOpen={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        orders={orders}
        currentUser={currentUser}
        highlightedOrderId={highlightedOrderId}
        onMarkPickedUp={handleMarkPickedUp}
        onRequireAuth={() => openAuth('login', 'customer')}
      />
    </>
  );
}
