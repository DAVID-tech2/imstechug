export const DEFAULT_SETTINGS = {
  brandName: 'IMSTECH',
  tagline: 'Smart Tech. Limitless Possibilities.',
  announcementBar: 'NextGen Tech. Better Prices. Fast Nationwide Delivery Across Uganda.',
  announcementCtaText: 'Shop Now',
  announcementCtaLink: '/deals',
  announcementEnabled: true,
  heroEyebrow: 'TECHNOLOGY WITHOUT LIMITS',
  heroTitle: 'IMSTECH. Smart Tech. Limitless Possibilities.',
  heroSubtitle: 'Genuine smartphones, laptops, audio, gaming, smart home, wearables, cameras & drones delivered across Uganda.',
  heroImage: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85',
  email: 'info@imstechug.com',
  phone: '+256 755 517 915',
  whatsappDigits: '256755517915',
  location: 'Kampala, Uganda',
  deliveryNote: 'Same-day dispatch in Kampala. 24–48 hour nationwide courier delivery across Uganda.',
  flashDealTitle: 'Flash Deals',
  flashDealSubtitle: 'Limited-time offers on genuine flagship tech.',
  flashDealEndsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000 + 34 * 60 * 1000).toISOString(),
  mtnMomoNumber: '+256 755 517 915 (IMSTECH)',
  airtelMoneyNumber: '+256 755 517 915 (IMSTECH)',
  deliveryZones: [
    { id: 'kampala-central', name: 'Kampala Central / CBD Dispatch', feeUgx: 10000, eta: 'Same-day (2–4 hrs)', isDefault: true },
    { id: 'greater-kampala', name: 'Greater Kampala (Wakiso, Kira, Mukono, Entebbe)', feeUgx: 15000, eta: 'Same / Next day' },
    { id: 'jinja-central', name: 'Jinja / Lugazi / Iganga / Central Corridor', feeUgx: 20000, eta: 'Next day' },
    { id: 'western-ug', name: 'Mbarara / Kabale / Fort Portal / Hoima', feeUgx: 25000, eta: '24–48 hrs' },
    { id: 'northern-eastern', name: 'Gulu / Lira / Mbale / Soroti / Arua', feeUgx: 25000, eta: '24–48 hrs' },
    { id: 'pickup', name: 'Kampala Store Pickup (Verify on WhatsApp)', feeUgx: 0, eta: 'Ready in 1 hr' }
  ],
  promoBanners: [
    {
      id: 'banner-1',
      title: 'Special Deals This Week',
      subtitle: 'Save up to 35% on selected audio, wearables, and flagship smartphones.',
      ctaText: 'Explore Deals',
      ctaLink: '/deals',
      active: true
    }
  ]
};
