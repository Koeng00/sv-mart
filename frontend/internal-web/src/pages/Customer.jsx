import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  ShoppingCart, Search, MapPin, Plus, Minus, X, CheckCircle,
  Store, Sparkles, Phone, Mail, User, Cookie, QrCode,
  Star, SlidersHorizontal, ArrowLeft, Package
} from 'lucide-react';
import { setCookie, getCookie, deleteCookie } from '../assets/utils/cookieHelper';
import './Customer.css';
import khFlag from '../assets/kh-flag.png';
import enFlag from '../assets/en-flag.png';
import heroImg from '../assets/hero.png';

const TAX_RATE = 0.10; // 10% tax_amount
const EXCHANGE_RATE = 4100;

function Customer() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [language, setLanguage] = useState('en');
  const [selectedBranch, setSelectedBranch] = useState('Phnom Penh (HQ)');

  // Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [onlyPromo, setOnlyPromo] = useState(false);

  // Cart & Cookies
  const [cart, setCart] = useState(() => {
    const savedCart = getCookie('sv_mart_cart');
    return Array.isArray(savedCart) ? savedCart : [];
  });
  const [cookieConsent, setCookieConsent] = useState(() => getCookie('sv_mart_cookie_consent'));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);

  // PICKUP_ORDERS Checkout States
  const [customerName, setCustomerName] = useState(() => getCookie('sv_mart_name') || '');
  const [customerPhone, setCustomerPhone] = useState(() => getCookie('sv_mart_phone') || '');
  const [customerEmail, setCustomerEmail] = useState(() => getCookie('sv_mart_email') || '');
  const [fulfillmentType, setFulfillmentType] = useState('PICKUP'); // PICKUP | DELIVERY
  const [paymentStatus, setPaymentStatus] = useState('UNPAID'); // UNPAID | PAID
  const [orderSuccess, setOrderSuccess] = useState(null);

  // Track Order States
  const [orderNumberInput, setOrderNumberInput] = useState(
    () => getCookie('sv_mart_last_order') || ''
  );
  const [phoneInput, setPhoneInput] = useState(() => getCookie('sv_mart_phone') || '');
  const [trackResult, setTrackResult] = useState('');

  const translations = {
    en: {
      topBanner: "SV Mart Fresh & Fast • Reserve online and pick up with a PIN or get fast delivery!",
      searchPlaceholder: "Search products, categories, or brands...",
      allProducts: "All Products",
      allCategories: "All Categories",
      offers: "Offers / Sale",
      sortBy: "Sort by",
      sortPopular: "Popular",
      sortLowHigh: "Price: Low to High",
      sortHighLow: "Price: High to Low",
      heroTitle: "Get fresh deals & fast pickup at SV Mart",
      heroDesc: "Browse groceries, drinks, snacks, and daily essentials. Reserve online and pick up at your nearest branch with a secure PIN.",
      heroBtn: "Shop Offers →",
      trackOrder: "Track Order",
      outOfStock: "Out of Stock",
      inStock: "Stock",
      yourCart: "Your Order Cart",
      emptyCart: "Your cart is empty. Tap + on any product to add!",
      subtotal: "Subtotal",
      taxLabel: "Tax (10%)",
      totalUsd: "Total Amount (USD)",
      totalKhr: "Approx. KHR",
      fulfillmentLabel: "Fulfillment Type (fulfillment_type)",
      pickup: "PICKUP",
      delivery: "DELIVERY",
      paymentLabel: "Payment Status (payment_status)",
      payAtMart: "UNPAID (Pay at Mart)",
      paidOnline: "PAID (ABA / KHQR)",
      namePlaceholder: "Full Name (customer_name)",
      phonePlaceholder: "Phone Number (e.g. 012 345 678)",
      emailPlaceholder: "Email Address (customer_email, optional)",
      placeOrderBtn: "Place Order",
      orderConfirmed: "Order Confirmed!",
      pinLabel: "Pickup PIN",
      reservedUntilLabel: "Reserved Until",
      orderNote: "Show this Order Code, PIN, or QR at SV Mart counter.",
      trackTitle: "Track Your Order",
      trackDesc: "Enter your Order Code and phone number.",
      checkStatusBtn: "Check Order Status",
      cookieTitle: "We use cookies to save your cart & orders",
      cookieDesc: "Keep your cart items, contact info, and recent order code saved automatically.",
      cookieDecline: "Decline",
      cookieAccept: "Accept Cookies"
    },
    kh: {
      topBanner: "SV Mart ទំនិញស្រស់ៗ និងរហ័ស • កក់ទុកអនឡាញ មកយកដោយប្រើ PIN ឬដឹកជញ្ជូន!",
      searchPlaceholder: "ស្វែងរកឈ្មោះទំនិញ ប្រភេទ ឬម៉ាកផលិតផល...",
      allProducts: "ទំនិញទាំងអស់",
      allCategories: "ប្រភេទទាំងអស់",
      offers: "ប្រូម៉ូសិន / បញ្ចុះតម្លៃ",
      sortBy: "តម្រៀបតាម",
      sortPopular: "ពេញនិយម",
      sortLowHigh: "តម្លៃ៖ ទាប ទៅ ខ្ពស់",
      sortHighLow: "តម្លៃ៖ ខ្ពស់ ទៅ ទាប",
      heroTitle: "ទទួលបានប្រូម៉ូសិនពិសេស និងមកយកទំនិញរហ័សនៅ SV Mart",
      heroDesc: "ជ្រើសរើសទំនិញស្រស់ៗ ភេសជ្ជៈ នំចំណី និងសម្ភារៈប្រចាំថ្ងៃ។ កក់ទុកអនឡាញ និងមកយកនៅសាខា SV Mart ដោយប្រើលេខកូដ PIN។",
      heroBtn: "មើលប្រូម៉ូសិន →",
      trackOrder: "តាមដានការកុម្មង់",
      outOfStock: "អស់ស្តុក",
      inStock: "ស្តុក",
      yourCart: "កន្ត្រកទំនិញរបស់អ្នក",
      emptyCart: "មិនទាន់មានទំនិញក្នុងកន្ត្រកទេ សូមចុចប៊ូតុង + លើទំនិញ!",
      subtotal: "សរុបតម្លៃទំនិញ (Subtotal)",
      taxLabel: "ពន្ធ (Tax 10%)",
      totalUsd: "ទឹកប្រាក់សរុប (USD)",
      totalKhr: "គិតជាប្រាក់រៀល (KHR)",
      fulfillmentLabel: "វិធីទទួលទំនិញ (fulfillment_type)",
      pickup: "PICKUP (មកយក)",
      delivery: "DELIVERY (ដឹកជញ្ជូន)",
      paymentLabel: "ស្ថានភាពទូទាត់ (payment_status)",
      payAtMart: "UNPAID (បង់នៅហាង)",
      paidOnline: "PAID (ABA / KHQR)",
      namePlaceholder: "ឈ្មោះពេញ (customer_name)",
      phonePlaceholder: "លេខទូរស័ព្ទទំនាក់ទំនង (ឧ. 012 345 678)",
      emailPlaceholder: "អ៊ីមែល (customer_email - មិនបង្ខំ)",
      placeOrderBtn: "បញ្ជាក់ការកុម្មង់ទំនិញ",
      orderConfirmed: "ការកុម្មង់ទទួលបានជោគជ័យ!",
      pinLabel: "លេខកូដ PIN មកយក",
      reservedUntilLabel: "កក់ទុកដល់ម៉ោង",
      orderNote: "បង្ហាញលេខកូដកុម្មង់ លេខ PIN ឬ QR Code នេះទៅកាន់បុគ្គលិក។",
      trackTitle: "តាមដានស្ថានភាពការកុម្មង់",
      trackDesc: "បញ្ចូលលេខកុម្មង់ និងលេខទូរស័ព្ទដែលអ្នកបានប្រើពេលកុម្មង់។",
      checkStatusBtn: "ពិនិត្យស្ថានភាព",
      cookieTitle: "យើងប្រើប្រាស់ Cookie ដើម្បីរក្សាទុកកន្ត្រកទំនិញរបស់អ្នក",
      cookieDesc: "រក្សាទុកទំនិញក្នុងកន្ត្រក ព័ត៌មានទំនាក់ទំនង និងលេខកុម្មង់របស់អ្នកដោយស្វ័យប្រវត្តិ។",
      cookieDecline: "បដិសេធ",
      cookieAccept: "យល់ព្រមប្រើ Cookie"
    }
  };

  const t = translations[language];

  const allProducts = [
    { id: 1, name: "Lay's Classic Chips", category: 'Snacks', weight: '50g', unit_price: 1.25, oldPrice: 1.50, isPromo: true, stock_qty: 25, icon: '🥔' },
    { id: 2, name: 'Coca-Cola Can', category: 'Beverages', weight: '330ml', unit_price: 0.75, oldPrice: null, isPromo: false, stock_qty: 50, icon: '🥤' },
    { id: 3, name: 'Nescafe 3in1 Pack', category: 'Beverages', weight: '20 x 10g', unit_price: 3.20, oldPrice: 3.80, isPromo: true, stock_qty: 15, icon: '☕' },
    { id: 4, name: 'MAMA Instant Noodles', category: 'Instant Food', weight: 'Chicken 60g', unit_price: 0.85, oldPrice: null, isPromo: false, stock_qty: 40, icon: '🍜' },
    { id: 5, name: 'Fresh Milk Bottle', category: 'Fresh & Frozen', weight: '1L', unit_price: 1.80, oldPrice: null, isPromo: false, stock_qty: 12, icon: '🥛' },
    { id: 6, name: 'Pure Bottled Water', category: 'Beverages', weight: '500ml', unit_price: 0.50, oldPrice: null, isPromo: false, stock_qty: 100, icon: '💧' },
    { id: 7, name: 'Oreo Original Biscuits', category: 'Snacks', weight: '133g', unit_price: 1.60, oldPrice: 2.00, isPromo: true, stock_qty: 18, icon: '🍪' },
    { id: 8, name: 'Gala Apples Pack', category: 'Fresh & Frozen', weight: '1kg', unit_price: 3.50, oldPrice: null, isPromo: false, stock_qty: 8, icon: '🍎' }
  ];

  const categoryOptions = ['Snacks', 'Beverages', 'Fresh & Frozen', 'Instant Food'];

  useEffect(() => {
    document.body.classList.toggle('dark-mode', isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    if (cookieConsent === 'accepted') {
      setCookie('sv_mart_cart', cart, 7);
    }
  }, [cart, cookieConsent]);

  const handleAcceptCookies = () => {
    setCookieConsent('accepted');
    setCookie('sv_mart_cookie_consent', 'accepted', 30);
    setCookie('sv_mart_cart', cart, 7);
  };

  const handleDeclineCookies = () => {
    setCookieConsent('declined');
    setCookie('sv_mart_cookie_consent', 'declined', 7);
    deleteCookie('sv_mart_cart');
    deleteCookie('sv_mart_name');
    deleteCookie('sv_mart_phone');
    deleteCookie('sv_mart_email');
    deleteCookie('sv_mart_last_order');
  };

  const filteredProducts = allProducts
    .filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesPromo = onlyPromo ? item.isPromo : true;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesPromo && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'low-high') return a.unit_price - b.unit_price;
      if (sortBy === 'high-low') return b.unit_price - a.unit_price;
      return 0;
    });

  const addToCart = (product) => {
    if (product.stock_qty <= 0) return;
    setOrderSuccess(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock_qty) return prev;
        return prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                line_total: Number(((item.quantity + 1) * item.unit_price).toFixed(2))
              }
            : item
        );
      }
      return [
        ...prev,
        {
          ...product,
          quantity: 1,
          line_total: Number(product.unit_price.toFixed(2))
        }
      ];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = Math.min(item.stock_qty, item.quantity + delta);
            return {
              ...item,
              quantity: nextQty,
              line_total: Number((nextQty * item.unit_price).toFixed(2))
            };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(cart.reduce((sum, item) => sum + item.line_total, 0).toFixed(2));
  const taxAmount = Number((subtotal * TAX_RATE).toFixed(2));
  const totalAmount = Number((subtotal + taxAmount).toFixed(2));
  const totalAmountKhr = Math.round((totalAmount * EXCHANGE_RATE) / 100) * 100;

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const orderCode = `#SV-${Math.floor(10000 + Math.random() * 90000)}`;
    const pickupPin = String(Math.floor(1000 + Math.random() * 9000));
    const now = new Date();
    const reservedUntil = new Date(now.getTime() + 2 * 60 * 60 * 1000);

    const pickupOrderPayload = {
      order_code: orderCode,
      pickup_pin: pickupPin,
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      customer_email: customerEmail.trim(),
      fulfillment_type: fulfillmentType,
      status: 'PENDING',
      payment_status: paymentStatus,
      subtotal,
      tax_amount: taxAmount,
      total_amount: totalAmount,
      reserved_until: reservedUntil.toLocaleString(),
      branch: selectedBranch,
      order_items: cart.map((item) => ({
        product_id: item.id,
        name: item.name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        line_total: item.line_total
      }))
    };

    localStorage.setItem('sv_mart_last_pickup_order', JSON.stringify(pickupOrderPayload));

    if (cookieConsent === 'accepted') {
      setCookie('sv_mart_last_order', orderCode, 7);
      setCookie('sv_mart_name', customerName, 30);
      setCookie('sv_mart_phone', customerPhone, 30);
      if (customerEmail) setCookie('sv_mart_email', customerEmail, 30);
      deleteCookie('sv_mart_cart');
    }

    setOrderNumberInput(orderCode);
    setPhoneInput(customerPhone);
    setOrderSuccess(pickupOrderPayload);
    setCart([]);

    confetti({
      particleCount: 75,
      spread: 65,
      origin: { y: 0.6 },
      colors: ['#FF7A00', '#FFA200', '#FACC15', '#10B981', '#FFFFFF']
    });
  };

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    setTrackResult(
      language === 'en'
        ? `Order ${orderNumberInput.toUpperCase()} is PENDING at ${selectedBranch}.`
        : `ការកុម្មង់ ${orderNumberInput.toUpperCase()} កំពុងស្ថិតក្នុងស្ថានភាព PENDING នៅ ${selectedBranch}។`
    );
  };

  return (
    <div className={`tm-store ${isDarkMode ? 'dark' : 'light'}`} data-lang={language}>
      {/* Top Announcement Strip */}
      <div className="tm-top-strip">{t.topBanner}</div>

      {/* Header */}
      <header className="tm-header">
        <div className="tm-header-inner">
          <div className="tm-brand-row">
            <div className="tm-brand-logo">
              <div className="tm-logo-badge">
                <Store size={20} />
              </div>
              <h1>SV <span>MART</span></h1>
            </div>

            <div className="tm-branch-box">
              <MapPin size={15} className="sv-orange" />
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
              >
                <option value="Phnom Penh (HQ)">Phnom Penh (HQ)</option>
                <option value="Toul Kork Branch">Toul Kork Branch</option>
                <option value="BKK1 Branch">BKK1 Branch</option>
              </select>
            </div>
          </div>

          <div className="tm-search-bar">
            <Search size={18} className="tm-search-icon" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="tm-header-actions">
            <button
              type="button"
              className="tm-icon-pill"
              onClick={() => {
                setTrackResult('');
                setIsTrackModalOpen(true);
              }}
              title={t.trackOrder}
            >
              <Package size={16} />
              <span className="hide-mobile">{t.trackOrder}</span>
            </button>

            <button
              type="button"
              className="tm-icon-pill"
              onClick={() => setLanguage(language === 'en' ? 'kh' : 'en')}
            >
              <img src={language === 'en' ? khFlag : enFlag} alt="flag" className="tm-flag" />
              <span className="hide-mobile">{language === 'en' ? 'ខ្មែរ' : 'EN'}</span>
            </button>

            <button
              type="button"
              className="tm-circle-btn"
              onClick={() => setIsDarkMode(!isDarkMode)}
              title="Toggle Theme"
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>

            <button
              type="button"
              className="tm-cart-circle"
              onClick={() => setIsCartOpen(true)}
            >
              <ShoppingCart size={19} />
              {totalItems > 0 && <span className="tm-cart-badge">{totalItems}</span>}
            </button>
          </div>
        </div>
      </header>

      <main className="tm-container">
        {/* Hero Banner */}
        <section className="tm-hero">
          <div className="tm-hero-text">
            <span className="tm-hero-tag">
              <Sparkles size={13} /> SV Mart Online Pickup
            </span>
            <h2>{t.heroTitle}</h2>
            <p>{t.heroDesc}</p>
            <button
              type="button"
              className="tm-hero-btn"
              onClick={() => setOnlyPromo(!onlyPromo)}
            >
              {t.heroBtn}
            </button>
          </div>
          <div className="tm-hero-visual">
            <img src={heroImg} alt="SV Mart Fresh Deals" />
          </div>
        </section>

        {/* Section Title & Filter Bar */}
        <div className="tm-section-head">
          <h3>{t.allProducts}</h3>
          <span className="tm-item-count">{filteredProducts.length} items</span>
        </div>

        <div className="tm-filter-bar">
          <div className="tm-filter-left">
            <button
              type="button"
              className={`tm-filter-chip ${selectedCategory === 'All' && !onlyPromo ? 'solid' : ''}`}
              onClick={() => {
                setSelectedCategory('All');
                setOnlyPromo(false);
              }}
            >
              <SlidersHorizontal size={14} /> {t.allCategories}
            </button>

            <select
              className="tm-filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">{t.allCategories}</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <button
              type="button"
              className={`tm-filter-chip ${onlyPromo ? 'solid' : ''}`}
              onClick={() => setOnlyPromo(!onlyPromo)}
            >
              {t.offers}
            </button>
          </div>

          <div className="tm-filter-right">
            <select
              className="tm-filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popular">{t.sortBy}: {t.sortPopular}</option>
              <option value="low-high">{t.sortLowHigh}</option>
              <option value="high-low">{t.sortHighLow}</option>
            </select>
          </div>
        </div>

        {/* Product Grid: 4 Columns Desktop / 2 Columns Mobile */}
        <div className="tm-grid">
          {filteredProducts.map((product) => (
            <article className="tm-card" key={product.id}>
              <div className="tm-card-badges">
                {product.isPromo && <span className="badge-sale">SALE</span>}
                <span className={`badge-stock ${product.stock_qty === 0 ? 'empty' : ''}`}>
                  {product.stock_qty > 0 ? `${t.inStock}: ${product.stock_qty}` : t.outOfStock}
                </span>
              </div>

              <div className="tm-card-emoji-wrap">{product.icon}</div>

              <div className="tm-card-info">
                <h4 className="tm-card-title">{product.name}</h4>
                <div className="tm-card-meta">
                  <span className="tm-weight">{product.weight}</span>
                  <span className="tm-rating">
                    <Star size={12} fill="#F59E0B" color="#F59E0B" /> 4.8
                  </span>
                </div>

                <div className="tm-card-footer">
                  <div className="tm-price-box">
                    <span className="tm-price">${product.unit_price.toFixed(2)}</span>
                    {product.oldPrice && (
                      <span className="tm-old-price">${product.oldPrice.toFixed(2)}</span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="tm-plus-btn"
                    disabled={product.stock_qty === 0}
                    onClick={() => addToCart(product)}
                    aria-label={`Add ${product.name}`}
                  >
                    <Plus size={18} strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Slide-In Cart & Checkout Drawer */}
      {isCartOpen && (
        <div className="tm-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="tm-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="tm-drawer-head">
              <div className="drawer-title-row">
                <button
                  type="button"
                  className="tm-back-btn"
                  onClick={() => setIsCartOpen(false)}
                >
                  <ArrowLeft size={18} />
                </button>
                <h3>{t.yourCart} ({totalItems})</h3>
              </div>
              <button type="button" className="tm-close-btn" onClick={() => setIsCartOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="tm-drawer-body">
              {orderSuccess ? (
                <div className="tm-success-card">
                  <CheckCircle size={48} className="success-green" />
                  <h4>{t.orderConfirmed}</h4>
                  <div className="order-code-pill">{orderSuccess.order_code}</div>

                  <div className="pin-box">
                    <span>{t.pinLabel}</span>
                    <strong>{orderSuccess.pickup_pin}</strong>
                  </div>

                  <div className="order-summary-grid">
                    <div><span>Status:</span> <strong>{orderSuccess.status}</strong></div>
                    <div><span>Payment:</span> <strong>{orderSuccess.payment_status}</strong></div>
                    <div><span>{t.reservedUntilLabel}:</span> <small>{orderSuccess.reserved_until}</small></div>
                    <div><span>Total:</span> <strong>${orderSuccess.total_amount.toFixed(2)}</strong></div>
                  </div>

                  <div className="qr-box">
                    <QrCode size={72} />
                    <small>{t.orderNote}</small>
                  </div>
                </div>
              ) : cart.length === 0 ? (
                <div className="tm-empty-cart">{t.emptyCart}</div>
              ) : (
                <>
                  <div className="tm-cart-items">
                    {cart.map((item) => (
                      <div className="tm-cart-row" key={item.id}>
                        <span className="tm-cart-emoji">{item.icon}</span>
                        <div className="tm-cart-info">
                          <h5>{item.name}</h5>
                          <span>
                            ${item.unit_price.toFixed(2)} × {item.quantity} = <strong>${item.line_total.toFixed(2)}</strong>
                          </span>
                        </div>
                        <div className="tm-qty-ctrl">
                          <button type="button" onClick={() => updateQty(item.id, -1)}>
                            <Minus size={14} />
                          </button>
                          <span>{item.quantity}</span>
                          <button type="button" onClick={() => updateQty(item.id, 1)}>
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form id="pickup-order-form" onSubmit={handlePlaceOrder} className="tm-checkout-form">
                    <label className="form-label">{t.fulfillmentLabel}</label>
                    <div className="tm-toggle-pair">
                      <button
                        type="button"
                        className={fulfillmentType === 'PICKUP' ? 'active' : ''}
                        onClick={() => setFulfillmentType('PICKUP')}
                      >
                        {t.pickup}
                      </button>
                      <button
                        type="button"
                        className={fulfillmentType === 'DELIVERY' ? 'active' : ''}
                        onClick={() => setFulfillmentType('DELIVERY')}
                      >
                        {t.delivery}
                      </button>
                    </div>

                    <label className="form-label">{t.paymentLabel}</label>
                    <div className="tm-toggle-pair">
                      <button
                        type="button"
                        className={paymentStatus === 'UNPAID' ? 'active' : ''}
                        onClick={() => setPaymentStatus('UNPAID')}
                      >
                        {t.payAtMart}
                      </button>
                      <button
                        type="button"
                        className={paymentStatus === 'PAID' ? 'active' : ''}
                        onClick={() => setPaymentStatus('PAID')}
                      >
                        {t.paidOnline}
                      </button>
                    </div>

                    <div className="tm-input-group">
                      <User size={16} />
                      <input
                        type="text"
                        placeholder={t.namePlaceholder}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="tm-input-group">
                      <Phone size={16} />
                      <input
                        type="tel"
                        placeholder={t.phonePlaceholder}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        required
                      />
                    </div>

                    <div className="tm-input-group">
                      <Mail size={16} />
                      <input
                        type="email"
                        placeholder={t.emailPlaceholder}
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                      />
                    </div>
                  </form>
                </>
              )}
            </div>

            {cart.length > 0 && !orderSuccess && (
              <div className="tm-drawer-foot">
                <div className="sum-row">
                  <span>{t.subtotal}</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="sum-row">
                  <span>{t.taxLabel}</span>
                  <span>${taxAmount.toFixed(2)}</span>
                </div>
                <div className="sum-row total">
                  <span>{t.totalUsd}</span>
                  <strong>${totalAmount.toFixed(2)}</strong>
                </div>
                <div className="sum-row khr">
                  <span>{t.totalKhr}</span>
                  <span>≈ {totalAmountKhr.toLocaleString()} ៛</span>
                </div>
                <button
                  type="submit"
                  form="pickup-order-form"
                  className="tm-submit-btn"
                >
                  {t.placeOrderBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Track Order Modal */}
      {isTrackModalOpen && (
        <div className="tm-overlay center" onClick={() => setIsTrackModalOpen(false)}>
          <div className="tm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tm-drawer-head">
              <h3>{t.trackTitle}</h3>
              <button type="button" className="tm-close-btn" onClick={() => setIsTrackModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <p className="tm-modal-desc">{t.trackDesc}</p>
            <form onSubmit={handleTrackSubmit}>
              <input
                type="text"
                className="tm-modal-input"
                placeholder="Order Code (e.g. #SV-12345)"
                value={orderNumberInput}
                onChange={(e) => setOrderNumberInput(e.target.value)}
                required
              />
              <input
                type="tel"
                className="tm-modal-input"
                placeholder={t.phonePlaceholder}
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                required
              />
              <button type="submit" className="tm-submit-btn">
                {t.checkStatusBtn}
              </button>
            </form>
            {trackResult && <div className="tm-track-result">{trackResult}</div>}
          </div>
        </div>
      )}

      {/* Floating Cookie Bar */}
      {!cookieConsent && (
        <div className="tm-cookie-bar">
          <div className="tm-cookie-info">
            <Cookie size={22} className="sv-orange" />
            <div>
              <h4>{t.cookieTitle}</h4>
              <p>{t.cookieDesc}</p>
            </div>
          </div>
          <div className="tm-cookie-btns">
            <button type="button" className="c-outline" onClick={handleDeclineCookies}>
              {t.cookieDecline}
            </button>
            <button type="button" className="c-solid" onClick={handleAcceptCookies}>
              {t.cookieAccept}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Customer;