import { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';

const UPI_APPS = [
  { id: 'gpay', name: 'Google Pay', short: 'GPay', colorClass: 'gpay' },
  { id: 'phonepe', name: 'PhonePe', short: 'Pe', colorClass: 'phonepe' },
  { id: 'paytm', name: 'Paytm', short: 'Paytm', colorClass: 'paytm' },
  { id: 'bhim', name: 'BHIM UPI', short: 'UPI', colorClass: 'bhim' },
];

const BANKS = [
  'State Bank of India (SBI)',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
];

export default function PaymentGatewayModal({
  isOpen,
  totalAmount,
  initialMethod,
  currentUser,
  onClose,
  onPaymentSuccess,
}) {
  const [tab, setTab] = useState('upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('customer@okicici');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8841');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('429');
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);
  const [stage, setStage] = useState('select'); // 'select' | 'processing' | 'success'
  const [statusText, setStatusText] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    setStage('select');
    setStatusText('');
    if (initialMethod?.toLowerCase().includes('card')) {
      setTab('card');
    } else if (initialMethod?.toLowerCase().includes('net')) {
      setTab('netbanking');
    } else {
      setTab('upi');
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && stage === 'select') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, initialMethod]);

  if (!isOpen) return null;

  const activeUpi = UPI_APPS.find((app) => app.id === selectedUpiApp) || UPI_APPS[0];

  const getMethodLabel = () => {
    if (tab === 'upi') return `UPI • ${activeUpi.name}`;
    if (tab === 'card') return 'Debit / Credit Card';
    return `Net Banking • ${selectedBank.split(' (')[0]}`;
  };

  const handlePayNow = (e) => {
    e.preventDefault();
    const label = getMethodLabel();
    setStage('processing');
    setStatusText(
      tab === 'upi'
        ? `Opening ${activeUpi.name} & requesting ₹${totalAmount}...`
        : tab === 'card'
          ? 'Connecting to secure card network...'
          : `Redirecting to ${selectedBank.split(' (')[0]}...`
    );

    setTimeout(() => {
      setStatusText(
        tab === 'upi'
          ? `Verifying ${activeUpi.name} PIN & payment confirmation...`
          : 'Authorizing transaction...'
      );
    }, 1000);

    setTimeout(() => {
      setStage('success');
      setStatusText('Payment Successful! Generating your Pickup OTP...');
    }, 2200);

    setTimeout(() => {
      onPaymentSuccess(label);
    }, 3300);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gateway-heading"
      onClick={() => stage === 'select' && onClose()}
    >
      <div
        className="modal-card gateway-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gateway-header">
          <div>
            <div className="gateway-brand-row">
              <ShieldCheck size={17} />
              <span>BiteBox Pay • Secure Gateway</span>
            </div>
            <h3 id="gateway-heading" className="gateway-amount">
              ₹{totalAmount}
            </h3>
            {currentUser && (
              <p className="gateway-user-sub">
                {currentUser.fullName} • {currentUser.email}
              </p>
            )}
          </div>
          {stage === 'select' && (
            <button
              type="button"
              className="modal-close"
              aria-label="Close payment gateway"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="modal-body">
          {stage === 'select' && (
            <form onSubmit={handlePayNow} className="gateway-form">
              <div className="gateway-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'upi'}
                  className={`gateway-tab-btn ${tab === 'upi' ? 'active' : ''}`}
                  onClick={() => setTab('upi')}
                >
                  <Smartphone size={15} />
                  UPI Apps
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'card'}
                  className={`gateway-tab-btn ${tab === 'card' ? 'active' : ''}`}
                  onClick={() => setTab('card')}
                >
                  <CreditCard size={15} />
                  Card
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'netbanking'}
                  className={`gateway-tab-btn ${tab === 'netbanking' ? 'active' : ''}`}
                  onClick={() => setTab('netbanking')}
                >
                  <Building2 size={15} />
                  Net Banking
                </button>
              </div>

              {tab === 'upi' && (
                <div className="gateway-panel">
                  <div className="gateway-panel-label">
                    Choose UPI App (Instant Payment)
                  </div>
                  <div className="upi-apps-grid">
                    {UPI_APPS.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        className={`upi-app-card ${
                          selectedUpiApp === app.id ? 'active' : ''
                        }`}
                        onClick={() => setSelectedUpiApp(app.id)}
                      >
                        <span className={`upi-app-badge ${app.colorClass}`}>
                          {app.short}
                        </span>
                        <span className="upi-app-name">{app.name}</span>
                      </button>
                    ))}
                  </div>

                  <div className="form-group">
                    <label htmlFor="gateway-upi-id" className="form-label">
                      Or enter UPI ID
                    </label>
                    <input
                      id="gateway-upi-id"
                      type="text"
                      className="form-input"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                      required
                    />
                  </div>
                </div>
              )}

              {tab === 'card' && (
                <div className="gateway-panel">
                  <div className="form-group">
                    <label htmlFor="gateway-card-num" className="form-label">
                      Card Number
                    </label>
                    <input
                      id="gateway-card-num"
                      type="text"
                      className="form-input"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label htmlFor="gateway-card-exp" className="form-label">
                        Expiry
                      </label>
                      <input
                        id="gateway-card-exp"
                        type="text"
                        className="form-input"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="gateway-card-cvv" className="form-label">
                        CVV
                      </label>
                      <input
                        id="gateway-card-cvv"
                        type="password"
                        className="form-input"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        maxLength={4}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {tab === 'netbanking' && (
                <div className="gateway-panel">
                  <div className="form-group">
                    <label htmlFor="gateway-bank" className="form-label">
                      Select Your Bank
                    </label>
                    <select
                      id="gateway-bank"
                      className="form-input"
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                    >
                      {BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-primary auth-submit-btn">
                <Lock size={15} />
                Pay ₹{totalAmount} via {tab === 'upi' ? activeUpi.name : getMethodLabel()}
              </button>

              <div className="gateway-security-note">
                <ShieldCheck size={14} />
                <span>256-bit Encrypted Simulated Payment Gateway</span>
              </div>
            </form>
          )}

          {stage === 'processing' && (
            <div className="payment-anim-box" role="status" aria-live="polite">
              <div className="payment-spinner-wrap">
                <div className="payment-pulse-ring" />
                <div
                  className={`payment-center-badge ${
                    tab === 'upi' ? activeUpi.colorClass : 'card-mode'
                  }`}
                >
                  {tab === 'upi' ? (
                    <span>{activeUpi.short}</span>
                  ) : tab === 'card' ? (
                    <CreditCard size={24} />
                  ) : (
                    <Building2 size={24} />
                  )}
                </div>
              </div>
              <h4 className="payment-anim-title">Processing Payment...</h4>
              <p className="payment-anim-sub">{statusText}</p>
              <div className="payment-progress-track">
                <div className="payment-progress-bar" />
              </div>
            </div>
          )}

          {stage === 'success' && (
            <div className="payment-anim-box" role="status" aria-live="polite">
              <div className="payment-success-circle">
                <CheckCircle2 size={44} />
              </div>
              <h4 className="payment-anim-title success">
                Payment of ₹{totalAmount} Successful!
              </h4>
              <p className="payment-anim-sub">{statusText}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
