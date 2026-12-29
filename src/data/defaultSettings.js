export const DEFAULT_SETTINGS = {
  brandName: 'IMSTECH',
  tagline: 'Smart Tech. Limitless Possibilities.',
  announcementBar: 'NextGen Tech. Better Prices. Fast Nationwide Delivery Across Uganda.',
  announcementCtaText: 'Shop Now',
  announcementCtaLink: '/deals',
  announcementEnabled: true,
  freeDeliveryThresholdUgx: 1500000,
  heroEyebrow: 'TECHNOLOGY WITHOUT LIMITS',
  heroTitle: 'IMSTECH. Smart Tech. Limitless Possibilities.',
  heroSubtitle: 'Genuine smartphones, laptops, audio, gaming, smart home, wearables, cameras & drones delivered across Uganda.',
  heroImage: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85',
  email: 'info@imstechug.com',
  phone: '+256 755 517 915',
  whatsappDigits: '256755517915',
  location: 'Seeta University / Mukono & Kampala, Uganda',
  hours: 'Mon – Sat: 8:30 AM – 7:30 PM | Sun: 11:00 AM – 5:00 PM',
  socials: {
    instagram: 'https://instagram.com/imstechug',
    facebook: 'https://facebook.com/imstechug',
    tiktok: 'https://tiktok.com/@imstechug',
    x: 'https://x.com/imstechug'
  },
  aboutCopy:
    'IMSTECH is Uganda’s trusted destination for genuine smartphones, laptops, audio, gaming, smart home gear, cameras, drones, and accessories — backed by warranty and fast nationwide delivery.',
  showroomPhotos: [
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1000&q=80'
  ],
  deliveryNote: 'Fast campus dispatch around Seeta University & Mukono. Same-day Kampala delivery & 24–48 hr nationwide courier across Uganda.',
  flashDealTitle: 'Flash Deals',
  flashDealSubtitle: 'Limited-time offers on genuine flagship tech.',
  flashDealEndsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000 + 34 * 60 * 1000).toISOString(),
  payments: {
    mtnCode: '123456',
    mtnName: 'ISAIAH IMSTECH',
    mtnPhone: '+256 755 517 915',
    airtelCode: '7353152',
    airtelName: 'ISAIAH IMSTECH',
    airtelPhone: '+256 755 517 915',
    cardNote: 'Pay by Visa / Mastercard or Cash when picking up at Seeta University / our store.'
  },
  mtnMomoNumber: '+256 755 517 915 (ISAIAH IMSTECH)',
  airtelMoneyNumber: '+256 755 517 915 (ISAIAH IMSTECH)',
  deliveryZones: [
    {
      id: 'seeta-pickup',
      name: 'In-Store / Seeta University Pickup (Seeta, Mukono)',
      feeUgx: 0,
      eta: 'Ready in 30–60 mins',
      freeOverUgx: 0,
      isDefault: true
    },
    {
      id: 'seeta-campus',
      name: 'Seeta University Campus / Seeta Town Dispatch',
      feeUgx: 5000,
      eta: 'Same-day (30–90 mins)',
      freeOverUgx: 500000
    },
    {
      id: 'kampala-central',
      name: 'Kampala Central / CBD / Mukono Town Dispatch',
      feeUgx: 10000,
      eta: 'Same-day (2–4 hrs)',
      freeOverUgx: 1500000
    },
    {
      id: 'greater-kampala',
      name: 'Greater Kampala (Wakiso, Kira, Entebbe, Bweyogerere)',
      feeUgx: 15000,
      eta: 'Same / Next day',
      freeOverUgx: 2000000
    },
    {
      id: 'jinja-central',
      name: 'Jinja / Lugazi / Iganga / Central Corridor',
      feeUgx: 20000,
      eta: 'Next day',
      freeOverUgx: 0
    },
    {
      id: 'upcountry-ug',
      name: 'Upcountry Courier (Mbarara, Gulu, Lira, Mbale, Fort Portal, Arua)',
      feeUgx: 25000,
      eta: '24–48 hrs',
      freeOverUgx: 0
    }
  ],
  promoCodes: [
    { code: 'SAVE10', discountPercent: 10, minOrderUgx: 100000, active: true },
    { code: 'VIP15', discountPercent: 15, minOrderUgx: 250000, active: true }
  ],
  heroSlides: [
    {
      id: 'slide-1',
      eyebrow: 'TECHNOLOGY WITHOUT LIMITS',
      title: 'IMSTECH. Smart Tech. Limitless Possibilities.',
      subtitle: 'Genuine smartphones, laptops, audio, gaming, smart home, wearables, cameras & drones delivered across Uganda.',
      primaryCtaLabel: 'Shop the Collection',
      primaryCtaLink: '/shop',
      secondaryCtaLabel: 'Explore Deals',
      secondaryCtaLink: '/deals',
      image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85'
    }
  ],
  promoBanners: [
    {
      id: 'banner-1',
      eyebrow: 'WEEKLY SPOTLIGHT',
      title: 'Special Deals This Week',
      description: 'Save up to 35% on selected audio, wearables, and flagship smartphones.',
      ctaText: 'Explore Deals',
      ctaLink: '/deals',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
      active: true
    },
    {
      id: 'banner-2',
      eyebrow: 'POWERFUL LAPTOPS',
      title: 'Work & Create Anywhere',
      description: 'MacBook Air M3, Dell XPS, and HP Spectre ultrabooks in stock.',
      ctaText: 'Shop Laptops',
      ctaLink: '/shop?category=laptops',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
      active: true
    },
    {
      id: 'banner-3',
      eyebrow: 'DEVICE SUPPORT',
      title: 'Need a Quick Repair?',
      description: 'Submit your device fault online and chat directly with our Kampala technicians.',
      ctaText: 'Report Issue',
      ctaLink: '/repair',
      image: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=900&q=80',
      active: true
    }
  ]
};
