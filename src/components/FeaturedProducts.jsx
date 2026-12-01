import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Search,
  Store,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { FOOD_CATEGORIES } from '../data/products.js';
import ProductCard from './ProductCard.jsx';

export default function FeaturedProducts({
  products,
  selectedVendor,
  onSelectVendor,
  onViewDetails,
  onAddToCart,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recommended');

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = products.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (selectedVendor && item.vendorName !== selectedVendor) {
        return false;
      }
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.vendorName.toLowerCase().includes(query) ||
        item.vendorType.toLowerCase().includes(query) ||
        item.vendorLocation.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    });

    if (sortBy === 'expiring') {
      return [...list].sort(
        (a, b) => new Date(a.expiresAt) - new Date(b.expiresAt)
      );
    }
    if (sortBy === 'discount') {
      return [...list].sort(
        (a, b) => b.discountPercentage - a.discountPercentage
      );
    }
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.discountedPrice - b.discountedPrice);
    }
    return list;
  }, [products, selectedCategory, selectedVendor, searchQuery, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('recommended');
    onSelectVendor?.('');
  };

  return (
    <section id="explore-food" className="section-padding featured-section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <UtensilsCrossed size={14} />
            Multi-Vendor Marketplace
          </span>
          <h2 className="section-title">Discover Today&apos;s Surplus</h2>
          <p className="section-subtitle">
            Browse fresh, quality surplus food listed directly by independent
            local food vendors across bakeries, restaurants, cafés, fast-food
            outlets, and sweet shops.
          </p>
        </div>

        <div className="marketplace-controls">
          <div className="search-input-wrap">
            <Search size={17} className="search-input-icon" />
            <input
              type="search"
              className="marketplace-search-input"
              placeholder="Search food, vendor, or location..."
              aria-label="Search surplus food listings"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="sort-select-wrap">
            <ArrowUpDown size={15} />
            <label htmlFor="marketplace-sort" className="sr-only">
              Sort listings
            </label>
            <select
              id="marketplace-sort"
              className="marketplace-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="expiring">Expiring Soonest</option>
              <option value="discount">Highest Discount</option>
              <option value="price-asc">Price: Low to High</option>
            </select>
          </div>
        </div>

        <div
          className="category-filter-bar"
          role="tablist"
          aria-label="Filter surplus food by vendor category"
        >
          {FOOD_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`filter-pill ${
                selectedCategory === category ? 'active' : ''
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {selectedVendor && (
          <div className="vendor-filter-banner">
            <span>
              <Store size={15} />
              Showing surplus items from <strong>{selectedVendor}</strong>
            </span>
            <button
              type="button"
              className="vendor-clear-btn"
              onClick={() => onSelectVendor?.('')}
            >
              Show All Vendors <X size={14} />
            </button>
          </div>
        )}

        {filteredProducts.length > 0 ? (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={onViewDetails}
                onAddToCart={onAddToCart}
                onSelectVendor={onSelectVendor}
              />
            ))}
          </div>
        ) : (
          <div className="marketplace-empty">
            <p>No surplus listings match your current search or filter.</p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={resetFilters}
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
