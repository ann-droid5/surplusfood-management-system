import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Shield,
  ShoppingBag,
  Store,
  User,
  X,
} from 'lucide-react';
import BiteBoxLogo from './BiteBoxLogo.jsx';

const ROLE_TAG = {
  customer: 'Customer',
  partner: 'Food Partner',
  admin: 'Admin',
};

export default function Navbar({
  currentUser,
  activeView = 'marketplace',
  cartCount = 0,
  orderCount = 0,
  onSwitchView,
  onOpenAuth,
  onOpenAccount,
  onOpenCart,
  onOpenOrders,
  onLogout,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Home', href: '#home' },
    { label: 'Explore Food', href: '#explore-food' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'About Us', href: '#about-us' },
  ];

  const handleNavClick = () => {
    setMobileOpen(false);
    if (activeView !== 'marketplace') {
      onSwitchView?.('marketplace');
    }
  };

  const displayName = currentUser
    ? currentUser.businessName || currentUser.fullName
    : '';

  const RoleIcon =
    currentUser?.role === 'partner'
      ? Store
      : currentUser?.role === 'admin'
        ? Shield
        : User;

  const isPartnerOrAdmin =
    currentUser?.role === 'partner' || currentUser?.role === 'admin';
  const targetDashboardView =
    currentUser?.role === 'admin' ? 'admin-dashboard' : 'partner-dashboard';

  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container navbar-inner">
        <a
          href="#home"
          className="brand-logo"
          aria-label="BiteBox Home"
          onClick={() => activeView !== 'marketplace' && onSwitchView?.('marketplace')}
        >
          <BiteBoxLogo size={46} variant="light" />
          <span className="brand-text-group">
            <span className="brand-name">
              Bite<span className="brand-name-accent">Box</span>
            </span>
            <span className="brand-tagline">Surplus Food Marketplace</span>
          </span>
        </a>

        <nav aria-label="Primary Navigation">
          <ul className="nav-links">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="nav-link"
                  onClick={() =>
                    activeView !== 'marketplace' && onSwitchView?.('marketplace')
                  }
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions">
          {currentUser ? (
            <>
              {isPartnerOrAdmin ? (
                <button
                  type="button"
                  className={`nav-icon-btn ${
                    activeView === targetDashboardView ? 'nav-bag-btn' : ''
                  }`}
                  onClick={() =>
                    onSwitchView?.(
                      activeView === targetDashboardView
                        ? 'marketplace'
                        : targetDashboardView
                    )
                  }
                >
                  <LayoutDashboard size={17} />
                  <span className="nav-icon-label">
                    {activeView === targetDashboardView
                      ? 'Marketplace'
                      : currentUser.role === 'admin'
                        ? 'Admin Panel'
                        : 'Vendor Hub'}
                  </span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="nav-icon-btn"
                    onClick={onOpenOrders}
                    title="View my self-pickup orders & OTPs"
                    aria-label="My Orders"
                  >
                    <Receipt size={17} />
                    <span className="nav-icon-label">Orders</span>
                    {orderCount > 0 && (
                      <span className="nav-badge">{orderCount}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    className="nav-icon-btn nav-bag-btn"
                    onClick={onOpenCart}
                    title="Open surplus bag"
                    aria-label="Open bag"
                  >
                    <ShoppingBag size={17} />
                    <span className="nav-icon-label">Bag</span>
                    {cartCount > 0 && (
                      <span className="nav-badge">{cartCount}</span>
                    )}
                  </button>
                </>
              )}

              <button
                type="button"
                className="nav-user-pill"
                onClick={onOpenAccount}
                title="View signed-in profile"
              >
                <span className="nav-user-avatar">
                  <RoleIcon size={15} />
                </span>
                <span className="nav-user-name">{displayName}</span>
                <span className="nav-user-role">
                  {ROLE_TAG[currentUser.role] || 'Member'}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-outline nav-btn-login"
                onClick={onLogout}
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-outline nav-btn-login"
                onClick={() => onOpenAuth('login', 'customer')}
              >
                Login
              </button>
              <button
                type="button"
                className="btn btn-primary nav-btn-signup"
                onClick={() => onOpenAuth('register', 'customer')}
              >
                Sign Up
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        <ul className="mobile-nav-list">
          {navItems.map((item) => (
            <li key={item.href}>
              <a href={item.href} onClick={handleNavClick}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mobile-nav-actions">
          {currentUser ? (
            <>
              {isPartnerOrAdmin ? (
                <button
                  type="button"
                  className="btn btn-caramel"
                  onClick={() => {
                    setMobileOpen(false);
                    onSwitchView?.(
                      activeView === targetDashboardView
                        ? 'marketplace'
                        : targetDashboardView
                    );
                  }}
                >
                  <LayoutDashboard size={15} />
                  {activeView === targetDashboardView
                    ? 'View Marketplace'
                    : currentUser.role === 'admin'
                      ? 'Admin Dashboard'
                      : 'Partner Dashboard'}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenOrders();
                    }}
                  >
                    <Receipt size={15} />
                    My Orders ({orderCount})
                  </button>
                  <button
                    type="button"
                    className="btn btn-caramel"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenCart();
                    }}
                  >
                    <ShoppingBag size={15} />
                    Surplus Bag ({cartCount})
                  </button>
                </>
              )}

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAccount();
                }}
              >
                <RoleIcon size={15} />
                {displayName}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('login', 'customer');
                }}
              >
                Login
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('register', 'customer');
                }}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
