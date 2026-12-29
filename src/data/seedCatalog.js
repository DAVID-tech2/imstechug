export const SEED_CATEGORIES = [
  { id: 'smartphones', name: 'Smartphones', slug: 'smartphones', icon: 'Smartphone', tagline: 'Stay connected with the latest flagships.', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80' },
  { id: 'laptops', name: 'Laptops & PCs', slug: 'laptops', icon: 'Laptop', tagline: 'Powerful performance for work and creativity.', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80' },
  { id: 'audio', name: 'Audio', slug: 'audio', icon: 'Headphones', tagline: 'Sound that inspires every moment.', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80' },
  { id: 'gaming', name: 'Gaming', slug: 'gaming', icon: 'Gamepad2', tagline: 'Level up your setup with next-gen consoles.', image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=800&q=80' },
  { id: 'smart-home', name: 'Smart Home', slug: 'smart-home', icon: 'Home', tagline: 'Smarter, connected living spaces.', image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80' },
  { id: 'wearables', name: 'Wearables', slug: 'wearables', icon: 'Watch', tagline: 'Fitness, health & notifications on your wrist.', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' },
  { id: 'accessories', name: 'Accessories', slug: 'accessories', icon: 'Cable', tagline: 'Chargers, power banks, hubs & protection.', image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80' },
  { id: 'cameras', name: 'Cameras', slug: 'cameras', icon: 'Camera', tagline: 'Capture crisp photos and 4K cinema.', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80' },
  { id: 'drones', name: 'Drones', slug: 'drones', icon: 'Plane', tagline: 'Aerial storytelling made effortless.', image: 'https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?auto=format&fit=crop&w=800&q=80' }
];

export const SEED_BRANDS = [
  { id: 'apple', name: 'Apple', slug: 'apple', tagline: 'Pro-grade phones, Macs, iPads & audio.', color: '#111827' },
  { id: 'samsung', name: 'Samsung', slug: 'samsung', tagline: 'Galaxy flagships, tablets & wearables.', color: '#1428A0' },
  { id: 'sony', name: 'Sony', slug: 'sony', tagline: 'WH-1000XM audio, PlayStation & cameras.', color: '#000000' },
  { id: 'dell', name: 'Dell', slug: 'dell', tagline: 'XPS ultrabooks and enterprise workstations.', color: '#007DB8' },
  { id: 'hp', name: 'HP', slug: 'hp', tagline: 'Spectre, Envy & Pavilion productivity.', color: '#0096D6' },
  { id: 'lenovo', name: 'Lenovo', slug: 'lenovo', tagline: 'ThinkPad durability & Legion gaming.', color: '#E2231A' },
  { id: 'jbl', name: 'JBL', slug: 'jbl', tagline: 'Portable speakers and bass-forward audio.', color: '#FF5500' },
  { id: 'xiaomi', name: 'Xiaomi', slug: 'xiaomi', tagline: 'Flagship value smartphones & smart gear.', color: '#FF6900' },
  { id: 'infinix', name: 'Infinix', slug: 'infinix', tagline: 'Fast-charging smartphones built for youth.', color: '#65C52B' },
  { id: 'tecno', name: 'Tecno', slug: 'tecno', tagline: 'Camon cameras and everyday performance.', color: '#0051FF' },
  { id: 'dji', name: 'DJI', slug: 'dji', tagline: 'Cinema drones and creator gimbals.', color: '#1F2937' },
  { id: 'anker', name: 'Anker', slug: 'anker', tagline: 'Power banks, GaN chargers & cables.', color: '#00A9E0' }
];

export const SEED_PRODUCTS = [
  {
    id: 'prod-iphone-16-pro',
    sku: 'IMS-APL-16P256',
    name: 'Apple iPhone 16 Pro (256GB)',
    shortDesc: 'Titanium design, A18 Pro chip, 48MP Pro camera system.',
    description: 'The Apple iPhone 16 Pro combines a Grade 5 titanium frame with the blazing-fast A18 Pro chip, a brighter 6.3-inch Super Retina XDR display, and a 48MP Fusion camera built for 4K120 Dolby Vision video.',
    category: 'smartphones',
    brand: 'apple',
    priceUgx: 4850000,
    compareAtUgx: 5200000,
    stock: 14,
    rating: 4.9,
    reviewCount: 2340,
    badges: ['Bestseller'],
    featured: true,
    trending: true,
    isFlashDeal: false,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['A18 Pro Chip', '6.3" ProMotion', '48MP Camera', 'Titanium Frame'],
    specs: {
      Display: '6.3" Super Retina XDR OLED (120Hz)',
      Processor: 'Apple A18 Pro (3nm)',
      Storage: '256GB NVMe',
      Camera: '48MP Main + 48MP Ultra-Wide + 12MP 5x Telephoto',
      Battery: 'All-day battery, USB-C & MagSafe',
      Warranty: '12 Months IMSTECH Warranty'
    }
  },
  {
    id: 'prod-s25-ultra',
    sku: 'IMS-SAM-S25U',
    name: 'Samsung Galaxy S25 Ultra (512GB)',
    shortDesc: 'Galaxy AI powerhouse with built-in S Pen & 200MP camera.',
    description: 'Designed for creators and professionals, the Galaxy S25 Ultra pairs a sharp 6.9-inch AMOLED display with Snapdragon 8 Elite performance, built-in S Pen precision, and long-lasting battery life.',
    category: 'smartphones',
    brand: 'samsung',
    priceUgx: 5200000,
    compareAtUgx: 6100000,
    stock: 9,
    rating: 4.8,
    reviewCount: 1840,
    badges: ['Hot Deal'],
    featured: true,
    trending: true,
    isFlashDeal: true,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['200MP Camera', 'Built-in S Pen', '512GB Storage', 'Galaxy AI'],
    specs: {
      Display: '6.9" Dynamic AMOLED 2X (120Hz)',
      Processor: 'Snapdragon 8 Elite for Galaxy',
      Storage: '512GB / 12GB RAM',
      Battery: '5000mAh with 45W Fast Charge',
      Warranty: '12 Months Manufacturer Warranty'
    }
  },
  {
    id: 'prod-dell-xps-13',
    sku: 'IMS-DEL-XPS13',
    name: 'Dell XPS 13 Plus Ultrabook',
    shortDesc: 'Intel Core Ultra 7, 16GB RAM, 1TB SSD, edge-to-edge display.',
    description: 'A sleek aluminum ultrabook engineered for executives, developers, and creators across Kampala. Crisp display, whisper-quiet thermals, and all-day mobile productivity.',
    category: 'laptops',
    brand: 'dell',
    priceUgx: 5500000,
    compareAtUgx: 6500000,
    stock: 7,
    rating: 4.7,
    reviewCount: 980,
    badges: ['Bestseller'],
    featured: true,
    trending: true,
    isFlashDeal: false,
    isNewArrival: false,
    images: [
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['Core Ultra 7', '16GB LPDDR5x', '1TB NVMe SSD', '13.4" InfinityEdge'],
    specs: {
      Processor: 'Intel Core Ultra 7',
      Memory: '16GB LPDDR5x',
      Storage: '1TB PCIe Gen4 SSD',
      Display: '13.4" FHD+ Anti-Reflective',
      OS: 'Windows 11 Pro'
    }
  },
  {
    id: 'prod-macbook-air-m3',
    sku: 'IMS-APL-MBAM3',
    name: 'Apple MacBook Air 13" (M3, 16GB/512GB)',
    shortDesc: 'Featherlight power with up to 18 hours of battery life.',
    description: 'Supercharged by the Apple M3 chip, MacBook Air flies through multitasking, video editing, coding, and design in a fanless, silent enclosure.',
    category: 'laptops',
    brand: 'apple',
    priceUgx: 6000000,
    compareAtUgx: 6600000,
    stock: 6,
    rating: 4.9,
    reviewCount: 1510,
    badges: ['New'],
    featured: true,
    trending: false,
    isFlashDeal: false,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['Apple M3 Chip', '16GB Unified RAM', '18-Hr Battery', 'Liquid Retina'],
    specs: {
      Chip: 'Apple M3 8-Core CPU / 10-Core GPU',
      Memory: '16GB Unified',
      Storage: '512GB SSD',
      Display: '13.6" Liquid Retina True Tone',
      Ports: 'MagSafe 3, 2× Thunderbolt, 3.5mm Jack'
    }
  },
  {
    id: 'prod-sony-wh1000xm5',
    sku: 'IMS-SNY-XM5',
    name: 'Sony WH-1000XM5 Wireless Headphones',
    shortDesc: 'Industry-leading active noise cancellation & 30-hr battery.',
    description: 'Crystal-clear hands-free calls, dual noise sensor processors, and plush lightweight ear cups make the WH-1000XM5 the gold standard for focus and travel.',
    category: 'audio',
    brand: 'sony',
    priceUgx: 1800000,
    compareAtUgx: 2250000,
    stock: 18,
    rating: 4.8,
    reviewCount: 2100,
    badges: ['Bestseller'],
    featured: true,
    trending: true,
    isFlashDeal: false,
    isNewArrival: false,
    images: [
      'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['Pro ANC', '30-Hr Battery', 'Multipoint BT', 'LDAC Hi-Res'],
    specs: {
      Battery: 'Up to 30 hours (ANC on)',
      Charging: 'USB-C Quick Charge (3 min = 3 hrs)',
      Connectivity: 'Bluetooth 5.2 + 3.5mm Cable',
      Weight: '250g'
    }
  },
  {
    id: 'prod-airpods-pro-2',
    sku: 'IMS-APL-APP2',
    name: 'Apple AirPods Pro (2nd Gen, USB-C)',
    shortDesc: 'Adaptive Audio, 2x noise cancellation, MagSafe USB-C case.',
    description: 'Rich spatial sound with effortless switching across iPhone, iPad, and Mac. Sweat- and dust-resistant for workouts and daily Kampala commutes.',
    category: 'audio',
    brand: 'apple',
    priceUgx: 1200000,
    compareAtUgx: 1550000,
    stock: 22,
    rating: 4.9,
    reviewCount: 1820,
    badges: ['New'],
    featured: false,
    trending: false,
    isFlashDeal: true,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['H2 Audio Chip', 'Adaptive ANC', 'USB-C MagSafe', 'IP54 Rated'],
    specs: {
      Battery: '6 hrs buds / 30 hrs with case',
      Case: 'MagSafe Charging Case (USB-C) with speaker',
      WaterResistance: 'IP54 dust, sweat & water resistant'
    }
  },
  {
    id: 'prod-ps5-console',
    sku: 'IMS-SNY-PS5S',
    name: 'PlayStation 5 Slim Console (1TB)',
    shortDesc: 'Ultra-high-speed SSD, 4K 120Hz gaming, DualSense wireless controller.',
    description: 'Experience lightning-fast loading, haptic feedback, adaptive triggers, and breathtaking 3D Audio on Sony’s slimmer, redesigned PS5 with 1TB SSD storage.',
    category: 'gaming',
    brand: 'sony',
    priceUgx: 3500000,
    compareAtUgx: 4200000,
    stock: 11,
    rating: 4.9,
    reviewCount: 2300,
    badges: ['Trending'],
    featured: true,
    trending: true,
    isFlashDeal: true,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['1TB SSD', '4K 120fps HDR', 'DualSense Included', 'Ray Tracing'],
    specs: {
      Storage: '1TB Custom NVMe SSD',
      Video: 'Up to 4K 120Hz / 8K Output',
      InTheBox: 'PS5 Console, DualSense Controller, HDMI 2.1, Power Cable'
    }
  },
  {
    id: 'prod-apple-watch-9',
    sku: 'IMS-APL-AW945',
    name: 'Apple Watch Series 9 (45mm GPS)',
    shortDesc: 'Brighter Always-On display, S9 SiP & advanced health tracking.',
    description: 'Track workouts, sleep, heart rate, and blood oxygen while staying connected with calls, WhatsApp previews, and Double Tap gesture control.',
    category: 'wearables',
    brand: 'apple',
    priceUgx: 1900000,
    compareAtUgx: 2450000,
    stock: 10,
    rating: 4.7,
    reviewCount: 1500,
    badges: ['Bestseller'],
    featured: false,
    trending: true,
    isFlashDeal: false,
    isNewArrival: false,
    images: [
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['45mm Retina', 'ECG & SpO2', '50m Water Resist', 'Double Tap'],
    specs: {
      CaseSize: '45mm Aluminum',
      Chip: 'S9 SiP Dual-Core',
      Sensors: 'ECG, Blood Oxygen, Temp, Heart Rate',
      Battery: 'Up to 18 hours (36 hrs Low Power)'
    }
  },
  {
    id: 'prod-dji-mini-4-pro',
    sku: 'IMS-DJI-M4P',
    name: 'DJI Mini 4 Pro Drone (RC 2)',
    shortDesc: 'Sub-249g 4K/60fps HDR camera drone with omnidirectional sensing.',
    description: 'Pro-grade aerial cinema in a foldable ultralight body. Ideal for real estate, weddings, tourism films, and content creators across Uganda.',
    category: 'drones',
    brand: 'dji',
    priceUgx: 6200000,
    compareAtUgx: 7800000,
    stock: 4,
    rating: 4.8,
    reviewCount: 980,
    badges: ['Hot Deal'],
    featured: true,
    trending: true,
    isFlashDeal: false,
    isNewArrival: false,
    images: [
      'https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['Under 249g', '4K/60 HDR', '34-Min Flight', '360° Avoidance'],
    specs: {
      Camera: '1/1.3" CMOS, 48MP Photos, 4K/60fps HDR',
      FlightTime: 'Up to 34 minutes',
      Transmission: '20km FHD Video Transmission',
      Controller: 'DJI RC 2 with built-in screen'
    }
  },
  {
    id: 'prod-jbl-charge-5',
    sku: 'IMS-JBL-CH5',
    name: 'JBL Charge 5 Portable Speaker',
    shortDesc: 'Bold JBL Original Pro Sound, IP67 waterproof & built-in power bank.',
    description: 'Take the party from the living room to Lake Victoria. Delivers deep bass, 20 hours of playtime, and USB charging for your smartphone.',
    category: 'audio',
    brand: 'jbl',
    priceUgx: 450000,
    compareAtUgx: 600000,
    stock: 25,
    rating: 4.6,
    reviewCount: 740,
    badges: ['Hot Deal'],
    featured: false,
    trending: false,
    isFlashDeal: true,
    isNewArrival: false,
    images: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['IP67 Waterproof', '20-Hr Playtime', 'Power Bank Out', 'PartyBoost'],
    specs: {
      Output: '40W RMS',
      Battery: '20 hours playback',
      Protection: 'IP67 waterproof & dustproof'
    }
  },
  {
    id: 'prod-anker-powerbank',
    sku: 'IMS-ANK-737',
    name: 'Anker 24,000mAh Power Bank (140W)',
    shortDesc: 'Fast-charge laptops, tablets, and phones on the move.',
    description: 'Ultra-reliable bi-directional 140W USB-C power bank with a smart digital display showing live wattage and remaining recharge time.',
    category: 'accessories',
    brand: 'anker',
    priceUgx: 249000,
    compareAtUgx: 320000,
    stock: 38,
    rating: 4.8,
    reviewCount: 640,
    badges: ['Bestseller'],
    featured: false,
    trending: false,
    isFlashDeal: true,
    isNewArrival: false,
    images: [
      'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['24,000mAh', '140W PD 3.1', 'Smart Display', '3 Ports'],
    specs: {
      Capacity: '24,000mAh (86.4Wh)',
      Output: '140W Max USB-C',
      Ports: '2× USB-C, 1× USB-A'
    }
  },
  {
    id: 'prod-tecno-camon-40',
    sku: 'IMS-TEC-C40P',
    name: 'Tecno Camon 40 Pro (256GB)',
    shortDesc: 'Ultra-night portrait camera, AMOLED 120Hz & fast charging.',
    description: 'Built for crisp low-light photography and smooth everyday multitasking with generous storage and an all-day battery.',
    category: 'smartphones',
    brand: 'tecno',
    priceUgx: 1600000,
    compareAtUgx: 2000000,
    stock: 19,
    rating: 4.6,
    reviewCount: 960,
    badges: ['New'],
    featured: false,
    trending: false,
    isFlashDeal: false,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['50MP OIS Cam', '120Hz AMOLED', '256GB Storage', 'Fast Charge'],
    specs: {
      Display: '6.78" AMOLED 120Hz',
      Storage: '256GB / 8GB RAM',
      Battery: '5200mAh Fast Charge'
    }
  },
  {
    id: 'prod-samsung-watch-7',
    sku: 'IMS-SAM-GW7',
    name: 'Samsung Galaxy Watch 7 (44mm)',
    shortDesc: 'Dual-frequency GPS, Energy Score & sapphire crystal glass.',
    description: 'Stay on top of calls, workouts, and sleep coaching with Samsung’s sharpest Galaxy Watch powered by a faster 3nm processor.',
    category: 'wearables',
    brand: 'samsung',
    priceUgx: 1450000,
    compareAtUgx: 1800000,
    stock: 13,
    rating: 4.6,
    reviewCount: 420,
    badges: ['Hot Deal'],
    featured: false,
    trending: false,
    isFlashDeal: true,
    isNewArrival: false,
    images: [
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['Sapphire Glass', '3nm Processor', 'Sleep Coaching', 'IP68'],
    specs: {
      Size: '44mm Bluetooth',
      Durability: '5ATM + IP68 + MIL-STD-810H',
      Sensors: 'BioActive Sensor, Dual GPS'
    }
  },
  {
    id: 'prod-smart-home-hub',
    sku: 'IMS-SMH-HUB1',
    name: 'Smart Home Control Hub & Mesh Kit',
    shortDesc: 'Automate lighting, CCTV alerts, plugs & whole-home Wi-Fi 6.',
    description: 'Turn your home or office into a connected smart space with fast dual-band Wi-Fi 6 coverage, app automation, and voice assistant support.',
    category: 'smart-home',
    brand: 'xiaomi',
    priceUgx: 890000,
    compareAtUgx: 1050000,
    stock: 12,
    rating: 4.7,
    reviewCount: 310,
    badges: ['New'],
    featured: false,
    trending: false,
    isFlashDeal: false,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['Wi-Fi 6 Mesh', 'App Control', 'Voice Ready', 'Smart Alerts'],
    specs: {
      Standard: 'Wi-Fi 6 (AX3000)',
      Coverage: 'Up to 3,500 sq ft',
      Compatibility: 'Google Home, Alexa, Matter'
    }
  },
  {
    id: 'prod-sony-a7-iv',
    sku: 'IMS-SNY-A7IV',
    name: 'Sony Alpha a7 IV Mirrorless Camera',
    shortDesc: '33MP full-frame sensor, 4K 60p 10-bit video, real-time Eye AF.',
    description: 'The hybrid benchmark for Ugandan photographers and filmmakers. Razor-sharp autofocus, vibrant color science, and dual card slot reliability.',
    category: 'cameras',
    brand: 'sony',
    priceUgx: 9200000,
    compareAtUgx: 9900000,
    stock: 3,
    rating: 4.9,
    reviewCount: 530,
    badges: ['Pro Gear'],
    featured: false,
    trending: false,
    isFlashDeal: false,
    isNewArrival: false,
    images: [
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['33MP Full-Frame', '4K 60p 10-bit', '5-Axis IBIS', 'Dual Slots'],
    specs: {
      Sensor: '33MP Exmor R CMOS Full-Frame',
      Video: '4K 60p 4:2:2 10-bit',
      Autofocus: '759-point Fast Hybrid AF'
    }
  },
  {
    id: 'prod-hp-spectre',
    sku: 'IMS-HP-SPX360',
    name: 'HP Spectre x360 14" 2-in-1 OLED',
    shortDesc: 'Convertible touchscreen laptop with OLED brilliance and stylus.',
    description: 'Flip from laptop to tablet for client presentations, note-taking, and creative editing. Packed with fast SSD storage and studio speakers.',
    category: 'laptops',
    brand: 'hp',
    priceUgx: 5900000,
    compareAtUgx: 6800000,
    stock: 5,
    rating: 4.8,
    reviewCount: 410,
    badges: ['Trending'],
    featured: false,
    trending: false,
    isFlashDeal: false,
    isNewArrival: true,
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=900&q=85'
    ],
    highlights: ['14" OLED Touch', '360° Hinge', '1TB SSD', 'Tilt Pen'],
    specs: {
      Display: '14" 2.8K OLED 120Hz Touch',
      Processor: 'Intel Core Ultra 7',
      Memory: '16GB RAM / 1TB SSD'
    }
  }
];
