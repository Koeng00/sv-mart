import React, { useState, useEffect } from 'react';
import {
  ShoppingCart, Search, MapPin, LayoutGrid, Coffee, Apple,
  Zap, Package, Plus, Minus, X, CheckCircle, Truck, Store,
  Sparkles, Phone, Cookie, Tag, ArrowUpDown, QrCode
} from 'lucide-react';
import { setCookie, getCookie, deleteCookie } from "../assets/utils/cookieHelper";import './Customer.css';
import khFlag from '../assets/kh-flag.png';
import enFlag from '../assets/en-flag.png';
import heroImg from '../assets/hero.png'; // ប្រើរូបភាព hero.png ដែលអ្នកមានស្រាប់ក្នុង assets

function Customer() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [language, setLanguage] = useState('en');
  const [selectedBranch, setSelectedBranch] = useState('Phnom Penh - Main Store');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('popular'); // 'popular' | 'low-high' | 'high-low'

  // អត្រាប្តូរប្រាក់ (1 USD = 4,100 KHR)
  const EXCHANGE_RATE = 4100;

  const [cart, setCart] = useState(() => {
    const savedCart = getCookie('sv_mart_cart');
    return Array.isArray(savedCart) ? savedCart : [];
  });

  const [cookieConsent, setCookieConsent] = useState(() => {
    return getCookie('sv_mart_cookie_consent');
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);

  // Checkout States
  const [fulfillment, setFulfillment] = useState('DELIVERY');
  const [paymentMethod, setPaymentMethod] = useState('PAY_AT_MART');
  const [customerPhone, setCustomerPhone] = useState(() => getCookie('sv_mart_phone') || '');
  const [deliveryAddress, setDeliveryAddress] = useState(() => getCookie('sv_mart_address') || '');
  const [orderSuccess, setOrderSuccess] = useState(null);

  // Track Order States
  const [orderNumberInput, setOrderNumberInput] = useState(() => getCookie('sv_mart_last_order') || '');
  const [phoneInput, setPhoneInput] = useState(() => getCookie('sv_mart_phone') || '');
  const [trackResult, setTrackResult] = useState('');

  const translations = {
    en: {
      searchPlaceholder: "Search products, brands, or categories...",
      trackOrder: "Track Order",
      heroBadge: "No Login Required • Fast Guest Checkout",
      heroTitle: "Good Food, Better Life.",
      heroDesc: "Fresh groceries, snacks, and daily essentials delivered fast or ready for store pickup.",
      exploreBtn: "Shop Promotion",
      feat1: "Fast Delivery",
      feat2: "Pay at Mart or ABA/KHQR",
      feat3: "Store Pickup Available",
      categoriesTitle: "Categories",
      quickCatTitle: "Quick Categories",
      specialOfferTitle: "Special Offer",
      specialOfferDesc: "Up to 30% OFF on selected snacks & drinks!",
      specialOfferBtn: "View Deals",
      popularTitle: "Popular Products",
      sortPopular: "Sort: Popular",
      sortLowHigh: "Price: Low to High",
      sortHighLow: "Price: High to Low",
      itemsCount: "items",
      inStock: "In Stock",
      addBtn: "Add",
      yourCart: "Shopping Cart",
      emptyCart: "Your cart is empty. Pick something delicious!",
      subtotal: "Subtotal",
      deliveryFee: "Delivery Fee",
      totalUsd: "Total (USD)",
      totalKhr: "Total (KHR)",
      fulfillmentLabel: "Fulfillment Method",
      pickup: "Store Pickup",
      delivery: "Home Delivery",
      paymentLabel: "Payment Method",
      payAtMart: "Pay at Mart / COD",
      onlinePay: "ABA / KHQR Online",
      phonePlaceholder: "Phone number (e.g. 012 345 678)",
      addressPlaceholder: "Delivery address in Phnom Penh",
      placeOrderBtn: "Place Guest Order",
      orderConfirmed: "Order Confirmed!",
      orderNote: "Show this code or QR at the counter for pickup, or track delivery anytime.",
      trackTitle: "Track Your Order",
      trackDesc: "Enter your Order Number and checkout phone number.",
      checkStatusBtn: "Check Order Status",
      all: "All Products",
      snacks: "Food & Snacks",
      beverages: "Beverages",
      fresh: "Fresh & Frozen",
      instant: "Instant Food",
      promoTag: "Promotions",
      cookieTitle: "We use cookies to save your cart & orders",
      cookieDesc: "Allow cookies so your shopping cart, delivery address, and recent order number stay saved without needing an account.",
      cookieDecline: "Decline",
      cookieAccept: "Accept Cookies"
    },
    kh: {
      searchPlaceholder: "ស្វែងរកទំនិញ ម៉ាកផលិតផល ឬប្រភេទទំនិញ...",
      trackOrder: "តាមដានការកុម្មង់",
      heroBadge: "មិនបាច់បង្កើតគណនី • កុម្មង់បានភ្លាមៗ",
      heroTitle: "អាហារល្អ ជីវិតប្រសើរ។",
      heroDesc: "ទំនិញស្រស់ៗ ភេសជ្ជៈ និងរបស់ប្រើប្រាស់ប្រចាំថ្ងៃ ដឹកជញ្ជូនរហ័ស ឬមកយកផ្ទាល់នៅហាង។",
      exploreBtn: "ទិញទំនិញប្រូម៉ូសិន",
      feat1: "ដឹកជញ្ជូនរហ័សទាន់ចិត្ត",
      feat2: "បង់នៅហាង ឬតាម ABA/KHQR",
      feat3: "អាចមកយកនៅសាខាផ្ទាល់",
      categoriesTitle: "ប្រភេទទំនិញ",
      quickCatTitle: "ប្រភេទទំនិញរហ័ស",
      specialOfferTitle: "ប្រូម៉ូសិនពិសេស",
      specialOfferDesc: "បញ្ចុះតម្លៃរហូតដល់ 30% លើអាហារសម្រន់ និងភេសជ្ជៈ!",
      specialOfferBtn: "មើលការបញ្ចុះតម្លៃ",
      popularTitle: "ទំនិញពេញនិយម",
      sortPopular: "តម្រៀប៖ ពេញនិយម",
      sortLowHigh: "តម្លៃ៖ ទាប ទៅ ខ្ពស់",
      sortHighLow: "តម្លៃ៖ ខ្ពស់ ទៅ ទាប",
      itemsCount: "មុខ",
      inStock: "មានក្នុងស្តុក",
      addBtn: "ដាក់កន្ត្រក",
      yourCart: "កន្ត្រកទំនិញរបស់អ្នក",
      emptyCart: "មិនទាន់មានទំនិញក្នុងកន្ត្រកទេ សូមជ្រើសរើសទំនិញ!",
      subtotal: "សរុបតម្លៃទំនិញ",
      deliveryFee: "ថ្លៃដឹកជញ្ជូន",
      totalUsd: "ទឹកប្រាក់សរុប (USD)",
      totalKhr: "គិតជាប្រាក់រៀល (KHR)",
      fulfillmentLabel: "វិធីទទួលទំនិញ",
      pickup: "មកយកនៅហាង",
      delivery: "ដឹកជញ្ជូនដល់ទីតាំង",
      paymentLabel: "វិធីទូទាត់ប្រាក់",
      payAtMart: "បង់ប្រាក់ពេលទទួលទំនិញ",
      onlinePay: "បង់តាម ABA / KHQR",
      phonePlaceholder: "លេខទូរស័ព្ទទំនាក់ទំនង (ឧ. 012 345 678)",
      addressPlaceholder: "អាសយដ្ឋានដឹកជញ្ជូននៅភ្នំពេញ",
      placeOrderBtn: "បញ្ជាក់ការកុម្មង់ទំនិញ",
      orderConfirmed: "ការកុម្មង់ទទួលបានជោគជ័យ!",
      orderNote: "បង្ហាញលេខកុម្មង់ ឬ QR Code នេះទៅកាន់បុគ្គលិកពេលមកយកទំនិញ។",
      trackTitle: "តាមដានស្ថានភាពការកុម្មង់",
      trackDesc: "បញ្ចូលលេខកុម្មង់ និងលេខទូរស័ព្ទដែលអ្នកបានប្រើពេលកុម្មង់។",
      checkStatusBtn: "ពិនិត្យស្ថានភាព",
      all: "ទំនិញទាំងអស់",
      snacks: "អាហារសម្រន់",
      beverages: "ភេសជ្ជៈ",
      fresh: "បន្លែ ផ្លែឈើ និងអាហារក្លាសេ",
      instant: "អាហាររហ័សទាន់ចិត្ត",
      promoTag: "ទំនិញបញ្ចុះតម្លៃ",
      cookieTitle: "យើងប្រើប្រាស់ Cookie ដើម្បីរក្សាទុកកន្ត្រកទំនិញរបស់អ្នក",
      cookieDesc: "អនុញ្ញាតឱ្យប្រើ Cookie ដើម្បីរក្សាទុកទំនិញក្នុងកន្ត្រក អាសយដ្ឋាន និងលេខកុម្មង់របស់អ្នកដោយមិនចាំបាច់បង្កើតគណនី។",
      cookieDecline: "បដិសេធ",
      cookieAccept: "យល់ព្រមប្រើ Cookie"
    }
  };

  const t = translations[language];

  const allProducts = [
    { id: 1, name: "Lay's Classic Chips", category: 'Snacks', weight: '50g', price: 1.25, oldPrice: 1.50, isPromo: true, stock: 25, icon: '🥔' },
    { id: 2, name: 'Coca-Cola Can', category: 'Beverages', weight: '330ml', price: 0.75, oldPrice: null, isPromo: false, stock: 50, icon: '🥤' },
    { id: 3, name: 'Nescafe 3in1 Pack', category: 'Beverages', weight: '20 x 10g', price: 3.20, oldPrice: 3.80, isPromo: true, stock: 15, icon: '☕' },
    { id: 4, name: 'MAMA Instant Noodles', category: 'Instant Food', weight: 'Chicken 60g', price: 0.85, oldPrice: null, isPromo: false, stock: 40, icon: '🍜' },
    { id: 5, name: 'Fresh Milk Bottle', category: 'Fresh & Frozen', weight: '1L', price: 1.80, oldPrice: null, isPromo: false, stock: 12, icon: '🥛' },
    { id: 6, name: 'Pure Bottled Water', category: 'Beverages', weight: '500ml', price: 0.50, oldPrice: null, isPromo: false, stock: 100, icon: '💧' },
    { id: 7, name: 'Oreo Original Biscuits', category: 'Snacks', weight: '133g', price: 1.60, oldPrice: 2.00, isPromo: true, stock: 18, icon: '🍪' },
    { id: 8, name: 'Gala Apples Pack', category: 'Fresh & Frozen', weight: '1kg', price: 3.50, oldPrice: null, isPromo: false, stock: 8, icon: '🍎' },
  ];

  const categories = [
    { name: 'All', label: t.all, icon: <LayoutGrid size={18} /> },
    { name: 'Promotion', label: t.promoTag, icon: <Tag size={18} /> },
    { name: 'Snacks', label: t.snacks, icon: <Coffee size={18} /> },
    { name: 'Beverages', label: t.beverages, icon: <Coffee size={18} /> },
    { name: 'Fresh & Frozen', label: t.fresh, icon: <Apple size={18} /> },
    { name: 'Instant Food', label: t.instant, icon: <Zap size={18} /> },
  ];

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
    deleteCookie('sv_mart_phone');
    deleteCookie('sv_mart_address');
    deleteCookie('sv_mart_last_order');
  };

  // ច្រោះ និងតម្រៀបទំនិញ
  const filteredProducts = allProducts
    .filter((item) => {
      const matchesCategory =
        selectedCategory === 'All'
          ? true
          : selectedCategory === 'Promotion'
          ? item.isPromo
          : item.category === selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'low-high') return a.price - b.price;
      if (sortBy === 'high-low') return b.price - a.price;
      return 0;
    });

  const addToCart = (product) => {
    setOrderSuccess(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = fulfillment === 'DELIVERY' && cart.length > 0 ? 1.50 : 0;
  const grandTotal = subtotal + deliveryFee;
  const grandTotalKhr = Math.round((grandTotal * EXCHANGE_RATE) / 100) * 100; // បង្គត់ត្រឹម 100 រៀល

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const generatedCode = `#SV-${Math.floor(1000 + Math.random() * 9000)}`;

    if (cookieConsent === 'accepted') {
      setCookie('sv_mart_last_order', generatedCode, 7);
      setCookie('sv_mart_phone', customerPhone, 30);
      if (deliveryAddress) setCookie('sv_mart_address', deliveryAddress, 30);
      deleteCookie('sv_mart_cart');
    }

    setOrderNumberInput(generatedCode);
    setPhoneInput(customerPhone);
    setOrderSuccess({ code: generatedCode, type: fulfillment });
    setCart([]);
  };

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    setTrackResult(
      language === 'en'
        ? `Order ${orderNumberInput.toUpperCase()} is currently PREPARING at ${selectedBranch}.`
        : `ការកុម្មង់ ${orderNumberInput.toUpperCase()} កំពុងត្រូវបានរៀបចំ (PREPARING) នៅ ${selectedBranch}។`
    );
  };

  return (
    <div className={`sv-store ${isDarkMode ? 'dark' : 'light'}`} data-lang={language}>
      <div className="ambient-glow"></div>

      {/* Top Navigation Bar */}
      <header className="sv-navbar">
        <div className="sv-brand">
          <div className="sv-brand-icon"><Store size={20} /></div>
          <h1>SV <span>MART</span></h1>
        </div>

        <div className="sv-search">
          <Search size={18} className="sv-search-icon" />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="sv-nav-actions">
          <button
            type="button"
            className="sv-pill-btn"
            onClick={() => {
              setTrackResult('');
              setIsTrackModalOpen(true);
            }}
          >
            <Package size={16} />
            <span>{t.trackOrder}</span>
          </button>

          <button
            type="button"
            className="sv-pill-btn"
            onClick={() => setLanguage(language === 'en' ? 'kh' : 'en')}
          >
            <img src={language === 'en' ? khFlag : enFlag} alt="Flag" className="sv-flag" />
            <span>{language === 'en' ? 'ភាសាខ្មែរ' : 'English'}</span>
          </button>

          {/* ជ្រើសរើសសាខា (Multi-branch selector) */}
          <div className="sv-location">
            <MapPin size={15} className="orange-text" />
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="branch-select"
            >
              <option value="Phnom Penh - Main Store">Phnom Penh (HQ)</option>
              <option value="Toul Kork Branch">Toul Kork Branch</option>
              <option value="BKK1 Branch">BKK1 Branch</option>
            </select>
          </div>

          <button
            type="button"
            className="sv-circle-btn"
            onClick={() => setIsDarkMode(!isDarkMode)}
            title="Switch Theme"
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>

          <button
            type="button"
            className="sv-cart-btn"
            onClick={() => setIsCartOpen(true)}
          >
            <ShoppingCart size={19} />
            {totalItems > 0 && <span className="sv-badge">{totalItems}</span>}
          </button>
        </div>
      </header>

      {/* Main 3-Column Store Layout */}
      <div className="sv-body">
        {/* Left Sidebar */}
        <aside className="sv-sidebar">
          <div className="sv-sidebar-label">{t.categoriesTitle}</div>
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className={`sv-cat-btn ${selectedCategory === cat.name ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.name)}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          ))}
        </aside>

        {/* Center Products & Hero */}
        <main className="sv-main">
          {/* Hero Promotion Banner ជាមួយរូបភាព */}
          <section className="sv-hero">
            <div className="sv-hero-glow"></div>
            <div className="sv-hero-content">
              <span className="sv-hero-chip">
                <Sparkles size={14} /> {t.heroBadge}
              </span>
              <h2>{t.heroTitle}</h2>
              <p>{t.heroDesc}</p>
              <button
                type="button"
                className="sv-hero-cta"
                onClick={() => setSelectedCategory('Promotion')}
              >
                {t.exploreBtn}
              </button>
            </div>
            <div className="sv-hero-image-box">
              <img src={heroImg} alt="SV Mart Promotion" className="sv-hero-img" />
            </div>
          </section>

          {/* Service Strip */}
          <section className="sv-features">
            <div className="sv-feat-card">
              <Truck size={19} className="orange-text" />
              <span>{t.feat1}</span>
            </div>
            <div className="sv-feat-card">
              <CheckCircle size={19} className="orange-text" />
              <span>{t.feat2}</span>
            </div>
            <div className="sv-feat-card">
              <Store size={19} className="orange-text" />
              <span>{t.feat3}</span>
            </div>
          </section>

          {/* Product Grid Header + Sort Dropdown */}
          <div className="sv-grid-header">
            <div>
              <h3>{selectedCategory === 'All' ? t.popularTitle : categories.find(c => c.name === selectedCategory)?.label}</h3>
              <span className="sv-count">{filteredProducts.length} {t.itemsCount}</span>
            </div>

            <div className="sort-box">
              <ArrowUpDown size={15} className="orange-text" />
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="popular">{t.sortPopular}</option>
                <option value="low-high">{t.sortLowHigh}</option>
                <option value="high-low">{t.sortHighLow}</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          <div className="sv-grid">
            {filteredProducts.map((product) => (
              <div className="sv-card" key={product.id}>
                {product.isPromo && <div className="sv-promo-badge">SALE</div>}
                <div className="sv-stock-pill">{t.inStock}: {product.stock}</div>
                <div className="sv-card-emoji">{product.icon}</div>
                <h4>{product.name}</h4>
                <p className="sv-weight">{product.weight}</p>
                <div className="sv-card-bottom">
                  <div className="price-stack">
                    {product.oldPrice && <span className="old-price">${product.oldPrice.toFixed(2)}</span>}
                    <span className="sv-price">${product.price.toFixed(2)}</span>
                  </div>
                  <button
                    type="button"
                    className="sv-add-btn"
                    onClick={() => addToCart(product)}
                  >
                    <Plus size={15} /> {t.addBtn}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>

        {/* Right Sidebar: Quick Categories & Special Offer Card (តាម Mockup) */}
        <aside className="sv-right-panel">
          <div className="right-widget">
            <h4>{t.quickCatTitle}</h4>
            <div className="quick-cat-grid">
              <button type="button" onClick={() => setSelectedCategory('Snacks')}>🍿 <span>Snacks</span></button>
              <button type="button" onClick={() => setSelectedCategory('Beverages')}>🥤 <span>Drinks</span></button>
              <button type="button" onClick={() => setSelectedCategory('Instant Food')}>🍜 <span>Instant</span></button>
              <button type="button" onClick={() => setSelectedCategory('Fresh & Frozen')}>🍎 <span>Fresh</span></button>
            </div>
          </div>

          <div className="promo-offer-card">
            <span className="promo-tag-pill">HOT DEAL</span>
            <h4>{t.specialOfferTitle}</h4>
            <p>{t.specialOfferDesc}</p>
            <img src={heroImg} alt="Special Offer" className="promo-mini-img" />
            <button type="button" onClick={() => setSelectedCategory('Promotion')}>
              {t.specialOfferBtn}
            </button>
          </div>
        </aside>
      </div>

      {/* Cart & Guest Checkout Drawer */}
      {isCartOpen && (
        <div className="sv-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="sv-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="sv-drawer-head">
              <h3>{t.yourCart} ({totalItems})</h3>
              <button type="button" className="sv-close" onClick={() => setIsCartOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="sv-drawer-body">
              {orderSuccess ? (
                <div className="sv-success-box">
                  <CheckCircle size={48} className="success-icon" />
                  <h4>{t.orderConfirmed}</h4>
                  <div className="order-code">{orderSuccess.code}</div>
                  {orderSuccess.type === 'PICKUP' && (
                    <div className="qr-verify-box">
                      <QrCode size={72} />
                      <span>Pickup Verification QR</span>
                    </div>
                  )}
                  <p>{t.orderNote}</p>
                </div>
              ) : cart.length === 0 ? (
                <div className="sv-empty">{t.emptyCart}</div>
              ) : (
                <>
                  <div className="sv-cart-list">
                    {cart.map((item) => (
                      <div className="sv-cart-row" key={item.id}>
                        <span className="sv-row-emoji">{item.icon}</span>
                        <div className="sv-row-info">
                          <h5>{item.name}</h5>
                          <span>${(item.price * item.qty).toFixed(2)}</span>
                        </div>
                        <div className="sv-qty-box">
                          <button type="button" onClick={() => updateQty(item.id, -1)}><Minus size={14} /></button>
                          <span>{item.qty}</span>
                          <button type="button" onClick={() => updateQty(item.id, 1)}><Plus size={14} /></button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form id="guest-checkout-form" onSubmit={handlePlaceOrder} className="sv-checkout-fields">
                    <label className="field-title">{t.fulfillmentLabel}</label>
                    <div className="toggle-pair">
                      <button
                        type="button"
                        className={fulfillment === 'DELIVERY' ? 'selected' : ''}
                        onClick={() => setFulfillment('DELIVERY')}
                      >
                        {t.delivery}
                      </button>
                      <button
                        type="button"
                        className={fulfillment === 'PICKUP' ? 'selected' : ''}
                        onClick={() => setFulfillment('PICKUP')}
                      >
                        {t.pickup}
                      </button>
                    </div>

                    <label className="field-title">{t.paymentLabel}</label>
                    <div className="toggle-pair">
                      <button
                        type="button"
                        className={paymentMethod === 'PAY_AT_MART' ? 'selected' : ''}
                        onClick={() => setPaymentMethod('PAY_AT_MART')}
                      >
                        {t.payAtMart}
                      </button>
                      <button
                        type="button"
                        className={paymentMethod === 'ONLINE' ? 'selected' : ''}
                        onClick={() => setPaymentMethod('ONLINE')}
                      >
                        {t.onlinePay}
                      </button>
                    </div>

                    <div className="checkout-input-wrap">
                      <Phone size={16} className="c-icon" />
                      <input
                        type="tel"
                        placeholder={t.phonePlaceholder}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        required
                      />
                    </div>

                    {fulfillment === 'DELIVERY' && (
                      <div className="checkout-input-wrap">
                        <MapPin size={16} className="c-icon" />
                        <input
                          type="text"
                          placeholder={t.addressPlaceholder}
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          required
                        />
                      </div>
                    )}
                  </form>
                </>
              )}
            </div>

            {cart.length > 0 && !orderSuccess && (
              <div className="sv-drawer-foot">
                <div className="sum-line">
                  <span>{t.subtotal}</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="sum-line">
                  <span>{t.deliveryFee}</span>
                  <span>${deliveryFee.toFixed(2)}</span>
                </div>
                <div className="sum-line total">
                  <span>{t.totalUsd}</span>
                  <strong>${grandTotal.toFixed(2)}</strong>
                </div>
                <div className="sum-line khr-line">
                  <span>{t.totalKhr}</span>
                  <span>≈ {grandTotalKhr.toLocaleString()} ៛</span>
                </div>
                <button type="submit" form="guest-checkout-form" className="sv-primary-btn">
                  {t.placeOrderBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Track Order Modal */}
      {isTrackModalOpen && (
        <div className="sv-overlay center" onClick={() => setIsTrackModalOpen(false)}>
          <div className="sv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sv-drawer-head">
              <h3>{t.trackTitle}</h3>
              <button type="button" className="sv-close" onClick={() => setIsTrackModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <p className="modal-sub">{t.trackDesc}</p>
            <form onSubmit={handleTrackSubmit}>
              <input
                type="text"
                placeholder="Order Number (e.g. #SV-1024)"
                value={orderNumberInput}
                onChange={(e) => setOrderNumberInput(e.target.value)}
                className="sv-modal-input"
                required
              />
              <input
                type="tel"
                placeholder={t.phonePlaceholder}
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="sv-modal-input"
                required
              />
              <button type="submit" className="sv-primary-btn">
                {t.checkStatusBtn}
              </button>
            </form>
            {trackResult && <div className="track-status-card">{trackResult}</div>}
          </div>
        </div>
      )}

      {/* Floating Cookie Consent Banner */}
      {!cookieConsent && (
        <div className="sv-cookie-bar">
          <div className="sv-cookie-left">
            <div className="sv-cookie-icon">
              <Cookie size={22} />
            </div>
            <div className="sv-cookie-text">
              <h4>{t.cookieTitle}</h4>
              <p>{t.cookieDesc}</p>
            </div>
          </div>
          <div className="sv-cookie-actions">
            <button type="button" className="cookie-btn-outline" onClick={handleDeclineCookies}>
              {t.cookieDecline}
            </button>
            <button type="button" className="cookie-btn-solid" onClick={handleAcceptCookies}>
              {t.cookieAccept}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Customer;