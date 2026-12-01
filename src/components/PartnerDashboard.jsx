import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Edit3,
  KeyRound,
  MapPin,
  Package,
  Plus,
  Receipt,
  Save,
  Store,
  Timer,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { VENDOR_BUSINESS_TYPES } from '../data/authStorage.js';
import { FOOD_CATEGORIES } from '../data/products.js';
import { PRODUCT_IMAGE_PRESETS } from '../data/imagePresets.js';

const CATEGORY_OPTIONS = FOOD_CATEGORIES.filter((c) => c !== 'All');
const UNIT_OPTIONS = ['packs', 'boxes', 'portions', 'plates', 'cakes', 'bundles', 'items'];

const EMPTY_LISTING_FORM = {
  name: '',
  category: 'Bakery',
  originalPrice: '',
  discountedPrice: '',
  stockCount: '5',
  stockUnit: 'packs',
  pickupWindow: '6:30 PM – 8:30 PM',
  expiresInHours: '4',
  imageKey: 'croissant',
  customImageUrl: '',
  description: '',
};

function isListingExpired(expiresAt) {
  if (!expiresAt) return false;
  return new Date(expiresAt) <= new Date();
}

export default function PartnerDashboard({
  currentUser,
  listings,
  orders,
  vendorStatus,
  onSaveListing,
  onDeleteListing,
  onExtendExpiry,
  onSetListingStock,
  onVerifyOrderOtp,
  onUpdateProfile,
  onBackToMarketplace,
}) {
  const [activeTab, setActiveTab] = useState('listings');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [listingForm, setListingForm] = useState(EMPTY_LISTING_FORM);
  const [formError, setFormError] = useState('');

  const [orderFilter, setOrderFilter] = useState('All');
  const [otpInputs, setOtpInputs] = useState({});
  const [otpErrors, setOtpErrors] = useState({});

  const [profileForm, setProfileForm] = useState({
    businessName: currentUser.businessName || '',
    vendorType: currentUser.vendorType || 'Bakery',
    vendorLocation: currentUser.vendorLocation || '',
    vendorBio: currentUser.vendorBio || '',
    phone: currentUser.phone || '',
  });
  const [profileError, setProfileError] = useState('');

  const vendorOrders = useMemo(() => {
    const bizName = (currentUser.businessName || '').toLowerCase();
    return orders.filter((order) =>
      order.items.some(
        (item) =>
          item.vendorEmail === currentUser.email ||
          item.vendorName.toLowerCase() === bizName
      )
    );
  }, [orders, currentUser]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'All') return vendorOrders;
    return vendorOrders.filter((o) => o.status === orderFilter);
  }, [vendorOrders, orderFilter]);

  const stats = useMemo(() => {
    const activeListings = listings.filter(
      (item) => item.remainingCount > 0 && !isListingExpired(item.expiresAt)
    ).length;
    const pendingPickups = vendorOrders.filter(
      (o) => o.status === 'Ready for Pickup'
    ).length;
    const completedPickups = vendorOrders.filter(
      (o) => o.status === 'Picked Up'
    ).length;
    const bizName = (currentUser.businessName || '').toLowerCase();
    const revenue = vendorOrders.reduce((sum, order) => {
      const vendorPortion = order.items
        .filter(
          (item) =>
            item.vendorEmail === currentUser.email ||
            item.vendorName.toLowerCase() === bizName
        )
        .reduce((s, item) => s + item.discountedPrice * item.quantity, 0);
      return sum + vendorPortion;
    }, 0);

    return { activeListings, pendingPickups, completedPickups, revenue };
  }, [listings, vendorOrders, currentUser]);

  const openNewForm = () => {
    setEditingId(null);
    setListingForm({
      ...EMPTY_LISTING_FORM,
      category: CATEGORY_OPTIONS.includes(currentUser.vendorType)
        ? currentUser.vendorType
        : 'Bakery',
    });
    setFormError('');
    setShowForm(true);
    setActiveTab('listings');
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    const unitMatch = String(item.availableQuantity || '').match(/^\d+\s+(.+?)\s+left$/i);
    const presetMatch = PRODUCT_IMAGE_PRESETS.find((p) => p.src === item.image);
    setListingForm({
      name: item.name,
      category: item.category,
      originalPrice: String(item.originalPrice),
      discountedPrice: String(item.discountedPrice),
      stockCount: String(item.remainingCount),
      stockUnit: unitMatch ? unitMatch[1] : 'packs',
      pickupWindow: item.pickupWindow,
      expiresInHours: '4',
      imageKey: presetMatch ? presetMatch.id : 'custom',
      customImageUrl: presetMatch ? '' : item.image || '',
      description: item.description,
    });
    setFormError('');
    setShowForm(true);
  };

  const handleImageFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setListingForm((prev) => ({
          ...prev,
          imageKey: 'custom',
          customImageUrl: reader.result,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleListingSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const orig = Number(listingForm.originalPrice);
    const disc = Number(listingForm.discountedPrice);
    const stock = Number(listingForm.stockCount);
    const hours = Number(listingForm.expiresInHours);

    if (!listingForm.name.trim()) {
      setFormError('Please enter a food item name.');
      return;
    }
    if (!orig || orig <= 0 || !disc || disc <= 0) {
      setFormError('Original and discounted prices must be greater than ₹0.');
      return;
    }
    if (disc >= orig) {
      setFormError('Discounted price should be lower than the original price.');
      return;
    }
    if (Number.isNaN(stock) || stock < 0) {
      setFormError('Please enter a valid stock quantity.');
      return;
    }
    if (!listingForm.pickupWindow.trim()) {
      setFormError('Please specify a self-pickup time window.');
      return;
    }
    if (!listingForm.description.trim()) {
      setFormError('Please add a brief description of the surplus item.');
      return;
    }
    if (listingForm.imageKey === 'custom' && !listingForm.customImageUrl.trim()) {
      setFormError('Please upload a food photo or choose one of the presets.');
      return;
    }

    const discountPercentage = Math.round(((orig - disc) / orig) * 100);
    const imageValue =
      listingForm.imageKey === 'custom'
        ? listingForm.customImageUrl.trim()
        : listingForm.imageKey;

    onSaveListing(
      {
        name: listingForm.name.trim(),
        category: listingForm.category,
        originalPrice: orig,
        discountedPrice: disc,
        discountPercentage,
        stockCount: stock,
        stockUnit: listingForm.stockUnit,
        pickupWindow: listingForm.pickupWindow.trim(),
        expiresInHours: hours > 0 ? hours : 4,
        image: imageValue,
        description: listingForm.description.trim(),
      },
      editingId
    );

    setShowForm(false);
    setEditingId(null);
    setListingForm(EMPTY_LISTING_FORM);
  };

  const handleOtpVerifySubmit = (e, orderId) => {
    e.preventDefault();
    const entered = (otpInputs[orderId] || '').trim();
    const res = onVerifyOrderOtp(orderId, entered);
    if (!res.ok) {
      setOtpErrors((prev) => ({ ...prev, [orderId]: res.error }));
      return;
    }
    setOtpErrors((prev) => {
      const next = { ...prev };
      delete next[orderId];
      return next;
    });
    setOtpInputs((prev) => {
      const next = { ...prev };
      delete next[orderId];
      return next;
    });
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    setProfileError('');
    if (!profileForm.businessName.trim() || !profileForm.vendorLocation.trim()) {
      setProfileError('Business name and location are required.');
      return;
    }
    onUpdateProfile({
      businessName: profileForm.businessName.trim(),
      vendorType: profileForm.vendorType,
      vendorLocation: profileForm.vendorLocation.trim(),
      vendorBio: profileForm.vendorBio.trim(),
      phone: profileForm.phone.trim(),
    });
  };

  return (
    <section className="dashboard-shell">
      <div className="container">
        <div className="dashboard-header-card">
          <div className="dashboard-header-left">
            <div className="dashboard-badge-row">
              <span className="section-eyebrow" style={{ marginBottom: 0 }}>
                <Store size={14} />
                Food Partner Dashboard
              </span>
              <span
                className={`vendor-status-pill status-${vendorStatus.toLowerCase()}`}
              >
                {vendorStatus === 'Approved'
                  ? 'Active Storefront'
                  : vendorStatus}
              </span>
            </div>
            <h1 className="dashboard-title">
              {currentUser.businessName || currentUser.fullName}
            </h1>
            <p className="dashboard-subtitle">
              {currentUser.vendorType} • <MapPin size={14} />{' '}
              {currentUser.vendorLocation}
            </p>
          </div>

          <div className="dashboard-header-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onBackToMarketplace}
            >
              <ArrowLeft size={16} />
              View Marketplace
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openNewForm}
            >
              <Plus size={16} />
              Add Surplus Listing
            </button>
          </div>
        </div>

        {vendorStatus !== 'Approved' && (
          <div className="dashboard-alert-banner" role="alert">
            <AlertTriangle size={18} />
            <span>
              Your vendor storefront is currently marked as{' '}
              <strong>{vendorStatus}</strong> by an administrator. Your listings
              are hidden from customers until approved.
            </span>
          </div>
        )}

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-icon">
              <Package size={20} />
            </div>
            <div>
              <div className="kpi-value">{stats.activeListings}</div>
              <div className="kpi-label">Active Listings</div>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon">
              <KeyRound size={20} />
            </div>
            <div>
              <div className="kpi-value">{stats.pendingPickups}</div>
              <div className="kpi-label">Pending Pickups</div>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="kpi-value">{stats.completedPickups}</div>
              <div className="kpi-label">Completed Pickups</div>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon">
              <TrendingUp size={20} />
            </div>
            <div>
              <div className="kpi-value">₹{stats.revenue}</div>
              <div className="kpi-label">Surplus Revenue</div>
            </div>
          </div>
        </div>

        <div className="dashboard-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'listings'}
            className={`dashboard-tab-btn ${activeTab === 'listings' ? 'active' : ''}`}
            onClick={() => setActiveTab('listings')}
          >
            <Package size={16} />
            Surplus Listings ({listings.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            className={`dashboard-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <Receipt size={16} />
            Incoming Orders &amp; OTP ({vendorOrders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profile'}
            className={`dashboard-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <Store size={16} />
            Business Profile
          </button>
        </div>

        {activeTab === 'listings' && (
          <div className="dashboard-panel">
            {showForm && (
              <form className="dashboard-form-card" onSubmit={handleListingSubmit}>
                <div className="dashboard-form-header">
                  <h3>
                    {editingId
                      ? 'Edit Surplus Food Listing'
                      : 'Add New Surplus Food Listing'}
                  </h3>
                  <button
                    type="button"
                    className="auth-inline-link"
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>

                {formError && (
                  <div className="auth-alert-error" role="alert">
                    {formError}
                  </div>
                )}

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="listing-name" className="form-label">
                      Food Item Name
                    </label>
                    <input
                      id="listing-name"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Evening Croissant Box (4 pcs)"
                      value={listingForm.name}
                      onChange={(e) =>
                        setListingForm((p) => ({ ...p, name: e.target.value }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="listing-category" className="form-label">
                      Category
                    </label>
                    <select
                      id="listing-category"
                      className="form-input"
                      value={listingForm.category}
                      onChange={(e) =>
                        setListingForm((p) => ({ ...p, category: e.target.value }))
                      }
                    >
                      {CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-grid-4">
                  <div className="form-group">
                    <label htmlFor="listing-orig-price" className="form-label">
                      Original Price (₹)
                    </label>
                    <input
                      id="listing-orig-price"
                      type="number"
                      min="1"
                      className="form-input"
                      placeholder="300"
                      value={listingForm.originalPrice}
                      onChange={(e) =>
                        setListingForm((p) => ({
                          ...p,
                          originalPrice: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="listing-disc-price" className="form-label">
                      Surplus Price (₹)
                    </label>
                    <input
                      id="listing-disc-price"
                      type="number"
                      min="1"
                      className="form-input"
                      placeholder="150"
                      value={listingForm.discountedPrice}
                      onChange={(e) =>
                        setListingForm((p) => ({
                          ...p,
                          discountedPrice: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="listing-qty" className="form-label">
                      Quantity Left
                    </label>
                    <input
                      id="listing-qty"
                      type="number"
                      min="0"
                      className="form-input"
                      value={listingForm.stockCount}
                      onChange={(e) =>
                        setListingForm((p) => ({
                          ...p,
                          stockCount: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="listing-unit" className="form-label">
                      Unit
                    </label>
                    <select
                      id="listing-unit"
                      className="form-input"
                      value={listingForm.stockUnit}
                      onChange={(e) =>
                        setListingForm((p) => ({
                          ...p,
                          stockUnit: e.target.value,
                        }))
                      }
                    >
                      {UNIT_OPTIONS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="listing-window" className="form-label">
                      Self-Pickup Window
                    </label>
                    <input
                      id="listing-window"
                      type="text"
                      className="form-input"
                      placeholder="e.g. 7:00 PM – 9:00 PM"
                      value={listingForm.pickupWindow}
                      onChange={(e) =>
                        setListingForm((p) => ({
                          ...p,
                          pickupWindow: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="listing-expiry" className="form-label">
                      Expires In (Hours from now)
                    </label>
                    <select
                      id="listing-expiry"
                      className="form-input"
                      value={listingForm.expiresInHours}
                      onChange={(e) =>
                        setListingForm((p) => ({
                          ...p,
                          expiresInHours: e.target.value,
                        }))
                      }
                    >
                      <option value="1">1 hour (Urgent)</option>
                      <option value="2">2 hours</option>
                      <option value="3">3 hours</option>
                      <option value="4">4 hours</option>
                      <option value="6">6 hours</option>
                      <option value="8">8 hours</option>
                      <option value="12">12 hours</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="listing-desc" className="form-label">
                    Item Description
                  </label>
                  <textarea
                    id="listing-desc"
                    rows="2"
                    className="form-input form-textarea"
                    placeholder="Describe ingredients, portion size, or packaging..."
                    value={listingForm.description}
                    onChange={(e) =>
                      setListingForm((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-group">
                  <span className="form-label">Food Photo</span>
                  <div className="preset-photo-grid">
                    {PRODUCT_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className={`preset-photo-btn ${
                          listingForm.imageKey === preset.id ? 'active' : ''
                        }`}
                        onClick={() =>
                          setListingForm((p) => ({
                            ...p,
                            imageKey: preset.id,
                          }))
                        }
                        title={preset.label}
                      >
                        <img src={preset.src} alt={preset.label} />
                        <span>{preset.label.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                  <div className="custom-photo-row">
                    <input
                      type="url"
                      className="form-input"
                      placeholder="Or paste an image URL..."
                      value={
                        listingForm.imageKey === 'custom'
                          ? listingForm.customImageUrl
                          : ''
                      }
                      onChange={(e) =>
                        setListingForm((p) => ({
                          ...p,
                          imageKey: 'custom',
                          customImageUrl: e.target.value,
                        }))
                      }
                    />
                    <label className="btn btn-outline upload-photo-btn">
                      Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleImageFileUpload}
                      />
                    </label>
                  </div>
                </div>

                <div className="dashboard-form-footer">
                  <button type="submit" className="btn btn-primary">
                    <Save size={16} />
                    {editingId ? 'Save Changes' : 'Publish Surplus Listing'}
                  </button>
                </div>
              </form>
            )}

            {listings.length === 0 ? (
              <div className="marketplace-empty">
                <Store size={28} />
                <p>
                  You haven&apos;t published any surplus food listings yet. Add
                  your first daily surplus item so local customers can reserve
                  it for self-pickup.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={openNewForm}
                >
                  <Plus size={16} />
                  Create First Listing
                </button>
              </div>
            ) : (
              <div className="vendor-listings-grid">
                {listings.map((item) => {
                  const expired = isListingExpired(item.expiresAt);
                  const soldOut = item.remainingCount <= 0;
                  return (
                    <div key={item.id} className="vendor-listing-card">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="vendor-listing-img"
                      />
                      <div className="vendor-listing-body">
                        <div className="vendor-listing-top">
                          <span className="vendor-type-pill">{item.category}</span>
                          <span
                            className={`order-status-pill ${
                              expired || soldOut ? 'status-ready' : 'status-done'
                            }`}
                          >
                            {expired
                              ? 'Expired'
                              : soldOut
                                ? 'Sold Out'
                                : 'Live'}
                          </span>
                        </div>
                        <h4 className="vendor-listing-title">{item.name}</h4>
                        <div className="vendor-listing-meta">
                          <span>
                            <strong>₹{item.discountedPrice}</strong>{' '}
                            <s>₹{item.originalPrice}</s> ({item.discountPercentage}%
                            OFF)
                          </span>
                          <span>
                            <Package size={13} /> {item.availableQuantity}
                          </span>
                          <span>
                            <Clock size={13} /> {item.pickupWindow}
                          </span>
                        </div>
                        <div className="vendor-listing-actions">
                          <button
                            type="button"
                            className="btn btn-outline btn-xs"
                            onClick={() => openEditForm(item)}
                          >
                            <Edit3 size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-xs"
                            onClick={() => onExtendExpiry(item.id, 2)}
                          >
                            <Timer size={13} /> +2h
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-xs"
                            onClick={() =>
                              onSetListingStock(
                                item.id,
                                soldOut ? 5 : 0
                              )
                            }
                          >
                            {soldOut ? 'Restock (5)' : 'Mark Sold Out'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-xs btn-danger-outline"
                            onClick={() => onDeleteListing(item.id)}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="dashboard-panel">
            <div className="dashboard-subfilters">
              {['All', 'Ready for Pickup', 'Picked Up'].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`filter-pill ${
                    orderFilter === status ? 'active' : ''
                  }`}
                  onClick={() => setOrderFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="marketplace-empty">
                <Receipt size={28} />
                <p>No customer orders match this filter yet.</p>
              </div>
            ) : (
              <div className="orders-list">
                {filteredOrders.map((order) => {
                  const bizName = (currentUser.businessName || '').toLowerCase();
                  const myItems = order.items.filter(
                    (i) =>
                      i.vendorEmail === currentUser.email ||
                      i.vendorName.toLowerCase() === bizName
                  );
                  const isReady = order.status === 'Ready for Pickup';
                  const myTotal = myItems.reduce(
                    (sum, i) => sum + i.discountedPrice * i.quantity,
                    0
                  );

                  return (
                    <div key={order.id} className="order-card">
                      <div className="order-card-header">
                        <div>
                          <span className="order-id">
                            Order #{order.id} • {order.customerName}
                          </span>
                          <span className="order-date">
                            {new Date(order.createdAt).toLocaleString([], {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}{' '}
                            • {order.paymentMethod}
                          </span>
                        </div>
                        <span
                          className={`order-status-pill ${
                            isReady ? 'status-ready' : 'status-done'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <div className="order-items-list">
                        {myItems.map((item) => (
                          <div key={item.productId} className="order-item-row">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="order-item-thumb"
                            />
                            <div className="order-item-meta">
                              <div className="order-item-title">
                                {item.quantity} × {item.name}
                              </div>
                              <div className="order-item-sub">
                                <span>
                                  <Clock size={12} /> {item.pickupWindow}
                                </span>
                              </div>
                            </div>
                            <div className="order-item-amount">
                              ₹{item.discountedPrice * item.quantity}
                            </div>
                          </div>
                        ))}
                      </div>

                      {isReady ? (
                        <form
                          className="otp-verify-form"
                          onSubmit={(e) => handleOtpVerifySubmit(e, order.id)}
                        >
                          <div className="otp-verify-input-row">
                            <div className="otp-verify-label">
                              <KeyRound size={15} />
                              <span>
                                Customer Pickup OTP Verification (Subtotal: ₹
                                {myTotal})
                              </span>
                            </div>
                            <div className="otp-verify-controls">
                              <input
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                className="form-input otp-input"
                                placeholder="Enter 6-digit OTP"
                                value={otpInputs[order.id] || ''}
                                onChange={(e) =>
                                  setOtpInputs((prev) => ({
                                    ...prev,
                                    [order.id]: e.target.value,
                                  }))
                                }
                              />
                              <button type="submit" className="btn btn-primary btn-sm">
                                Verify &amp; Hand Over
                              </button>
                            </div>
                          </div>
                          {otpErrors[order.id] && (
                            <span className="form-error">
                              {otpErrors[order.id]}
                            </span>
                          )}
                        </form>
                      ) : (
                        <div className="order-card-footer">
                          <span>
                            Subtotal: <strong>₹{myTotal}</strong>
                          </span>
                          <span className="order-completed-note">
                            <CheckCircle2 size={15} /> OTP Verified &amp; Picked Up
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <form className="dashboard-form-card" onSubmit={handleProfileSave}>
            <div className="dashboard-form-header">
              <h3>Food Business Profile</h3>
            </div>
            {profileError && (
              <div className="auth-alert-error" role="alert">
                {profileError}
              </div>
            )}
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="biz-name" className="form-label">
                  Business Name
                </label>
                <input
                  id="biz-name"
                  type="text"
                  className="form-input"
                  value={profileForm.businessName}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      businessName: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="form-group">
                <label htmlFor="biz-type" className="form-label">
                  Business Type
                </label>
                <select
                  id="biz-type"
                  className="form-input"
                  value={profileForm.vendorType}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, vendorType: e.target.value }))
                  }
                >
                  {VENDOR_BUSINESS_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="biz-loc" className="form-label">
                  Pickup Address / Area
                </label>
                <input
                  id="biz-loc"
                  type="text"
                  className="form-input"
                  value={profileForm.vendorLocation}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      vendorLocation: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="form-group">
                <label htmlFor="biz-phone" className="form-label">
                  Contact Phone
                </label>
                <input
                  id="biz-phone"
                  type="tel"
                  className="form-input"
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="biz-bio" className="form-label">
                Business Bio
              </label>
              <textarea
                id="biz-bio"
                rows="3"
                className="form-input form-textarea"
                value={profileForm.vendorBio}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, vendorBio: e.target.value }))
                }
              />
            </div>

            <div className="dashboard-form-footer">
              <button type="submit" className="btn btn-primary">
                <Save size={16} />
                Update Business Profile
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
