export interface Product {
  id: string; // Firestore document ID
  productId: string; // SKU or system ID
  title: string;
  description: string;
  price: number; // in INR
  discountPrice?: number; // in INR if on sale
  brand: string;
  images: string[];
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  category: string;
  subcategory?: string;
  rating: number;
  reviewsCount: number;
  seller: string;
  shippingTime: string;
  
  // Dropshipping support
  supplierId: string;
  supplierName: string;
  supplierSKU: string;
  supplierPrice: number; // Supplier wholesale cost in INR
  supplierShippingTime: string;
}

export interface CartItem {
  id: string; // Unique cart item ID
  productId: string;
  product: Product;
  quantity: number;
}

export interface Address {
  id: string;
  fullName: string;
  mobileNumber: string;
  houseNumber: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  addressType: 'Home' | 'Office' | 'Other';
  isDefault: boolean;
}

export interface Order {
  id: string; // Firestore doc ID
  orderId: string; // Display order ID like GG-ORDER-12345
  userId: string;
  email: string;
  items: {
    productId: string;
    title: string;
    price: number;
    quantity: number;
    image: string;
    // Dropshipping reference for this item
    supplierId: string;
    supplierSKU: string;
    supplierPrice: number;
  }[];
  shippingAddress: Address;
  paymentId: string;
  paymentStatus: 'pending' | 'captured' | 'failed' | 'refunded';
  orderStatus: 'Order Placed' | 'Processing' | 'Shipped' | 'Out For Delivery' | 'Delivered' | 'Cancelled' | 'Returned';
  pricing: {
    productTotal: number;
    discount: number;
    shippingFee: number;
    tax: number;
    finalTotal: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  rating: number;
  ordersCount: number;
}
