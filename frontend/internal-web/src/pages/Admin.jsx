import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Layers, Users, ShoppingBag,
  AlertTriangle, Search, CheckCircle, LogOut, Store,
  DollarSign, ExternalLink, Upload, Image as ImageIcon, Power,
  Truck, Receipt, BarChart3, Clock, Award, Printer, PlusCircle
} from 'lucide-react';
import {
  setCookie, getCookie, getStaffSession, clearStaffSession,
  saveUserPreferences, getUserPreferences
} from '../utils/cookieHelper';
import {
  getProducts, saveProducts, getCategories, saveCategories,
  getSuppliers, saveSuppliers, getExpenses, saveExpenses,
  getSalesHistory, getOrders, saveOrders, fileToBase64
} from '../utils/storeService';
import './Admin.css';
import khFlag from '../assets/kh-flag.png';
import enFlag from '../assets/en-flag.png';

function Admin() {
  const navigate = useNavigate();
  const savedPrefs = getUserPreferences();

  const [isDarkMode, setIsDarkMode] = useState(savedPrefs.darkMode);
  const [language, setLanguage] = useState(savedPrefs.lang);
  const [activeTab, setActiveTab] = useState(() => getCookie('sv_mart_admin_tab') || 'dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [staffInfo, setStaffInfo] = useState(() => getStaffSession());

  // ទិន្នន័យរួមទាំងអស់របស់ប្រព័ន្ធ
  const [products, setProducts] = useState(() => getProducts());
  const [categories, setCategories] = useState(() => getCategories());
  const [suppliers, setSuppliers] = useState(() => getSuppliers());
  const [expenses, setExpenses] = useState(() => getExpenses());
  const [salesHistory, setSalesHistory] = useState(() => getSalesHistory());
  const [onlineOrders, setOnlineOrders] = useState(() => getOrders());

  const [cashiers, setCashiers] = useState([
    { id: 'CSH-01', name: 'Sokha Lim', username: 'cashier', branch: 'Phnom Penh (HQ)', status: 'Active' },
    { id: 'CSH-02', name: 'Chenda Chea', username: 'chenda.pos', branch: 'Toul Kork Branch', status: 'Active' },
    { id: 'CSH-03', name: 'Dara Kim', username: 'dara.pos', branch: 'BKK1 Branch', status: 'Inactive' }
  ]);

  // Modals State
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [newProd, setNewProd] = useState({
    name: '', category: 'Beverages', sku: '', weight: '330ml',
    cost: '', retail: '', wholesale: '', wholesaleMinQty: '6',
    stock: '', expiryDate: '2027-06-30', isPromo: false, image: ''
  });

  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [newCat, setNewCat] = useState({ name: '', description: '' });

  const [isAddSupplierOpen, setIsAddSupplierOpen] = useState(false);
  const [newSup, setNewSup] = useState({ name: '', contact: '', phone: '', email: '' });

  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [purchaseEntry, setPurchaseEntry] = useState({ supplierId: 'SUP-01', productId: 'SV001', qty: '20', unitCost: '0.45' });

  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [newExp, setNewExp] = useState({ category: 'Utilities', description: '', amount: '' });

  const [isAddCashierOpen, setIsAddCashierOpen] = useState(false);
  const [newCashier, setNewCashier] = useState({ name: '', username: '', branch: 'Phnom Penh (HQ)', status: 'Active' });

  const translations = {
    en: {
      roleLabel: "Central Administrator",
      menuOverview: "Dashboard Overview",
      menuProducts: "Products & Expiry",
      menuCategories: "Categories",
      menuSuppliers: "Suppliers & Stock-In",
      menuExpenses: "Expenses",
      menuReports: "Financial Reports",
      menuOrders: "Online Orders",
      menuCashiers: "Cashier Performance",
      quickLinks: "Switch Terminal",
      openPos: "Open Cashier POS",
      openStore: "View Customer Store",
      logout: "Sign Out",
      welcome: "Good day, Admin!",
      welcomeSub: "Complete control over products, categories, suppliers, expenses, and cashier sales.",
      statSales: "Total Revenue",
      statNetProfit: "Net Profit (Paid Exp.)",
      statOrders: "Pending Online Orders",
      statAlerts: "Low Stock / Expiring",
      topSellingTitle: "Top Selling Products",
      expiringSoonTitle: "Expiring Soon Alerts (≤ 30 Days)",
      cashierPerfTitle: "Cashier Sales Performance",
      recentOrdersTitle: "Customer Online Orders",
      confirmOrder: "Confirm & Reserve",
      confirmedBadge: "Confirmed",
      cancelledBadge: "Cancelled",
      productListTitle: "Product Catalog, Stock & Expiry",
      addProductBtn: "+ Add Product & Image",
      catListTitle: "Product Categories",
      addCatBtn: "+ Create Category",
      supListTitle: "Suppliers & Inventory Purchasing",
      addSupBtn: "+ Add Supplier",
      receiveStockBtn: "+ Receive Purchase Stock",
      expListTitle: "Expense Management (BR-034 / BR-039)",
      addExpBtn: "+ Submit Expense",
      repListTitle: "Profit & Loss Financial Report (BR-041)",
      printReportBtn: "Print / Export Report",
      cashierListTitle: "Cashier Accounts & Sales Tracking",
      addCashierBtn: "+ Create Cashier Account"
    },
    kh: {
      roleLabel: "អ្នកគ្រប់គ្រងប្រព័ន្ធ (Admin)",
      menuOverview: "ផ្ទាំងទិន្នន័យសង្ខេប",
      menuProducts: "ទំនិញ និងថ្ងៃផុតកំណត់",
      menuCategories: "ប្រភេទទំនិញ (Categories)",
      menuSuppliers: "អ្នកផ្គត់ផ្គង់ និងទិញចូលស្តុក",
      menuExpenses: "គ្រប់គ្រងការចំណាយ",
      menuReports: "របាយការណ៍ហិរញ្ញវត្ថុ",
      menuOrders: "ការកុម្មង់អនឡាញ",
      menuCashiers: "បុគ្គលិក Cashier និងការលក់",
      quickLinks: "ប្តូរទៅផ្ទាំងផ្សេងទៀត",
      openPos: "បើកផ្ទាំងលក់ Cashier POS",
      openStore: "មើលហាងអនឡាញ Customer",
      logout: "ចាកចេញពីប្រព័ន្ធ",
      welcome: "សួស្តី Admin!",
      welcomeSub: "គ្រប់គ្រងទំនិញ ប្រភេទទំនិញ អ្នកផ្គត់ផ្គង់ ចំណាយ របាយការណ៍ និងតាមដានការលក់របស់ Cashier។",
      statSales: "ចំណូលលក់សរុប",
      statNetProfit: "ប្រាក់ចំណេញសុទ្ធ (Net Profit)",
      statOrders: "ការកុម្មង់អនឡាញរង់ចាំ",
      statAlerts: "ជិតអស់ស្តុក / ជិតផុតកំណត់",
      topSellingTitle: "ទំនិញលក់ដាច់បំផុត (Top Selling)",
      expiringSoonTitle: "ទំនិញជិតផុតកំណត់ (≤ ៣០ ថ្ងៃ)",
      cashierPerfTitle: "របាយការណ៍លក់តាម Cashier ម្នាក់ៗ",
      recentOrdersTitle: "ការកុម្មង់អនឡាញពីអតិថិជន",
      confirmOrder: "បញ្ជាក់ និងកាត់ស្តុក",
      confirmedBadge: "បានបញ្ជាក់រួច",
      cancelledBadge: "បានបោះបង់",
      productListTitle: "បញ្ជីទំនិញ រូបភាព ស្តុក និងថ្ងៃផុតកំណត់",
      addProductBtn: "+ បន្ថែមទំនិញ និងរូបភាព",
      catListTitle: "គ្រប់គ្រងប្រភេទទំនិញ (Categories)",
      addCatBtn: "+ បង្កើតប្រភេទទំនិញថ្មី",
      supListTitle: "បញ្ជីអ្នកផ្គត់ផ្គង់ (Suppliers) និងការទិញចូលស្តុក",
      addSupBtn: "+ បន្ថែមអ្នកផ្គត់ផ្គង់",
      receiveStockBtn: "+ បញ្ចូលស្តុកទិញថ្មី",
      expListTitle: "គ្រប់គ្រងការចំណាយ (Expenses)",
      addExpBtn: "+ កត់ត្រាការចំណាយថ្មី",
      repListTitle: "របាយការណ៍ចំណូល ចំណាយ និងប្រាក់ចំណេញ",
      printReportBtn: "ព្រីនរបាយការណ៍ (Print Report)",
      cashierListTitle: "គណនី Cashier និងចំនួនលក់របស់ម្នាក់ៗ",
      addCashierBtn: "+ បង្កើតគណនី Cashier"
    }
  };

  const t = translations[language];

  useEffect(() => {
    const session = getStaffSession();
    if (!session || session.role !== 'ADMIN') {
      navigate('/');
    } else {
      setStaffInfo(session);
    }
  }, [navigate]);

  useEffect(() => {
    setCookie('sv_mart_admin_tab', activeTab, 7);
  }, [activeTab]);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', isDarkMode);
    saveUserPreferences({ darkMode: isDarkMode, lang: language });
  }, [isDarkMode, language]);

  useEffect(() => {
    const syncAll = () => {
      setProducts(getProducts());
      setCategories(getCategories());
      setSuppliers(getSuppliers());
      setExpenses(getExpenses());
      setSalesHistory(getSalesHistory());
      setOnlineOrders(getOrders());
    };
    window.addEventListener('sv_mart_data_updated', syncAll);
    window.addEventListener('storage', syncAll);
    return () => {
      window.removeEventListener('sv_mart_data_updated', syncAll);
      window.removeEventListener('storage', syncAll);
    };
  }, []);

  // ១. មុខងារបន្ថែមទំនិញថ្មី + រូបភាពពិត + ថ្ងៃផុតកំណត់
  const handleImageFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const base64Img = await fileToBase64(file);
      setNewProd({ ...newProd, image: base64Img });
    }
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    const fallbackImg = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=500&q=80';
    const created = {
      id: `SV00${products.length + 1}`,
      name: newProd.name,
      category: newProd.category,
      sku: newProd.sku || `885002910${products.length + 1}`,
      weight: newProd.weight || '1 unit',
      cost: parseFloat(newProd.cost) || 0,
      retail: parseFloat(newProd.retail) || 0,
      wholesale: parseFloat(newProd.wholesale) || 0,
      wholesaleMinQty: parseInt(newProd.wholesaleMinQty, 10) || 6,
      stock: parseInt(newProd.stock, 10) || 0,
      soldCount: 0,
      expiryDate: newProd.expiryDate || '2027-12-31',
      isPromo: newProd.isPromo,
      isActive: true,
      image: newProd.image || fallbackImg
    };
    const updated = [created, ...products];
    setProducts(updated);
    saveProducts(updated);
    setNewProd({
      name: '', category: categories[0]?.name || 'Beverages', sku: '', weight: '330ml',
      cost: '', retail: '', wholesale: '', wholesaleMinQty: '6',
      stock: '', expiryDate: '2027-06-30', isPromo: false, image: ''
    });
    setIsAddProductOpen(false);
  };

  const handleToggleProductStatus = (id) => {
    const updated = products.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p));
    setProducts(updated);
    saveProducts(updated);
  };

  // ២. មុខងារបង្កើត Category ថ្មី
  const handleAddCategory = (e) => {
    e.preventDefault();
    const created = {
      id: `CAT-0${categories.length + 1}`,
      name: newCat.name,
      description: newCat.description,
      isActive: true
    };
    const updated = [...categories, created];
    setCategories(updated);
    saveCategories(updated);
    setNewCat({ name: '', description: '' });
    setIsAddCategoryOpen(false);
  };

  // ៣. មុខងារបង្កើត Supplier និងទិញទំនិញចូលស្តុក (Purchase Receiving)
  const handleAddSupplier = (e) => {
    e.preventDefault();
    const created = {
      id: `SUP-0${suppliers.length + 1}`,
      ...newSup,
      totalSupplied: 0,
      status: 'Active'
    };
    const updated = [...suppliers, created];
    setSuppliers(updated);
    saveSuppliers(updated);
    setNewSup({ name: '', contact: '', phone: '', email: '' });
    setIsAddSupplierOpen(false);
  };

  const handleReceivePurchase = (e) => {
    e.preventDefault();
    const qtyAdded = parseInt(purchaseEntry.qty, 10) || 0;
    const costVal = parseFloat(purchaseEntry.unitCost) || 0;
    const totalPurchaseCost = qtyAdded * costVal;

    // បន្ថែមចំនួនស្តុកទំនិញ
    const updatedProds = products.map((p) =>
      p.id === purchaseEntry.productId ? { ...p, stock: p.stock + qtyAdded, cost: costVal } : p
    );
    setProducts(updatedProds);
    saveProducts(updatedProds);

    // បូកបន្ថែមទឹកប្រាក់ទិញសរុបរបស់ Supplier
    const updatedSups = suppliers.map((s) =>
      s.id === purchaseEntry.supplierId
        ? { ...s, totalSupplied: (s.totalSupplied || 0) + totalPurchaseCost }
        : s
    );
    setSuppliers(updatedSups);
    saveSuppliers(updatedSups);

    setIsPurchaseModalOpen(false);
  };

  // ៤. មុខងារគ្រប់គ្រង Expenses (Submit -> Approve -> Pay - BR-034)
  const handleAddExpense = (e) => {
    e.preventDefault();
    const created = {
      id: `EXP-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split('T')[0],
      category: newExp.category,
      description: newExp.description,
      amount: parseFloat(newExp.amount) || 0,
      status: 'PENDING'
    };
    const updated = [created, ...expenses];
    setExpenses(updated);
    saveExpenses(updated);
    setNewExp({ category: 'Utilities', description: '', amount: '' });
    setIsAddExpenseOpen(false);
  };

  const handleUpdateExpenseStatus = (expId, nextStatus) => {
    const updated = expenses.map((ex) => (ex.id === expId ? { ...ex, status: nextStatus } : ex));
    setExpenses(updated);
    saveExpenses(updated);
  };

  // ៥. បញ្ជាក់ការកុម្មង់អនឡាញពី Customer
  const handleConfirmOrder = (orderId) => {
    const targetOrder = onlineOrders.find((o) => o.id === orderId);
    if (!targetOrder) return;

    const updatedProducts = products.map((prod) => {
      const orderedItem = targetOrder.cartItems?.find((c) => c.id === prod.id);
      return orderedItem
        ? {
            ...prod,
            stock: Math.max(0, prod.stock - orderedItem.qty),
            soldCount: (prod.soldCount || 0) + orderedItem.qty
          }
        : prod;
    });
    setProducts(updatedProducts);
    saveProducts(updatedProducts);

    const updatedOrders = onlineOrders.map((o) =>
      o.id === orderId ? { ...o, status: 'CONFIRMED' } : o
    );
    setOnlineOrders(updatedOrders);
    saveOrders(updatedOrders);
  };

  const handleAddCashier = (e) => {
    e.preventDefault();
    const created = { id: `CSH-0${cashiers.length + 1}`, ...newCashier };
    setCashiers([...cashiers, created]);
    setNewCashier({ name: '', username: '', branch: 'Phnom Penh (HQ)', status: 'Active' });
    setIsAddCashierOpen(false);
  };

  const handleLogout = () => {
    clearStaffSession();
    navigate('/');
  };

  // ================= ការគណនាទិន្នន័យវិភាគ (ANALYTICS & REPORTS) =================
  // ១. ទំនិញលក់ដាច់បំផុត (Top Selling Products)
  const topSellingProducts = [...products]
    .filter((p) => p.isActive)
    .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
    .slice(0, 5);

  // ២. ទំនិញជិតផុតកំណត់ក្នុងរយៈពេល ៣០ ថ្ងៃ (Expiring Soon - BR-010)
  const today = new Date('2026-12-12');
  const expiringProducts = products.filter((p) => {
    if (!p.expiryDate || !p.isActive) return false;
    const exp = new Date(p.expiryDate);
    const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
    return diffDays <= 30;
  });

  // ៣. គណនាចំណូល ថ្លៃដើម ចំណាយ និងប្រាក់ចំណេញសុទ្ធ (BR-039 & BR-041)
  const totalSalesRevenue = salesHistory.reduce((sum, s) => sum + s.totalUsd, 0);
  const totalCogs = salesHistory.reduce((sum, s) => sum + (s.cogs || 0), 0);
  const grossProfit = totalSalesRevenue - totalCogs;
  const paidExpensesTotal = expenses
    .filter((e) => e.status === 'PAID')
    .reduce((sum, e) => sum + e.amount, 0);
  const outstandingApprovedExpenses = expenses
    .filter((e) => e.status === 'APPROVED')
    .reduce((sum, e) => sum + e.amount, 0);
  const netProfit = grossProfit - paidExpensesTotal;

  // ៤. គណនាចំនួនវិក្កយបត្រ និងទឹកប្រាក់លក់របស់ Cashier ម្នាក់ៗ
  const cashierStats = cashiers.map((c) => {
    const cSales = salesHistory.filter((s) => s.cashierUsername === c.username);
    const totalSold = cSales.reduce((sum, s) => sum + s.totalUsd, 0);
    return {
      ...c,
      invoiceCount: cSales.length,
      totalSold
    };
  });

  const lowStockProducts = products.filter((p) => p.isActive && p.stock <= 10);
  const pendingOrdersCount = onlineOrders.filter((o) => o.status === 'PENDING').length;

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.includes(searchQuery)
  );

  return (
    <div className={`adm-shell ${isDarkMode ? 'dark' : 'light'}`} data-lang={language}>
      {/* Sidebar */}
      <aside className="adm-sidebar">
        <div className="adm-brand">
          <div className="adm-logo-box"><Store size={20} /></div>
          <div>
            <h1>SV <span>MART</span></h1>
            <small>{staffInfo?.name || t.roleLabel}</small>
          </div>
        </div>

        <nav className="adm-nav">
          <button type="button" className={`adm-nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={18} /> <span>{t.menuOverview}</span>
          </button>

          <button type="button" className={`adm-nav-btn ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>
            <Package size={18} /> <span>{t.menuProducts}</span>
          </button>

          <button type="button" className={`adm-nav-btn ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}>
            <Layers size={18} /> <span>{t.menuCategories}</span>
          </button>

          <button type="button" className={`adm-nav-btn ${activeTab === 'suppliers' ? 'active' : ''}`} onClick={() => setActiveTab('suppliers')}>
            <Truck size={18} /> <span>{t.menuSuppliers}</span>
          </button>

          <button type="button" className={`adm-nav-btn ${activeTab === 'expenses' ? 'active' : ''}`} onClick={() => setActiveTab('expenses')}>
            <Receipt size={18} /> <span>{t.menuExpenses}</span>
          </button>

          <button type="button" className={`adm-nav-btn ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>
            <BarChart3 size={18} /> <span>{t.menuReports}</span>
          </button>

          <button type="button" className={`adm-nav-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
            <ShoppingBag size={18} /> <span>{t.menuOrders}</span>
            {pendingOrdersCount > 0 && <span className="nav-pill-count">{pendingOrdersCount}</span>}
          </button>

          <button type="button" className={`adm-nav-btn ${activeTab === 'cashiers' ? 'active' : ''}`} onClick={() => setActiveTab('cashiers')}>
            <Users size={18} /> <span>{t.menuCashiers}</span>
          </button>
        </nav>

        <div className="adm-quick-box">
          <div className="quick-label">{t.quickLinks}</div>
          <button type="button" className="quick-link-btn" onClick={() => navigate('/pos')}>
            <ExternalLink size={15} /> <span>{t.openPos}</span>
          </button>
          <button type="button" className="quick-link-btn" onClick={() => navigate('/customer')}>
            <ExternalLink size={15} /> <span>{t.openStore}</span>
          </button>
        </div>

        <button type="button" className="adm-logout-btn" onClick={handleLogout}>
          <LogOut size={18} /> <span>{t.logout}</span>
        </button>
      </aside>

      {/* Main Content */}
      <div className="adm-main">
        <header className="adm-topbar">
          <div>
            <h2>{t.welcome}</h2>
            <p>{t.welcomeSub}</p>
          </div>

          <div className="adm-controls">
            <button type="button" className="adm-pill" onClick={() => setLanguage(language === 'en' ? 'kh' : 'en')}>
              <img src={language === 'en' ? khFlag : enFlag} alt="Flag" className="adm-flag" />
              <span>{language === 'en' ? 'ភាសាខ្មែរ' : 'English'}</span>
            </button>
            <button type="button" className="adm-circle" onClick={() => setIsDarkMode(!isDarkMode)}>
              {isDarkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <section className="adm-stats">
          <div className="stat-card">
            <div className="stat-icon orange"><DollarSign size={22} /></div>
            <div>
              <span>{t.statSales}</span>
              <h3>${totalSalesRevenue.toFixed(2)}</h3>
              <small>≈ {(totalSalesRevenue * 4100).toLocaleString()} ៛</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green"><BarChart3 size={22} /></div>
            <div>
              <span>{t.statNetProfit}</span>
              <h3>${netProfit.toFixed(2)}</h3>
              <small>Gross: ${grossProfit.toFixed(2)}</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue"><ShoppingBag size={22} /></div>
            <div>
              <span>{t.statOrders}</span>
              <h3>{pendingOrdersCount}</h3>
              <small>Customer Web</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red"><AlertTriangle size={22} /></div>
            <div>
              <span>{t.statAlerts}</span>
              <h3>{lowStockProducts.length} Low / {expiringProducts.length} Exp.</h3>
              <small>Inventory Warnings</small>
            </div>
          </div>
        </section>

        {/* ================= TAB 1: OVERVIEW DASHBOARD ================= */}
        {activeTab === 'dashboard' && (
          <div className="adm-dashboard-grid">
            {/* ១. Top Selling Products */}
            <div className="adm-panel">
              <div className="panel-head">
                <h3><Award size={18} className="inline-icon" /> {t.topSellingTitle}</h3>
              </div>
              <div className="low-stock-list">
                {topSellingProducts.map((item, idx) => (
                  <div className="low-stock-row" key={item.id}>
                    <span className="rank-badge">#{idx + 1}</span>
                    <img src={item.image} alt={item.name} className="thumb-sm" />
                    <div className="item-meta">
                      <strong>{item.name}</strong>
                      <small>${item.retail.toFixed(2)} • Stock: {item.stock}</small>
                    </div>
                    <span className="sold-pill">{item.soldCount || 0} sold</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ២. Expiring Soon Alerts */}
            <div className="adm-panel">
              <div className="panel-head">
                <h3><Clock size={18} className="inline-icon-red" /> {t.expiringSoonTitle}</h3>
              </div>
              <div className="low-stock-list">
                {expiringProducts.length === 0 ? (
                  <p className="muted-msg">No products expiring within 30 days.</p>
                ) : (
                  expiringProducts.map((item) => (
                    <div className="low-stock-row" key={item.id}>
                      <img src={item.image} alt={item.name} className="thumb-sm" />
                      <div className="item-meta">
                        <strong>{item.name}</strong>
                        <small>Stock: {item.stock} units</small>
                      </div>
                      <span className="stock-danger">Exp: {item.expiryDate}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* ៣. Cashier Sales Performance */}
            <div className="adm-panel full-span">
              <div className="panel-head">
                <h3><Users size={18} className="inline-icon" /> {t.cashierPerfTitle}</h3>
              </div>
              <div className="table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Staff ID</th>
                      <th>Cashier Name</th>
                      <th>Branch</th>
                      <th>Invoices Processed</th>
                      <th>Total Sales Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cashierStats.map((c) => (
                      <tr key={c.id}>
                        <td className="bold-orange">{c.id}</td>
                        <td><strong>{c.name}</strong></td>
                        <td>{c.branch}</td>
                        <td>{c.invoiceCount} invoices</td>
                        <td className="bold-orange">${c.totalSold.toFixed(2)}</td>
                        <td><span className={c.status === 'Active' ? 'status-ok' : 'stock-danger'}>{c.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: PRODUCTS & EXPIRY ================= */}
        {activeTab === 'products' && (
          <div className="adm-panel">
            <div className="panel-head">
              <h3>{t.productListTitle}</h3>
              <div className="panel-actions">
                <div className="adm-search">
                  <Search size={16} />
                  <input type="text" placeholder="Search name or SKU..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
                <button type="button" className="adm-primary-btn" onClick={() => setIsAddProductOpen(true)}>
                  {t.addProductBtn}
                </button>
              </div>
            </div>

            <div className="table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Product & Image</th>
                    <th>Category</th>
                    <th>Cost / Retail / Wholesale</th>
                    <th>Stock</th>
                    <th>Sold</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                    <th>Toggle</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id} style={{ opacity: p.isActive ? 1 : 0.5 }}>
                      <td>
                        <div className="prod-cell">
                          <img src={p.image} alt={p.name} className="thumb-md" />
                          <div>
                            <strong>{p.name}</strong>
                            <small>{p.sku} • {p.weight}</small>
                          </div>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td>
                        ${p.cost.toFixed(2)} / <strong className="bold-orange">${p.retail.toFixed(2)}</strong> / ${p.wholesale.toFixed(2)}
                      </td>
                      <td><span className={p.stock <= 10 ? 'stock-danger' : 'stock-normal'}>{p.stock}</span></td>
                      <td>{p.soldCount || 0}</td>
                      <td>{p.expiryDate || 'N/A'}</td>
                      <td><span className={p.isActive ? 'status-ok' : 'stock-danger'}>{p.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td>
                        <button type="button" className="del-icon-btn" onClick={() => handleToggleProductStatus(p.id)}>
                          <Power size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 3: CATEGORIES ================= */}
        {activeTab === 'categories' && (
          <div className="adm-panel">
            <div className="panel-head">
              <h3>{t.catListTitle}</h3>
              <button type="button" className="adm-primary-btn" onClick={() => setIsAddCategoryOpen(true)}>
                {t.addCatBtn}
              </button>
            </div>
            <div className="table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Category ID</th>
                    <th>Category Name</th>
                    <th>Description</th>
                    <th>Total Products</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat.id}>
                      <td className="bold-orange">{cat.id}</td>
                      <td><strong>{cat.name}</strong></td>
                      <td>{cat.description}</td>
                      <td>{products.filter((p) => p.category === cat.name).length} items</td>
                      <td><span className="status-ok">Active</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 4: SUPPLIERS & STOCK-IN ================= */}
        {activeTab === 'suppliers' && (
          <div className="adm-panel">
            <div className="panel-head">
              <h3>{t.supListTitle}</h3>
              <div className="panel-actions">
                <button type="button" className="adm-secondary-btn" onClick={() => setIsPurchaseModalOpen(true)}>
                  <PlusCircle size={15} /> {t.receiveStockBtn}
                </button>
                <button type="button" className="adm-primary-btn" onClick={() => setIsAddSupplierOpen(true)}>
                  {t.addSupBtn}
                </button>
              </div>
            </div>
            <div className="table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Supplier ID</th>
                    <th>Company Name</th>
                    <th>Contact Person</th>
                    <th>Phone / Email</th>
                    <th>Total Supplied (USD)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((sup) => (
                    <tr key={sup.id}>
                      <td className="bold-orange">{sup.id}</td>
                      <td><strong>{sup.name}</strong></td>
                      <td>{sup.contact}</td>
                      <td>{sup.phone} <br /><small>{sup.email}</small></td>
                      <td className="bold-orange">${(sup.totalSupplied || 0).toFixed(2)}</td>
                      <td><span className="status-ok">{sup.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 5: EXPENSES MANAGEMENT (BR-034 / BR-039) ================= */}
        {activeTab === 'expenses' && (
          <div className="adm-panel">
            <div className="panel-head">
              <h3>{t.expListTitle}</h3>
              <button type="button" className="adm-primary-btn" onClick={() => setIsAddExpenseOpen(true)}>
                {t.addExpBtn}
              </button>
            </div>
            <div className="table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Expense ID</th>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Status & Approval Workflow</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((ex) => (
                    <tr key={ex.id}>
                      <td className="bold-orange">{ex.id}</td>
                      <td>{ex.date}</td>
                      <td><span className="type-badge">{ex.category}</span></td>
                      <td>{ex.description}</td>
                      <td><strong>${ex.amount.toFixed(2)}</strong></td>
                      <td>
                        {ex.status === 'PENDING' && (
                          <button type="button" className="confirm-sm-btn" onClick={() => handleUpdateExpenseStatus(ex.id, 'APPROVED')}>
                            Approve Expense
                          </button>
                        )}
                        {ex.status === 'APPROVED' && (
                          <button type="button" className="pay-sm-btn" onClick={() => handleUpdateExpenseStatus(ex.id, 'PAID')}>
                            Record Full Payment
                          </button>
                        )}
                        {ex.status === 'PAID' && (
                          <span className="status-ok"><CheckCircle size={14} /> Paid (Deducted in Profit)</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 6: FINANCIAL REPORTS (BR-041) ================= */}
        {activeTab === 'reports' && (
          <div className="adm-panel">
            <div className="panel-head">
              <h3>{t.repListTitle}</h3>
              <button type="button" className="adm-primary-btn" onClick={() => window.print()}>
                <Printer size={15} /> {t.printReportBtn}
              </button>
            </div>

            <div className="report-summary-cards">
              <div className="rep-box">
                <span>Sales Revenue</span>
                <h4>${totalSalesRevenue.toFixed(2)}</h4>
              </div>
              <div className="rep-box">
                <span>Cost of Goods Sold (COGS)</span>
                <h4>- ${totalCogs.toFixed(2)}</h4>
              </div>
              <div className="rep-box">
                <span>Gross Profit</span>
                <h4 className="bold-orange">${grossProfit.toFixed(2)}</h4>
              </div>
              <div className="rep-box">
                <span>Paid Expenses (BR-039)</span>
                <h4>- ${paidExpensesTotal.toFixed(2)}</h4>
              </div>
              <div className="rep-box highlight">
                <span>Operational Net Profit</span>
                <h4>${netProfit.toFixed(2)}</h4>
                <small>Outstanding Approved Exp: ${outstandingApprovedExpenses.toFixed(2)}</small>
              </div>
            </div>

            <h4 className="sub-table-title">Recent Completed Sales Transactions</h4>
            <div className="table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Invoice No.</th>
                    <th>Date</th>
                    <th>Cashier</th>
                    <th>Branch</th>
                    <th>Payment</th>
                    <th>Revenue</th>
                    <th>COGS</th>
                    <th>Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {salesHistory.map((s) => (
                    <tr key={s.id}>
                      <td className="bold-orange">{s.id}</td>
                      <td>{s.date}</td>
                      <td>{s.cashierName}</td>
                      <td>{s.branch}</td>
                      <td><span className="type-badge">{s.method}</span></td>
                      <td>${s.totalUsd.toFixed(2)}</td>
                      <td>${(s.cogs || 0).toFixed(2)}</td>
                      <td className="status-ok">${(s.totalUsd - (s.cogs || 0)).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 7: ONLINE ORDERS ================= */}
        {activeTab === 'orders' && (
          <div className="adm-panel">
            <div className="panel-head"><h3>{t.recentOrdersTitle}</h3></div>
            <div className="table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer Phone</th>
                    <th>Address / Pickup</th>
                    <th>Payment</th>
                    <th>Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {onlineOrders.length === 0 ? (
                    <tr><td colSpan="6" style={{ textAlign: 'center', opacity: 0.6 }}>No online orders yet.</td></tr>
                  ) : (
                    onlineOrders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="bold-orange">{ord.id}</td>
                        <td>{ord.phone}</td>
                        <td>{ord.address || 'Store Pickup'}</td>
                        <td>{ord.payment}</td>
                        <td>${ord.total.toFixed(2)}</td>
                        <td>
                          {ord.status === 'PENDING' ? (
                            <button type="button" className="confirm-sm-btn" onClick={() => handleConfirmOrder(ord.id)}>
                              {t.confirmOrder}
                            </button>
                          ) : ord.status === 'CANCELLED' ? (
                            <span className="stock-danger">{t.cancelledBadge}</span>
                          ) : (
                            <span className="status-ok"><CheckCircle size={14} /> {t.confirmedBadge}</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 8: CASHIERS & SALES ================= */}
        {activeTab === 'cashiers' && (
          <div className="adm-panel">
            <div className="panel-head">
              <h3>{t.cashierListTitle}</h3>
              <button type="button" className="adm-primary-btn" onClick={() => setIsAddCashierOpen(true)}>
                {t.addCashierBtn}
              </button>
            </div>
            <div className="table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Staff ID</th>
                    <th>Full Name</th>
                    <th>Login Username</th>
                    <th>Assigned Branch</th>
                    <th>Total Invoices</th>
                    <th>Total Sold (USD)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {cashierStats.map((c) => (
                    <tr key={c.id}>
                      <td className="bold-orange">{c.id}</td>
                      <td><strong>{c.name}</strong></td>
                      <td>{c.username}</td>
                      <td>{c.branch}</td>
                      <td>{c.invoiceCount}</td>
                      <td className="bold-orange">${c.totalSold.toFixed(2)}</td>
                      <td><span className={c.status === 'Active' ? 'status-ok' : 'stock-danger'}>{c.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ================= MODALS ================= */}
      {/* 1. Add Product Modal */}
      {isAddProductOpen && (
        <div className="adm-modal-overlay" onClick={() => setIsAddProductOpen(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add New Product & Image</h3>
            <form onSubmit={handleAddProduct} className="adm-form">
              <div className="img-upload-box">
                {newProd.image ? (
                  <img src={newProd.image} alt="Preview" className="upload-preview" />
                ) : (
                  <div className="upload-placeholder"><ImageIcon size={28} /><span>No image selected</span></div>
                )}
                <label className="upload-file-btn">
                  <Upload size={16} /> <span>Upload Product Photo</span>
                  <input type="file" accept="image/*" onChange={handleImageFileChange} hidden />
                </label>
              </div>
              <input type="url" placeholder="Or paste image URL (https://...)" value={newProd.image} onChange={(e) => setNewProd({ ...newProd, image: e.target.value })} />
              <input type="text" placeholder="Product Name" value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} required />
              <div className="form-row-2">
                <select value={newProd.category} onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}>
                  {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
                <input type="text" placeholder="Weight / Size (e.g. 330ml)" value={newProd.weight} onChange={(e) => setNewProd({ ...newProd, weight: e.target.value })} />
              </div>
              <div className="form-row-3">
                <input type="number" step="0.01" placeholder="Cost ($)" value={newProd.cost} onChange={(e) => setNewProd({ ...newProd, cost: e.target.value })} required />
                <input type="number" step="0.01" placeholder="Retail ($)" value={newProd.retail} onChange={(e) => setNewProd({ ...newProd, retail: e.target.value })} required />
                <input type="number" step="0.01" placeholder="Wholesale ($)" value={newProd.wholesale} onChange={(e) => setNewProd({ ...newProd, wholesale: e.target.value })} required />
              </div>
              <div className="form-row-2">
                <input type="number" placeholder="Initial Stock" value={newProd.stock} onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })} required />
                <input type="date" value={newProd.expiryDate} onChange={(e) => setNewProd({ ...newProd, expiryDate: e.target.value })} required />
              </div>
              <div className="modal-btns">
                <button type="button" className="btn-cancel" onClick={() => setIsAddProductOpen(false)}>Cancel</button>
                <button type="submit" className="adm-primary-btn">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Add Category Modal */}
      {isAddCategoryOpen && (
        <div className="adm-modal-overlay" onClick={() => setIsAddCategoryOpen(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Create New Category</h3>
            <form onSubmit={handleAddCategory} className="adm-form">
              <input type="text" placeholder="Category Name (e.g. Bakery & Dairy)" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} required />
              <input type="text" placeholder="Short Description" value={newCat.description} onChange={(e) => setNewCat({ ...newCat, description: e.target.value })} required />
              <div className="modal-btns">
                <button type="button" className="btn-cancel" onClick={() => setIsAddCategoryOpen(false)}>Cancel</button>
                <button type="submit" className="adm-primary-btn">Create Category</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Add Supplier Modal */}
      {isAddSupplierOpen && (
        <div className="adm-modal-overlay" onClick={() => setIsAddSupplierOpen(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add New Supplier</h3>
            <form onSubmit={handleAddSupplier} className="adm-form">
              <input type="text" placeholder="Supplier Company Name" value={newSup.name} onChange={(e) => setNewSup({ ...newSup, name: e.target.value })} required />
              <input type="text" placeholder="Contact Person Name" value={newSup.contact} onChange={(e) => setNewSup({ ...newSup, contact: e.target.value })} required />
              <input type="tel" placeholder="Phone Number" value={newSup.phone} onChange={(e) => setNewSup({ ...newSup, phone: e.target.value })} required />
              <input type="email" placeholder="Email Address" value={newSup.email} onChange={(e) => setNewSup({ ...newSup, email: e.target.value })} />
              <div className="modal-btns">
                <button type="button" className="btn-cancel" onClick={() => setIsAddSupplierOpen(false)}>Cancel</button>
                <button type="submit" className="adm-primary-btn">Save Supplier</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Receive Purchase Stock Modal */}
      {isPurchaseModalOpen && (
        <div className="adm-modal-overlay" onClick={() => setIsPurchaseModalOpen(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Receive Stock from Supplier (BR-006)</h3>
            <form onSubmit={handleReceivePurchase} className="adm-form">
              <select value={purchaseEntry.supplierId} onChange={(e) => setPurchaseEntry({ ...purchaseEntry, supplierId: e.target.value })}>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select value={purchaseEntry.productId} onChange={(e) => setPurchaseEntry({ ...purchaseEntry, productId: e.target.value })}>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name} (Current: {p.stock})</option>)}
              </select>
              <div className="form-row-2">
                <input type="number" placeholder="Quantity Received" value={purchaseEntry.qty} onChange={(e) => setPurchaseEntry({ ...purchaseEntry, qty: e.target.value })} required />
                <input type="number" step="0.01" placeholder="Unit Cost ($)" value={purchaseEntry.unitCost} onChange={(e) => setPurchaseEntry({ ...purchaseEntry, unitCost: e.target.value })} required />
              </div>
              <div className="modal-btns">
                <button type="button" className="btn-cancel" onClick={() => setIsPurchaseModalOpen(false)}>Cancel</button>
                <button type="submit" className="adm-primary-btn">Add to Inventory</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Add Expense Modal */}
      {isAddExpenseOpen && (
        <div className="adm-modal-overlay" onClick={() => setIsAddExpenseOpen(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Submit Store Expense (BR-027)</h3>
            <form onSubmit={handleAddExpense} className="adm-form">
              <select value={newExp.category} onChange={(e) => setNewExp({ ...newExp, category: e.target.value })}>
                <option value="Utilities">Utilities (Electricity / Water)</option>
                <option value="Rent">Shop Rent</option>
                <option value="Payroll">Staff Salary</option>
                <option value="Supplies">Packaging & Supplies</option>
                <option value="Transport">Delivery & Transport</option>
              </select>
              <input type="text" placeholder="Description (e.g. Monthly Electricity)" value={newExp.description} onChange={(e) => setNewExp({ ...newExp, description: e.target.value })} required />
              <input type="number" step="0.01" placeholder="Amount (USD)" value={newExp.amount} onChange={(e) => setNewExp({ ...newExp, amount: e.target.value })} required />
              <div className="modal-btns">
                <button type="button" className="btn-cancel" onClick={() => setIsAddExpenseOpen(false)}>Cancel</button>
                <button type="submit" className="adm-primary-btn">Submit Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Add Cashier Modal */}
      {isAddCashierOpen && (
        <div className="adm-modal-overlay" onClick={() => setIsAddCashierOpen(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Create New Cashier Account</h3>
            <form onSubmit={handleAddCashier} className="adm-form">
              <input type="text" placeholder="Cashier Full Name" value={newCashier.name} onChange={(e) => setNewCashier({ ...newCashier, name: e.target.value })} required />
              <input type="text" placeholder="Login Username" value={newCashier.username} onChange={(e) => setNewCashier({ ...newCashier, username: e.target.value })} required />
              <select value={newCashier.branch} onChange={(e) => setNewCashier({ ...newCashier, branch: e.target.value })}>
                <option value="Phnom Penh (HQ)">Phnom Penh (HQ)</option>
                <option value="Toul Kork Branch">Toul Kork Branch</option>
                <option value="BKK1 Branch">BKK1 Branch</option>
              </select>
              <div className="modal-btns">
                <button type="button" className="btn-cancel" onClick={() => setIsAddCashierOpen(false)}>Cancel</button>
                <button type="submit" className="adm-primary-btn">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;