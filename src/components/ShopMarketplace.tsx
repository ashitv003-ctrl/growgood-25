import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Search, Star, Heart, Clock, ArrowLeft, ArrowRight, X, Plus, Minus,
  Shield, Check, Edit2, Trash2, Home, Package, Truck, CreditCard, Gift, MapPin, 
  ShoppingCart, Info, CheckCircle2, AlertTriangle, RefreshCw, BarChart2, Briefcase, 
  SlidersHorizontal, ChevronRight, Tag, Bookmark, User, Compass, HelpCircle, Building
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  collection, query, getDocs, addDoc, updateDoc, deleteDoc, 
  doc, orderBy, onSnapshot, where, setDoc, getDoc
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Product, CartItem, Address, Order, Supplier } from './store/StoreTypes';
import { INITIAL_PRODUCTS } from './store/StoreMockData';
import StoreAdminView from './store/StoreAdminView';

// Helper for dynamic loading of Razorpay Checkout script inside preview
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    const existing = document.getElementById('razorpay-checkout-script-store');
    if (existing) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.id = 'razorpay-checkout-script-store';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface ShopMarketplaceProps {
  onBack: () => void;
  userProfile: any;
  currentUser: any;
  showToast: (msg: string, type: 'success' | 'info' | 'error') => void;
}

export default function ShopMarketplace({ onBack, userProfile, currentUser, showToast }: ShopMarketplaceProps) {
  // Navigation & Page views
  const [activeTab, setActiveTab] = useState<'home' | 'listing' | 'details' | 'cart' | 'checkout' | 'orders' | 'admin'>('home');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedAge, setSelectedAge] = useState('all');
  const [sortBy, setSortBy] = useState<'popularity' | 'priceLowHigh' | 'priceHighLow' | 'newArrivals' | 'rating'>('popularity');
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [priceRange, setPriceRange] = useState<number>(5000);

  // Search Engine Suggestion UI Panel States
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(['STEM Kit', 'Toys', 'Creative folding']);
  const trendingSearches = ['Solar System', 'Hardcover Space', 'Organics', 'Active Skates'];

  // Current active targets
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [previewImage, setPreviewImage] = useState<string>('');
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);

  // Cart Management
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  
  // Addresses List
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
  
  // Address Creation form states
  const [addrFullName, setAddrFullName] = useState('');
  const [addrMobile, setAddrMobile] = useState('');
  const [addrHouse, setAddrHouse] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPostalCode, setAddrPostalCode] = useState('');
  const [addrType, setAddrType] = useState<'Home' | 'Office' | 'Other'>('Home');
  const [addrIsDefault, setAddrIsDefault] = useState(true);

  // Promotions & Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscountPercent, setAppliedDiscountPercent] = useState(0);
  const [promotions, setPromotions] = useState<{ code: string; discount: number }[]>([
    { code: 'GROW30', discount: 30 },
    { code: 'WELCOMEDOJO', discount: 15 }
  ]);

  // Orders & Supplier stats
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [suppliers] = useState<Supplier[]>([
    { id: 'sup_stellar_toys', name: 'Stellar Kids Wholesalers', contactName: 'Rajesh Shah', email: 'wholesale@stellarkids.co.in', phone: '+91 22 8887 6655', rating: 4.9, ordersCount: 412 },
    { id: 'sup_childhood_books', name: 'Rainbow Printers Delhi', contactName: 'M. K. Sharma', email: 'orders@rainbowdelhi.com', phone: '+91 11 4455 2211', rating: 4.8, ordersCount: 228 },
    { id: 'sup_active_global', name: 'Apex Sporting Goods', contactName: 'Sarah Jenkins', email: 'logistics@apexactive.com', phone: '+1 650 334 1122', rating: 4.7, ordersCount: 159 },
    { id: 'sup_organic_india', name: 'Earth Weaves Eco Ltd', contactName: 'Amara Pillai', email: 'b2b@earthweaves.org', phone: '+91 44 2234 5678', rating: 4.9, ordersCount: 88 }
  ]);

  // Stepper Checkout Process UI Steps
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'address' | 'summary' | 'payment_process' | 'completed'>('cart');
  const [checkoutOrderId, setCheckoutOrderId] = useState<string>('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Determine user context info
  const userId = auth.currentUser?.uid || userProfile?.email || 'guest_parent';
  const email = auth.currentUser?.email || userProfile?.email || 'parent_dojo@gmail.com';
  
  // Grant Owner Admin privileges to the registered owner account ashitv003@gmail.com or designated admins
  const isOwnerAdmin = email === 'ashitv003@gmail.com' || userProfile?.isAdmin === true;

  // Pricing computed definitions
  const categoriesList = [
    'Toys & Games', 'Books', 'Sports & Outdoor', 'School Essentials', 'Creative Kits',
    'STEM Learning', 'Art & Craft', 'Clothing', 'Footwear', 'Baby & Kids Care',
    'Parent Picks', 'Trending Products'
  ];

  // Load Razorpay on init
  useEffect(() => {
    loadRazorpayScript().then((ok) => {
      if (!ok) console.warn("Could not load Razorpay SDK dynamically. Simulating sandbox instead.");
    });
  }, []);

  // Live Query Core databases from Firestore (Auto Sync)
  useEffect(() => {
    setLoading(true);
    
    // 1. Sync Catalog Products
    const prodRef = collection(db, 'products');
    const qProd = query(prodRef, orderBy('createdAt', 'desc'));
    const unsubProd = onSnapshot(qProd, (snapshot) => {
      const items: Product[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(items);
      setLoading(false);
    }, (error) => {
      console.error("Firestore catalog read error:", error);
      // Fallback to static catalog if there is an authorization failure or network hiccup
      setProducts(INITIAL_PRODUCTS.map((p, idx) => ({ id: `idx_${idx}`, ...p })) as Product[]);
      setLoading(false);
    });

    // 2. Sync My Orders
    const orderRef = collection(db, 'orders');
    const qOrder = query(orderRef, where('userId', '==', userId), orderBy('createdAt', 'desc'));
    const unsubOrder = onSnapshot(qOrder, (snapshot) => {
      const ords: Order[] = [];
      snapshot.forEach((doc) => {
        ords.push({ id: doc.id, ...doc.data() } as Order);
      });
      setMyOrders(ords);
    }, (err) => {
      // If collection or indexes are not set, we can subscribe to general order collection
      const unsubGeneral = onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')), (snap) => {
        const ords: Order[] = [];
        snap.forEach((doc) => {
          const d = doc.data();
          if (d.userId === userId) {
            ords.push({ id: doc.id, ...d } as Order);
          }
        });
        setMyOrders(ords);
      });
    });

    // 3. Sync Addresses
    const addrRef = collection(db, 'users', userId, 'addresses');
    const unsubAddr = onSnapshot(addrRef, (snapshot) => {
      const items: Address[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Address);
      });
      setAddresses(items);
      if (items.length > 0) {
        const def = items.find(a => a.isDefault) || items[0];
        setSelectedAddressId(def.id);
      }
    });

    // 4. Sync Carts
    const cartRef = collection(db, 'users', userId, 'carts');
    const unsubCart = onSnapshot(cartRef, (snapshot) => {
      const items: CartItem[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as CartItem);
      });
      setCartItems(items);
    });

    return () => {
      unsubProd();
      unsubOrder();
      unsubAddr();
      unsubCart();
    };
  }, [userId]);

  // Cart operations
  const handleAddToCart = async (product: Product, qty: number = 1) => {
    try {
      const cartCollection = collection(db, 'users', userId, 'carts');
      const existing = cartItems.find(item => item.product.productId === product.productId);
      
      if (existing) {
        const itemDoc = doc(db, 'users', userId, 'carts', existing.id);
        await updateDoc(itemDoc, {
          quantity: existing.quantity + qty
        });
      } else {
        const newItem: Omit<CartItem, 'id'> = {
          productId: product.productId,
          product,
          quantity: qty
        };
        await addDoc(cartCollection, newItem);
      }
      showToast(`Added ${product.title} to your parent cart! 🛒`, 'success');
    } catch (err) {
      console.error(err);
      showToast("Could not update shopping cart", "error");
    }
  };

  const handleUpdateQuantity = async (itemId: string, newQty: number) => {
    if (newQty <= 0) {
      await handleDeleteItem(itemId);
      return;
    }
    const itemDoc = doc(db, 'users', userId, 'carts', itemId);
    await updateDoc(itemDoc, { quantity: newQty });
  };

  const handleDeleteItem = async (itemId: string) => {
    const itemDoc = doc(db, 'users', userId, 'carts', itemId);
    await deleteDoc(itemDoc);
    showToast("Item removed from cart", "info");
  };

  // Switch Details View & Add to Recently Viewed List
  const handleSelectProduct = (p: Product) => {
    setSelectedProduct(p);
    setPreviewImage(p.images[0]);
    
    // Add to recently viewed
    if (!recentlyViewed.find(item => item.productId === p.productId)) {
      setRecentlyViewed([p, ...recentlyViewed.slice(0, 3)]);
    }
    setActiveTab('details');
  };

  // Address CRUD operations
  const saveAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrFullName || !addrMobile || !addrHouse || !addrStreet || !addrCity || !addrState || !addrPostalCode) {
      showToast("Please fill all mandatory fields to ship correctly.", "error");
      return;
    }

    try {
      const addrRef = collection(db, 'users', userId, 'addresses');
      const payload: Omit<Address, 'id'> = {
        fullName: addrFullName,
        mobileNumber: addrMobile,
        houseNumber: addrHouse,
        street: addrStreet,
        landmark: addrLandmark,
        city: addrCity,
        state: addrState,
        country: 'India',
        postalCode: addrPostalCode,
        addressType: addrType,
        isDefault: addrIsDefault
      };

      // Reset default others if default selected
      if (addrIsDefault) {
        for (const ad of addresses) {
          if (ad.id !== editingAddress?.id) {
            await updateDoc(doc(db, 'users', userId, 'addresses', ad.id), { isDefault: false });
          }
        }
      }

      if (editingAddress) {
        await setDoc(doc(db, 'users', userId, 'addresses', editingAddress.id), payload, { merge: true });
        showToast("Address successfully saved!", "success");
      } else {
        await addDoc(addrRef, payload);
        showToast("Shipping address enrolled!", "success");
      }

      // Reset address form
      setAddrFullName('');
      setAddrMobile('');
      setAddrHouse('');
      setAddrStreet('');
      setAddrLandmark('');
      setAddrCity('');
      setAddrState('');
      setAddrPostalCode('');
      setAddrIsDefault(true);
      setEditingAddress(null);
      setIsAddressFormOpen(false);
    } catch (err) {
      console.error(err);
      showToast("Could not record shipping detail", "error");
    }
  };

  const handleEditAddress = (ad: Address) => {
    setEditingAddress(ad);
    setAddrFullName(ad.fullName);
    setAddrMobile(ad.mobileNumber);
    setAddrHouse(ad.houseNumber);
    setAddrStreet(ad.street);
    setAddrLandmark(ad.landmark || '');
    setAddrCity(ad.city);
    setAddrState(ad.state);
    setAddrPostalCode(ad.postalCode);
    setAddrType(ad.addressType);
    setAddrIsDefault(ad.isDefault);
    setIsAddressFormOpen(true);
  };

  const handleDeleteAddress = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;
    await deleteDoc(doc(db, 'users', userId, 'addresses', id));
    showToast("Address deleted", "info");
  };

  // Applied Coupon Code
  const handleApplyCoupon = () => {
    const found = promotions.find(p => p.code === couponCode.trim().toUpperCase());
    if (found) {
      setAppliedDiscountPercent(found.discount);
      showToast(`Coupon applied! Saved ${found.discount}% on products 🎉`, 'success');
    } else {
      showToast("Invalid promo code format or coupon expired.", "error");
    }
  };

  // Detailed Cash computations
  const getPricingTotals = () => {
    const productTotal = cartItems.reduce((sum, item) => sum + ((item.product.discountPrice || item.product.price) * item.quantity), 0);
    const discount = Math.round(productTotal * (appliedDiscountPercent / 100));
    const shippingFee = productTotal > 1500 ? 0 : 99; // Free shipping on parent orders above 1500
    const tax = Math.round((productTotal - discount) * 0.18); // 18% standard GST child care tax
    const finalTotal = productTotal - discount + shippingFee + tax;

    return { productTotal, discount, shippingFee, tax, finalTotal };
  };

  // PRIMARY CHECKOUT TRIGGER — PHASE 11 PAYMENT WITH AUTHENTIC RAZORPAY INTEGRATION
  const handleTriggerRazorpayPayment = async () => {
    const currentAddress = addresses.find(a => a.id === selectedAddressId);
    if (!currentAddress) {
      showToast("Please choose or enrollment a default shipping address.", "error");
      return;
    }

    const priceDetails = getPricingTotals();
    setIsProcessingPayment(true);
    setCheckoutError('');

    try {
      // 1. Send Order summary to Server for authentic Razorpay order ID creation
      const response = await fetch('/api/store/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: priceDetails.finalTotal,
          userId,
          items: cartItems.map(i => ({ productId: i.product.productId, quantity: i.quantity }))
        })
      });

      if (!response.ok) {
        throw new Error("Could not construct Razorpay order at server portal.");
      }

      const orderData = await response.json();

      // Check if standard Razorpay library checkout script is loaded successfully
      if (window.Razorpay) {
        const options = {
          key: orderData.key || 'rzp_test_simulatedkeyid',
          amount: orderData.amount,
          currency: orderData.currency || 'INR',
          name: 'GrowGood Dojo Kids Store',
          description: `GrowGood Store Order - ₹${priceDetails.finalTotal}`,
          order_id: orderData.id,
          handler: async (paymentResponse: any) => {
            try {
              // 2. Call backend verification signatures
              const verifyResponse = await fetch('/api/store/razorpay/verify-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_payment_id: paymentResponse.razorpay_payment_id,
                  razorpay_order_id: paymentResponse.razorpay_order_id,
                  razorpay_signature: paymentResponse.razorpay_signature,
                  userId
                })
              });

              const verifyData = await verifyResponse.json();

              if (verifyData.success) {
                // Payment verified successfully. Prepare Dropshipping Order write database
                await handleFulfillOrderAndEmptyCart(
                  verifyData.paymentId, 
                  verifyData.orderId, 
                  currentAddress, 
                  priceDetails
                );
              } else {
                showToast("Signature check mismatch. Payment compromised.", "error");
                setIsProcessingPayment(false);
              }
            } catch (err: any) {
              setCheckoutError(err.message || "Could not execute verifying handler.");
              setIsProcessingPayment(false);
            }
          },
          prefill: {
            name: currentAddress.fullName,
            contact: currentAddress.mobileNumber,
            email: email
          },
          theme: { color: '#6366f1' },
          modal: {
            ondismiss: () => {
              setIsProcessingPayment(false);
              showToast("Secure payment tunnel closed.", "info");
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // High-Fidelity Simulator fallback if client is sandbox loading offline
        showToast("Gateway connection is simulated down. Running high-fidelity checkout simulation...", "info");
        setTimeout(async () => {
          const simPaymentId = `pay_store_sim_${Math.random().toString(36).substring(2, 10)}`;
          const simOrderId = `order_store_sim_${Math.random().toString(36).substring(2, 10)}`;
          await handleFulfillOrderAndEmptyCart(simPaymentId, simOrderId, currentAddress, priceDetails);
        }, 1500);
      }
    } catch (err: any) {
      console.error(err);
      setCheckoutError("Invoice initialization failed: " + err.message);
      setIsProcessingPayment(false);
    }
  };

  // Create dropship orders + purge client carts
  const handleFulfillOrderAndEmptyCart = async (
    paymentId: string, 
    orderId: string, 
    shippingAddress: Address, 
    pricing: any
  ) => {
    try {
      const orderCol = collection(db, 'orders');
      const docId = `GG-ORD-${Date.now().toString().slice(-6)}`;
      
      const payload: Omit<Order, 'id'> = {
        orderId: docId,
        userId,
        email,
        items: cartItems.map(item => ({
          productId: item.product.productId,
          title: item.product.title,
          price: item.product.discountPrice || item.product.price,
          quantity: item.quantity,
          image: item.product.images[0],
          supplierId: item.product.supplierId,
          supplierSKU: item.product.supplierSKU,
          supplierPrice: item.product.supplierPrice
        })),
        shippingAddress,
        paymentId,
        paymentStatus: 'captured',
        orderStatus: 'Order Placed',
        pricing,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // 1. Write the Order Document
      await addDoc(orderCol, payload);

      // 2. Clear current client's carts in Firestore
      for (const item of cartItems) {
        await deleteDoc(doc(db, 'users', userId, 'carts', item.id));
      }

      setCheckoutOrderId(docId);
      setCheckoutStep('completed');
      setIsProcessingPayment(false);
      showToast("Order Placed Successfully! 🎁 Shipments synced with suppliers.", "success");
    } catch (err) {
      console.error("Order completion failed:", err);
      setCheckoutError("Order placed locally but database writing failed.");
      setIsProcessingPayment(false);
    }
  };

  // Searching instant triggers
  const getSearchedAndFilteredProducts = () => {
    let result = [...products];

    // Query filters
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.title.toLowerCase().includes(q) || 
        p.brand.toLowerCase().includes(q) || 
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== 'all') {
      result = result.filter(p => p.category === selectedCategory);
    }

    if (sortBy === 'priceLowHigh') {
      result.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
    } else if (sortBy === 'priceHighLow') {
      result.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'newArrivals') {
      // Keep natural order (newest first)
    }

    return result;
  };

  const filteredCollection = getSearchedAndFilteredProducts();

  return (
    <div id="growgood-kids-marketplace" className="min-h-screen bg-slate-905 text-slate-100 flex flex-col font-sans select-none antialiased">
      
      {/* 🛍 NAVIGATION & TOP BRAND HEADER HEADER */}
      <header className="bg-slate-950/90 border-b border-indigo-500/20 sticky top-0 z-40 backdrop-blur-md px-4 py-3 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Brand Logo */}
          <button 
            onClick={onBack} 
            className="flex items-center gap-2 text-left cursor-pointer group"
          >
            <div className="bg-indigo-600/20 p-2 rounded-xl border border-indigo-500/40 group-hover:bg-indigo-600 transition-colors">
              <ShoppingBag className="w-5 h-5 text-indigo-400 group-hover:text-white" />
            </div>
            <div>
              <h1 className="text-base font-black text-white tracking-wider uppercase flex items-center gap-1.5">
                <span>GrowGood Store</span>
                <span className="text-[9.5px] bg-indigo-500/20 text-indigo-300 font-extrabold px-1.5 py-0.2 rounded-md uppercase border border-indigo-500/30">MArketplace</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-bold">Smart curation for parents & kids aged 2–10</p>
            </div>
          </button>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-black uppercase text-slate-350">
            <button 
              onClick={() => { setActiveTab('home'); setSelectedProduct(null); }} 
              className={`hover:text-white transition-colors cursor-pointer select-none ${activeTab === 'home' ? 'text-indigo-400' : ''}`}
            >
              🏠 Dojo Home
            </button>
            <button 
              onClick={() => { setActiveTab('listing'); setSelectedProduct(null); }} 
              className={`hover:text-white transition-colors cursor-pointer select-none ${activeTab === 'listing' ? 'text-indigo-400' : ''}`}
            >
              📚 Browse Catalog
            </button>
            <button 
              onClick={() => setActiveTab('orders')} 
              className={`hover:text-white transition-colors cursor-pointer select-none ${activeTab === 'orders' ? 'text-indigo-400' : ''}`}
            >
              🚚 Match Shipments
            </button>
            {isOwnerAdmin && (
              <button 
                onClick={() => setActiveTab('admin')} 
                className={`bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 px-3 py-1 rounded-full text-[10.5px] font-black tracking-widest uppercase hover:bg-indigo-600 hover:text-white transition-all cursor-pointer`}
              >
                🛠️ Dojo Owner Admin
              </button>
            )}
          </nav>

          {/* Interactive controls */}
          <div className="flex items-center gap-3">
            {/* View Cart Pill */}
            <button
              onClick={() => { setActiveTab('cart'); setCheckoutStep('cart'); }}
              className="bg-slate-900 hover:bg-indigo-600/30 border border-slate-800 text-slate-100 font-black px-4 py-2 rounded-full text-xs flex items-center gap-2 cursor-pointer transition-all hover:scale-103 shadow-md"
            >
              <ShoppingCart className="w-4 h-4 text-indigo-400" />
              <span className="bg-indigo-650 text-white text-[10.5px] font-black px-2 py-0.5 rounded-full leading-none">
                {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </button>

            {/* Back to main Dashboard Button */}
            <button
              onClick={onBack}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs px-4 py-2 rounded-full cursor-pointer transition-colors shadow-md hidden sm:block"
            >
              Back to Playground
            </button>
          </div>
        </div>
      </header>

      {/* 🔮 SECONDARY BANNER SECTION ONLY FOR DIRECT SEARCH ACCESS */}
      {activeTab !== 'admin' && (
        <div className="bg-slate-950 px-4 py-3 flex-none">
          <div className="max-w-4xl mx-auto relative">
            <div className="relative rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 flex items-center">
              <Search className="h-4 w-4 text-slate-400 mr-2" />
              <input
                type="text"
                placeholder="Search Parent Picks, STEM Projects, Soft cotton Wearables..."
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeTab === 'home') setActiveTab('listing');
                }}
                className="w-full bg-transparent text-xs text-white focus:outline-none placeholder-slate-500 font-medium"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="p-0.5 text-slate-400 hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Instant Suggestions Box */}
            <AnimatePresence>
              {searchFocused && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="absolute left-0 right-0 top-full mt-1.5 bg-slate-900 border border-slate-750 rounded-2xl p-4 shadow-2xl z-50 text-left text-xs space-y-3"
                >
                  <div>
                    <span className="text-[10px] text-slate-450 font-black uppercase tracking-wider block mb-1.5">🔥 Trending Searches</span>
                    <div className="flex flex-wrap gap-2">
                      {trendingSearches.map((term) => (
                        <button 
                          key={term}
                          onClick={() => {
                            setSearchQuery(term);
                            setActiveTab('listing');
                          }}
                          className="bg-slate-950 hover:bg-indigo-600 border border-slate-800 hover:border-indigo-400 text-slate-350 hover:text-white px-2.5 py-1 rounded-lg font-semibold cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-2">
                    <span className="text-[10px] text-slate-450 font-black uppercase tracking-wider block mb-1.5">⭐ Recommended Categories</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {['STEM Learning', 'Books', 'Toys & Games', 'Creative Kits'].map((cat) => (
                        <button 
                          key={cat}
                          onClick={() => {
                            setSelectedCategory(cat);
                            setActiveTab('listing');
                          }}
                          className="text-left py-1 text-slate-400 hover:text-white font-bold inline-block hover:underline cursor-pointer"
                        >
                          • {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* 🚀 BODY CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          
          {/* ========================================================== */}
          {/* TAB 1: HOME PAGE */}
          {/* ========================================================== */}
          {activeTab === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8 text-left"
            >
              {/* BRAND HERO PROMOTION BANNER */}
              <div className="relative rounded-3.5xl overflow-hidden bg-gradient-to-r from-purple-900 via-indigo-950 to-slate-950 border border-indigo-500/20 p-6 md:p-10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-4 max-w-xl">
                  <span className="bg-indigo-500/25 border border-indigo-400/30 text-indigo-300 font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-widest inline-block">
                    📢 Mid-Summer Parent's Festival is Live
                  </span>
                  <h2 className="text-2xl md:text-3.5xl font-black text-white leading-tight tracking-tight">
                    Unleash Your Child's <span className="bg-gradient-to-r from-indigo-400 to-amber-300 bg-clip-text text-transparent">Imaginative Geniuses!</span>
                  </h2>
                  <p className="text-xs text-slate-350 leading-relaxed font-semibold">
                    Get up to <strong className="text-amber-300">40% Off Select STEM Learning Kits</strong>, non-toxic Japanese origami, orthopedic school packs, and organic cotton sleep outfits. Guaranteed 100% Kid Safe & COPPA certified sandbox material.
                  </p>
                  
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      onClick={() => { setSelectedCategory('STEM Learning'); setActiveTab('listing'); }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-black px-5 py-3 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-lg cursor-pointer"
                    >
                      <span>Explore Science & STEM</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { setSelectedCategory('all'); setActiveTab('listing'); }}
                      className="bg-slate-900 hover:bg-slate-800 border-2 border-slate-800 text-white font-black px-5 py-3 rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      Shop Whole Catalog
                    </button>
                  </div>
                </div>

                {/* Banner Graphic Vector */}
                <div className="relative w-48 h-48 md:w-60 md:h-60 flex-none bg-slate-900/40 rounded-3xl border border-slate-800 flex items-center justify-center p-4">
                  <div className="absolute inset-0 bg-indigo-500/5 animate-pulse rounded-3xl" />
                  <img 
                    src="https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=400&q=80" 
                    alt="Space kit"
                    className="w-full h-full object-cover rounded-2xl shadow-md rotate-3"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-2 right-2 bg-indigo-600 text-[9px] font-black uppercase text-white px-2 py-0.5 rounded-full">
                    KID SCIENTIST PICK
                  </div>
                </div>
              </div>

              {/* CATEGORIES GRID CAROUSEL */}
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-slate-950/40 p-3.5 rounded-2xl border border-slate-850">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">👶</span>
                    <h3 className="text-sm font-black text-white uppercase tracking-tight">Shop By Childhood Category</h3>
                  </div>
                  <span className="text-[10px] text-indigo-400 font-extrabold uppercase">12 Essential Categories</span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {categoriesList.map((cat, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setActiveTab('listing');
                      }}
                      className="bg-slate-900/60 hover:bg-indigo-950/40 border border-slate-850 hover:border-indigo-500/30 p-4 rounded-2.5xl text-center transition-all cursor-pointer group"
                    >
                      <div className="w-11 h-11 bg-slate-950 rounded-2xl mx-auto mb-2 flex items-center justify-center border border-slate-800 group-hover:bg-indigo-600 transition-colors">
                        <span className="text-base group-hover:scale-110 transition-transform">
                          {cat.includes('Toy') ? '🎪' : cat.includes('Book') ? '📚' : cat.includes('Sport') ? '⚽' : cat.includes('School') ? '🎒' : cat.includes('STEM') ? '🌌' : cat.includes('Art') ? '🎨' : cat.includes('Clothing') ? '👕' : cat.includes('Foot') ? '👟' : cat.includes('Care') ? '🍼' : cat.includes('Pick') ? '💝' : cat.includes('KIT') ? '🔧' : '✨'}
                        </span>
                      </div>
                      <p className="text-[11px] font-black text-white leading-tight group-hover:underline">{cat}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* TRIPLE GRIDS: RECOMMENDED | TRENDING | DEALS BLOCK */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6.5">
                
                {/* GRID 1: DEALS OF THE HOUR */}
                <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
                    <span className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" /> High Discount Deals
                    </span>
                    <span className="text-[9.5px] bg-red-955 text-red-400 font-extrabold px-1.5 py-0.2 rounded-full leading-none">ENDS TONIGHT</span>
                  </div>

                  {products.slice(0, 3).map((p) => {
                    const discount = p.discountPrice ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0;
                    return (
                      <div 
                        key={p.productId} 
                        onClick={() => handleSelectProduct(p)}
                        className="flex items-center gap-2.5 p-1 bg-slate-950/30 border border-transparent hover:border-slate-800 rounded-xl transition-all cursor-pointer"
                      >
                        <img 
                          src={p.images[0]} 
                          alt={p.title} 
                          className="w-12 h-12 object-cover rounded-lg"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[11px] font-black text-white truncate">{p.title}</h4>
                          <p className="text-[10px] text-slate-400 font-bold mt-0.5">{p.brand}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10.5px] font-black text-white">₹{p.discountPrice || p.price}</span>
                          {discount > 0 && <span className="block text-[8px] font-black text-emerald-400 leading-none">-{discount}% OFF</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* GRID 2: FEATURED & TRENDING SELECTIONS */}
                <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
                    <span className="text-xs font-black text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-indigo-400" /> Hot Parent Picks
                    </span>
                    <span className="text-[9.5px] text-slate-450 font-bold">TOP RATED</span>
                  </div>

                  {products.slice(3, 6).map((p) => (
                    <div 
                      key={p.productId} 
                      onClick={() => handleSelectProduct(p)}
                      className="flex items-center gap-2.5 p-1 bg-slate-950/30 border border-transparent hover:border-slate-800 rounded-xl transition-all cursor-pointer"
                    >
                      <img 
                        src={p.images[0]} 
                        alt={p.title} 
                        className="w-12 h-12 object-cover rounded-lg"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[11px] font-black text-white truncate">{p.title}</h4>
                        <p className="text-[10px] font-bold text-slate-400 mt-0.5">★ {p.rating} ({p.reviewsCount} reviews)</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10.5px] font-extrabold text-white">₹{p.discountPrice || p.price}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* GRID 3: DROPSHIP GUARANTEE PANEL */}
                <div className="bg-indigo-950/20 border-2 border-dashed border-indigo-500/20 p-5 rounded-3xl space-y-4">
                  <div className="flex items-center gap-1.5 border-b border-indigo-900/30 pb-2.5">
                    <Shield className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-black text-indigo-300 uppercase tracking-wider">True Dropship Ledger</span>
                  </div>

                  <p className="text-[11px] leading-relaxed text-indigo-200/80 font-semibold text-center md:text-left">
                    GrowGood secures child goods immediately from accredited wholesalers at live payment verification. Hand-inspected with premium protection.
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-center text-[10px] bg-slate-950/60 p-3 rounded-2xl border border-slate-850 text-slate-350">
                    <div>
                      <span className="block text-[8.5px] text-slate-500 uppercase font-black">Transport partners</span>
                      <strong className="text-white mt-1 block">Express Courier</strong>
                    </div>
                    <div>
                      <span className="block text-[8.5px] text-slate-500 uppercase font-black">Average dispatch</span>
                      <strong className="text-white mt-1 block">24-48 Hours</strong>
                    </div>
                  </div>

                  <div className="text-center text-[9.5px] text-slate-450 font-extrabold uppercase">
                    🔒 Protected under parent secure checkout guarantees.
                  </div>
                </div>

              </div>

              {/* RECENTLY VIEWED CONTAINER */}
              {recentlyViewed.length > 0 && (
                <div className="space-y-3 bg-slate-950/30 p-4.5 rounded-3xl border border-slate-850">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Clock className="w-4 h-4" /> Recently Visited by you
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {recentlyViewed.map((item) => (
                      <div 
                        key={item.productId}
                        onClick={() => handleSelectProduct(item)}
                        className="bg-slate-900 hover:bg-slate-850 p-2 rounded-xl text-left border border-slate-805 transition-all text-xs cursor-pointer flex items-center gap-2"
                      >
                        <img 
                          src={item.images[0]} 
                          alt={item.title} 
                          className="w-10 h-10 object-cover rounded-lg"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-extrabold text-white truncate">{item.title}</p>
                          <p className="text-[10px] text-slate-405 font-bold mt-0.5">₹{item.discountPrice || item.price}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </motion.div>
          )}

          {/* ========================================================== */}
          {/* TAB 2: PRODUCT LISTINGS PORTAL */}
          {/* ========================================================== */}
          {activeTab === 'listing' && (
            <motion.div 
              key="listing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-6 text-left"
            >
              {/* FILTER BAR SLIDER SIDEBAR */}
              <div className="space-y-4">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-5">
                  <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
                    <span className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                      <SlidersHorizontal className="w-4 h-4 text-indigo-400" /> Filter & Sort
                    </span>
                    <button 
                      onClick={() => {
                        setSelectedCategory('all');
                        setSelectedAge('all');
                        setSortBy('popularity');
                      }}
                      className="text-[10px] text-slate-500 font-extrabold hover:text-white select-none underline cursor-pointer"
                    >
                      Clear Fits
                    </button>
                  </div>

                  {/* Filter : Category Select */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-450 font-black uppercase tracking-wider block">Primary Categories</span>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full bg-slate-950 text-xs text-white p-2 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="all">📚 All Categories ({products.length})</option>
                      {categoriesList.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Filter : Sort Option */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-450 font-black uppercase tracking-wider block">Rank Sort Match</span>
                    <select
                      value={sortBy}
                      onChange={(e: any) => setSortBy(e.target.value)}
                      className="w-full bg-slate-950 text-xs text-white p-2 rounded-xl border border-slate-800 focus:outline-none"
                    >
                      <option value="popularity">🔥 High Popularity</option>
                      <option value="priceLowHigh">📈 Price Low to High</option>
                      <option value="priceHighLow">📉 Price High to Low</option>
                      <option value="newArrivals">✨ Newest Releases</option>
                      <option value="rating">⭐ Best Customer Rated</option>
                    </select>
                  </div>

                  {/* Pricing limitation slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] text-slate-455 uppercase font-black">
                      <span>Max Price Limit</span>
                      <strong className="text-white">₹{priceRange}</strong>
                    </div>
                    <input
                      type="range"
                      min="300"
                      max="6000"
                      step="100"
                      value={priceRange}
                      onChange={(e) => setPriceRange(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 rounded-lg cursor-pointer bg-slate-950"
                    />
                  </div>

                  {/* Safety Sandbox Checkbox */}
                  <div className="bg-indigo-950/15 p-3 rounded-2xl border border-indigo-900/30 text-[10.5px] leading-snug font-semibold text-indigo-305 text-center">
                    🌿 Free delivery applies automatically to parent checkout orders above ₹1,500.
                  </div>
                </div>
              </div>

              {/* MAIN PRODUCTS LIST BAR */}
              <div className="lg:col-span-3 space-y-4">
                
                {/* Search query tag feedback */}
                <div className="flex justify-between items-center bg-slate-900 px-4 py-3 rounded-2.5xl border border-slate-800">
                  <span className="text-xs font-black text-white">
                    {filteredCollection.length} {filteredCollection.length === 1 ? 'Product match found' : 'Products listed below'}
                  </span>
                  {selectedCategory !== 'all' && (
                    <span className="bg-indigo-500/15 border border-indigo-500/20 text-[10px] font-black text-indigo-300 px-2.5 py-0.5 rounded-full capitalize">
                      Filtered: {selectedCategory}
                    </span>
                  )}
                </div>

                {filteredCollection.length === 0 ? (
                  <div className="bg-slate-900 rounded-3.5xl p-16 text-center border border-slate-800 space-y-4">
                    <span className="text-4xl block">🔍</span>
                    <h4 className="text-sm font-black text-white">No products found fitting filters</h4>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                      Try searching with other generic terms like "STEM", "Books", "Organic" or reset category filters above.
                    </p>
                    <button
                      onClick={() => { setSelectedCategory('all'); setSearchQuery(''); }}
                      className="bg-indigo-650 hover:bg-indigo-600 text-white font-black text-xs px-4 py-2 rounded-xl cursor-not-allowed cursor-pointer"
                    >
                      Clear Search Parameters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredCollection.map((p) => {
                      const discount = p.discountPrice ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0;
                      return (
                        <div
                          key={p.productId}
                          onClick={() => handleSelectProduct(p)}
                          className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-3.5xl p-3.5 space-y-3.5 transition-all hover:scale-[1.025] hover:shadow-2xl cursor-pointer text-left flex flex-col justify-between"
                        >
                          {/* Image Box */}
                          <div className="relative aspect-square rounded-2.5xl overflow-hidden bg-slate-950 flex items-center justify-center border border-slate-850">
                            {discount > 0 && (
                              <span className="absolute top-2.5 left-2.5 bg-emerald-500 text-white font-black uppercase text-[8.5px] px-2 py-0.6 rounded-full tracking-widest leading-none z-10 shadow-md">
                                SAVED {discount}%
                              </span>
                            )}
                            <img
                              src={p.images[0]}
                              alt={p.title}
                              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute bottom-2 right-2 bg-slate-950/80 px-2 py-0.5 rounded-full text-[9px] text-slate-400 font-extrabold tracking-wide uppercase">
                              {p.category}
                            </div>
                          </div>

                          {/* Detail block */}
                          <div className="space-y-1.5 flex-1 flex flex-col justify-between">
                            <div>
                              <p className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest">{p.brand}</p>
                              <h3 className="text-xs font-black text-white leading-tight line-clamp-2 mt-0.5">{p.title}</h3>
                              <p className="text-[10px] text-slate-400 font-bold mt-1">★ {p.rating} ({p.reviewsCount} verified reviews)</p>
                            </div>

                            <div className="flex justify-between items-baseline pt-2">
                              <div>
                                <span className="font-extrabold text-white text-[13px]">₹{p.discountPrice || p.price}</span>
                                {p.discountPrice && (
                                  <span className="text-[10.5px] text-slate-500 line-through ml-1.5">₹{p.price}</span>
                                )}
                              </div>
                              <span className="text-[9px] text-indigo-200 font-black">{p.shippingTime} delivery</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            </motion.div>
          )}

          {/* ========================================================== */}
          {/* TAB 3: PRODUCT DETAIL VIEW PAGE */}
          {/* ========================================================== */}
          {activeTab === 'details' && selectedProduct && (
            <motion.div 
              key="details"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 text-left"
            >
              <button 
                onClick={() => setActiveTab('listing')}
                className="inline-flex items-center gap-1.5 text-indigo-400 font-black text-xs select-none hover:text-indigo-300 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back to listings
              </button>

              <div className="bg-slate-900 border border-slate-800 rounded-3.5xl p-5 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* GALLERY BLOCK */}
                <div className="space-y-4">
                  <div className="aspect-square bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 flex items-center justify-center p-2 relative">
                    <img 
                      src={previewImage} 
                      alt="Product Gallery Main" 
                      className="w-full h-full object-cover rounded-2xl"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Thumbnail slider */}
                  {selectedProduct.images.length > 1 && (
                    <div className="flex gap-2.5 overflow-x-auto py-1">
                      {selectedProduct.images.map((img, i) => (
                        <button
                          key={i}
                          onClick={() => setPreviewImage(img)}
                          className={`w-14 h-14 rounded-xl overflow-hidden bg-slate-950 border-2 flex-none cursor-not-allowed cursor-pointer transition-all ${
                            previewImage === img ? 'border-indigo-500' : 'border-slate-800'
                          }`}
                        >
                          <img src={img} alt="Thumb" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* PURCHASE PANEL DETAIL BLOCK */}
                <div className="space-y-5 flex flex-col justify-between">
                  
                  <div className="space-y-2.5">
                    <span className="bg-indigo-950 border border-indigo-900/60 text-indigo-305 font-black text-[9.5px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      {selectedProduct.category}
                    </span>
                    <h2 className="text-xl md:text-2xl font-black text-white leading-snug tracking-tight">{selectedProduct.title}</h2>
                    <p className="text-xs text-indigo-200/80 font-bold">Manufactured by: <strong className="text-white">{selectedProduct.brand}</strong></p>

                    <p className="text-[11.5px] text-slate-400 leading-relaxed font-semibold">
                      {selectedProduct.description}
                    </p>

                    {/* Ratings and review badge summary */}
                    <div className="flex items-center gap-2 bg-slate-950/60 p-3 rounded-2xl border border-slate-850">
                      <span className="text-amber-300 text-sm">★★★★★</span>
                      <span className="text-xs font-black text-white">{selectedProduct.rating} / 5</span>
                      <span className="text-[10px] text-slate-500 font-bold">({selectedProduct.reviewsCount} customer parent reviews)</span>
                    </div>
                  </div>

                  {/* Price breakdown and purchasing actions */}
                  <div className="space-y-4 pt-4 border-t border-slate-850">
                    <div className="flex justify-between items-baseline">
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase font-bold text-slate-400">Total Consumer Cost</span>
                        <div className="flex items-baseline mt-1">
                          <strong className="text-xl md:text-2xl font-black text-white">₹{selectedProduct.discountPrice || selectedProduct.price}</strong>
                          {selectedProduct.discountPrice && (
                            <span className="text-slate-500 line-through text-xs ml-2">₹{selectedProduct.price}</span>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 block uppercase font-bold text-slate-400">Inventory Status</span>
                        {selectedProduct.stockStatus === 'in_stock' ? (
                          <strong className="text-emerald-450 text-[11px] font-black uppercase mt-1 block">🟢 In Stock & Ready</strong>
                        ) : (
                          <strong className="text-amber-450 text-[11px] font-black uppercase mt-1 block">🟡 Limited Stock Left</strong>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        onClick={() => handleAddToCart(selectedProduct, 1)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>Add To Parent Cart</span>
                      </button>

                      <button
                        onClick={async () => {
                          await handleAddToCart(selectedProduct, 1);
                          setActiveTab('cart');
                          setCheckoutStep('cart');
                        }}
                        className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-black py-3 rounded-xl text-xs flex items-center justify-center transition-colors cursor-pointer"
                      >
                        Buy Now
                      </button>
                    </div>

                    {/* Delivery metadata policy specs */}
                    <div className="text-[10px] text-slate-450 space-y-2 border-t border-slate-850 pt-3">
                      <p>🚚 <strong>Standard Delivery:</strong> Dispatched within 24 hours. Received in <b>{selectedProduct.shippingTime}</b>.</p>
                      <p>✨ <strong>Parent friendly guarantee:</strong> Easy 7-day hassle-free returns. COPPA children-safety certified materials.</p>
                    </div>
                  </div>

                </div>

              </div>
            </motion.div>
          )}

          {/* ========================================================== */}
          {/* TAB 4: SHOPPING CART DRAW VIEW */}
          {/* ========================================================== */}
          {activeTab === 'cart' && (
            <motion.div 
              key="cart"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 text-left"
            >
              
              {/* CART STEPS TIMELINE HEADER */}
              <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 flex justify-between items-center text-xs">
                <span className={`font-black uppercase tracking-wider ${checkoutStep === 'cart' ? 'text-indigo-400' : 'text-slate-400'}`}>1. Summary ({cartItems.length})</span>
                <span className="text-slate-700">➔</span>
                <span className={`font-black uppercase tracking-wider ${checkoutStep === 'address' ? 'text-indigo-400' : 'text-slate-700'}`}>2. Address Destination</span>
                <span className="text-slate-700">➔</span>
                <span className={`font-black uppercase tracking-wider ${checkoutStep === 'summary' ? 'text-indigo-400' : 'text-slate-705'}`}>3. Review & Pay</span>
              </div>

              {checkoutStep === 'cart' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6.5">
                  {/* LEFT COLUMN: LIST ITEMS */}
                  <div className="lg:col-span-2 space-y-3">
                    {cartItems.length === 0 ? (
                      <div className="bg-slate-900 border border-slate-800 rounded-3.5xl p-16 text-center space-y-3">
                        <ShoppingBag className="w-12 h-12 text-slate-650 mx-auto" />
                        <h4 className="text-sm font-black text-white">Your parent shopping cart is empty</h4>
                        <p className="text-[11px] text-slate-550 max-w-sm mx-auto">
                          Browse the high-fidelity collection to enlist educational stories, STEM physics spinners, and premium cotton wear!
                        </p>
                        <button
                          onClick={() => setActiveTab('listing')}
                          className="bg-indigo-650 hover:bg-indigo-600 text-white font-black px-4 py-2 rounded-xl text-xs cursor-pointer"
                        >
                          Shop listed products
                        </button>
                      </div>
                    ) : (
                      cartItems.map((item) => (
                        <div 
                          key={item.id} 
                          className="bg-slate-900 border border-slate-800 rounded-3xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3 w-full sm:w-auto">
                            <img 
                              src={item.product.images[0]} 
                              alt={item.product.title} 
                              className="w-14 h-14 object-cover rounded-xl"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <span className="text-[10px] text-indigo-400 font-extrabold uppercase">{item.product.brand}</span>
                              <h4 className="text-xs font-black text-white mt-0.5">{item.product.title}</h4>
                              <p className="text-[10px] text-slate-400 font-bold">Standard price: ₹{item.product.discountPrice || item.product.price}</p>
                            </div>
                          </div>

                          {/* Incrementor + Remove trigger */}
                          <div className="flex items-center justify-between sm:justify-end gap-x-5 w-full sm:w-auto mt-2 sm:mt-0">
                            <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-850">
                              <button 
                                onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                className="text-slate-400 hover:text-white"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-[11.5px] font-black text-white min-w-5 text-center">{item.quantity}</span>
                              <button 
                                onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                className="text-slate-400 hover:text-white"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className="text-red-400 hover:text-red-350 p-1 bg-red-950/20 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* RIGHT COLUMN: PRICE BREAKDOWN DETAILS */}
                  <div className="space-y-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                      <h4 className="text-xs font-black text-white uppercase tracking-widest block border-b border-slate-850 pb-2 flex items-center justify-between">
                        <span>Cart Total cost</span>
                        <span className="text-[10px] text-slate-450 font-bold">GST Standard India</span>
                      </h4>

                      {/* Promo entry coupon box */}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="PROMO CODE"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          className="flex-1 bg-slate-950 text-xs border border-slate-800 rounded-xl px-2.5 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 uppercase font-black"
                        />
                        <button
                          onClick={handleApplyCoupon}
                          className="bg-indigo-600 hover:bg-indigo-500 rounded-xl px-4 text-xs font-black text-white cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>

                      {/* computations list */}
                      <div className="text-xs space-y-2.5 text-slate-350 border-t border-slate-850 pt-3">
                        <div className="flex justify-between">
                          <span>Subtotal Items cost:</span>
                          <strong className="text-slate-200">₹{getPricingTotals().productTotal}</strong>
                        </div>
                        {appliedDiscountPercent > 0 && (
                          <div className="flex justify-between text-emerald-400">
                            <span>Promotional Savings ({appliedDiscountPercent}%):</span>
                            <strong>-₹{getPricingTotals().discount}</strong>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>Shipping transport:</span>
                          <strong className="text-slate-200">
                            {getPricingTotals().shippingFee === 0 ? '🟢 FREE' : `₹${getPricingTotals().shippingFee}`}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Integrated GST (18%):</span>
                          <strong className="text-slate-200">₹{getPricingTotals().tax}</strong>
                        </div>
                        <div className="flex justify-between text-white font-black text-sm border-t border-slate-850 pt-3">
                          <span>Grand Final Total:</span>
                          <strong className="text-xl md:text-2xl font-black text-indigo-400 font-indigo-300">₹{getPricingTotals().finalTotal}</strong>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          if (cartItems.length === 0) {
                            showToast("Add products to checkout first!", "error");
                          } else {
                            setCheckoutStep('address');
                          }
                        }}
                        disabled={cartItems.length === 0}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3 rounded-xl text-xs transition-colors cursor-pointer text-center block disabled:opacity-50 font-black uppercase tracking-wider"
                      >
                        Enter Address Selection
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ======================= STEP 2: ADDRESS MANAGEMENT SELECTION ======================= */}
              {checkoutStep === 'address' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-900 border border-slate-800 p-4.5 rounded-3xl">
                    <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-wider">Configure shipping targets</h4>
                      <p className="text-[10px] text-slate-400 leading-none">Select your registered home destination or add a new parent delivery form.</p>
                    </div>

                    <button
                      onClick={() => {
                        setEditingAddress(null);
                        setAddrFullName('');
                        setAddrMobile('');
                        setAddrHouse('');
                        setAddrStreet('');
                        setAddrLandmark('');
                        setAddrCity('');
                        setAddrState('');
                        setAddrPostalCode('');
                        setIsAddressFormOpen(true);
                      }}
                      className="bg-indigo-650 hover:bg-indigo-600 text-white font-black px-3.5 py-2 rounded-xl text-[11px] cursor-pointer"
                    >
                      + Add New Address
                    </button>
                  </div>

                  {/* Addresses interactive list */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((a) => (
                      <div 
                        key={a.id}
                        onClick={() => setSelectedAddressId(a.id)}
                        className={`p-4 rounded-3xl cursor-pointer text-left border-2 flex flex-col justify-between h-44 transition-all ${
                          selectedAddressId === a.id 
                            ? 'border-indigo-500 bg-indigo-950/15' 
                            : 'border-slate-800 bg-slate-900'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] bg-indigo-905 text-indigo-300 font-black px-2 py-0.5 rounded-md uppercase tracking-widest">{a.addressType} Destination</span>
                            {a.isDefault && <span className="text-[9px] text-emerald-400 font-extrabold bg-emerald-950/30 px-2 py-0.5 rounded-md uppercase">Default</span>}
                          </div>
                          
                          <p className="font-extrabold text-white text-[12.5px] pt-1">{a.fullName} — {a.mobileNumber}</p>
                          <p className="text-[11px] text-slate-350 line-clamp-2 leading-tight">
                            {a.houseNumber}, {a.street}, {a.landmark && `${a.landmark},`} {a.city}, {a.state} — {a.postalCode}
                          </p>
                        </div>

                        {/* Controls */}
                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-850">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditAddress(a);
                            }}
                            className="bg-slate-955 text-slate-300 hover:text-white px-2.5 py-1 text-[10px] font-black rounded-lg cursor-not-allowed cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteAddress(a.id);
                            }}
                            className="bg-red-955 text-red-400 hover:text-red-350 px-2.5 py-1 text-[10px] font-black rounded-lg cursor-not-allowed cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* BOTTOM STEP CONTROL COUPLING BUTTONS */}
                  <div className="flex justify-between items-center bg-slate-900 p-4.5 rounded-3xl border border-slate-800">
                    <button
                      onClick={() => setCheckoutStep('cart')}
                      className="text-slate-400 select-none hover:text-white font-extrabold text-xs cursor-pointer"
                    >
                      ⬅ Back to summary
                    </button>

                    <button
                      onClick={() => {
                        if (!selectedAddressId) {
                          showToast("Please choose or add shipping details first", "error");
                        } else {
                          setCheckoutStep('summary');
                        }
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-black px-6 py-2.5 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>Proceed to final review</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ======================= STEP 3: FINAL REVIEW ORDER & SECURE PAY ======================= */}
              {checkoutStep === 'summary' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6.5 text-left">
                  
                  {/* LEFT: PRODUCTS SUMMARY LIST & ADDRESS CONFIRM */}
                  <div className="lg:col-span-2 space-y-4">
                    
                    {/* Shipping Address confirmed panel */}
                    <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 space-y-2">
                      <span className="text-[10px] text-indigo-400 font-extrabold uppercase">Destination Shipping Details</span>
                      {addresses.find(a => a.id === selectedAddressId) && (
                        <div>
                          <p className="font-extrabold text-white text-xs">{addresses.find(a => a.id === selectedAddressId)?.fullName} — {addresses.find(a => a.id === selectedAddressId)?.mobileNumber}</p>
                          <p className="text-[10.5px] text-slate-400">{addresses.find(a => a.id === selectedAddressId)?.houseNumber}, {addresses.find(a => a.id === selectedAddressId)?.street}, {addresses.find(a => a.id === selectedAddressId)?.city}, {addresses.find(a => a.id === selectedAddressId)?.state} — {addresses.find(a => a.id === selectedAddressId)?.postalCode}</p>
                        </div>
                      )}
                    </div>

                    {/* Brief Items summarized list */}
                    <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 space-y-3">
                      <span className="text-[10px] text-indigo-401 font-extrabold uppercase block border-b border-slate-850 pb-2">Your listed Products for Aarav</span>
                      
                      {cartItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-4 py-1.5 text-xs text-slate-300">
                          <div className="flex items-center gap-2.5">
                            <img src={item.product.images[0]} alt="p" className="w-8 h-8 object-cover rounded-lg" referrerPolicy="no-referrer" />
                            <span className="font-extrabold text-white max-w-xs truncate">{item.product.title}</span>
                          </div>
                          <span>₹{item.product.discountPrice || item.product.price} ({item.quantity} units)</span>
                        </div>
                      ))}
                    </div>

                  </div>

                  {/* RIGHT: COST BREAKDOWN PROOF & BUTTON TRIGGER */}
                  <div className="space-y-4">
                    <div className="bg-slate-900 p-5 rounded-3xl border border-indigo-500/30 space-y-4">
                      <h4 className="text-xs font-black text-indigo-300 uppercase tracking-widest block border-b border-slate-850 pb-2 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-indigo-400" /> Secure payment proof
                      </h4>

                      <div className="text-xs space-y-3 text-slate-400">
                        <div className="flex justify-between">
                          <span>Items Sum total:</span>
                          <span className="text-white">₹{getPricingTotals().productTotal}</span>
                        </div>
                        {appliedDiscountPercent > 0 && (
                          <div className="flex justify-between text-emerald-400">
                            <span>Promo Saved ({appliedDiscountPercent}%):</span>
                            <span>-₹{getPricingTotals().discount}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>Delivery transport fee:</span>
                          <span className="text-white">{getPricingTotals().shippingFee === 0 ? 'FREE' : `₹${getPricingTotals().shippingFee}`}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>GST child care (18%):</span>
                          <span className="text-white">₹{getPricingTotals().tax}</span>
                        </div>
                        <div className="flex justify-between text-white font-black text-sm border-t border-slate-850 pt-3">
                          <span>Invoice Final Amount:</span>
                          <strong className="text-xl md:text-2xl font-black text-indigo-400 font-indigo-300">₹{getPricingTotals().finalTotal}</strong>
                        </div>
                      </div>

                      {checkoutError && (
                        <div className="bg-red-950/40 p-3 rounded-2xl border border-red-900/35 text-[10px] text-red-400">
                          ⚠️ {checkoutError}
                        </div>
                      )}

                      <button
                        onClick={handleTriggerRazorpayPayment}
                        disabled={isProcessingPayment}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3 rounded-xl text-xs flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 font-black uppercase tracking-wider"
                      >
                        {isProcessingPayment ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Dispatching Transaction...</span>
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-4 h-4" />
                            <span>Confirm Secured Payment</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => setCheckoutStep('address')}
                        className="w-full text-center text-slate-500 hover:text-white font-extrabold text-[11px] uppercase tracking-wider block"
                      >
                        Change Address
                      </button>
                    </div>
                  </div>

                </div>
              )}

              {/* ======================= STEP 4 COMPLETED PAYMENT CONFIRMATION SUCCESS ======================= */}
              {checkoutStep === 'completed' && (
                <div className="bg-slate-900 border-2 border-dashed border-indigo-500/20 max-w-xl mx-auto rounded-3.5xl p-8 text-center space-y-6 animate-pulse scale-[1.01]">
                  <div className="w-16 h-16 bg-indigo-600/20 border border-indigo-500/30 rounded-full mx-auto flex items-center justify-center shadow-lg">
                    <CheckCircle2 className="w-10 h-10 text-indigo-400 animate-bounce" />
                  </div>

                  <div className="space-y-2">
                    <span className="bg-emerald-500/10 text-emerald-400 font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-widest border border-emerald-500/20 inline-block">Order Confirmed</span>
                    
                    <h3 className="text-lg md:text-xl font-black text-white px-4 leading-snug">
                      Your GrowGood Dojo Shipment is successfully recorded!
                    </h3>
                    
                    <p className="text-[11px] text-slate-400 px-3 font-semibold leading-relaxed">
                      Thank you for purchasing. Since we operate under a streamlined <strong>Dropshipping platform model</strong>, your order receipt reference has already been routed to our wholasell suppliers live for prompt transport packaging.
                    </p>
                  </div>

                  <div className="bg-slate-950/80 p-4.5 rounded-2.5xl text-left text-xs space-y-2.5 border border-slate-855 text-slate-350">
                    <div className="flex justify-between">
                      <span>Assigned Order display ID:</span>
                      <strong className="text-white font-mono">{checkoutOrderId}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Carrier:</span>
                      <strong className="text-white">Express Air courier</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Timelines:</span>
                      <strong className="text-indigo-400">Within 2 to 4 Days</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 justify-center">
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-black px-5 py-2.5 rounded-xl text-xs cursor-pointer shadow-md"
                    >
                      Track My Orders
                    </button>
                    <button
                      onClick={() => { setActiveTab('home'); setSelectedProduct(null); }}
                      className="bg-slate-800 hover:bg-slate-705 text-white font-black px-5 py-2.5 rounded-xl text-xs cursor-pointer"
                    >
                      Return to Storefront
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          )}

          {/* ========================================================== */}
          {/* TAB 5: MY ORDERS TRACKING TAB */}
          {/* ========================================================== */}
          {activeTab === 'orders' && (
            <motion.div 
              key="orders"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 text-left max-w-4xl mx-auto"
            >
              <div className="flex justify-between items-center border-b border-indigo-500/20 pb-4">
                <div>
                  <h2 className="text-lg font-black text-white tracking-widest uppercase flex items-center gap-1.5 leading-none">
                    <Truck className="w-5 h-5 text-indigo-400" /> Track family Shipments
                  </h2>
                  <p className="text-[10px] text-slate-400 font-bold mt-1">
                    Complete live database of registered parent orders for the explorer account
                  </p>
                </div>

                <span className="text-xs bg-slate-900 border border-slate-800 text-slate-300 px-3.5 py-1.5 rounded-xl font-black">{myOrders.length} Completed Purchases</span>
              </div>

              {myOrders.length === 0 ? (
                <div className="bg-slate-900 border border-slate-850 p-16 text-center rounded-3.5xl space-y-3">
                  <Package className="w-12 h-12 text-slate-650 mx-auto" />
                  <p className="text-xs text-slate-400 font-bold">No registered custom purchases logged for your account.</p>
                  <button
                    onClick={() => setActiveTab('listing')}
                    className="bg-indigo-650 hover:bg-indigo-600 text-white font-black text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Start Browsing Catalog
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myOrders.map((o) => {
                    const progress = o.orderStatus === 'Order Placed' ? 15 
                                      : o.orderStatus === 'Processing' ? 45
                                      : o.orderStatus === 'Shipped' ? 70
                                      : o.orderStatus === 'Out For Delivery' ? 88
                                      : o.orderStatus === 'Cancelled' ? 0
                                      : 100;
                    return (
                      <div key={o.id} className="bg-slate-900 border border-slate-800 rounded-3.5xl p-5.5 space-y-4 shadow-lg text-xs">
                        {/* Header metadata */}
                        <div className="flex flex-wrap justify-between items-center border-b border-slate-850 pb-3 gap-2">
                          <div>
                            <span className="font-extrabold text-white bg-slate-950 p-1.5 rounded-lg border border-slate-800 leading-none">{o.orderId}</span>
                            <span className="text-[10px] text-slate-405 block mt-2">Placed: {new Date(o.createdAt).toLocaleDateString()}</span>
                          </div>

                          <div className="text-right">
                            <span className="font-black text-indigo-400 text-sm">TOTAL: ₹{o.pricing.finalTotal}</span>
                            <span className="block text-[10px] text-emerald-400 font-extrabold uppercase mt-0.5">Paid Secured Via Razorpay</span>
                          </div>
                        </div>

                        {/* Ship tracking indicator */}
                        {o.orderStatus !== 'Cancelled' ? (
                          <div className="bg-slate-950/60 p-4 rounded-2.5xl border border-slate-850 space-y-3 text-left">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] text-slate-450 uppercase font-black">Ship status</span>
                              <strong className="text-indigo-400 font-black uppercase tracking-wider">{o.orderStatus}</strong>
                            </div>

                            {/* Bar tracker */}
                            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                              <div className="h-full bg-indigo-500 transition-all rounded-full" style={{ width: `${progress}%` }} />
                            </div>

                            <div className="grid grid-cols-4 text-center text-[9px] text-slate-400 pt-0.5 font-bold">
                              <span className={progress >= 15 ? 'text-indigo-305' : ''}>Placed</span>
                              <span className={progress >= 45 ? 'text-indigo-305' : ''}>Processing</span>
                              <span className={progress >= 70 ? 'text-indigo-305' : ''}>In Transit</span>
                              <span className={progress >= 100 ? 'text-emerald-400 font-black' : ''}>Delivered</span>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-red-950/20 text-red-405 p-3 rounded-2.5xl border border-red-900/35 text-center font-bold">
                            🛑 This dropship purchase was cancelled. Refund initialized to original mode.
                          </div>
                        )}

                        {/* Goods inside purchase */}
                        <div className="space-y-2">
                          {o.items.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3 bg-slate-955/40 p-2.5 border border-slate-855 rounded-2xl text-left">
                              <img src={item.image} alt={item.title} className="w-10 h-10 object-cover rounded-lg" referrerPolicy="no-referrer" />
                              <div className="flex-1 min-w-0">
                                <h4 className="font-extrabold text-white text-[12px] truncate">{item.title}</h4>
                                <p className="text-[10px] text-slate-405 mt-0.5 mt-0.5">Qty ordered: {item.quantity} | Amount: ₹{item.price}</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Destination address proof */}
                        <div className="bg-slate-955/20 p-3 rounded-2xl border border-slate-855 text-left text-[11px] text-slate-400 leading-tight">
                          <span className="block text-[9.5px] uppercase font-bold text-slate-450 mb-1">Shipping Target</span>
                          <strong className="text-white">{o.shippingAddress.fullName}</strong> — {o.shippingAddress.mobileNumber}<br />
                          {o.shippingAddress.houseNumber}, {o.shippingAddress.street}, {o.shippingAddress.city}, {o.shippingAddress.state} — {o.shippingAddress.postalCode}
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}

            </motion.div>
          )}

          {/* ========================================================== */}
          {/* TAB 6: hidden owner-only admin portal section */}
          {/* ========================================================== */}
          {activeTab === 'admin' && isOwnerAdmin && (
            <motion.div 
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <StoreAdminView
                products={products}
                orders={myOrders} // Render database shipments
                suppliers={suppliers}
                promotions={promotions}
                onAddPromotion={(p) => setPromotions([p, ...promotions])}
                onRemovePromotion={(code) => setPromotions(promotions.filter(p => p.code !== code))}
                showToast={showToast}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* DETAILED FORM POPUP DIALOG FOR ADDING/EDITING SHIPPING ADDRESS IN CART */}
      {isAddressFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-955/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-slate-755 w-full max-w-lg rounded-3.5xl p-6 relative text-slate-200 text-left shadow-2xl">
            <button 
              onClick={() => setIsAddressFormOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>

            <h3 className="text-sm font-black text-white uppercase tracking-tight mb-4">
              {editingAddress ? '📝 Edit shipping credential' : '🏡 Enroll shipping destination'}
            </h3>

            <form onSubmit={saveAddressSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-450 font-black uppercase">Full Receiver Name</label>
                  <input
                    type="text"
                    required
                    value={addrFullName}
                    onChange={(e) => setAddrFullName(e.target.value)}
                    placeholder="Ashit Sharma"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-slate-450 font-black uppercase">Mobile Phone Number</label>
                  <input
                    type="text"
                    required
                    value={addrMobile}
                    onChange={(e) => setAddrMobile(e.target.value)}
                    placeholder="+91 9999999999"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1 col-span-1">
                  <label className="text-[9px] text-slate-450 font-black uppercase">Flat / House No.</label>
                  <input
                    type="text"
                    required
                    value={addrHouse}
                    onChange={(e) => setAddrHouse(e.target.value)}
                    placeholder="A-24"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div className="space-y-1 col-span-2">
                  <label className="text-[9px] text-slate-455 font-black uppercase">Street / Society Line</label>
                  <input
                    type="text"
                    required
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    placeholder="Sector 12, High Rise Society"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-455 font-black uppercase">City</label>
                  <input
                    type="text"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="New Delhi"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-slate-455 font-black uppercase">State</label>
                  <input
                    type="text"
                    required
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    placeholder="Delhi"
                    className="w-full bg-slate-950 border border-slate-805 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-455 font-black uppercase">PIN Postal Code</label>
                  <input
                    type="text"
                    required
                    value={addrPostalCode}
                    onChange={(e) => setAddrPostalCode(e.target.value)}
                    placeholder="110001"
                    className="w-full bg-slate-955 border border-slate-805 rounded-xl px-2.5 py-1.5 text-xs text-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-slate-455 font-black uppercase">Address Category</label>
                  <select
                    value={addrType}
                    onChange={(e) => setAddrType(e.target.value as any)}
                    className="w-full bg-slate-955 border border-slate-805 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="Home" className="text-slate-855 bg-slate-955">🏠 Home</option>
                    <option value="Office" className="text-slate-855 bg-slate-955">🏢 Office</option>
                    <option value="Other" className="text-slate-855 bg-slate-955">📍 Other</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="defaultAddressCheck"
                  checked={addrIsDefault}
                  onChange={(e) => setAddrIsDefault(e.target.checked)}
                  className="rounded border-slate-800 text-indigo-505 focus:ring-indigo-505 bg-slate-955 cursor-pointer"
                />
                <label htmlFor="defaultAddressCheck" className="text-[10px] text-slate-455 font-bold cursor-pointer select-none">
                  Save as default shipping target address.
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Save Shipping Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
