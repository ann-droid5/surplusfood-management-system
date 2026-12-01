import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  MapPin,
  Receipt,
  Store,
  X,
} from 'lucide-react';

export default function OrdersModal({
  isOpen,
  onClose,
  orders,
  currentUser,
  highlightedOrderId,
  onMarkPickedUp,
  onRequireAuth,
}) {
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const visibleOrders = currentUser
    ? orders.filter((o) => o.customerEmail === currentUser.email)
    : [];

  const handleCopyOtp = async (orderId, otp) => {
    try {
      await navigator.clipboard.writeText(otp);
      setCopiedId(orderId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard errors in restricted environments
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orders-modal-heading"
      onClick={onClose}
    >
      <div
        className="modal-card modal-card-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="drawer-title-group">
            <Receipt size={20} />
            <h3 id="orders-modal-heading" className="modal-title">
              My Self-Pickup Orders
            </h3>
          </div>
          <button
            type="button"
            className="modal-close"
            aria-label="Close orders modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body orders-modal-body">
          {!currentUser ? (
            <div className="drawer-empty">
              <div className="drawer-empty-icon">
                <KeyRound size={26} />
              </div>
              <h4>Sign in to view your pickup OTPs</h4>
              <p>
                Log in to see your active surplus food reservations and
                one-time pickup codes.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onRequireAuth}
              >
                Sign In
              </button>
            </div>
          ) : visibleOrders.length === 0 ? (
            <div className="drawer-empty">
              <div className="drawer-empty-icon">
                <Receipt size={26} />
              </div>
              <h4>No orders placed yet</h4>
              <p>
                Reserve surplus food from the marketplace to receive your
                one-time pickup OTP.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onClose}
              >
                Browse Surplus Food
              </button>
            </div>
          ) : (
            <div className="orders-list">
              {visibleOrders.map((order) => {
                const isReady = order.status === 'Ready for Pickup';
                const isHighlighted = order.id === highlightedOrderId;
                return (
                  <div
                    key={order.id}
                    className={`order-card ${
                      isHighlighted ? 'is-highlighted' : ''
                    }`}
                  >
                    <div className="order-card-header">
                      <div>
                        <span className="order-id">Order #{order.id}</span>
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

                    <div className="otp-banner">
                      <div className="otp-banner-left">
                        <KeyRound size={18} />
                        <div>
                          <div className="otp-label">One-Time Pickup OTP</div>
                          <div className="otp-digits">
                            {order.pickupOtp.split('').join(' ')}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="otp-copy-btn"
                        onClick={() => handleCopyOtp(order.id, order.pickupOtp)}
                      >
                        {copiedId === order.id ? (
                          <>
                            <Check size={14} /> Copied
                          </>
                        ) : (
                          <>
                            <Copy size={14} /> Copy
                          </>
                        )}
                      </button>
                    </div>

                    <div className="order-items-list">
                      {order.items.map((item) => (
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
                                <Store size={12} /> {item.vendorName}
                              </span>
                              <span>
                                <MapPin size={12} /> {item.vendorLocation}
                              </span>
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

                    <div className="order-card-footer">
                      <div className="order-totals">
                        <span>
                          Paid: <strong>₹{order.totalAmount}</strong>
                        </span>
                        <span className="order-savings-tag">
                          Saved ₹{order.totalSavings}
                        </span>
                      </div>
                      {isReady ? (
                        <button
                          type="button"
                          className="btn btn-outline order-verify-btn"
                          onClick={() => onMarkPickedUp(order.id)}
                        >
                          <CheckCircle2 size={15} />
                          Mark Picked Up
                        </button>
                      ) : (
                        <span className="order-completed-note">
                          <CheckCircle2 size={15} /> Collected at store
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
