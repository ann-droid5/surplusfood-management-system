import { useEffect } from 'react';
import { LogOut, Mail, MapPin, Phone, Shield, Store, User, X } from 'lucide-react';

const ROLE_LABELS = {
  customer: 'Customer Account',
  partner: 'Food Partner (Vendor)',
  admin: 'Administrator',
};

export default function AccountModal({ user, onClose, onLogout }) {
  useEffect(() => {
    if (!user) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user, onClose]);

  if (!user) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-heading"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 id="account-modal-heading" className="modal-title">
            Signed-In Account
          </h3>
          <button
            type="button"
            className="modal-close"
            aria-label="Close account modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="account-summary-header">
            <div className="account-avatar">
              {user.role === 'partner' ? (
                <Store size={22} />
              ) : user.role === 'admin' ? (
                <Shield size={22} />
              ) : (
                <User size={22} />
              )}
            </div>
            <div>
              <div className="account-name">{user.fullName}</div>
              <span className="modal-notice-pill" style={{ marginBottom: 0 }}>
                {ROLE_LABELS[user.role] || 'Member'}
              </span>
            </div>
          </div>

          <div className="modal-vendor-box">
            <div className="modal-vendor-box-title">Contact Details</div>
            <div className="account-detail-list">
              <span className="account-detail-item">
                <Mail size={14} /> {user.email}
              </span>
              <span className="account-detail-item">
                <Phone size={14} /> {user.phone}
              </span>
            </div>
          </div>

          {user.role === 'partner' && (
            <div className="modal-vendor-box">
              <div className="modal-vendor-box-title">
                Food Vendor Profile • {user.vendorType}
              </div>
              <div className="account-business-name">{user.businessName}</div>
              <p className="account-business-bio">{user.vendorBio}</p>
              <div className="account-detail-item">
                <MapPin size={14} /> {user.vendorLocation}
              </div>
            </div>
          )}

          <div className="account-modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                onLogout();
                onClose();
              }}
            >
              <LogOut size={16} />
              Log Out
            </button>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
