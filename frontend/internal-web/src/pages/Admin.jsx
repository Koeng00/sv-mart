import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Layers, Users, ShoppingBag,
  TrendingUp, AlertTriangle, Plus, Search, Trash2,
  CheckCircle, LogOut, Store, DollarSign, ExternalLink
} from 'lucide-react';
import './Admin.css';
import khFlag from '../assets/kh-flag.png';
import enFlag from '../assets/en-flag.png';

function Admin() {
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [language, setLanguage] = useState('en');
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'products' | 'orders' | 'cashiers'
  const [searchQuery, setSearchQuery] = useState('');

  // Modal បន្ថែមទំនិញថ្មី
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [newProd, setNewProd] = useState({
    name: '', category: 'Beverages', sku: '', cost: '', retail: '', wholesale: '', stock: '', icon: '📦'
  });

  // Modal បន្ថែមគណនី Cashier ថ្មី
  const [isAddCashierOpen, setIsAddCashierOpen] = useState(false);
  const [newCashier, setNewCashier] = useState({
    name: '', username: '', branch: 'Phnom Penh (HQ)', status: 'Active'
  });

  const translations = {
    en: {
      roleLabel: "Central Administrator",
      menuOverview: "Dashboard Overview",
      menuProducts: "Products & Stock",
      menuOrders: "Online Orders",
      menuCashiers: "Cashier Accounts",
      quickLinks: "Switch Terminal",
      openPos: "Open Cashier POS",
      openStore: "View Customer Store",
      logout: "Sign Out",
      welcome: "Good day, Admin!",
      welcomeSub: "Manage products, stock, cashiers, and customer orders in one place.",
      statSales: "Today's Revenue",
      statOrders: "Pending Online Orders",
      statProducts: "Total Active Products",
      statLowStock: "Low Stock Alerts",
      recentOrdersTitle: "Recent Customer Online Orders",
      confirmOrder: "Confirm & Reserve",
      confirmedBadge: "Confirmed",
      productListTitle: "Product Catalog & Inventory",
      addProductBtn: "+ Add New Product",
      searchPlaceholder: "Search product name or SKU...",
      thProduct: "Product",
      thCategory: "Category",
      thCost: "Cost",
      thRetail: "Retail Price",
      thWholesale: "Wholesale",
      thStock: "Stock",
      thAction: "Action",
      cashierListTitle: "Cashier & Staff Management",
      addCashierBtn: "+ Create Cashier Account",
      modalProdTitle: "Add New Product to Catalog",
      saveProdBtn: "Save Product",
      modalCashierTitle: "Create New Cashier Account",
      saveCashierBtn: "Create Account"
    },
    kh: {
      roleLabel: "អ្នកគ្រប់គ្រងប្រព័ន្ធ (Admin)",
      menuOverview: "ផ្ទាំងទិន្នន័យសង្ខេប",
      menuProducts: "គ្រប់គ្រងទំនិញ និងស្តុក",
      menuOrders: "ការកុម្មង់ពីអតិថិជន",
      menuCashiers: "គ្រប់គ្រងគណនី Cashier",
      quickLinks: "ប្តូរទៅផ្ទាំងផ្សេងទៀត",
      openPos: "បើកផ្ទាំងលក់ Cashier POS",
      openStore: "មើលហាងអនឡាញ Customer",
      logout: "ចាកចេញពីប្រព័ន្ធ",
      welcome: "សួស្តី Admin!",
      welcomeSub: "គ្រប់គ្រងបញ្ជីទំនិញ ស្តុក គណនី Cashier និងការកុម្មង់របស់អតិថិជននៅកន្លែងតែមួយ។",
      statSales: "ចំណូលលក់ថ្ងៃនេះ",
      statOrders: "ការកុម្មង់អនឡាញរង់ចាំ",
      statProducts: "ទំនិញសរុបក្នុងប្រព័ន្ធ",
      statLowStock: "ទំនិញជិតអស់ស្តុក",
      recentOrdersTitle: "ការកុម្មង់អនឡាញថ្មីៗពីអតិថិជន",
      confirmOrder: "បញ្ជាក់ការកុម្មង់",
      confirmedBadge: "បានបញ្ជាក់រួច",
      productListTitle: "បញ្ជីទំនិញ និងតម្លៃ (Cost / Retail / Wholesale)",
      addProductBtn: "+ បន្ថែមទំនិញថ្មី",
      searchPlaceholder: "ស្វែងរកឈ្មោះទំនិញ ឬលេខកូដ SKU...",
      thProduct: "ឈ្មោះទំនិញ",
      thCategory: "ប្រភេទ",
      thCost: "តម្លៃដើម",
      thRetail: "តម្លៃលក់រាយ",
      thWholesale: "តម្លៃបោះដុំ",
      thStock: "ចំនួនស្តុក",
      thAction: "សកម្មភាព",
      cashierListTitle: "បញ្ជីគណនីបុគ្គលិក Cashier",
      addCashierBtn: "+ បង្កើតគណនី Cashier ថ្មី",
      modalProdTitle: "បន្ថែមទំនិញថ្មីចូលក្នុងស្តុក",
      saveProdBtn: "រក្សាទុកទំនិញ",
      modalCashierTitle: "បង្កើតគណនី Cashier ថ្មី",
      saveCashierBtn: "បង្កើតគណនី"
    }
  };

  const t = translations[language];

  // ទិន្នន័យទំនិញ (ដែលនឹងភ្ជាប់ទៅ Cashier និង Customer)
  const [products, setProducts] = useState([
    { id: 'SV001', name: 'Coca-Cola 330ml', category: 'Beverages', sku: '8850029101', cost: 0.45, retail: 0.75, wholesale: 0.65, stock: 120, icon: '🥤' },
    { id: 'SV002', name: "Lay's Classic Chips", category: 'Snacks', sku: '8850029102', cost: 0.80, retail: 1.25, wholesale: 1.10, stock: 8, icon: '🥔' },
    { id: 'SV003', name: 'MAMA Instant Noodles', category: 'Instant Food', sku: '8850029103', cost: 0.50, retail: 0.85, wholesale: 0.75, stock: 65, icon: '🍜' },
    { id: 'SV004', name: 'Fresh Milk 1L', category: 'Fresh & Frozen', sku: '8850029104', cost: 1.20, retail: 1.80, wholesale: 1.60, stock: 5, icon: '🥛' },
    { id: 'SV005', name: 'Nescafe 3in1 Pack', category: 'Beverages', sku: '8850029105', cost: 2.30, retail: 3.20, wholesale: 2.95, stock: 32, icon: '☕' },
  ]);

  // ទិន្នន័យការកុម្មង់អនឡាញពី Customer
  const [onlineOrders, setOnlineOrders] = useState([
    { id: '#SV-4821', phone: '012 345 678', type: 'DELIVERY', total: 6.25, status: 'PENDING', items: '3 items' },
    { id: '#SV-4820', phone: '098 765 432', type: 'PICKUP', total: 3.50, status: 'CONFIRMED', items: '2 items' },
    { id: '#SV-4819', phone: '077 112 233', type: 'DELIVERY', total: 12.80, status: 'PENDING', items: '5 items' },
  ]);

  // ទិន្នន័យបុគ្គលិក Cashier
  const [cashiers, setCashiers] = useState([
    { id: 'CSH-01', name: 'Sokha Lim', username: 'sokha.pos', branch: 'Phnom Penh (HQ)', status: 'Active' },
    { id: 'CSH-02', name: 'Chenda Chea', username: 'chenda.pos', branch: 'Toul Kork Branch', status: 'Active' },
    { id: 'CSH-03', name: 'Dara Kim', username: 'dara.pos', branch: 'BKK1 Branch', status: 'Inactive' },
  ]);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', isDarkMode);
  }, [isDarkMode]);

  const handleAddProduct = (e) => {
    e.preventDefault();
    const created = {
      id: `SV00${products.length + 1}`,
      name: newProd.name,
      category: newProd.category,
      sku: newProd.sku || `885002910${products.length + 1}`,
      cost: parseFloat(newProd.cost) || 0,
      retail: parseFloat(newProd.retail) || 0,
      wholesale: parseFloat(newProd.wholesale) || 0,
      stock: parseInt(newProd.stock, 10) || 0,
      icon: newProd.icon || '📦'
    };
    setProducts([created, ...products]);
    setNewProd({ name: '', category: 'Beverages', sku: '', cost: '', retail: '', wholesale: '', stock: '', icon: '📦' });
    setIsAddProductOpen(false);
  };

  const handleDeleteProduct = (id) => {
    setProducts(products.filter((p) => p.id !== id));
  };

  const handleConfirmOrder = (orderId) => {
    setOnlineOrders(onlineOrders.map((o) => (o.id === orderId ? { ...o, status: 'CONFIRMED' } : o)));
  };

  const handleAddCashier = (e) => {
    e.preventDefault();
    const created = {
      id: `CSH-0${cashiers.length + 1}`,
      ...newCashier
    };
    setCashiers([...cashiers, created]);
    setNewCashier({ name: '', username: '', branch: 'Phnom Penh (HQ)', status: 'Active' });
    setIsAddCashierOpen(false);
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.includes(searchQuery)
  );

  const lowStockCount = products.filter((p) => p.stock <= 10).length;
  const pendingOrdersCount = onlineOrders.filter((o) => o.status === 'PENDING').length;

  return (
    <div className={`adm-shell ${isDarkMode ? 'dark' : 'light'}`} data-lang={language}>
      {/* Sidebar ខាងឆ្វេង */}
      <aside className="adm-sidebar">
        <div className="adm-brand">
          <div className="adm-logo-box"><Store size={20} /></div>
          <div>
            <h1>SV <span>MART</span></h1>
            <small>{t.roleLabel}</small>
          </div>
        </div>

        <nav className="adm-nav">
          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>{t.menuOverview}</span>
          </button>

          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <Package size={18} />
            <span>{t.menuProducts}</span>
          </button>

          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingBag size={18} />
            <span>{t.menuOrders}</span>
            {pendingOrdersCount > 0 && <span className="nav-pill-count">{pendingOrdersCount}</span>}
          </button>

          <button
            type="button"
            className={`adm-nav-btn ${activeTab === 'cashiers' ? 'active' : ''}`}
            onClick={() => setActiveTab('cashiers')}
          >
            <Users size={18} />
            <span>{t.menuCashiers}</span>
          </button>
        </nav>

        {/* តំណភ្ជាប់រហ័សទៅកាន់ Cashier POS និង Customer Web */}
        <div className="adm-quick-box">
          <div className="quick-label">{t.quickLinks}</div>
          <button type="button" className="quick-link-btn" onClick={() => navigate('/pos')}>
            <ExternalLink size={15} />
            <span>{t.openPos}</span>
          </button>
          <button type="button" className="quick-link-btn" onClick={() => navigate('/customer')}>
            <ExternalLink size={15} />
            <span>{t.openStore}</span>
          </button>
        </div>

        <button type="button" className="adm-logout-btn" onClick={() => navigate('/')}>
          <LogOut size={18} />
          <span>{t.logout}</span>
        </button>
      </aside>

      {/* ផ្ទាំងការងារកណ្តាល */}
      <div className="adm-main">
        {/* Top Bar */}
        <header className="adm-topbar">
          <div>
            <h2>{t.welcome}</h2>
            <p>{t.welcomeSub}</p>
          </div>

          <div className="adm-controls">
            <button
              type="button"
              className="adm-pill"
              onClick={() => setLanguage(language === 'en' ? 'kh' : 'en')}
            >
              <img src={language === 'en' ? khFlag : enFlag} alt="Flag" className="adm-flag" />
              <span>{language === 'en' ? 'ភាសាខ្មែរ' : 'English'}</span>
            </button>

            <button
              type="button"
              className="adm-circle"
              onClick={() => setIsDarkMode(!isDarkMode)}
              title="Toggle Theme"
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </header>

        {/* ផ្ទាំង KPI Cards ទាំង ៤ */}
        <section className="adm-stats">
          <div className="stat-card">
            <div className="stat-icon orange"><DollarSign size={22} /></div>
            <div>
              <span>{t.statSales}</span>
              <h3>$1,250.00</h3>
              <small>≈ 5,125,000 ៛</small>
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
            <div className="stat-icon green"><Layers size={22} /></div>
            <div>
              <span>{t.statProducts}</span>
              <h3>{products.length}</h3>
              <small>Active SKUs</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red"><AlertTriangle size={22} /></div>
            <div>
              <span>{t.statLowStock}</span>
              <h3>{lowStockCount}</h3>
              <small>Stock ≤ 10 units</small>
            </div>
          </div>
        </section>

        {/* ================= TAB 1: DASHBOARD OVERVIEW ================= */}
        {activeTab === 'dashboard' && (
          <div className="adm-two-col">
            {/* តារាងការកុម្មង់អនឡាញថ្មីៗ */}
            <div className="adm-panel">
              <div className="panel-head">
                <h3>{t.recentOrdersTitle}</h3>
              </div>
              <div className="table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Phone</th>
                      <th>Type</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {onlineOrders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="bold-orange">{ord.id}</td>
                        <td>{ord.phone}</td>
                        <td><span className="type-badge">{ord.type}</span></td>
                        <td>${ord.total.toFixed(2)}</td>
                        <td>
                          {ord.status === 'PENDING' ? (
                            <button
                              type="button"
                              className="confirm-sm-btn"
                              onClick={() => handleConfirmOrder(ord.id)}
                            >
                              {t.confirmOrder}
                            </button>
                          ) : (
                            <span className="status-ok"><CheckCircle size={14} /> {t.confirmedBadge}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ទំនិញជិតអស់ស្តុក (Low Stock Alert) */}
            <div className="adm-panel">
              <div className="panel-head">
                <h3>{t.statLowStock}</h3>
              </div>
              <div className="low-stock-list">
                {products.filter((p) => p.stock <= 10).map((item) => (
                  <div className="low-stock-row" key={item.id}>
                    <span className="item-emoji">{item.icon}</span>
                    <div className="item-meta">
                      <strong>{item.name}</strong>
                      <small>SKU: {item.sku}</small>
                    </div>
                    <span className="stock-danger">{item.stock} left</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: PRODUCTS & INVENTORY ================= */}
        {activeTab === 'products' && (
          <div className="adm-panel">
            <div className="panel-head">
              <h3>{t.productListTitle}</h3>
              <div className="panel-actions">
                <div className="adm-search">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder={t.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="adm-primary-btn"
                  onClick={() => setIsAddProductOpen(true)}
                >
                  {t.addProductBtn}
                </button>
              </div>
            </div>

            <div className="table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>{t.thProduct}</th>
                    <th>{t.thCategory}</th>
                    <th>{t.thCost}</th>
                    <th>{t.thRetail}</th>
                    <th>{t.thWholesale}</th>
                    <th>{t.thStock}</th>
                    <th>{t.thAction}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="prod-cell">
                          <span>{p.icon}</span>
                          <div>
                            <strong>{p.name}</strong>
                            <small>{p.sku}</small>
                          </div>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td>${p.cost.toFixed(2)}</td>
                      <td className="bold-orange">${p.retail.toFixed(2)}</td>
                      <td>${p.wholesale.toFixed(2)}</td>
                      <td>
                        <span className={p.stock <= 10 ? 'stock-danger' : 'stock-normal'}>
                          {p.stock}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="del-icon-btn"
                          onClick={() => handleDeleteProduct(p.id)}
                          title="Deactivate / Remove"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 3: ONLINE ORDERS ================= */}
        {activeTab === 'orders' && (
          <div className="adm-panel">
            <div className="panel-head">
              <h3>{t.recentOrdersTitle}</h3>
            </div>
            <div className="table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Order Number</th>
                    <th>Customer Phone</th>
                    <th>Items</th>
                    <th>Fulfillment</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {onlineOrders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="bold-orange">{ord.id}</td>
                      <td>{ord.phone}</td>
                      <td>{ord.items}</td>
                      <td><span className="type-badge">{ord.type}</span></td>
                      <td>${ord.total.toFixed(2)}</td>
                      <td>
                        {ord.status === 'PENDING' ? (
                          <button
                            type="button"
                            className="confirm-sm-btn"
                            onClick={() => handleConfirmOrder(ord.id)}
                          >
                            {t.confirmOrder}
                          </button>
                        ) : (
                          <span className="status-ok"><CheckCircle size={14} /> {t.confirmedBadge}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 4: CASHIER ACCOUNTS ================= */}
        {activeTab === 'cashiers' && (
          <div className="adm-panel">
            <div className="panel-head">
              <h3>{t.cashierListTitle}</h3>
              <button
                type="button"
                className="adm-primary-btn"
                onClick={() => setIsAddCashierOpen(true)}
              >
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
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {cashiers.map((c) => (
                    <tr key={c.id}>
                      <td className="bold-orange">{c.id}</td>
                      <td><strong>{c.name}</strong></td>
                      <td>{c.username}</td>
                      <td>{c.branch}</td>
                      <td>
                        <span className={c.status === 'Active' ? 'status-ok' : 'stock-danger'}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal បន្ថែមទំនិញថ្មី */}
      {isAddProductOpen && (
        <div className="adm-modal-overlay" onClick={() => setIsAddProductOpen(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{t.modalProdTitle}</h3>
            <form onSubmit={handleAddProduct} className="adm-form">
              <input
                type="text"
                placeholder="Product Name (e.g. Sprite 330ml)"
                value={newProd.name}
                onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                required
              />
              <div className="form-row-2">
                <select
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                >
                  <option value="Beverages">Beverages</option>
                  <option value="Snacks">Snacks</option>
                  <option value="Instant Food">Instant Food</option>
                  <option value="Fresh & Frozen">Fresh & Frozen</option>
                </select>
                <input
                  type="text"
                  placeholder="Barcode / SKU"
                  value={newProd.sku}
                  onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
                />
              </div>
              <div className="form-row-3">
                <input
                  type="number"
                  step="0.01"
                  placeholder="Cost ($)"
                  value={newProd.cost}
                  onChange={(e) => setNewProd({ ...newProd, cost: e.target.value })}
                  required
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Retail ($)"
                  value={newProd.retail}
                  onChange={(e) => setNewProd({ ...newProd, retail: e.target.value })}
                  required
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Wholesale ($)"
                  value={newProd.wholesale}
                  onChange={(e) => setNewProd({ ...newProd, wholesale: e.target.value })}
                  required
                />
              </div>
              <div className="form-row-2">
                <input
                  type="number"
                  placeholder="Initial Stock Qty"
                  value={newProd.stock}
                  onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Emoji Icon (e.g. 🥤)"
                  value={newProd.icon}
                  onChange={(e) => setNewProd({ ...newProd, icon: e.target.value })}
                />
              </div>
              <div className="modal-btns">
                <button type="button" className="btn-cancel" onClick={() => setIsAddProductOpen(false)}>Cancel</button>
                <button type="submit" className="adm-primary-btn">{t.saveProdBtn}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal បង្កើតគណនី Cashier */}
      {isAddCashierOpen && (
        <div className="adm-modal-overlay" onClick={() => setIsAddCashierOpen(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{t.modalCashierTitle}</h3>
            <form onSubmit={handleAddCashier} className="adm-form">
              <input
                type="text"
                placeholder="Cashier Full Name"
                value={newCashier.name}
                onChange={(e) => setNewCashier({ ...newCashier, name: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Login Username (e.g. sreyneang.pos)"
                value={newCashier.username}
                onChange={(e) => setNewCashier({ ...newCashier, username: e.target.value })}
                required
              />
              <select
                value={newCashier.branch}
                onChange={(e) => setNewCashier({ ...newCashier, branch: e.target.value })}
              >
                <option value="Phnom Penh (HQ)">Phnom Penh (HQ)</option>
                <option value="Toul Kork Branch">Toul Kork Branch</option>
                <option value="BKK1 Branch">BKK1 Branch</option>
              </select>
              <div className="modal-btns">
                <button type="button" className="btn-cancel" onClick={() => setIsAddCashierOpen(false)}>Cancel</button>
                <button type="submit" className="adm-primary-btn">{t.saveCashierBtn}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;