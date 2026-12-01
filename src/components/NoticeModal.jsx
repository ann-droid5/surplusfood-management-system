import { useEffect, useState } from 'react';
import {
  Clock,
  MapPin,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Timer,
  X,
} from 'lucide-react';

const NOTICE_CONTENT = {
  privacy: {
    badge: 'Privacy Policy',
    title: 'Privacy Policy',
    message:
      'Accounts, bag items, and self-pickup orders are stored locally in your browser via localStorage. No sensitive server-side credentials or card details are transmitted.',
  },
  roles: {
    badge: 'System Architecture',
    title: 'Platform User Roles',
    message:
      'BiteBox is designed around three user roles: (1) Customer — discovers and reserves surplus food for self-pickup; (2) Food Partner — manages their individual business profile and surplus food listings; (3) Administrator — oversees vendors, listings, and platform quality.',
  },
  social: {
    badge: 'Community',
    title: 'BiteBox Community',
    message:
      'Follow BiteBox local food-saving updates and partner spotlights across our community channels.',
  },
};

function formatCountdown(expiresAt) {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt) - new Date();
  if (diff <= 0) return 'Expired';
  const totalSec = Math.floor(diff / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s left`;
  return `${mins}m ${secs}s left`;
}

export default function NoticeModal({
  modalState,
  onClose,
  onAddToCart,
  onSelectVendor,
}) {
  const [quantity, setQuantity] = useState(1);
  const [countdownLabel, setCountdownLabel] = useState('');

  useEffect(() => {
    if (!modalState) return undefined;
    setQuantity(1);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalState, onClose]);

  useEffect(() => {
    if (modalState?.type !== 'product' || !modalState.product?.expiresAt) {
      setCountdownLabel('');
      return undefined;
    }
    const update = () => {
      setCountdownLabel(formatCountdown(modalState.product.expiresAt));
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [modalState]);

  if (!modalState) return null;

  if (modalState.type === 'product' && modalState.product) {
    const p = modalState.product;
    const maxQty = Math.max(0, p.remainingCount ?? 1);
    const isExpired = countdownLabel === 'Expired';
    const isSoldOut = maxQty <= 0;
    const isUnavailable = isExpired || isSoldOut;

    return (
      <div
        className="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-heading"
        onClick={onClose}
      >
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3 id="modal-heading" className="modal-title">
              {p.name}
            </h3>
            <button
              type="button"
              className="modal-close"
              aria-label="Close modal"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </div>
          <div className="modal-body">
            <img
              src={p.image}
              alt={p.name}
              className="modal-product-img"
            />
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
              {p.description}
            </p>

            <div className="modal-vendor-box">
              <div className="modal-vendor-header-row">
                <div className="modal-vendor-box-title">
                  Food Vendor Profile • {p.vendorType}
                </div>
                {onSelectVendor && (
                  <button
                    type="button"
                    className="auth-inline-link"
                    style={{ fontSize: '0.78rem' }}
                    onClick={() => {
                      onSelectVendor(p.vendorName);
                      onClose();
                    }}
                  >
                    View all from vendor
                  </button>
                )}
              </div>
              <div
                style={{
                  fontWeight: 700,
                  color: 'var(--color-dark-brown)',
                  marginBottom: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Store size={15} />
                {p.vendorName}
              </div>
              <p
                style={{
                  fontSize: '0.84rem',
                  color: 'var(--text-muted)',
                  marginBottom: '10px',
                }}
              >
                {p.vendorBio}
              </p>
              <div className="modal-meta-grid">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={14} /> {p.vendorLocation}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={14} /> {p.pickupWindow}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Package size={14} /> {p.availableQuantity}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ShieldCheck size={14} /> Self-Pickup Only
                </span>
                {countdownLabel && (
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      color: isExpired ? '#666' : '#b42318',
                      fontWeight: 600,
                    }}
                  >
                    <Timer size={14} /> {countdownLabel}
                  </span>
                )}
              </div>
            </div>

            <div className="modal-order-footer">
              <div className="price-block">
                <span className="price-discounted">₹{p.discountedPrice}</span>
                <span className="price-original">₹{p.originalPrice}</span>
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: 'var(--color-caramel-dark)',
                  }}
                >
                  ({p.discountPercentage}% OFF)
                </span>
              </div>

              <div className="modal-order-actions">
                {!isUnavailable && (
                  <div className="qty-stepper" aria-label="Select quantity">
                    <button
                      type="button"
                      className="qty-stepper-btn"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="qty-stepper-value">{quantity}</span>
                    <button
                      type="button"
                      className="qty-stepper-btn"
                      aria-label="Increase quantity"
                      onClick={() =>
                        setQuantity((q) => Math.min(maxQty, q + 1))
                      }
                      disabled={quantity >= maxQty}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={isUnavailable}
                  onClick={() => {
                    onAddToCart?.(p, quantity);
                    onClose();
                  }}
                >
                  <ShoppingBag size={16} />
                  {isExpired
                    ? 'Expired'
                    : isSoldOut
                      ? 'Sold Out'
                      : `Add to Bag • ₹${p.discountedPrice * quantity}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const content = NOTICE_CONTENT[modalState.type] || NOTICE_CONTENT.privacy;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notice-heading"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 id="notice-heading" className="modal-title">
            {content.title}
          </h3>
          <button
            type="button"
            className="modal-close"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          <div className="modal-notice-pill">{content.badge}</div>
          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '0.96rem',
              lineHeight: 1.7,
              marginBottom: '22px',
            }}
          >
            {content.message}
          </p>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
