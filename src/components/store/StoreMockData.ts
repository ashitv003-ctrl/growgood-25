import { Product } from './StoreTypes';

export const INITIAL_PRODUCTS: Omit<Product, 'id'>[] = [
  {
    productId: "GG-STEM-SOLAR-001",
    title: "Solar System Floating DIY Kinetic Kit",
    description: "Build an interactive, spinning celestial scale model! Powered by soft kinetic gears, this award-winning hands-on STEM set sparks starry-eyed curiosity in physics, cosmology, and deep-space astronomy. Included is an immersive constellation guide with dynamic glow-in-the-dark stars.",
    price: 1899,
    discountPrice: 1399,
    brand: "GrowGood Science Lab",
    images: [
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80"
    ],
    stockStatus: "in_stock",
    category: "STEM Learning",
    subcategory: "Astronomy",
    rating: 4.9,
    reviewsCount: 142,
    seller: "GrowGood Dojo Prime",
    shippingTime: "2-3 Days",
    supplierId: "sup_stellar_toys",
    supplierName: "Stellar Kids Wholesalers",
    supplierSKU: "ST-STEM-SOL-99",
    supplierPrice: 650,
    supplierShippingTime: "1 Day"
  },
  {
    productId: "GG-BOOK-SPACE-002",
    title: "Awesome Cosmic Adventures & Illustrated Stories",
    description: "Take an unforgettable bedtime voyage across the Milky Way with our exclusive hardcover children's storybook! Illustrated with vibrant hand-drawn cosmic charts and choice-based playful maps that foster reading comprehension and sleep relaxation.",
    price: 499,
    discountPrice: 399,
    brand: "GrowGood Kids Press",
    images: [
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80"
    ],
    stockStatus: "in_stock",
    category: "Books",
    subcategory: "Storybooks",
    rating: 4.8,
    reviewsCount: 88,
    seller: "GrowGood Dojo Press",
    shippingTime: "3-4 Days",
    supplierId: "sup_childhood_books",
    supplierName: "Rainbow Printers Delhi",
    supplierSKU: "RP-COSMIC-BK",
    supplierPrice: 180,
    supplierShippingTime: "2 Days"
  },
  {
    productId: "GG-SPORT-ROLLER-003",
    title: "Acrobat Kid Adjustable Inline Roller Skates",
    description: "Premium child skates featuring safe wear-resistant PU wheels, secure support straps, and high-performance ABEC-7 smooth shock absorbers. Generously expands across 4 distinct foot sizes (EUR 28-32), making it the ultimate durable companion for outdoor park explorations.",
    price: 3499,
    discountPrice: 2499,
    brand: "GrowGood Active",
    images: [
      "https://images.unsplash.com/photo-1590157159903-6f114699c223?auto=format&fit=crop&w=600&q=80"
    ],
    stockStatus: "in_stock",
    category: "Sports & Outdoor",
    subcategory: "Skates",
    rating: 4.7,
    reviewsCount: 74,
    seller: "SportsCraft India",
    shippingTime: "3-5 Days",
    supplierId: "sup_active_global",
    supplierName: "Apex Sporting Goods",
    supplierSKU: "AP-ROLLER-BLUE",
    supplierPrice: 1100,
    supplierShippingTime: "2 Days"
  },
  {
    productId: "GG-CREATIVE-ORIGAMI-004",
    title: "3D Origami & Magical Craft Folding Set",
    description: "Includes 200 sheets of non-toxic, beautifully textured Japanese folding paper and video guidance access codes. Sparks geometric visualization skills, pattern matching, and therapeutic hand-eye coordination for preschool learners.",
    price: 899,
    discountPrice: 599,
    brand: "GrowGood Arts",
    images: [
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80"
    ],
    stockStatus: "in_stock",
    category: "Art & Craft",
    subcategory: "Paper Crafts",
    rating: 4.6,
    reviewsCount: 57,
    seller: "GrowGood Dojo Prime",
    shippingTime: "2-4 Days",
    supplierId: "sup_stellar_toys",
    supplierName: "Stellar Kids Wholesalers",
    supplierSKU: "ST-CRAFT-ORI5",
    supplierPrice: 280,
    supplierShippingTime: "1 Day"
  },
  {
    productId: "GG-CARE-ORGANIC-005",
    title: "SweetSleep 100% Organic Bamboo Sleep Jumpsuit",
    description: "Hypoallergenic, breathable sleepsuit spun from premium knitted bamboo-cotton fibers. Standardized child size with cute non-scratch stretchable ribbed hand cuffs and two-way dynamic zippers for swift, hassle-free morning changes.",
    price: 1299,
    discountPrice: 899,
    brand: "GrowGood Basics",
    images: [
      "https://images.unsplash.com/photo-1515488042361-404e9250afef?auto=format&fit=crop&w=600&q=80"
    ],
    stockStatus: "in_stock",
    category: "Baby & Kids Care",
    subcategory: "Clothing",
    rating: 4.9,
    reviewsCount: 112,
    seller: "GrowGood Dojo Prime",
    shippingTime: "2-3 Days",
    supplierId: "sup_organic_india",
    supplierName: "Earth Weaves Eco Ltd",
    supplierSKU: "EW-JUMP-ORGANIC",
    supplierPrice: 420,
    supplierShippingTime: "2 Days"
  },
  {
    productId: "GG-STATION-ERGOPACK-006",
    title: "SpineGuard Ergonomic Orthopedic School Backpack",
    description: "Constructed with soft multi-layer sponge air pockets to redistribute spinal pressure across active shoulders. Features 8 water-resistant quick-access zip compartments and secure reflective safety indicators for evening commutes.",
    price: 1999,
    discountPrice: 1499,
    brand: "GrowGood Basics",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80"
    ],
    stockStatus: "in_stock",
    category: "School Essentials",
    subcategory: "Bags",
    rating: 4.7,
    reviewsCount: 65,
    seller: "GrowGood Dojo Prime",
    shippingTime: "2-4 Days",
    supplierId: "sup_active_global",
    supplierName: "Apex Sporting Goods",
    supplierSKU: "AP-BAG-ERG01",
    supplierPrice: 620,
    supplierShippingTime: "2 Days"
  },
  {
    productId: "GG-KIT-WOODENBUILD-007",
    title: "Junior Architect Sustainable Nesting Blocks",
    description: "Set of 54 smooth, natural beechwood balancing shapes with water-based organic colors. Invites open-ended play, engineering intuition, and tactile geometry explorations, beautifully stored in an ecological canvas cinch pouch.",
    price: 1599,
    discountPrice: 1199,
    brand: "GrowGood Woodcraft",
    images: [
      "https://images.unsplash.com/photo-1537655780520-1e392edd816a?auto=format&fit=crop&w=600&q=80"
    ],
    stockStatus: "low_stock",
    category: "Toys & Games",
    subcategory: "Wooden Building Blocks",
    rating: 4.5,
    reviewsCount: 39,
    seller: "GrowGood Dojo Premium",
    shippingTime: "3-5 Days",
    supplierId: "sup_stellar_toys",
    supplierName: "Stellar Kids Wholesalers",
    supplierSKU: "ST-WOOD-BLK-12",
    supplierPrice: 510,
    supplierShippingTime: "1 Day"
  },
  {
    productId: "GG-SPORTS-FOOTWEAR-008",
    title: "SpeedRacer Air-Cushioned Active Kid Footwear",
    description: "Ultra-flexible mesh sneakers engineered with bouncy air-cushioned shock-absorbent outsoles and easy double elastic loop closures. High traction grips facilitate active play running on gym floors, backyards, or hiking trails.",
    price: 2799,
    discountPrice: 1999,
    brand: "GrowGood Active",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80"
    ],
    stockStatus: "in_stock",
    category: "Footwear",
    subcategory: "Sneakers",
    rating: 4.8,
    reviewsCount: 92,
    seller: "SportsCraft India",
    shippingTime: "2-3 Days",
    supplierId: "sup_active_global",
    supplierName: "Apex Sporting Goods",
    supplierSKU: "AP-KIDSHOE-SPEED",
    supplierPrice: 850,
    supplierShippingTime: "2 Days"
  }
];
