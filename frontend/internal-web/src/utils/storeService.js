const PRODUCTS_KEY = 'sv_mart_products_v2';
const CATEGORIES_KEY = 'sv_mart_categories_v2';
const SUPPLIERS_KEY = 'sv_mart_suppliers_v2';
const EXPENSES_KEY = 'sv_mart_expenses_v2';
const SALES_KEY = 'sv_mart_sales_v2';
const ORDERS_KEY = 'sv_mart_orders_v2';

const DEFAULT_CATEGORIES = [
  { id: 'CAT-01', name: 'Beverages', description: 'Soft drinks, water, coffee, juices', isActive: true },
  { id: 'CAT-02', name: 'Snacks', description: 'Chips, biscuits, nuts, chocolates', isActive: true },
  { id: 'CAT-03', name: 'Instant Food', description: 'Cup noodles, canned food, ready meals', isActive: true },
  { id: 'CAT-04', name: 'Fresh & Frozen', description: 'Fruits, vegetables, milk, frozen meat', isActive: true },
  { id: 'CAT-05', name: 'Personal Care', description: 'Shampoo, soap, toothpaste, skincare', isActive: true },
  { id: 'CAT-06', name: 'Household', description: 'Cleaning supplies, tissue, kitchenware', isActive: true }
];

const DEFAULT_PRODUCTS = [
  {
    id: 'SV001',
    name: 'Coca-Cola 330ml Can',
    category: 'Beverages',
    sku: '8850029103893',
    weight: '330ml',
    cost: 0.45,
    retail: 0.75,
    wholesale: 0.65,
    wholesaleMinQty: 6,
    stock: 120,
    soldCount: 84,
    expiryDate: '2027-05-15',
    isPromo: false,
    isActive: true,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'SV002',
    name: "Lay's Classic Potato Chips",
    category: 'Snacks',
    sku: '8850029103894',
    weight: '50g',
    cost: 0.80,
    retail: 1.25,
    wholesale: 1.05,
    wholesaleMinQty: 5,
    stock: 45,
    soldCount: 62,
    expiryDate: '2026-12-28', // Expiring soon!
    oldPrice: 1.50,
    isPromo: true,
    isActive: true,
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'SV003',
    name: 'Nescafe 3in1 Rich Aroma',
    category: 'Beverages',
    sku: '8850029103895',
    weight: '20 x 17g',
    cost: 2.30,
    retail: 3.20,
    wholesale: 2.90,
    wholesaleMinQty: 3,
    stock: 30,
    soldCount: 49,
    expiryDate: '2027-08-10',
    oldPrice: 3.80,
    isPromo: true,
    isActive: true,
    image: 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'SV004',
    name: 'Fresh Organic Milk 1L',
    category: 'Fresh & Frozen',
    sku: '8850029103896',
    weight: '1000ml',
    cost: 1.20,
    retail: 1.85,
    wholesale: 1.65,
    wholesaleMinQty: 4,
    stock: 7,
    soldCount: 73,
    expiryDate: '2026-12-19', // Expiring soon!
    isPromo: false,
    isActive: true,
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'SV005',
    name: 'Spicy Instant Ramen Cup',
    category: 'Instant Food',
    sku: '8850029103897',
    weight: '65g',
    cost: 0.50,
    retail: 0.90,
    wholesale: 0.78,
    wholesaleMinQty: 6,
    stock: 85,
    soldCount: 95,
    expiryDate: '2027-03-20',
    isPromo: false,
    isActive: true,
    image: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=500&q=80'
  }
];

const DEFAULT_SUPPLIERS = [
  { id: 'SUP-01', name: 'Mekong Distributors Co.', contact: 'Voleak C.', phone: '+855 12 123 456', email: 'voleak@mekong.com', totalSupplied: 12500.00, status: 'Active' },
  { id: 'SUP-02', name: 'Smart Foods Cambodia', contact: 'Alice S.', phone: '+855 11 987 654', email: 'alice@smartfoods.com', totalSupplied: 9800.00, status: 'Active' },
  { id: 'SUP-03', name: 'Phnom Penh Fresh Farm', contact: 'Vannak S.', phone: '+855 99 765 432', email: 'vannak@ppfarm.com', totalSupplied: 4300.00, status: 'Active' }
];

const DEFAULT_EXPENSES = [
  { id: 'EXP-101', date: '2026-12-10', category: 'Utilities', description: 'Electricity & Water Bill', amount: 185.00, status: 'PAID' },
  { id: 'EXP-102', date: '2026-12-11', category: 'Supplies', description: 'Thermal Receipt Paper & Bags', amount: 45.00, status: 'APPROVED' },
  { id: 'EXP-103', date: '2026-12-12', category: 'Transport', description: 'In-house Delivery Fuel', amount: 25.00, status: 'PENDING' }
];

const DEFAULT_SALES = [
  { id: 'INV-10001', cashierUsername: 'cashier', cashierName: 'Sokha Lim', branch: 'Phnom Penh (HQ)', totalUsd: 145.50, cogs: 92.00, method: 'CASH', date: '2026-12-12' },
  { id: 'INV-10002', cashierUsername: 'cashier', cashierName: 'Sokha Lim', branch: 'Phnom Penh (HQ)', totalUsd: 88.25, cogs: 54.00, method: 'ABA / KHQR', date: '2026-12-12' },
  { id: 'INV-10003', cashierUsername: 'chenda.pos', cashierName: 'Chenda Chea', branch: 'Toul Kork Branch', totalUsd: 210.00, cogs: 135.00, method: 'CASH', date: '2026-12-12' }
];

function loadOrInit(key, fallback) {
  const saved = localStorage.getItem(key);
  if (!saved) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  try {
    return JSON.parse(saved);
  } catch {
    return fallback;
  }
}

function saveAndNotify(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
  window.dispatchEvent(new Event('sv_mart_data_updated'));
}

export const getProducts = () => loadOrInit(PRODUCTS_KEY, DEFAULT_PRODUCTS);
export const saveProducts = (data) => saveAndNotify(PRODUCTS_KEY, data);

export const getCategories = () => loadOrInit(CATEGORIES_KEY, DEFAULT_CATEGORIES);
export const saveCategories = (data) => saveAndNotify(CATEGORIES_KEY, data);

export const getSuppliers = () => loadOrInit(SUPPLIERS_KEY, DEFAULT_SUPPLIERS);
export const saveSuppliers = (data) => saveAndNotify(SUPPLIERS_KEY, data);

export const getExpenses = () => loadOrInit(EXPENSES_KEY, DEFAULT_EXPENSES);
export const saveExpenses = (data) => saveAndNotify(EXPENSES_KEY, data);

export const getSalesHistory = () => loadOrInit(SALES_KEY, DEFAULT_SALES);
export const saveSalesHistory = (data) => saveAndNotify(SALES_KEY, data);

export const getOrders = () => loadOrInit(ORDERS_KEY, []);
export const saveOrders = (data) => saveAndNotify(ORDERS_KEY, data);

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
}