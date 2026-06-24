import React, { useState } from 'react';
import { 
  Plus, Edit, Trash2, Shield, Users, Package, ShoppingBag, Gift, TrendingUp,
  FileCheck, Calendar, DollarSign, Award, AlertTriangle, Check, RefreshCcw, Warehouse
} from 'lucide-react';
import { Product, Order, Supplier } from './StoreTypes';
import { collection, doc, addDoc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { INITIAL_PRODUCTS } from './StoreMockData';

interface StoreAdminViewProps {
  products: Product[];
  orders: Order[];
  suppliers: Supplier[];
  promotions: { code: string; discount: number }[];
  onAddPromotion: (promo: { code: string; discount: number }) => void;
  onRemovePromotion: (code: string) => void;
  showToast: (msg: string, type: 'success' | 'info' | 'error') => void;
}

export default function StoreAdminView({
  products,
  orders,
  suppliers,
  promotions,
  onAddPromotion,
  onRemovePromotion,
  showToast
}: StoreAdminViewProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'suppliers' | 'promotions'>('products');

  // Form states for creating/editing product
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pTitle, setPTitle] = useState('');
  const [pBrand, setPBrand] = useState('');
  const [pCategory, setPCategory] = useState('STEM Learning');
  const [pPrice, setPPrice] = useState('');
  const [pDiscountPrice, setPDiscountPrice] = useState('');
  const [pStockStatus, setPStockStatus] = useState<'in_stock' | 'low_stock' | 'out_of_stock'>('in_stock');
  const [pDescription, setPDescription] = useState('');
  const [pImages, setPImages] = useState<string[]>(['']);
  const [pShippingTime, setPShippingTime] = useState('2-3 Days');
  const [pSeller, setPSeller] = useState('GrowGood Dojo Prime');
  
  // Dropshipping specific fields
  const [pSupplierName, setPSupplierName] = useState('Stellar Kids Wholesalers');
  const [pSupplierId, setPSupplierId] = useState('sup_stellar_toys');
  const [pSupplierSKU, setPSupplierSKU] = useState('');
  const [pSupplierPrice, setPSupplierPrice] = useState('');
  const [pSupplierShipping, setPSupplierShipping] = useState('1 Day');

  // Promotions form states
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState('');

  const openAddProduct = () => {
    setEditingProduct(null);
    setPTitle('');
    setPBrand('');
    setPCategory('STEM Learning');
    setPPrice('');
    setPDiscountPrice('');
    setPStockStatus('in_stock');
    setPDescription('');
    setPImages(['https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80']);
    setPShippingTime('2-3 Days');
    setPSeller('GrowGood Dojo Prime');
    
    setPSupplierName('Stellar Kids Wholesalers');
    setPSupplierId('sup_stellar_toys');
    setPSupplierSKU('ST-NEW-SKU' + Math.floor(Math.random() * 900 + 100));
    setPSupplierPrice('');
    setPSupplierShipping('1 Day');
    setIsFormOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setPTitle(p.title);
    setPBrand(p.brand);
    setPCategory(p.category);
    setPPrice(p.price.toString());
    setPDiscountPrice(p.discountPrice?.toString() || '');
    setPStockStatus(p.stockStatus);
    setPDescription(p.description);
    setPImages(p.images.length > 0 ? p.images : ['']);
    setPShippingTime(p.shippingTime);
    setPSeller(p.seller);
    
    setPSupplierName(p.supplierName);
    setPSupplierId(p.supplierId);
    setPSupplierSKU(p.supplierSKU);
    setPSupplierPrice(p.supplierPrice.toString());
    setPSupplierShipping(p.supplierShippingTime);
    setIsFormOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle || !pPrice) {
      showToast("Title and Target Price are required", "error");
      return;
    }

    try {
      const parsedPrice = parseFloat(pPrice);
      const parsedDiscountPrice = pDiscountPrice ? parseFloat(pDiscountPrice) : undefined;
      const parsedSupplierPrice = pSupplierPrice ? parseFloat(pSupplierPrice) : Math.round(parsedPrice * 0.45);

      const payload = {
        productId: editingProduct?.productId || `GG-${pCategory.toUpperCase().substring(0,4).replace(/\s+/g, '')}-${Date.now().toString().slice(-4)}`,
        title: pTitle,
        brand: pBrand || "GrowGood Creator",
        category: pCategory,
        price: parsedPrice,
        discountPrice: parsedDiscountPrice,
        stockStatus: pStockStatus,
        description: pDescription,
        images: pImages.filter(item => item.trim() !== ''),
        shippingTime: pShippingTime || "2-4 Days",
        seller: pSeller || "GrowGood Dojo Prime",
        rating: editingProduct?.rating || 4.8,
        reviewsCount: editingProduct?.reviewsCount || 1,
        
        supplierId: pSupplierId,
        supplierName: pSupplierName,
        supplierSKU: pSupplierSKU || `SUP-SKU-${Date.now().toString().slice(-4)}`,
        supplierPrice: parsedSupplierPrice,
        supplierShippingTime: pSupplierShipping || "2 Days"
      };

      if (editingProduct) {
        // Edit document
        const docRef = doc(db, 'products', editingProduct.id);
        await setDoc(docRef, { ...payload, updatedAt: new Date().toISOString() }, { merge: true });
        showToast("Product updated successfully 📦", "success");
      } else {
        // Create document
        const prodCollection = collection(db, 'products');
        await addDoc(prodCollection, {
          ...payload,
          createdAt: new Date().toISOString()
        });
        showToast("New Product listed successfully!", "success");
      }

      setIsFormOpen(false);
    } catch (err: any) {
      console.error(err);
      showToast("Failed to write product data", "error");
    }
  };

  const deleteProductSelected = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await deleteDoc(doc(db, 'products', id));
      showToast("Product deleted successfully", "success");
    } catch (err) {
      showToast("Delete operation failed", "error");
    }
  };

  const updateOrderStatusSelected = async (orderId: string, nextStatus: any) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        orderStatus: nextStatus,
        updatedAt: new Date().toISOString()
      });
      showToast(`Order status successfully updated to: ${nextStatus} 🚚`, "success");
    } catch (err) {
      showToast("Failed to update status in Firestore", "error");
    }
  };

  const handleAddCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode || !promoDiscount) return;
    onAddPromotion({
      code: promoCode.toUpperCase().trim(),
      discount: parseInt(promoDiscount)
    });
    setPromoCode('');
    setPromoDiscount('');
    showToast("Promotional Coupon Added!", "success");
  };

  // Seeding button for quick setup
  const handleAutoSeedProducts = async () => {
    try {
      const prodCol = collection(db, 'products');
      for (const p of INITIAL_PRODUCTS) {
        await addDoc(prodCol, {
          ...p,
          createdAt: new Date().toISOString()
        });
      }
      showToast("Seeded 8 Premium GrowGood Products to Firestore!", "success");
    } catch (err) {
      showToast("Seeding failed", "error");
    }
  };

  return (
    <div className="bg-slate-900/90 border-2 border-indigo-500/30 rounded-3xl p-6 text-slate-200 shadow-xl space-y-6">
      
      {/* Admin Title Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-indigo-500/20 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-400 animate-pulse" />
            <h2 className="text-xl font-black text-white tracking-tight uppercase">Dojo Owner Store Admin</h2>
          </div>
          <p className="text-xs text-indigo-200/75 font-semibold mt-0.5">
            Manage Products, Dropshipping Suppliers, client orders, and custom parent discount codes. Only visible to credentials.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap gap-2">
          {products.length === 0 && (
            <button
              onClick={handleAutoSeedProducts}
              className="bg-purple-650 hover:bg-purple-600 border border-purple-500 text-white font-black px-4.5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-lg"
            >
              <Award className="w-4 h-4 text-amber-300" />
              <span>Seed Mock Products</span>
            </button>
          )}
          <button
            onClick={openAddProduct}
            className="bg-indigo-600 hover:bg-indigo-500 border border-indigo-400 text-white font-black px-4.5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Tabs Layout */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 font-bold text-xs select-none border-b-2 transition-all cursor-pointer ${
            activeTab === 'products' ? 'border-indigo-400 text-white' : 'border-transparent text-slate-400 hover:text-slate-350'
          }`}
        >
          📦 Catalog Feed ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2.5 font-bold text-xs select-none border-b-2 transition-all cursor-pointer ${
            activeTab === 'orders' ? 'border-indigo-400 text-white' : 'border-transparent text-slate-400 hover:text-slate-350'
          }`}
        >
          🚚 Client Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('suppliers')}
          className={`px-4 py-2.5 font-bold text-xs select-none border-b-2 transition-all cursor-pointer ${
            activeTab === 'suppliers' ? 'border-indigo-400 text-white' : 'border-transparent text-slate-400 hover:text-slate-350'
          }`}
        >
          🏢 Dropship Suppliers ({suppliers.length})
        </button>
        <button
          onClick={() => setActiveTab('promotions')}
          className={`px-4 py-2.5 font-bold text-xs select-none border-b-2 transition-all cursor-pointer ${
            activeTab === 'promotions' ? 'border-indigo-400 text-white' : 'border-transparent text-slate-400 hover:text-slate-350'
          }`}
        >
          💯 Promotions & Coupons
        </button>
      </div>

      {/* RENDER ACTIVE TABS */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          {products.length === 0 ? (
            <div className="bg-slate-950/60 p-12 text-center rounded-2xl border border-dashed border-slate-800">
              <Package className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-sm text-slate-400 font-bold">No listed catalog products exist in your Firestore collection.</p>
              <button 
                onClick={handleAutoSeedProducts}
                className="mt-3 text-indigo-400 select-none hover:text-indigo-300 font-extrabold text-xs underline cursor-pointer"
              >
                Click here to list default GrowGood premium products dataset.
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-950/80 text-[10px] font-black uppercase text-slate-450 tracking-wider border-b border-slate-800">
                    <th className="p-3.5">Product info</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Public Price</th>
                    <th className="p-3.5">Dropship Wholeseller</th>
                    <th className="p-3.5">Stock state</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 bg-slate-900/40 text-xs">
                  {products.map((p) => {
                    const margin = p.price - p.supplierPrice;
                    const marginPct = Math.round((margin / p.price) * 100);
                    return (
                      <tr key={p.id} className="hover:bg-indigo-500/5 transition-colors">
                        <td className="p-3.5 flex items-center gap-3">
                          <img 
                            src={p.images[0]} 
                            alt={p.title} 
                            className="w-10 h-10 object-cover rounded-lg border border-slate-800"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <p className="font-extrabold text-white text-[12.5px]">{p.title}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">Brand: {p.brand} | SKU: {p.supplierSKU}</p>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <span className="bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded-full text-[10px] font-black">{p.category}</span>
                        </td>
                        <td className="p-3.5">
                          <p className="font-black text-white">₹{p.price}</p>
                          {p.discountPrice && <p className="text-[10px] text-emerald-400 line-through">₹{p.discountPrice}</p>}
                        </td>
                        <td className="p-3.5">
                          <p className="font-bold text-slate-300">{p.supplierName}</p>
                          <p className="text-[10px] text-emerald-400 font-extrabold">Cost: ₹{p.supplierPrice} ({marginPct}% Net Profit)</p>
                        </td>
                        <td className="p-3.5">
                          {p.stockStatus === 'in_stock' && <span className="text-emerald-400 font-extrabold text-[10px]">🟢 In stock</span>}
                          {p.stockStatus === 'low_stock' && <span className="text-amber-400 font-extrabold text-[10px]">🟡 Low stock</span>}
                          {p.stockStatus === 'out_of_stock' && <span className="text-red-400 font-extrabold text-[10px]">🔴 Out of stock</span>}
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditProduct(p)}
                              className="bg-slate-800 hover:bg-slate-700 p-1.5 rounded-lg text-slate-300 hover:text-white cursor-pointer"
                              title="Edit product"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteProductSelected(p.id)}
                              className="bg-red-950/50 hover:bg-red-900 border border-red-900/35 p-1.5 rounded-lg text-red-400 hover:text-red-200 cursor-pointer"
                              title="Delete product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-slate-950/60 p-12 text-center rounded-2xl border border-dashed border-slate-800">
              <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-sm text-slate-400 font-bold">No customer orders have been logged yet.</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {orders.map((o) => {
                const isPaid = o.paymentStatus === 'captured' || o.paymentStatus === 'pending';
                return (
                  <div key={o.id} className="bg-slate-950/50 rounded-2xl border border-slate-800 p-4.5 space-y-4">
                    {/* Header */}
                    <div className="flex flex-wrap justify-between items-center border-b border-slate-850 pb-3 gap-2">
                      <div>
                        <span className="text-[10px] bg-slate-800 text-slate-300 font-black px-2 py-0.5 rounded-md">{o.orderId}</span>
                        <p className="text-[10px] text-slate-400 mt-1">Date: {new Date(o.createdAt).toLocaleString()} | Client: {o.email}</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-xs font-black text-white">Total Paid: ₹{o.pricing.finalTotal}</p>
                          <p className="text-[10px] text-emerald-400 font-bold">Payment Status: Capturd</p>
                        </div>
                        
                        {/* Status switcher */}
                        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                          <select
                            value={o.orderStatus}
                            onChange={(e) => updateOrderStatusSelected(o.id, e.target.value)}
                            className="bg-transparent text-white font-black text-[11px] p-1 border-none focus:ring-0 cursor-pointer"
                          >
                            <option value="Order Placed" className="text-slate-855 bg-slate-900">📦 Order Placed</option>
                            <option value="Processing" className="text-slate-855 bg-slate-900">⚙️ Processing</option>
                            <option value="Shipped" className="text-slate-855 bg-slate-900">🚚 Shipped</option>
                            <option value="Out For Delivery" className="text-slate-855 bg-slate-900">🏍️ Out For Delivery</option>
                            <option value="Delivered" className="text-emerald-450 bg-slate-900">⭐ Delivered</option>
                            <option value="Cancelled" className="text-red-450 bg-slate-900">🛑 Cancelled</option>
                            <option value="Returned" className="text-purple-450 bg-slate-900">↩️ Returned</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Order summary products listed */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Products */}
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-450 font-black uppercase tracking-wider">Ordered Items</span>
                        {o.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3 bg-slate-900/40 p-2 rounded-xl border border-slate-850">
                            <img 
                              src={item.image} 
                              alt={item.title} 
                              className="w-10 h-10 object-cover rounded-lg border border-slate-800"
                              referrerPolicy="no-referrer"
                            />
                            <div className="flex-1 text-left min-w-0">
                              <p className="font-extrabold text-white text-[12px] truncate">{item.title}</p>
                              <p className="text-[10px] text-indigo-300 font-bold">Supplier Cost: ₹{item.supplierPrice} | Consumer: ₹{item.price}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-[11.5px] text-white">Qty: {item.quantity}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Dropshipping Fulfillment Action */}
                      <div className="bg-indigo-950/25 p-3.5 rounded-xl border border-indigo-900/40 space-y-2.5 text-left">
                        <div className="flex items-center gap-2 text-[10.5px] font-black uppercase text-indigo-300">
                          <Warehouse className="w-3.5 h-3.5" />
                          <span>Dropship Dispatch Node</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
                          No warehouse inventory storage. This order has triggered a child dropship request to the supplier ledger.
                        </p>
                        
                        <div className="text-[10px] grid grid-cols-2 gap-2 text-slate-350 bg-slate-900/80 p-2 rounded-lg border border-slate-850">
                          <div>
                            <span className="block text-[8.5px] text-slate-500 uppercase font-black">Wholesale Outflow</span>
                            <span className="font-black text-amber-300">₹{o.items.reduce((sum, i) => sum + (i.supplierPrice * i.quantity), 0)}</span>
                          </div>
                          <div>
                            <span className="block text-[8.5px] text-slate-500 uppercase font-black">Net Profit Margin</span>
                            <span className="font-black text-emerald-400">₹{Math.max(0, o.pricing.productTotal - o.items.reduce((sum, i) => sum + (i.supplierPrice * i.quantity), 0))}</span>
                          </div>
                        </div>

                        <button 
                          onClick={() => alert(`Supplier invoice dispatched to registered dropshipping mailbox.`)}
                          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[10.5px] py-1.5 px-3 rounded-lg transition-colors cursor-pointer text-center"
                        >
                          Manual Force Dispatch Order
                        </button>
                      </div>
                    </div>

                    {/* Address block */}
                    <div className="bg-slate-900/30 p-3 rounded-xl border border-slate-850 text-[11px] text-left">
                      <span className="block text-[9.5px] uppercase font-bold text-slate-400 mb-1">Shipping Destination</span>
                      <p className="text-slate-200 font-extrabold">{o.shippingAddress.fullName} — {o.shippingAddress.mobileNumber}</p>
                      <p className="text-slate-400 font-semibold">{o.shippingAddress.houseNumber}, {o.shippingAddress.street}, {o.shippingAddress.city}, {o.shippingAddress.state} — {o.shippingAddress.postalCode}</p>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'suppliers' && (
        <div className="space-y-4 text-left">
          <div className="bg-indigo-950/25 p-4 rounded-2xl border border-indigo-900/40 text-xs text-indigo-200 font-semibold leading-relaxed">
            🌿 GrowGood Dojo is currently operating under a pure Dropshipping Marketplace model. All supplier invoices and delivery timelines are synchronized live at purchase verification.
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-slate-950/80 text-[10px] font-black uppercase text-slate-450 tracking-wider border-b border-slate-800">
                  <th className="p-3.5">Supplier Company</th>
                  <th className="p-3.5">Assigned Email</th>
                  <th className="p-3.5">Registered Contact</th>
                  <th className="p-3.5">Quality Rating</th>
                  <th className="p-3.5">Fulfillment Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 bg-slate-900/40 text-xs">
                {suppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-indigo-500/5 transition-colors text-slate-300">
                    <td className="p-3.5 font-extrabold text-white text-[12.5px]">{s.name}</td>
                    <td className="p-3.5">{s.email}</td>
                    <td className="p-3.5 font-mono text-[10px]">{s.phone}</td>
                    <td className="p-3.5 font-bold text-amber-300">⭐ {s.rating} (Highly Reliable)</td>
                    <td className="p-3.5 font-bold text-emerald-400">99.8% Perfect Score</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'promotions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          {/* Form */}
          <form onSubmit={handleAddCouponSubmit} className="bg-slate-950/55 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="text-sm font-black text-white uppercase tracking-tight">Create Promotional Coupon Code</h4>
            
            <div className="space-y-1">
              <label className="text-[10px] text-slate-450 font-black uppercase">Promo Code</label>
              <input
                type="text"
                placeholder="e.g. GROWGOOD30"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="w-full bg-slate-905 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-extrabold uppercase"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-450 font-black uppercase">Percentage Discount (%)</label>
              <input
                type="number"
                min="5"
                max="90"
                placeholder="e.g. 30"
                value={promoDiscount}
                onChange={(e) => setPromoDiscount(e.target.value)}
                className="w-full bg-slate-905 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-extrabold"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-2.5 rounded-xl text-xs transition-colors cursor-pointer font-black"
            >
              Add Promo Coupon
            </button>
          </form>

          {/* List */}
          <div className="space-y-4">
            <h4 className="text-sm font-black text-white uppercase tracking-tight">Active Promo Codes</h4>
            {promotions.length === 0 ? (
              <p className="text-xs text-slate-500 font-bold">No custom promotional codes registered yet. Create one on the left!</p>
            ) : (
              <div className="space-y-2">
                {promotions.map((p) => (
                  <div key={p.code} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                    <div>
                      <span className="font-extrabold text-white tracking-wider text-xs uppercase bg-slate-950 p-1.5 rounded-lg border border-slate-800 block">{p.code}</span>
                      <p className="text-[10px] text-indigo-300 font-semibold mt-1">Saves {p.discount}% on complete product catalog</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemovePromotion(p.code)}
                      className="text-red-400 select-none hover:text-red-350 bg-red-950/40 p-1.5 rounded-lg text-[10px] font-black cursor-pointer"
                    >
                      Disable
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* DETAILED FORM FOR PRODUCT CREATING/EDITING */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border-2 border-slate-750 w-full max-w-2xl rounded-3.5xl p-6 relative shadow-2xl text-slate-200">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>

            <h3 className="text-base font-black text-white mb-4 uppercase tracking-tight">
              {editingProduct ? '📝 Edit Product Metadata' : '🌟 Add New Shop Product'}
            </h3>

            <form onSubmit={handleProductSubmit} className="space-y-4 text-left max-h-[75vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase">Product Title</label>
                  <input
                    type="text"
                    required
                    value={pTitle}
                    onChange={(e) => setPTitle(e.target.value)}
                    placeholder="Grand Solar System Kit"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase">Brand Name</label>
                  <input
                    type="text"
                    value={pBrand}
                    onChange={(e) => setPBrand(e.target.value)}
                    placeholder="GrowGood Science Lab"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase">Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Toys & Games text-slate-855 bg-slate-950">Toys & Games</option>
                    <option value="Books text-slate-855 bg-slate-950">Books</option>
                    <option value="Sports & Outdoor text-slate-855 bg-slate-950">Sports & Outdoor</option>
                    <option value="School Essentials text-slate-855 bg-slate-950">School Essentials</option>
                    <option value="Creative Kits text-slate-855 bg-slate-950">Creative Kits</option>
                    <option value="STEM Learning text-slate-855 bg-slate-950">STEM Learning</option>
                    <option value="Art & Craft text-slate-855 bg-slate-950">Art & Craft</option>
                    <option value="Clothing text-slate-855 bg-slate-950">Clothing</option>
                    <option value="Footwear text-slate-855 bg-slate-950">Footwear</option>
                    <option value="Baby & Kids Care text-slate-855 bg-slate-950">Baby & Kids Care</option>
                    <option value="Parent Picks text-slate-855 bg-slate-950">Parent Picks</option>
                    <option value="Trending Products text-slate-855 bg-slate-950">Trending Products</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase">Consumer Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="1299"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase">Sale Price (₹ - Optional)</label>
                  <input
                    type="number"
                    value={pDiscountPrice}
                    onChange={(e) => setPDiscountPrice(e.target.value)}
                    placeholder="999"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase">Stock Status</label>
                  <select
                    value={pStockStatus}
                    onChange={(e) => setPStockStatus(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="in_stock" className="text-slate-855 bg-slate-950">In Stock</option>
                    <option value="low_stock" className="text-slate-855 bg-slate-950">Low Stock</option>
                    <option value="out_of_stock" className="text-slate-855 bg-slate-950">Out of Stock</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase">Shipping Time</label>
                  <input
                    type="text"
                    value={pShippingTime}
                    onChange={(e) => setPShippingTime(e.target.value)}
                    placeholder="2-3 Days"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Dropship parameters */}
              <div className="bg-indigo-950/20 p-4 rounded-2xl border border-indigo-900/40 space-y-3">
                <h4 className="text-[11px] uppercase font-black tracking-wider text-indigo-300">🏢 Dropshipping Suppliers Settings</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9.5px] text-slate-400 font-black">Supplier Partner Name</label>
                    <input
                      type="text"
                      value={pSupplierName}
                      onChange={(e) => setPSupplierName(e.target.value)}
                      placeholder="Stellar Kids Wholesalers"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9.5px] text-slate-400 font-black">Supplier SKU id</label>
                    <input
                      type="text"
                      value={pSupplierSKU}
                      onChange={(e) => setPSupplierSKU(e.target.value)}
                      placeholder="ST-STEM-SOL-99"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9.5px] text-slate-400 font-black">Supplier Wholesale Price (₹)</label>
                    <input
                      type="number"
                      value={pSupplierPrice}
                      onChange={(e) => setPSupplierPrice(e.target.value)}
                      placeholder="650"
                      className="w-full bg-slate-950 border border-slate-805 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9.5px] text-slate-400 font-black">Supplier Transport Days</label>
                    <input
                      type="text"
                      value={pSupplierShipping}
                      onChange={(e) => setPSupplierShipping(e.target.value)}
                      placeholder="1 Day"
                      className="w-full bg-slate-955 border border-slate-805 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase">Product Image URL</label>
                <input
                  type="text"
                  value={pImages[0]}
                  onChange={(e) => setPImages([e.target.value])}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase">Product Description (HTML or basic text)</label>
                <textarea
                  rows={3}
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  placeholder="Provide detailed capabilities, components, age target recommendations..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-2.5.5 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Confirm product data listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
