import { useEffect, useState } from 'react';
import {
  Clock,
  CreditCard,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  Trash2,
  X,
} from 'lucide-react';

const PAYMENT_METHODS = [
  { id: 'UPI (GPay / PhonePe)', label: 'UPI (GPay / PhonePe)', icon: Smartphone },
  { id: 'Debit / Credit Card', label: 'Debit / Credit Card', icon: CreditCard },
  { id: 'Net Banking', label: 'Net Banking', icon: Lock },
];

export default function CartDrawer({
  isOpen,
  onClose,
  cartEntries,
  currentUser,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onRequireAuth,
  onPlaceOrder,
}) {
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].id);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalAmount = cartEntries.reduce(
    (sum, entry) => sum + entry.product.discountedPrice * entry.quantity,
    0
  );
  const totalOriginal = cartEntries.reduce(
    (sum, entry) => sum + entry.product.originalPrice * entry.quantity,
    0
  );
  const totalSavings = Math.max(0, totalOriginal - totalAmount);
  const totalItems = cartEntries.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title-group">
            <ShoppingBag size={20} />
            <h3 id="cart-drawer-title" className="modal-title">
              Your Surplus Bag ({totalItems})
            </h3>
          </div>
          <button
            type="button"
            className="modal-close"
            aria-label="Close bag"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {cartEntries.length === 0 ? (
            <div className="drawer-empty">
              <div className="drawer-empty-icon">
                <ShoppingBag size={28} />
              </div>
              <h4>Your bag is empty</h4>
              <p>
                Add discounted surplus food from local vendors before their
                pickup window closes.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onClose}
              >
                Explore Surplus Food
              </button>
            </div>
          ) : (
            <>
              <div className="cart-items-list">
                {cartEntries.map(({ product, quantity }) => (
                  <div key={product.id} className="cart-item-card">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="cart-item-img"
                    />
                    <div className="cart-item-info">
                      <div className="cart-item-top">
                        <div>
                          <h4 className="cart-item-name">{product.name}</h4>
                          <span className="cart-item-vendor">
                            <Store size={12} /> {product.vendorName}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="cart-remove-btn"
                          aria-label={`Remove ${product.name}`}
                          onClick={() => onRemoveItem(product.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="cart-item-pickup">
                        <Clock size={12} /> Pickup: {product.pickupWindow}
                      </div>

                      <div className="cart-item-bottom">
                        <div className="qty-stepper">
                          <button
                            type="button"
                            className="qty-stepper-btn"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              onUpdateQty(product.id, quantity - 1)
                            }
                          >
                            <Minus size={13} />
                          </button>
                          <span className="qty-stepper-value">{quantity}</span>
                          <button
                            type="button"
                            className="qty-stepper-btn"
                            aria-label="Increase quantity"
                            disabled={quantity >= product.remainingCount}
                            onClick={() =>
                              onUpdateQty(product.id, quantity + 1)
                            }
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        <div className="cart-item-price">
                          <strong>₹{product.discountedPrice * quantity}</strong>
                          <span>₹{product.originalPrice * quantity}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-clear-row">
                <button
                  type="button"
                  className="auth-inline-link"
                  onClick={onClearCart}
                >
                  Clear bag
                </button>
              </div>

              <div className="checkout-box">
                <div className="checkout-section-title">
                  Online Payment Method
                </div>
                <div className="payment-methods-list">
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        className={`payment-option-btn ${
                          paymentMethod === method.id ? 'active' : ''
                        }`}
                        onClick={() => setPaymentMethod(method.id)}
                      >
                        <Icon size={16} />
                        <span>{method.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="checkout-summary">
                  <div className="summary-row">
                    <span>Original Value</span>
                    <span>₹{totalOriginal}</span>
                  </div>
                  <div className="summary-row savings">
                    <span>Surplus Savings</span>
                    <span>-₹{totalSavings}</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total Payable</span>
                    <span>₹{totalAmount}</span>
                  </div>
                </div>

                <div className="pickup-reminder-pill">
                  <ShieldCheck size={15} />
                  <span>
                    Self-pickup only. You will receive a 6-digit pickup OTP
                    after confirming.
                  </span>
                </div>

                {currentUser ? (
                  <button
                    type="button"
                    className="btn btn-primary auth-submit-btn"
                    onClick={() => onPlaceOrder(paymentMethod)}
                  >
                    Proceed to Pay ₹{totalAmount}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-caramel auth-submit-btn"
                    onClick={onRequireAuth}
                  >
                    Sign In to Complete Order (₹{totalAmount})
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
