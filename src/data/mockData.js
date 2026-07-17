// ============================================
// BUSINESS TYPE WISE MOCK DATA
// ============================================

const supermarketData = {
  stats: {
    totalProducts: 8, lowStockItems: 3,
    todaySales: 12450, pendingOrders: 2,
    monthlyRevenue: 284500, forecastAccuracy: 91.5
  },
  products: [
    { id: 1, name: 'Rice 1kg', category: 'Groceries', price: 55, stock: 150, minStock: 50, status: 'OK', supplier: 'Sri Murugan Traders' },
    { id: 2, name: 'Toor Dal 1kg', category: 'Groceries', price: 120, stock: 45, minStock: 30, status: 'OK', supplier: 'Sri Murugan Traders' },
    { id: 3, name: 'Sunflower Oil 1L', category: 'Groceries', price: 145, stock: 12, minStock: 20, status: 'LOW', supplier: 'Lakshmi Wholesale' },
    { id: 4, name: 'Coca Cola 2L', category: 'Beverages', price: 95, stock: 8, minStock: 15, status: 'LOW', supplier: 'Lakshmi Wholesale' },
    { id: 5, name: 'Lays Chips', category: 'Snacks', price: 20, stock: 200, minStock: 40, status: 'OK', supplier: 'Raja Distributors' },
    { id: 6, name: 'Dove Soap', category: 'Personal Care', price: 45, stock: 60, minStock: 25, status: 'OK', supplier: 'Raja Distributors' },
    { id: 7, name: 'Milk 500ml', category: 'Dairy', price: 28, stock: 25, minStock: 30, status: 'LOW', supplier: 'Sri Murugan Traders' },
    { id: 8, name: 'Amul Butter', category: 'Dairy', price: 55, stock: 35, minStock: 20, status: 'OK', supplier: 'Lakshmi Wholesale' },
  ],
  salesData: [
    { month: 'Jan', rice: 420, dal: 220, milk: 780 },
    { month: 'Feb', rice: 380, dal: 240, milk: 820 },
    { month: 'Mar', rice: 505, dal: 250, milk: 825 },
    { month: 'Apr', rice: 550, dal: 310, milk: 910 },
    { month: 'May', rice: 650, dal: 358, milk: 1010 },
    { month: 'Jun', rice: 580, dal: 320, milk: 950 },
  ],
  forecastData: [
    { month: 'Mar', predicted: 490, actual: 505 },
    { month: 'Apr', predicted: 520, actual: 550 },
    { month: 'May', predicted: 580, actual: 650 },
    { month: 'Jun', predicted: 620, actual: null },
    { month: 'Jul', predicted: 640, actual: null },
  ],
  alerts: [
    { id: 1, product: 'Sunflower Oil 1L', type: 'LOW_STOCK', stock: 12, min: 20, message: 'Only 12 units left! Reorder Now!', time: '2 hours ago', resolved: false },
    { id: 2, product: 'Coca Cola 2L', type: 'LOW_STOCK', stock: 8, min: 15, message: 'Only 8 units left! Critical!', time: '3 hours ago', resolved: false },
    { id: 3, product: 'Milk 500ml', type: 'LOW_STOCK', stock: 25, min: 30, message: 'Stock below minimum level!', time: '5 hours ago', resolved: false },
  ],
  orders: [
    { id: 1, product: 'Sunflower Oil 1L', supplier: 'Lakshmi Wholesale', quantity: 80, cost: 10400, orderDate: '2025-06-01', expectedDate: '2025-06-05', status: 'PENDING' },
    { id: 2, product: 'Coca Cola 2L', supplier: 'Lakshmi Wholesale', quantity: 60, cost: 5100, orderDate: '2025-06-01', expectedDate: '2025-06-04', status: 'PENDING' },
    { id: 3, product: 'Milk 500ml', supplier: 'Sri Murugan Traders', quantity: 120, cost: 3000, orderDate: '2025-06-01', expectedDate: '2025-06-03', status: 'DELIVERED' },
  ]
};

// ============================================
const pharmacyData = {
  stats: {
    totalProducts: 8, lowStockItems: 3,
    todaySales: 18900, pendingOrders: 4,
    monthlyRevenue: 412000, forecastAccuracy: 88.2
  },
  products: [
    { id: 1, name: 'Paracetamol 500mg', category: 'Tablets', price: 12, stock: 500, minStock: 100, status: 'OK', supplier: 'MedPlus Pharma' },
    { id: 2, name: 'Azithromycin 250mg', category: 'Antibiotics', price: 85, stock: 40, minStock: 50, status: 'LOW', supplier: 'Apollo Pharma' },
    { id: 3, name: 'ORS Sachet', category: 'OTC', price: 10, stock: 300, minStock: 80, status: 'OK', supplier: 'MedPlus Pharma' },
    { id: 4, name: 'Betadine 100ml', category: 'Antiseptic', price: 95, stock: 15, minStock: 25, status: 'LOW', supplier: 'Apollo Pharma' },
    { id: 5, name: 'Dolo 650mg', category: 'Tablets', price: 30, stock: 800, minStock: 200, status: 'OK', supplier: 'MedPlus Pharma' },
    { id: 6, name: 'Cough Syrup 100ml', category: 'Syrup', price: 65, stock: 20, minStock: 30, status: 'LOW', supplier: 'LifeCare Distributors' },
    { id: 7, name: 'Vitamin C 500mg', category: 'Supplements', price: 180, stock: 90, minStock: 40, status: 'OK', supplier: 'LifeCare Distributors' },
    { id: 8, name: 'BP Monitor', category: 'Devices', price: 1200, stock: 8, minStock: 5, status: 'OK', supplier: 'Omron Healthcare' },
  ],
  salesData: [
    { month: 'Jan', tablets: 1200, syrup: 450, supplements: 300 },
    { month: 'Feb', tablets: 1400, syrup: 500, supplements: 320 },
    { month: 'Mar', tablets: 1100, syrup: 600, supplements: 410 },
    { month: 'Apr', tablets: 1600, syrup: 420, supplements: 380 },
    { month: 'May', tablets: 1800, syrup: 380, supplements: 450 },
    { month: 'Jun', tablets: 1500, syrup: 410, supplements: 500 },
  ],
  forecastData: [
    { month: 'Mar', predicted: 1050, actual: 1100 },
    { month: 'Apr', predicted: 1550, actual: 1600 },
    { month: 'May', predicted: 1700, actual: 1800 },
    { month: 'Jun', predicted: 1600, actual: null },
    { month: 'Jul', predicted: 1750, actual: null },
  ],
  alerts: [
    { id: 1, product: 'Azithromycin 250mg', type: 'LOW_STOCK', stock: 40, min: 50, message: 'Antibiotic stock running low!', time: '1 hour ago', resolved: false },
    { id: 2, product: 'Betadine 100ml', type: 'LOW_STOCK', stock: 15, min: 25, message: 'Only 15 bottles left!', time: '4 hours ago', resolved: false },
    { id: 3, product: 'Cough Syrup 100ml', type: 'LOW_STOCK', stock: 20, min: 30, message: 'Stock below minimum!', time: '6 hours ago', resolved: false },
  ],
  orders: [
    { id: 1, product: 'Azithromycin 250mg', supplier: 'Apollo Pharma', quantity: 200, cost: 17000, orderDate: '2025-06-01', expectedDate: '2025-06-03', status: 'PENDING' },
    { id: 2, product: 'Betadine 100ml', supplier: 'Apollo Pharma', quantity: 50, cost: 4750, orderDate: '2025-06-02', expectedDate: '2025-06-05', status: 'PENDING' },
    { id: 3, product: 'Cough Syrup 100ml', supplier: 'LifeCare Distributors', quantity: 100, cost: 6500, orderDate: '2025-06-01', expectedDate: '2025-06-04', status: 'DELIVERED' },
  ]
};

// ============================================
const restaurantData = {
  stats: {
    totalProducts: 8, lowStockItems: 2,
    todaySales: 32000, pendingOrders: 5,
    monthlyRevenue: 650000, forecastAccuracy: 85.0
  },
  products: [
    { id: 1, name: 'Basmati Rice 5kg', category: 'Grains', price: 450, stock: 20, minStock: 10, status: 'OK', supplier: 'Annapoorna Traders' },
    { id: 2, name: 'Chicken 1kg', category: 'Meat', price: 220, stock: 8, minStock: 15, status: 'LOW', supplier: 'Fresh Farms' },
    { id: 3, name: 'Tomato 1kg', category: 'Vegetables', price: 40, stock: 30, minStock: 10, status: 'OK', supplier: 'Green Valley' },
    { id: 4, name: 'Cooking Oil 5L', category: 'Oil', price: 750, stock: 5, minStock: 8, status: 'LOW', supplier: 'Annapoorna Traders' },
    { id: 5, name: 'Paneer 500g', category: 'Dairy', price: 120, stock: 25, minStock: 10, status: 'OK', supplier: 'Fresh Farms' },
    { id: 6, name: 'Garam Masala 100g', category: 'Spices', price: 85, stock: 50, minStock: 20, status: 'OK', supplier: 'Spice Garden' },
    { id: 7, name: 'Maida 1kg', category: 'Grains', price: 45, stock: 60, minStock: 20, status: 'OK', supplier: 'Annapoorna Traders' },
    { id: 8, name: 'Curd 1kg', category: 'Dairy', price: 65, stock: 18, minStock: 10, status: 'OK', supplier: 'Fresh Farms' },
  ],
  salesData: [
    { month: 'Jan', biryani: 850, curries: 620, desserts: 310 },
    { month: 'Feb', biryani: 920, curries: 580, desserts: 350 },
    { month: 'Mar', biryani: 780, curries: 700, desserts: 420 },
    { month: 'Apr', biryani: 1100, curries: 750, desserts: 400 },
    { month: 'May', biryani: 1250, curries: 820, desserts: 480 },
    { month: 'Jun', biryani: 1050, curries: 690, desserts: 390 },
  ],
  forecastData: [
    { month: 'Mar', predicted: 800, actual: 780 },
    { month: 'Apr', predicted: 1050, actual: 1100 },
    { month: 'May', predicted: 1200, actual: 1250 },
    { month: 'Jun', predicted: 1100, actual: null },
    { month: 'Jul', predicted: 1300, actual: null },
  ],
  alerts: [
    { id: 1, product: 'Chicken 1kg', type: 'LOW_STOCK', stock: 8, min: 15, message: 'Chicken stock critical! Order now!', time: '30 mins ago', resolved: false },
    { id: 2, product: 'Cooking Oil 5L', type: 'LOW_STOCK', stock: 5, min: 8, message: 'Only 5 cans left!', time: '2 hours ago', resolved: false },
  ],
  orders: [
    { id: 1, product: 'Chicken 1kg', supplier: 'Fresh Farms', quantity: 30, cost: 6600, orderDate: '2025-06-02', expectedDate: '2025-06-03', status: 'PENDING' },
    { id: 2, product: 'Cooking Oil 5L', supplier: 'Annapoorna Traders', quantity: 10, cost: 7500, orderDate: '2025-06-02', expectedDate: '2025-06-05', status: 'PENDING' },
    { id: 3, product: 'Tomato 1kg', supplier: 'Green Valley', quantity: 50, cost: 2000, orderDate: '2025-06-01', expectedDate: '2025-06-02', status: 'DELIVERED' },
  ]
};

// ============================================
const clothingData = {
  stats: {
    totalProducts: 8, lowStockItems: 2,
    todaySales: 24500, pendingOrders: 3,
    monthlyRevenue: 520000, forecastAccuracy: 87.5
  },
  products: [
    { id: 1, name: 'Cotton Saree', category: 'Women', price: 850, stock: 40, minStock: 15, status: 'OK', supplier: 'Silk India' },
    { id: 2, name: 'Men Formal Shirt', category: 'Men', price: 650, stock: 10, minStock: 20, status: 'LOW', supplier: 'Fashion Hub' },
    { id: 3, name: 'Kids Frock', category: 'Kids', price: 350, stock: 55, minStock: 20, status: 'OK', supplier: 'Little Stars' },
    { id: 4, name: 'Jeans Pant', category: 'Men', price: 1200, stock: 8, minStock: 15, status: 'LOW', supplier: 'Fashion Hub' },
    { id: 5, name: 'Kurti Set', category: 'Women', price: 750, stock: 30, minStock: 10, status: 'OK', supplier: 'Silk India' },
    { id: 6, name: 'Sports T-Shirt', category: 'Men', price: 400, stock: 60, minStock: 25, status: 'OK', supplier: 'Active Wear' },
    { id: 7, name: 'Leggings', category: 'Women', price: 250, stock: 80, minStock: 30, status: 'OK', supplier: 'Active Wear' },
    { id: 8, name: 'School Uniform Set', category: 'Kids', price: 550, stock: 25, minStock: 10, status: 'OK', supplier: 'Little Stars' },
  ],
  salesData: [
    { month: 'Jan', women: 320, men: 280, kids: 150 },
    { month: 'Feb', women: 410, men: 300, kids: 180 },
    { month: 'Mar', women: 380, men: 250, kids: 220 },
    { month: 'Apr', women: 500, men: 320, kids: 260 },
    { month: 'May', women: 620, men: 410, kids: 300 },
    { month: 'Jun', women: 540, men: 380, kids: 270 },
  ],
  forecastData: [
    { month: 'Mar', predicted: 360, actual: 380 },
    { month: 'Apr', predicted: 480, actual: 500 },
    { month: 'May', predicted: 600, actual: 620 },
    { month: 'Jun', predicted: 560, actual: null },
    { month: 'Jul', predicted: 650, actual: null },
  ],
  alerts: [
    { id: 1, product: 'Men Formal Shirt', type: 'LOW_STOCK', stock: 10, min: 20, message: 'Formal shirts running low!', time: '1 hour ago', resolved: false },
    { id: 2, product: 'Jeans Pant', type: 'LOW_STOCK', stock: 8, min: 15, message: 'Only 8 pieces left!', time: '3 hours ago', resolved: false },
  ],
  orders: [
    { id: 1, product: 'Men Formal Shirt', supplier: 'Fashion Hub', quantity: 50, cost: 32500, orderDate: '2025-06-01', expectedDate: '2025-06-06', status: 'PENDING' },
    { id: 2, product: 'Jeans Pant', supplier: 'Fashion Hub', quantity: 30, cost: 36000, orderDate: '2025-06-02', expectedDate: '2025-06-07', status: 'PENDING' },
    { id: 3, product: 'Cotton Saree', supplier: 'Silk India', quantity: 20, cost: 17000, orderDate: '2025-06-01', expectedDate: '2025-06-05', status: 'DELIVERED' },
  ]
};

// ============================================
const electronicsData = {
  stats: {
    totalProducts: 8, lowStockItems: 2,
    todaySales: 85000, pendingOrders: 6,
    monthlyRevenue: 1850000, forecastAccuracy: 90.0
  },
  products: [
    { id: 1, name: 'Samsung 65" TV', category: 'Television', price: 75000, stock: 5, minStock: 3, status: 'OK', supplier: 'Samsung India' },
    { id: 2, name: 'iPhone 15', category: 'Mobiles', price: 79999, stock: 3, minStock: 5, status: 'LOW', supplier: 'Apple Distributors' },
    { id: 3, name: 'Dell Laptop i5', category: 'Laptops', price: 55000, stock: 8, minStock: 4, status: 'OK', supplier: 'Dell India' },
    { id: 4, name: 'boAt Earbuds', category: 'Accessories', price: 1299, stock: 50, minStock: 20, status: 'OK', supplier: 'boAt Lifestyle' },
    { id: 5, name: 'LG Washing Machine', category: 'Appliances', price: 35000, stock: 4, minStock: 2, status: 'OK', supplier: 'LG Electronics' },
    { id: 6, name: 'Canon DSLR', category: 'Cameras', price: 45000, stock: 2, minStock: 3, status: 'LOW', supplier: 'Canon India' },
    { id: 7, name: 'Mi Power Bank', category: 'Accessories', price: 999, stock: 80, minStock: 30, status: 'OK', supplier: 'Xiaomi India' },
    { id: 8, name: 'Sony PS5', category: 'Gaming', price: 54990, stock: 3, minStock: 2, status: 'OK', supplier: 'Sony India' },
  ],
  salesData: [
    { month: 'Jan', mobiles: 15, laptops: 8, appliances: 12 },
    { month: 'Feb', mobiles: 18, laptops: 10, appliances: 9 },
    { month: 'Mar', mobiles: 22, laptops: 12, appliances: 14 },
    { month: 'Apr', mobiles: 20, laptops: 9, appliances: 11 },
    { month: 'May', mobiles: 28, laptops: 15, appliances: 18 },
    { month: 'Jun', mobiles: 25, laptops: 13, appliances: 16 },
  ],
  forecastData: [
    { month: 'Mar', predicted: 20, actual: 22 },
    { month: 'Apr', predicted: 22, actual: 20 },
    { month: 'May', predicted: 25, actual: 28 },
    { month: 'Jun', predicted: 27, actual: null },
    { month: 'Jul', predicted: 30, actual: null },
  ],
  alerts: [
    { id: 1, product: 'iPhone 15', type: 'LOW_STOCK', stock: 3, min: 5, message: 'iPhone stock critical!', time: '45 mins ago', resolved: false },
    { id: 2, product: 'Canon DSLR', type: 'LOW_STOCK', stock: 2, min: 3, message: 'Only 2 units left!', time: '2 hours ago', resolved: false },
  ],
  orders: [
    { id: 1, product: 'iPhone 15', supplier: 'Apple Distributors', quantity: 10, cost: 799990, orderDate: '2025-06-02', expectedDate: '2025-06-07', status: 'PENDING' },
    { id: 2, product: 'Canon DSLR', supplier: 'Canon India', quantity: 5, cost: 225000, orderDate: '2025-06-02', expectedDate: '2025-06-08', status: 'PENDING' },
    { id: 3, product: 'boAt Earbuds', supplier: 'boAt Lifestyle', quantity: 100, cost: 129900, orderDate: '2025-06-01', expectedDate: '2025-06-04', status: 'DELIVERED' },
  ]
};

// ============================================
const wholesaleData = {
  stats: {
    totalProducts: 8, lowStockItems: 2,
    todaySales: 145000, pendingOrders: 8,
    monthlyRevenue: 3200000, forecastAccuracy: 93.0
  },
  products: [
    { id: 1, name: 'Rice 50kg Bag', category: 'Grains', price: 2500, stock: 80, minStock: 30, status: 'OK', supplier: 'National Agro' },
    { id: 2, name: 'Sugar 50kg', category: 'Sweeteners', price: 2200, stock: 20, minStock: 25, status: 'LOW', supplier: 'National Agro' },
    { id: 3, name: 'Palm Oil 15L', category: 'Oil', price: 1800, stock: 40, minStock: 20, status: 'OK', supplier: 'Oil India Ltd' },
    { id: 4, name: 'Wheat Flour 50kg', category: 'Grains', price: 1950, stock: 15, minStock: 20, status: 'LOW', supplier: 'National Agro' },
    { id: 5, name: 'Salt 25kg', category: 'Condiments', price: 350, stock: 100, minStock: 40, status: 'OK', supplier: 'Tata Salt' },
    { id: 6, name: 'Detergent 10kg', category: 'Cleaning', price: 950, stock: 60, minStock: 25, status: 'OK', supplier: 'HUL Wholesale' },
    { id: 7, name: 'Biscuits Carton', category: 'Snacks', price: 1200, stock: 35, minStock: 15, status: 'OK', supplier: 'Britannia' },
    { id: 8, name: 'Tea Dust 10kg', category: 'Beverages', price: 1800, stock: 28, minStock: 15, status: 'OK', supplier: 'Tata Tea' },
  ],
  salesData: [
    { month: 'Jan', grains: 120, oil: 80, snacks: 60 },
    { month: 'Feb', grains: 140, oil: 90, snacks: 70 },
    { month: 'Mar', grains: 130, oil: 85, snacks: 75 },
    { month: 'Apr', grains: 160, oil: 100, snacks: 90 },
    { month: 'May', grains: 180, oil: 110, snacks: 95 },
    { month: 'Jun', grains: 170, oil: 105, snacks: 88 },
  ],
  forecastData: [
    { month: 'Mar', predicted: 125, actual: 130 },
    { month: 'Apr', predicted: 155, actual: 160 },
    { month: 'May', predicted: 175, actual: 180 },
    { month: 'Jun', predicted: 175, actual: null },
    { month: 'Jul', predicted: 190, actual: null },
  ],
  alerts: [
    { id: 1, product: 'Sugar 50kg', type: 'LOW_STOCK', stock: 20, min: 25, message: 'Sugar bags running low!', time: '1 hour ago', resolved: false },
    { id: 2, product: 'Wheat Flour 50kg', type: 'LOW_STOCK', stock: 15, min: 20, message: 'Wheat flour below minimum!', time: '3 hours ago', resolved: false },
  ],
  orders: [
    { id: 1, product: 'Sugar 50kg', supplier: 'National Agro', quantity: 50, cost: 110000, orderDate: '2025-06-02', expectedDate: '2025-06-05', status: 'PENDING' },
    { id: 2, product: 'Wheat Flour 50kg', supplier: 'National Agro', quantity: 40, cost: 78000, orderDate: '2025-06-02', expectedDate: '2025-06-06', status: 'PENDING' },
    { id: 3, product: 'Tea Dust 10kg', supplier: 'Tata Tea', quantity: 20, cost: 36000, orderDate: '2025-06-01', expectedDate: '2025-06-04', status: 'DELIVERED' },
  ]
};

// ============================================
const stationeryData = {
  stats: {
    totalProducts: 8, lowStockItems: 2,
    todaySales: 8500, pendingOrders: 3,
    monthlyRevenue: 185000, forecastAccuracy: 89.0
  },
  products: [
    { id: 1, name: 'A4 Paper Ream', category: 'Paper', price: 250, stock: 100, minStock: 40, status: 'OK', supplier: 'Paper World' },
    { id: 2, name: 'Ball Pen Box', category: 'Pens', price: 120, stock: 15, minStock: 25, status: 'LOW', supplier: 'Reynolds' },
    { id: 3, name: 'Notebook 200pg', category: 'Books', price: 85, stock: 200, minStock: 60, status: 'OK', supplier: 'Navneet' },
    { id: 4, name: 'Stapler', category: 'Office', price: 150, stock: 8, minStock: 10, status: 'LOW', supplier: 'Kangaro' },
    { id: 5, name: 'Sketch Pens Set', category: 'Art', price: 95, stock: 80, minStock: 30, status: 'OK', supplier: 'Camel' },
    { id: 6, name: 'Geometry Box', category: 'Math', price: 120, stock: 60, minStock: 25, status: 'OK', supplier: 'Camlin' },
    { id: 7, name: 'Whiteboard Marker', category: 'Markers', price: 35, stock: 150, minStock: 50, status: 'OK', supplier: 'Camlin' },
    { id: 8, name: 'Scissors', category: 'Office', price: 65, stock: 45, minStock: 20, status: 'OK', supplier: 'Kangaro' },
  ],
  salesData: [
    { month: 'Jan', paper: 180, pens: 320, books: 250 },
    { month: 'Feb', paper: 210, pens: 280, books: 300 },
    { month: 'Mar', paper: 240, pens: 350, books: 420 },
    { month: 'Apr', paper: 200, pens: 310, books: 380 },
    { month: 'May', paper: 260, pens: 400, books: 500 },
    { month: 'Jun', paper: 230, pens: 360, books: 450 },
  ],
  forecastData: [
    { month: 'Mar', predicted: 230, actual: 240 },
    { month: 'Apr', predicted: 195, actual: 200 },
    { month: 'May', predicted: 250, actual: 260 },
    { month: 'Jun', predicted: 240, actual: null },
    { month: 'Jul', predicted: 270, actual: null },
  ],
  alerts: [
    { id: 1, product: 'Ball Pen Box', type: 'LOW_STOCK', stock: 15, min: 25, message: 'Pen boxes running low!', time: '2 hours ago', resolved: false },
    { id: 2, product: 'Stapler', type: 'LOW_STOCK', stock: 8, min: 10, message: 'Only 8 staplers left!', time: '4 hours ago', resolved: false },
  ],
  orders: [
    { id: 1, product: 'Ball Pen Box', supplier: 'Reynolds', quantity: 50, cost: 6000, orderDate: '2025-06-02', expectedDate: '2025-06-05', status: 'PENDING' },
    { id: 2, product: 'Stapler', supplier: 'Kangaro', quantity: 20, cost: 3000, orderDate: '2025-06-02', expectedDate: '2025-06-06', status: 'PENDING' },
    { id: 3, product: 'A4 Paper Ream', supplier: 'Paper World', quantity: 80, cost: 20000, orderDate: '2025-06-01', expectedDate: '2025-06-04', status: 'DELIVERED' },
  ]
};

// ============================================
const otherData = {
  stats: {
    totalProducts: 8, lowStockItems: 2,
    todaySales: 15000, pendingOrders: 3,
    monthlyRevenue: 320000, forecastAccuracy: 86.0
  },
  products: [
    { id: 1, name: 'Product A', category: 'General', price: 500, stock: 50, minStock: 15, status: 'OK', supplier: 'General Supplier' },
    { id: 2, name: 'Product B', category: 'General', price: 750, stock: 10, minStock: 20, status: 'LOW', supplier: 'General Supplier' },
    { id: 3, name: 'Product C', category: 'Special', price: 1200, stock: 30, minStock: 10, status: 'OK', supplier: 'Special Traders' },
    { id: 4, name: 'Product D', category: 'Special', price: 350, stock: 8, minStock: 15, status: 'LOW', supplier: 'Special Traders' },
    { id: 5, name: 'Product E', category: 'General', price: 200, stock: 100, minStock: 30, status: 'OK', supplier: 'General Supplier' },
    { id: 6, name: 'Product F', category: 'Premium', price: 2500, stock: 15, minStock: 5, status: 'OK', supplier: 'Premium Co' },
    { id: 7, name: 'Product G', category: 'Premium', price: 1800, stock: 20, minStock: 8, status: 'OK', supplier: 'Premium Co' },
    { id: 8, name: 'Product H', category: 'General', price: 450, stock: 45, minStock: 20, status: 'OK', supplier: 'General Supplier' },
  ],
  salesData: [
    { month: 'Jan', general: 200, special: 120, premium: 80 },
    { month: 'Feb', general: 220, special: 140, premium: 90 },
    { month: 'Mar', general: 250, special: 160, premium: 110 },
    { month: 'Apr', general: 230, special: 150, premium: 100 },
    { month: 'May', general: 280, special: 180, premium: 130 },
    { month: 'Jun', general: 260, special: 170, premium: 120 },
  ],
  forecastData: [
    { month: 'Mar', predicted: 240, actual: 250 },
    { month: 'Apr', predicted: 225, actual: 230 },
    { month: 'May', predicted: 270, actual: 280 },
    { month: 'Jun', predicted: 265, actual: null },
    { month: 'Jul', predicted: 290, actual: null },
  ],
  alerts: [
    { id: 1, product: 'Product B', type: 'LOW_STOCK', stock: 10, min: 20, message: 'Product B stock low!', time: '2 hours ago', resolved: false },
    { id: 2, product: 'Product D', type: 'LOW_STOCK', stock: 8, min: 15, message: 'Only 8 units left!', time: '5 hours ago', resolved: false },
  ],
  orders: [
    { id: 1, product: 'Product B', supplier: 'General Supplier', quantity: 40, cost: 30000, orderDate: '2025-06-02', expectedDate: '2025-06-06', status: 'PENDING' },
    { id: 2, product: 'Product D', supplier: 'Special Traders', quantity: 30, cost: 10500, orderDate: '2025-06-02', expectedDate: '2025-06-07', status: 'PENDING' },
    { id: 3, product: 'Product A', supplier: 'General Supplier', quantity: 25, cost: 12500, orderDate: '2025-06-01', expectedDate: '2025-06-05', status: 'DELIVERED' },
  ]
};

// ============================================
// MAIN GETTER FUNCTION — இதை எல்லா page லயும் use பண்ணு
// ============================================

const dataMap = {
  supermarket: supermarketData,
  pharmacy: pharmacyData,
  restaurant: restaurantData,
  clothing: clothingData,
  electronics: electronicsData,
  wholesale: wholesaleData,
  stationery: stationeryData,
  other: otherData,
};

export const getBusinessData = () => {
  const type = localStorage.getItem("businessType") || "supermarket";
  return dataMap[type] || supermarketData;
};

// Individual exports — existing code break ஆகாம இருக்கணும்னா
const data = getBusinessData();
export const dashboardStats = data.stats;
export const products = data.products;
export const salesData = data.salesData;
export const forecastData = data.forecastData;
export const alerts = data.alerts;
export const orders = data.orders;