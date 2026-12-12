import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, ShoppingCart, Plus, Minus, Printer,
  LogOut, Store, DollarSign, LockOpen, Lock, CheckCircle
} from 'lucide-react';
import {
  setCookie, getCookie, deleteCookie, getStaffSession, clearStaffSession,
  saveUserPreferences, getUserPreferences
} from '../utils/cookieHelper';
import {
  getProducts, saveProducts, getCategories,
  getSalesHistory, saveSalesHistory
} from '../utils/storeService';
import './Cashier.css';
import khFlag from '../assets/kh-flag.png';
import enFlag from '../assets/en-flag.png';

function Cashier() {
  const navigate = useNavigate();
  const savedPrefs = getUserPreferences();

  const [isDarkMode, setIsDarkMode] = useState(savedPrefs.darkMode);
  const [language, setLanguage] = useState(savedPrefs.lang);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const EXCHANGE_RATE = 4100;

  // Retrieve active cashier session and register session from cookies
  const [cashierSession, setCashierSession] = useState(() => getStaffSession());
  const [registerSession, setRegisterSession] = useState(() => getCookie('sv_mart_register_session'));
  const [openingCashInput, setOpeningCashInput] = useState('100.00');

  // Retrieve active POS cart from cookies and sync products/categories
  const [posCart, setPosCart] = useState(() => getCookie('sv_mart_pos_cart') || []);
  const [products, setProducts] = useState(() => getProducts().filter((p) => p.isActive));
  const [categories, setCategories] = useState(() => getCategories().filter((c) => c.isActive));

  // Payment and receipt states
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [cashReceivedUsd, setCashReceivedUsd] = useState('');
  const [lastReceipt, setLastReceipt] = useState(null);

  const translations = {
    en: {
      openRegisterTitle: "Open Cash Register Session",
      openRegisterDesc: "Enter opening cash amount in USD before processing sales.",
      openRegisterBtn: "Open Register & Start Selling",
      closeRegisterBtn: "Close Shift",
      searchPlaceholder: "Scan barcode or search product name...",
      currentOrder: "Current Sale Cart",
      clearCart: "Clear",
      emptyCart: "Click any product on the left to add to sale.",
      totalUsd: "Total (USD)",
      totalKhr: "Total (KHR)",
      cashReceived: "Cash Received ($)",
      changeUsd: "Change (USD)",
      completeSaleBtn: "Complete Sale & Print Receipt",
      receiptTitle: "Sale Completed!",
      logout: "Sign Out"
    },
    kh: {
      openRegisterTitle: "បើកវេនប្រអប់លុយ (Register Session)",
      openRegisterDesc: "សូមបញ្ចូលចំនួនទឹកប្រាក់ដើមគ្រា (USD) មុននឹងចាប់ផ្តើមលក់ទំនិញ។",
      openRegisterBtn: "បើកប្រអប់លុយ និងចាប់ផ្តើមលក់",
      closeRegisterBtn: "បិទវេនលក់",
      searchPlaceholder: "ស្កេន Barcode ឬស្វែងរកឈ្មោះទំនិញ...",
      currentOrder: "វិក្កយបត្រកំពុងគិតលុយ",
      clearCart: "សម្អាត",
      emptyCart: "សូមចុចលើទំនិញខាងឆ្វេង ដើម្បីបញ្ចូលក្នុងវិក្កយបត្រ។",
      totalUsd: "ទឹកប្រាក់ត្រូវបង់ (USD)",
      totalKhr: "គិតជាប្រាក់រៀល (KHR)",
      cashReceived: "ប្រាក់ទទួលពីភ្ញៀវ ($)",
      changeUsd: "ប្រាក់អាប់ (USD)",
      completeSaleBtn: "បញ្ចប់ការលក់ និងព្រីនវិក្កយបត្រ",
      receiptTitle: "ការលក់ទទួលបានជោគជ័យ!",
      logout: "ចាកចេញ"
    }
  };

  const t = translations[language];

  // Verify staff session cookie
  useEffect(() => {
    const session = getStaffSession();
    if (!session || (session.role !== 'CASHIER' && session.role !== 'ADMIN')) {
      navigate('/');
    } else {
      setCashierSession(session);
    }
  }, [navigate]);

  // Keep products & categories synced if Admin updates them
  useEffect(() => {
    const syncCatalog = () => {
      setProducts(getProducts().filter((p) => p.isActive));
      setCategories(getCategories().filter((c) => c.isActive));
    };
    window.addEventListener('sv_mart_data_updated', syncCatalog);
    window.addEventListener('storage', syncCatalog);
    return () => {
      window.removeEventListener('sv_mart_data_updated', syncCatalog);
      window.removeEventListener('storage', syncCatalog);
    };
  }, []);

  // Save POS cart to cookie on every change
  useEffect(() => {
    setCookie('sv_mart_pos_cart', posCart, 1);
  }, [posCart]);

  // Save theme and language preferences to cookie
  useEffect(() => {
    document.body.classList.toggle('dark-mode', isDarkMode);
    saveUserPreferences({ darkMode: isDarkMode, lang: language });
  }, [isDarkMode, language]);

  const handleOpenRegister = (e) => {
    e.preventDefault();
    const sessionObj = {
      registerId: 'REG-01',
      cashier: cashierSession?.name || 'Cashier',
      openingCash: parseFloat(openingCashInput) || 0,
      openedAt: new Date().toLocaleTimeString(),
      totalSales: 0
    };
    setRegisterSession(sessionObj);
    setCookie('sv_mart_register_session', sessionObj, 1);
  };

  const handleCloseRegister = () => {
    alert(
      `Register Closed!\nOpening Cash: $${registerSession.openingCash.toFixed(2)}\nTotal Sales: $${registerSession.totalSales.toFixed(2)}\nExpected Closing Cash: $${(registerSession.openingCash + registerSession.totalSales).toFixed(2)}`
    );
    setRegisterSession(null);
    deleteCookie('sv_mart_register_session');
  };

  const addToPosCart = (product) => {
    if (product.stock <= 0) return;
    setLastReceipt(null);
    setPosCart((prev) => {
      const found = prev.find((i) => i.id === product.id);
      if (found) {
        if (found.qty >= product.stock) return prev;
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setPosCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: Math.min(i.stock, i.qty + delta) } : i))
        .filter((i) => i.qty > 0)
    );
  };

  // Apply wholesale pricing automatically when minimum quantity is met
  const getUnitPrice = (item) =>
    item.wholesale && item.wholesaleMinQty && item.qty >= item.wholesaleMinQty
      ? item.wholesale
      : item.retail;

  const totalUsd = posCart.reduce((sum, item) => sum + getUnitPrice(item) * item.qty, 0);
  const totalKhr = Math.round((totalUsd * EXCHANGE_RATE) / 100) * 100;
  const receivedNum = parseFloat(cashReceivedUsd) || 0;
  const changeUsd = paymentMethod === 'CASH' && receivedNum >= totalUsd ? receivedNum - totalUsd : 0;
  const changeKhr = Math.round((changeUsd * EXCHANGE_RATE) / 100) * 100;

  const handleCompleteSale = () => {
    if (posCart.length === 0) return;

    // Calculate Cost of Goods Sold (COGS) for Admin Financial Reports
    const saleCogs = posCart.reduce((sum, item) => sum + (item.cost || 0) * item.qty, 0);

    // Deduct stock and increment soldCount for Top Selling analytics
    const allProds = getProducts();
    const updatedProds = allProds.map((p) => {
      const sold = posCart.find((c) => c.id === p.id);
      return sold
        ? {
            ...p,
            stock: Math.max(0, p.stock - sold.qty),
            soldCount: (p.soldCount || 0) + sold.qty
          }
        : p;
    });
    saveProducts(updatedProds);
    setProducts(updatedProds.filter((p) => p.isActive));

    // Record completed sale into shared Sales History for Admin tracking
    const invCode = `INV-${Math.floor(10000 + Math.random() * 90000)}`;
    const newSaleRecord = {
      id: invCode,
      cashierUsername: cashierSession?.username || 'cashier',
      cashierName: cashierSession?.name || 'Sokha Lim',
      branch: cashierSession?.branch || 'Phnom Penh (HQ)',
      totalUsd,
      cogs: saleCogs,
      method: paymentMethod,
      date: new Date().toISOString().split('T')[0]
    };
    saveSalesHistory([newSaleRecord, ...getSalesHistory()]);

    // Update register session sales total in cookie
    const updatedReg = {
      ...registerSession,
      totalSales: (registerSession.totalSales || 0) + totalUsd
    };
    setRegisterSession(updatedReg);
    setCookie('sv_mart_register_session', updatedReg, 1);

    setLastReceipt({
      invNo: invCode,
      totalUsd,
      totalKhr,
      changeUsd,
      changeKhr,
      method: paymentMethod
    });

    setPosCart([]);
    setCashReceivedUsd('');
    deleteCookie('sv_mart_pos_cart');
  };

  const handleLogout = () => {
    clearStaffSession();
    navigate('/');
  };

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.includes(searchQuery);
    return matchCat && matchSearch;
  });

  return (
    <div className={`pos-shell ${isDarkMode ? 'dark' : 'light'}`} data-lang={language}>
      {/* Top POS Bar */}
      <header className="pos-topbar">
        <div className="pos-brand">
          <div className="pos-logo"><Store size={20} /></div>
          <div>
            <h1>SV <span>MART</span> POS</h1>
            <small>{cashierSession?.name} • {cashierSession?.branch}</small>
          </div>
        </div>

        <div className="pos-search">
          <Search size={18} />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="pos-actions">
          {registerSession && (
            <button type="button" className="pos-shift-btn" onClick={handleCloseRegister}>
              <Lock size={15} /> {t.closeRegisterBtn} (${registerSession.totalSales.toFixed(2)})
            </button>
          )}

          <button
            type="button"
            className="pos-pill"
            onClick={() => setLanguage(language === 'en' ? 'kh' : 'en')}
          >
            <img src={language === 'en' ? khFlag : enFlag} alt="Flag" className="pos-flag" />
            <span>{language === 'en' ? 'ខ្មែរ' : 'EN'}</span>
          </button>

          <button type="button" className="pos-circle" onClick={() => setIsDarkMode(!isDarkMode)}>
            {isDarkMode ? '☀️' : '🌙'}
          </button>

          <button type="button" className="pos-logout" onClick={handleLogout}>
            <LogOut size={16} /> <span>{t.logout}</span>
          </button>
        </div>
      </header>

      {/* Register Opening Gate */}
      {!registerSession ? (
        <div className="register-gate">
          <div className="register-card">
            <div className="reg-icon"><LockOpen size={32} /></div>
            <h2>{t.openRegisterTitle}</h2>
            <p>{t.openRegisterDesc}</p>
            <form onSubmit={handleOpenRegister}>
              <div className="reg-input-wrap">
                <DollarSign size={18} />
                <input
                  type="number"
                  step="0.01"
                  value={openingCashInput}
                  onChange={(e) => setOpeningCashInput(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="pos-primary-btn">{t.openRegisterBtn}</button>
            </form>
          </div>
        </div>
      ) : (
        <div className="pos-workspace">
          {/* Left: Product Catalog */}
          <div className="pos-catalog">
            <div className="pos-cats">
              <button
                type="button"
                className={selectedCategory === 'All' ? 'active' : ''}
                onClick={() => setSelectedCategory('All')}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={selectedCategory === cat.name ? 'active' : ''}
                  onClick={() => setSelectedCategory(cat.name)}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="pos-grid">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className={`pos-item-card ${p.stock === 0 ? 'disabled' : ''}`}
                  onClick={() => addToPosCart(p)}
                >
                  <span className="pos-stock">{p.stock}</span>
                  <img src={p.image} alt={p.name} />
                  <h4>{p.name}</h4>
                  <div className="pos-price">${p.retail.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Current Sale Cart & Checkout */}
          <div className="pos-cart-panel">
            <div className="pos-cart-head">
              <h3><ShoppingCart size={18} /> {t.currentOrder}</h3>
              {posCart.length > 0 && (
                <button type="button" onClick={() => setPosCart([])}>{t.clearCart}</button>
              )}
            </div>

            <div className="pos-cart-items">
              {lastReceipt ? (
                <div className="receipt-box">
                  <CheckCircle size={44} className="ok-icon" />
                  <h4>{t.receiptTitle}</h4>
                  <div className="inv-num">{lastReceipt.invNo}</div>
                  <p>Paid ({lastReceipt.method}): <strong>${lastReceipt.totalUsd.toFixed(2)}</strong></p>
                  {lastReceipt.changeUsd > 0 && (
                    <p className="change-highlight">
                      Change: ${lastReceipt.changeUsd.toFixed(2)} ({lastReceipt.changeKhr.toLocaleString()} ៛)
                    </p>
                  )}
                </div>
              ) : posCart.length === 0 ? (
                <div className="pos-empty">{t.emptyCart}</div>
              ) : (
                posCart.map((item) => (
                  <div className="pos-cart-row" key={item.id}>
                    <div className="row-name">
                      <strong>{item.name}</strong>
                      <small>${getUnitPrice(item).toFixed(2)} each</small>
                    </div>
                    <div className="row-qty">
                      <button type="button" onClick={() => updateQty(item.id, -1)}><Minus size={13} /></button>
                      <span>{item.qty}</span>
                      <button type="button" onClick={() => updateQty(item.id, 1)}><Plus size={13} /></button>
                    </div>
                    <div className="row-total">${(getUnitPrice(item) * item.qty).toFixed(2)}</div>
                  </div>
                ))
              )}
            </div>

            {posCart.length > 0 && (
              <div className="pos-checkout">
                <div className="pay-methods">
                  {['CASH', 'ABA / KHQR', 'CARD'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={paymentMethod === m ? 'active' : ''}
                      onClick={() => setPaymentMethod(m)}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                {paymentMethod === 'CASH' && (
                  <div className="cash-calc">
                    <label>{t.cashReceived}</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder={totalUsd.toFixed(2)}
                      value={cashReceivedUsd}
                      onChange={(e) => setCashReceivedUsd(e.target.value)}
                    />
                  </div>
                )}

                <div className="pos-totals">
                  <div><span>{t.totalUsd}</span><strong>${totalUsd.toFixed(2)}</strong></div>
                  <div><span>{t.totalKhr}</span><span>{totalKhr.toLocaleString()} ៛</span></div>
                  {paymentMethod === 'CASH' && receivedNum >= totalUsd && (
                    <div className="change-row">
                      <span>{t.changeUsd}</span>
                      <strong>${changeUsd.toFixed(2)} (≈ {changeKhr.toLocaleString()} ៛)</strong>
                    </div>
                  )}
                </div>

                <button type="button" className="pos-primary-btn" onClick={handleCompleteSale}>
                  <Printer size={17} /> {t.completeSaleBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Cashier;