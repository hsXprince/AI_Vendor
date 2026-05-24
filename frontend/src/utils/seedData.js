// src/utils/seedData.js

const INITIAL_DB = {
  users: [
    {
      id: 'usr_buyer_1',
      name: 'Zain Ahmed',
      email: 'zain.ahmed@example.pk',
      role: 'buyer',
      phone: '03211234567',
      address: {
        street: 'Main Boulevard, Gulberg III',
        city: 'Lahore',
        state: 'Punjab',
        postalCode: '54000',
        country: 'Pakistan'
      },
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
    },
    {
      id: 'usr_seller_1',
      name: 'Bilal Khan',
      email: 'bilal.khan@example.pk',
      role: 'seller',
      phone: '03001234567',
      address: {
        street: 'Mall Road',
        city: 'Rawalpindi',
        state: 'Punjab',
        postalCode: '46000',
        country: 'Pakistan'
      },
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      storeId: 'str_zain_elec'
    },
    {
      id: 'usr_rider_1',
      name: 'Hamza Malik',
      email: 'hamza.malik@example.pk',
      role: 'delivery',
      phone: '03337654321',
      address: {
        street: 'Johar Town',
        city: 'Lahore',
        state: 'Punjab',
        postalCode: '54700',
        country: 'Pakistan'
      },
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
    },
    {
      id: 'usr_admin_1',
      name: 'Ayesha Siddiqui',
      email: 'ayesha.admin@example.pk',
      role: 'admin',
      phone: '03129876543',
      address: {
        street: 'F-8 Markaz',
        city: 'Islamabad',
        state: 'Islamabad Capital Territory',
        postalCode: '44000',
        country: 'Pakistan'
      },
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
    }
  ],
  stores: [
    {
      id: 'str_zain_elec',
      sellerId: 'usr_seller_1',
      storeName: 'Zain Electronics & Mobile Hub',
      description: 'Your premier source for authentic smart electronics, noise-canceling accessories, and mobile devices in Lahore.',
      category: 'Electronics',
      commissionRate: 0.04, // 4% (must be between 2% and 5%)
      banner: 'https://images.unsplash.com/photo-1468436139062-f60a71c5c892?auto=format&fit=crop&w=1200&h=400&q=80',
      rating: 4.8
    },
    {
      id: 'str_spice_bazaar',
      sellerId: 'usr_seller_spice',
      storeName: 'Karachi Spice Bazaar',
      description: 'Rich organic spices, premium Basmati rice, and authentic culinary powders sourced directly from rural farms across Sindh.',
      category: 'Grocery',
      commissionRate: 0.03, // 3%
      banner: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1200&h=400&q=80',
      rating: 4.6
    }
  ],
  products: [
    {
      id: 'prod_1',
      sellerId: 'usr_seller_1',
      storeId: 'str_zain_elec',
      title: 'AcousticPro Wireless ANC Earbuds',
      description: 'High-fidelity Bluetooth 5.2 earbuds with 35dB active noise canceling, customizable touch controls, and up to 30 hours of total playback with the sleek wireless charging case.',
      price: 4500,
      discountPrice: 3800, // Valid (discount <= price)
      category: 'Electronics',
      images: [
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=600&q=80'
      ],
      stock: 45,
      sku: 'EL-EAR-ANC-001',
      rating: 4.7,
      reviewsCount: 3,
      sentimentStats: { positive: 85, neutral: 10, negative: 5 }
    },
    {
      id: 'prod_2',
      sellerId: 'usr_seller_1',
      storeId: 'str_zain_elec',
      title: 'SmartCharge 20W Power Bank',
      description: 'Pocket-sized ultra-fast charging 10000mAh external battery pack. Equipped with Power Delivery 3.0 and Quick Charge 4+, perfect for long commutes and loadshedding days.',
      price: 2999,
      discountPrice: 2499,
      category: 'Electronics',
      images: [
        'https://images.unsplash.com/photo-1609592424109-dd9892f1b17c?auto=format&fit=crop&w=600&q=80'
      ],
      stock: 120,
      sku: 'EL-PBK-20W-092',
      rating: 4.5,
      reviewsCount: 2,
      sentimentStats: { positive: 70, neutral: 20, negative: 10 }
    },
    {
      id: 'prod_3',
      sellerId: 'usr_seller_1',
      storeId: 'str_zain_elec',
      title: 'UltraSync Smart Band Series 7',
      description: 'Waterproof sports watch with automatic continuous heart-rate tracking, blood oxygen monitors, 14 specialized workout modes, and custom Punjabi/Urdu system notification alerts.',
      price: 8500,
      discountPrice: 6999,
      category: 'Electronics',
      images: [
        'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=600&q=80'
      ],
      stock: 15,
      sku: 'EL-SMW-SER7-01',
      rating: 4.9,
      reviewsCount: 4,
      sentimentStats: { positive: 95, neutral: 5, negative: 0 }
    },
    {
      id: 'prod_4',
      sellerId: 'usr_seller_spice',
      storeId: 'str_spice_bazaar',
      title: 'Organic Kashmiri Red Chili Powder',
      description: 'Hand-picked dried red chilies stone-ground to perfection. Yields a vibrant natural color and moderate hot flavor, essential for authentic Pakistani curries.',
      price: 650,
      discountPrice: 550,
      category: 'Grocery',
      images: [
        'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=600&q=80'
      ],
      stock: 80,
      sku: 'GR-KCH-RDP-10',
      rating: 4.8,
      reviewsCount: 2,
      sentimentStats: { positive: 90, neutral: 10, negative: 0 }
    },
    {
      id: 'prod_5',
      sellerId: 'usr_seller_spice',
      storeId: 'str_spice_bazaar',
      title: 'Premium Super Kernel Basmati Rice',
      description: 'Extra-long grain Basmati rice naturally aged for 24 months to deliver exquisite aroma, non-sticky texture, and traditional fluffy grains for Biryani and Pulao.',
      price: 1800,
      discountPrice: 1800, // No discount
      category: 'Grocery',
      images: [
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80'
      ],
      stock: 200,
      sku: 'GR-RCE-BMT-05KG',
      rating: 4.6,
      reviewsCount: 1,
      sentimentStats: { positive: 80, neutral: 20, negative: 0 }
    }
  ],
  reviews: [
    {
      id: 'rev_1',
      productId: 'prod_1',
      userName: 'Kamran Shah',
      rating: 5,
      comment: 'Absolutely brilliant active noise canceling for this price range. Ground noises of traffic in Gulberg were completely muffled. Highly recommended!',
      sentiment: 'positive', // AI Tag
      createdAt: '2026-05-18T12:00:00Z'
    },
    {
      id: 'rev_2',
      productId: 'prod_1',
      userName: 'Maria Bib',
      rating: 4,
      comment: 'Sound quality is extremely rich, crisp highs and deep bass. Fits nicely in small ears, but the touch controls take a bit of getting used to.',
      sentiment: 'positive',
      createdAt: '2026-05-19T09:30:00Z'
    },
    {
      id: 'rev_3',
      productId: 'prod_1',
      userName: 'Asif Ali',
      rating: 2,
      comment: 'Delivery was slightly late and the outer box got squeezed. ANC works but the bluetooth disconnected once during my team calls.',
      sentiment: 'negative',
      createdAt: '2026-05-19T18:15:00Z'
    },
    {
      id: 'rev_4',
      productId: 'prod_2',
      userName: 'Fatima N.',
      rating: 4,
      comment: 'Very solid power bank! Saves me during daily load-shedding cycles. Charges my phone from 10% to 80% in about 45 minutes.',
      sentiment: 'positive',
      createdAt: '2026-05-16T14:40:00Z'
    },
    {
      id: 'rev_5',
      productId: 'prod_3',
      userName: 'Dr. Yasir',
      rating: 5,
      comment: 'The heart monitor is highly precise and I love the Urdu custom interface widget. Very helpful for daily morning walks.',
      sentiment: 'positive',
      createdAt: '2026-05-20T06:10:00Z'
    }
  ],
  orders: [
    {
      id: 'ord_pk_1001',
      buyerId: 'usr_buyer_1',
      buyerName: 'Zain Ahmed',
      sellerId: 'usr_seller_1',
      storeId: 'str_zain_elec',
      storeName: 'Zain Electronics & Mobile Hub',
      items: [
        {
          productId: 'prod_1',
          title: 'AcousticPro Wireless ANC Earbuds',
          qty: 1,
          price: 3800
        }
      ],
      totalAmount: 3800,
      platformFee: 152, // 4% of 3800
      sellerEarning: 3648,
      paymentMethod: 'jazzcash',
      shippingAddress: {
        street: 'Main Boulevard, Gulberg III',
        city: 'Lahore',
        state: 'Punjab',
        postalCode: '54000',
        country: 'Pakistan'
      },
      phone: '03211234567',
      status: 'pending', // pending, approved, shipped, out_for_delivery, delivered
      timeline: [
        { status: 'pending', label: 'Order Placed', time: '2026-05-20T22:30:00+05:00', done: true }
      ]
    },
    {
      id: 'ord_pk_1002',
      buyerId: 'usr_buyer_1',
      buyerName: 'Zain Ahmed',
      sellerId: 'usr_seller_spice',
      storeId: 'str_spice_bazaar',
      storeName: 'Karachi Spice Bazaar',
      items: [
        {
          productId: 'prod_4',
          title: 'Organic Kashmiri Red Chili Powder',
          qty: 2,
          price: 550
        }
      ],
      totalAmount: 1100,
      platformFee: 33, // 3% of 1100
      sellerEarning: 1067,
      paymentMethod: 'easypaisa',
      shippingAddress: {
        street: 'Main Boulevard, Gulberg III',
        city: 'Lahore',
        state: 'Punjab',
        postalCode: '54000',
        country: 'Pakistan'
      },
      phone: '03211234567',
      status: 'delivered',
      riderId: 'usr_rider_1',
      riderName: 'Hamza Malik',
      timeline: [
        { status: 'pending', label: 'Order Placed', time: '2026-05-19T10:00:00+05:00', done: true },
        { status: 'approved', label: 'Order Confirmed by Seller', time: '2026-05-19T11:15:00+05:00', done: true },
        { status: 'shipped', label: 'Picked Up by Rider', time: '2026-05-19T13:45:00+05:00', done: true },
        { status: 'out_for_delivery', label: 'Out for Delivery', time: '2026-05-19T15:20:00+05:00', done: true },
        { status: 'delivered', label: 'Successfully Delivered', time: '2026-05-19T16:10:00+05:00', done: true }
      ]
    }
  ],
  notifications: [
    {
      id: 'notif_1',
      userId: 'usr_seller_1',
      title: 'New Order Received! ⚡',
      message: 'Zain Ahmed placed an order #ord_pk_1001 for AcousticPro ANC Earbuds. Total: PKR 3,800.',
      isRead: false,
      createdAt: '2026-05-20T22:31:00+05:00'
    },
    {
      id: 'notif_2',
      userId: 'usr_buyer_1',
      title: 'Order Delivered Successfully 🎉',
      message: 'Your order #ord_pk_1002 from Karachi Spice Bazaar has been delivered by Rider Hamza Malik.',
      isRead: true,
      createdAt: '2026-05-19T16:11:00+05:00'
    }
  ]
};

// Database Initializer
export const initDB = () => {
  const currentDB = localStorage.getItem('ai_vendor_db');
  if (!currentDB) {
    localStorage.setItem('ai_vendor_db', JSON.stringify(INITIAL_DB));
    return INITIAL_DB;
  }
  return JSON.parse(currentDB);
};

// Save Database Helper
export const saveDB = (db) => {
  localStorage.setItem('ai_vendor_db', JSON.stringify(db));
  // Dispatch custom storage event for sync
  window.dispatchEvent(new Event('storage_update'));
};

// API Helpers
export const getDB = () => {
  return JSON.parse(localStorage.getItem('ai_vendor_db')) || initDB();
};

// Place Order (Checkout)
export const placeOrder = (buyerId, buyerName, phone, address, cart, paymentMethod) => {
  const db = getDB();
  const newOrders = [];

  // Group cart items by store/seller
  const cartByStore = cart.reduce((acc, item) => {
    if (!acc[item.storeId]) {
      acc[item.storeId] = [];
    }
    acc[item.storeId].push(item);
    return acc;
  }, {});

  Object.entries(cartByStore).forEach(([storeId, items]) => {
    const store = db.stores.find(s => s.id === storeId) || db.stores[0];
    const totalAmount = items.reduce((sum, i) => sum + (i.discountPrice * i.qty), 0);
    const commission = store.commissionRate || 0.04;
    const platformFee = Math.round(totalAmount * commission);
    const sellerEarning = totalAmount - platformFee;
    const orderId = `ord_pk_${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder = {
      id: orderId,
      buyerId,
      buyerName,
      sellerId: store.sellerId,
      storeId,
      storeName: store.storeName,
      items: items.map(i => ({
        productId: i.id,
        title: i.title,
        qty: i.qty,
        price: i.discountPrice
      })),
      totalAmount,
      platformFee,
      sellerEarning,
      paymentMethod,
      shippingAddress: address,
      phone,
      status: 'pending',
      timeline: [
        { status: 'pending', label: 'Order Placed', time: new Date().toISOString(), done: true }
      ]
    };

    // Update stock levels
    items.forEach(cartItem => {
      const p = db.products.find(prod => prod.id === cartItem.id);
      if (p) {
        p.stock = Math.max(0, p.stock - cartItem.qty);
      }
    });

    // Create Notification for Seller
    db.notifications.unshift({
      id: `notif_${Math.random()}`,
      userId: store.sellerId,
      title: 'New Order Received! ⚡',
      message: `${buyerName} placed order #${orderId}. Total Amount: PKR ${totalAmount.toLocaleString()}.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    db.orders.unshift(newOrder);
    newOrders.push(newOrder);
  });

  saveDB(db);
  return newOrders;
};

// Update Order Status (Seller / Rider)
export const updateOrderStatus = (orderId, newStatus, riderInfo = null) => {
  const db = getDB();
  const order = db.orders.find(o => o.id === orderId);
  if (!order) return null;

  order.status = newStatus;
  
  if (riderInfo && !order.riderId) {
    order.riderId = riderInfo.id;
    order.riderName = riderInfo.name;
  }

  // Create status label
  let label = '';
  switch (newStatus) {
    case 'approved':
      label = 'Order Confirmed by Seller';
      break;
    case 'shipped':
      label = 'Picked Up & Shipped by Rider';
      break;
    case 'out_for_delivery':
      label = 'Out for Delivery';
      break;
    case 'delivered':
      label = 'Successfully Delivered';
      break;
    default:
      label = `Status changed to ${newStatus}`;
  }

  order.timeline.push({
    status: newStatus,
    label,
    time: new Date().toISOString(),
    done: true
  });

  // Notify Buyer
  db.notifications.unshift({
    id: `notif_${Math.random()}`,
    userId: order.buyerId,
    title: `Order #${order.id} Update 📦`,
    message: `Your order from "${order.storeName}" is now: ${label}.`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  // Notify Admin on completed sales
  if (newStatus === 'delivered') {
    db.notifications.unshift({
      id: `notif_${Math.random()}`,
      userId: 'usr_admin_1',
      title: 'Order Completed! 🏆',
      message: `Order #${order.id} has been delivered. Platform commission PKR ${order.platformFee} credited.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  saveDB(db);
  return order;
};

// Create Product (Seller)
export const createProduct = (sellerId, productData) => {
  const db = getDB();
  const sellerStore = db.stores.find(s => s.sellerId === sellerId);
  if (!sellerStore) return null;

  // Simple Sentiment Analysis Mock for automatic AI evaluation tags
  const defaultSentimentStats = { positive: 100, neutral: 0, negative: 0 };

  const newProduct = {
    id: `prod_${Math.floor(100 + Math.random() * 900)}`,
    sellerId,
    storeId: sellerStore.id,
    title: productData.title,
    description: productData.description,
    price: Number(productData.price),
    discountPrice: Number(productData.discountPrice || productData.price),
    category: productData.category || 'General',
    images: [productData.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'],
    stock: Number(productData.stock || 10),
    sku: productData.sku || `PROD-SKU-${Math.floor(1000 + Math.random() * 9000)}`,
    rating: 5.0,
    reviewsCount: 0,
    sentimentStats: defaultSentimentStats
  };

  db.products.unshift(newProduct);
  saveDB(db);
  return newProduct;
};

// Delete Product (Seller)
export const deleteProduct = (productId) => {
  const db = getDB();
  db.products = db.products.filter(p => p.id !== productId);
  saveDB(db);
};

// Add Review with Simulated AI Sentiment Analysis Tagging
export const addReview = (productId, userName, rating, comment) => {
  const db = getDB();
  const product = db.products.find(p => p.id === productId);
  if (!product) return null;

  // Perform a simulated AI sentiment analysis on review content
  let sentiment = 'neutral';
  const lowerComment = comment.toLowerCase();
  const positiveWords = ['excellent', 'good', 'love', 'perfect', 'amazing', 'great', 'best', 'fast', 'brilliant', 'wonderful'];
  const negativeWords = ['bad', 'poor', 'worst', 'squeezed', 'broke', 'broken', 'late', 'faulty', 'disconnect', 'hate', 'slow'];

  let posCount = 0;
  let negCount = 0;

  positiveWords.forEach(word => { if (lowerComment.includes(word)) posCount++; });
  negativeWords.forEach(word => { if (lowerComment.includes(word)) negCount++; });

  if (posCount > negCount) sentiment = 'positive';
  else if (negCount > posCount || rating <= 2) sentiment = 'negative';

  const newReview = {
    id: `rev_${Math.random()}`,
    productId,
    userName,
    rating: Number(rating),
    comment,
    sentiment,
    createdAt: new Date().toISOString()
  };

  db.reviews.unshift(newReview);

  // Re-calculate product ratings and sentiment percentages
  const productReviews = db.reviews.filter(r => r.productId === productId);
  const totalRating = productReviews.reduce((sum, r) => sum + r.rating, 0);
  product.rating = Number((totalRating / productReviews.length).toFixed(1));
  product.reviewsCount = productReviews.length;

  const posReviews = productReviews.filter(r => r.sentiment === 'positive').length;
  const neuReviews = productReviews.filter(r => r.sentiment === 'neutral').length;
  const negReviews = productReviews.filter(r => r.sentiment === 'negative').length;

  product.sentimentStats = {
    positive: Math.round((posReviews / productReviews.length) * 100),
    neutral: Math.round((neuReviews / productReviews.length) * 100),
    negative: Math.round((negReviews / productReviews.length) * 100)
  };

  saveDB(db);
  return newReview;
};

// Set Store Commission (Admin)
export const updateStoreCommission = (storeId, rate) => {
  const db = getDB();
  const store = db.stores.find(s => s.id === storeId);
  if (!store) return null;

  // Commission bounds: 2% to 5%
  const validatedRate = Math.min(0.05, Math.max(0.02, Number(rate)));
  store.commissionRate = validatedRate;

  // Add notification to Seller
  db.notifications.unshift({
    id: `notif_${Math.random()}`,
    userId: store.sellerId,
    title: 'Store Commission Rate Updated 📊',
    message: `The admin has adjusted your store commission rate to ${(validatedRate * 100).toFixed(1)}%.`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  return store;
};

// Approve Store Request
export const approveStore = (storeData) => {
  const db = getDB();
  const newStore = {
    id: `str_${Math.floor(100 + Math.random() * 900)}`,
    sellerId: storeData.sellerId || `usr_seller_${Math.floor(100 + Math.random() * 900)}`,
    storeName: storeData.storeName,
    description: storeData.description,
    category: storeData.category || 'General',
    commissionRate: 0.04, // 4% default
    banner: 'https://images.unsplash.com/photo-1472851294608-062f824d296e?auto=format&fit=crop&w=1200&h=400&q=80',
    rating: 5.0
  };

  db.stores.push(newStore);
  
  // Link to user if seller
  const user = db.users.find(u => u.id === newStore.sellerId);
  if (user) {
    user.storeId = newStore.id;
  }

  saveDB(db);
  return newStore;
};
