import { useEffect, useState } from 'react';
import { Clock, Eye, Package, ShoppingBag, Store } from 'lucide-react';

function formatTimeLeft(ms) {
  if (ms <= 0) return null;
  const totalSec = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) return `${hrs}h ${mins}m left`;
  if (mins > 0) return `${mins}m ${secs}s left`;
  return `${secs}s left`;
}

export default function ProductCard({
  product,
  onViewDetails,
  onAddToCart,
  onSelectVendor,
}) {
  const [timeLeft, setTimeLeft] = useState(() => {
    const diff = new Date(product.expiresAt) - new Date();
    return diff > 0 ? diff : 0;
  });

  useEffect(() => {
    if (!product.expiresAt) return undefined;
    const interval = setInterval(() => {
      const diff = new Date(product.expiresAt) - new Date();
      setTimeLeft(diff > 0 ? diff : 0);
    }, 1000);
    return () => clearInterval(interval);
  }, [product.expiresAt]);

  const isExpired = Boolean(product.expiresAt) && timeLeft <= 0;
  const isSoldOut = product.remainingCount <= 0;
  const isUnavailable = isExpired || isSoldOut;
  const label = formatTimeLeft(timeLeft);

  return (
    <article className={`product-card ${isUnavailable ? 'is-unavailable' : ''}`}>
      <div className="product-image-wrap">
        <img
          src={product.image}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
        <span className="discount-badge">{product.discountPercentage}% OFF</span>
        <span className="category-badge">{product.category}</span>

        {product.expiresAt && (
          <span
            className={
              isExpired ? 'timer-badge timer-expired' : 'timer-badge timer-active'
            }
          >
            {isExpired ? 'Expired' : label}
          </span>
        )}

        <span className="pickup-badge-overlay">
          <Clock size={12} />
          Pickup: {product.pickupWindow}
        </span>
      </div>

      <div className="product-body">
        <div className="vendor-meta-row">
          <button
            type="button"
            className="vendor-name vendor-link-btn"
            onClick={() => onSelectVendor?.(product.vendorName)}
            title={`View all items from ${product.vendorName}`}
          >
            <Store size={14} />
            {product.vendorName}
          </button>
          <span className="vendor-type-pill">{product.vendorType}</span>
        </div>

        <h3 className="product-title">{product.name}</h3>
        <p className="product-summary">{product.description}</p>

        <div className="product-info-footer">
          <div className="price-block">
            <span className="price-discounted">₹{product.discountedPrice}</span>
            <span className="price-original">₹{product.originalPrice}</span>
          </div>
          <span className={`qty-pill ${isSoldOut ? 'qty-sold-out' : ''}`}>
            <Package size={13} />
            {product.availableQuantity}
          </span>
        </div>

        <div className="product-card-actions">
          <button
            type="button"
            className="btn btn-outline product-btn"
            onClick={() => onViewDetails(product)}
          >
            <Eye size={15} />
            Details
          </button>
          <button
            type="button"
            className="btn btn-primary product-btn"
            disabled={isUnavailable}
            onClick={() => onAddToCart(product, 1)}
          >
            <ShoppingBag size={15} />
            {isExpired ? 'Expired' : isSoldOut ? 'Sold Out' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </article>
  );
}
