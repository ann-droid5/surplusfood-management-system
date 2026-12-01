import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  EyeOff,
  LayoutDashboard,
  MapPin,
  Package,
  Receipt,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import { FOOD_CATEGORIES } from '../data/products.js';

export default function AdminDashboard({
  allProducts,
  removedListingIds,
  vendors,
  orders,
  users,
  onChangeVendorStatus,
  onToggleListingRemoval,
  onBackToMarketplace,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [vendorSearch, setVendorSearch] = useState('');
  const [vendorStatusFilter, setVendorStatusFilter] = useState('All');
  const [listingSearch, setListingSearch] = useState('');
  const [listingCategory, setListingCategory] = useState('All');

  const stats = useMemo(() => {
    const activeListings = allProducts.filter(
      (p) => !removedListingIds.includes(p.id) && p.vendorStatus === 'Approved'
    ).length;
    const totalVolume = orders.reduce((s, o) => s + o.totalAmount, 0);
    const totalSavings = orders.reduce((s, o) => s + o.totalSavings, 0);

    return {
      totalVendors: vendors.length,
      activeListings,
      totalOrders: orders.length,
      totalVolume,
      totalSavings,
    };
  }, [allProducts, removedListingIds, vendors, orders]);

  const categoryBreakdown = useMemo(() => {
    const categories = FOOD_CATEGORIES.filter((c) => c !== 'All');
    const maxCount = Math.max(
      1,
      ...categories.map(
        (cat) => allProducts.filter((p) => p.category === cat).length
      )
    );
    return categories.map((cat) => {
      const count = allProducts.filter((p) => p.category === cat).length;
      return {
        category: cat,
        count,
        percent: Math.round((count / maxCount) * 100),
      };
    });
  }, [allProducts]);

  const filteredVendors = useMemo(() => {
    const q = vendorSearch.trim().toLowerCase();
    return vendors.filter((v) => {
      if (vendorStatusFilter !== 'All' && v.status !== vendorStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q) ||
        v.location.toLowerCase().includes(q)
      );
    });
  }, [vendors, vendorSearch, vendorStatusFilter]);

  const filteredListings = useMemo(() => {
    const q = listingSearch.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (listingCategory !== 'All' && p.category !== listingCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.vendorName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [allProducts, listingSearch, listingCategory]);

  return (
    <section className="dashboard-shell">
      <div className="container">
        <div className="dashboard-header-card">
          <div className="dashboard-header-left">
            <div className="dashboard-badge-row">
              <span className="section-eyebrow" style={{ marginBottom: 0 }}>
                <ShieldCheck size={14} />
                Administrator Control Center
              </span>
            </div>
            <h1 className="dashboard-title">BiteBox Platform Administration</h1>
            <p className="dashboard-subtitle">
              Manage food partner approvals, moderate surplus listings, and
              monitor marketplace activity.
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
          </div>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-icon">
              <Store size={20} />
            </div>
            <div>
              <div className="kpi-value">{stats.totalVendors}</div>
              <div className="kpi-label">Food Vendors</div>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon">
              <Package size={20} />
            </div>
            <div>
              <div className="kpi-value">{stats.activeListings}</div>
              <div className="kpi-label">Live Surplus Listings</div>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon">
              <Receipt size={20} />
            </div>
            <div>
              <div className="kpi-value">{stats.totalOrders}</div>
              <div className="kpi-label">Total Orders</div>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon">
              <TrendingUp size={20} />
            </div>
            <div>
              <div className="kpi-value">₹{stats.totalVolume}</div>
              <div className="kpi-label">
                Order Volume (Saved ₹{stats.totalSavings})
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            className={`dashboard-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={16} />
            Overview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'vendors'}
            className={`dashboard-tab-btn ${activeTab === 'vendors' ? 'active' : ''}`}
            onClick={() => setActiveTab('vendors')}
          >
            <Store size={16} />
            Food Vendors ({vendors.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'listings'}
            className={`dashboard-tab-btn ${activeTab === 'listings' ? 'active' : ''}`}
            onClick={() => setActiveTab('listings')}
          >
            <Package size={16} />
            Listings Moderation ({allProducts.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'users'}
            className={`dashboard-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <Users size={16} />
            Registered Users ({users.length})
          </button>
        </div>

        {activeTab === 'overview' && (
          <div className="admin-overview-grid">
            <div className="dashboard-form-card">
              <h3 style={{ marginBottom: 14 }}>Listings by Food Category</h3>
              <div className="category-bars">
                {categoryBreakdown.map((row) => (
                  <div key={row.category} className="category-bar-row">
                    <div className="category-bar-meta">
                      <span>{row.category}</span>
                      <strong>{row.count} items</strong>
                    </div>
                    <div className="category-bar-track">
                      <div
                        className="category-bar-fill"
                        style={{ width: `${row.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="dashboard-form-card">
              <h3 style={{ marginBottom: 14 }}>Recent Marketplace Orders</h3>
              {orders.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No orders have been placed yet.
                </p>
              ) : (
                <div className="admin-recent-orders">
                  {orders.slice(0, 6).map((order) => (
                    <div key={order.id} className="admin-order-row">
                      <div>
                        <strong>
                          #{order.id} • {order.customerName}
                        </strong>
                        <span>
                          {order.items.length} item(s) • {order.paymentMethod}
                        </span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <strong>₹{order.totalAmount}</strong>
                        <span
                          className={`order-status-pill ${
                            order.status === 'Ready for Pickup'
                              ? 'status-ready'
                              : 'status-done'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'vendors' && (
          <div className="dashboard-panel">
            <div className="admin-toolbar">
              <div className="search-input-wrap">
                <Search size={16} className="search-input-icon" />
                <input
                  type="search"
                  className="marketplace-search-input"
                  placeholder="Search vendors by name, type, or location..."
                  value={vendorSearch}
                  onChange={(e) => setVendorSearch(e.target.value)}
                />
              </div>
              <div className="dashboard-subfilters" style={{ marginBottom: 0 }}>
                {['All', 'Approved', 'Pending', 'Suspended'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${
                      vendorStatusFilter === st ? 'active' : ''
                    }`}
                    onClick={() => setVendorStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Food Business</th>
                    <th>Type &amp; Location</th>
                    <th>Source</th>
                    <th>Listings</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVendors.map((vendor) => (
                    <tr key={vendor.key}>
                      <td>
                        <div className="admin-cell-title">{vendor.name}</div>
                        <div className="admin-cell-sub">{vendor.owner}</div>
                      </td>
                      <td>
                        <div>{vendor.type}</div>
                        <div className="admin-cell-sub">
                          <MapPin size={12} /> {vendor.location}
                        </div>
                      </td>
                      <td>
                        <span className="vendor-type-pill">{vendor.source}</span>
                      </td>
                      <td>{vendor.listingCount}</td>
                      <td>
                        <span
                          className={`vendor-status-pill status-${vendor.status.toLowerCase()}`}
                        >
                          {vendor.status}
                        </span>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          {vendor.status !== 'Approved' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-xs"
                              onClick={() =>
                                onChangeVendorStatus(vendor.key, 'Approved')
                              }
                            >
                              <CheckCircle2 size={13} /> Approve
                            </button>
                          )}
                          {vendor.status !== 'Suspended' && (
                            <button
                              type="button"
                              className="btn btn-outline btn-xs btn-danger-outline"
                              onClick={() =>
                                onChangeVendorStatus(vendor.key, 'Suspended')
                              }
                            >
                              <XCircle size={13} /> Suspend
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'listings' && (
          <div className="dashboard-panel">
            <div className="admin-toolbar">
              <div className="search-input-wrap">
                <Search size={16} className="search-input-icon" />
                <input
                  type="search"
                  className="marketplace-search-input"
                  placeholder="Search listings or vendor names..."
                  value={listingSearch}
                  onChange={(e) => setListingSearch(e.target.value)}
                />
              </div>
              <select
                className="form-input"
                style={{ maxWidth: 200 }}
                value={listingCategory}
                onChange={(e) => setListingCategory(e.target.value)}
              >
                {FOOD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Surplus Item</th>
                    <th>Vendor</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Visibility</th>
                    <th>Moderation</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredListings.map((item) => {
                    const isRemoved = removedListingIds.includes(item.id);
                    const isVendorSuspended = item.vendorStatus !== 'Approved';
                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="admin-listing-cell">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="admin-listing-thumb"
                            />
                            <div>
                              <div className="admin-cell-title">{item.name}</div>
                              <div className="admin-cell-sub">{item.category}</div>
                            </div>
                          </div>
                        </td>
                        <td>{item.vendorName}</td>
                        <td>
                          <strong>₹{item.discountedPrice}</strong>{' '}
                          <span className="admin-cell-sub">
                            ({item.discountPercentage}% off)
                          </span>
                        </td>
                        <td>{item.availableQuantity}</td>
                        <td>
                          <span
                            className={`vendor-status-pill ${
                              isRemoved || isVendorSuspended
                                ? 'status-suspended'
                                : 'status-approved'
                            }`}
                          >
                            {isRemoved
                              ? 'Hidden by Admin'
                              : isVendorSuspended
                                ? `Vendor ${item.vendorStatus}`
                                : 'Live'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`btn btn-xs ${
                              isRemoved
                                ? 'btn-primary'
                                : 'btn-outline btn-danger-outline'
                            }`}
                            onClick={() => onToggleListingRemoval(item.id)}
                          >
                            {isRemoved ? (
                              <>
                                <RotateCcw size={13} /> Restore
                              </>
                            ) : (
                              <>
                                <EyeOff size={13} /> Remove
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="dashboard-panel">
            {users.length === 0 ? (
              <div className="marketplace-empty">
                <Users size={28} />
                <p>No registered accounts stored locally yet.</p>
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Email &amp; Phone</th>
                      <th>Business (if Partner)</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="admin-cell-title">{u.fullName}</td>
                        <td>
                          <span className="vendor-type-pill">
                            {u.role === 'partner'
                              ? 'Food Partner'
                              : u.role === 'admin'
                                ? 'Administrator'
                                : 'Customer'}
                          </span>
                        </td>
                        <td>
                          <div>{u.email}</div>
                          <div className="admin-cell-sub">{u.phone}</div>
                        </td>
                        <td>
                          {u.role === 'partner'
                            ? `${u.businessName} (${u.vendorType})`
                            : '—'}
                        </td>
                        <td>
                          {new Date(u.createdAt).toLocaleDateString([], {
                            dateStyle: 'medium',
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
