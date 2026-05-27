export type PropertyType = 'House' | 'Apartment' | 'Villa' | 'Penthouse' | 'Cabin';
export type PropertyStatus = 'FOR SALE' | 'FOR RENT';

export interface Property {
  id: string;
  dbId?: number; // DB ID (bigint)
  title: string;
  address: string;
  price: number;
  priceFormat?: 'total' | 'per_month'; // If it's a rental, we might show /mo
  bedrooms: number;
  bathrooms: number;
  area: number; // in square meters
  imageUrl: string;
  imageAlt: string;
  type: PropertyType;
  status: PropertyStatus;
  isFeatured?: boolean;
  featuredBadgeText?: string;
  isNewArrival?: boolean;
  
  // Additional fields for details screen
  description?: string;
  amenities?: string[];
  latitude?: number;
  longitude?: number;
  garage?: number;
  agentName?: string;
  agentAvatar?: string;
  agentRatingStars?: number;

  // All property images ordered by display_order (index 0 = primary/thumbnail)
  images?: { url: string; alt: string }[];
}

export const featuredProperties: Property[] = [
  {
    id: 'f1',
    title: 'The Glass Pavilion',
    address: 'Beverly Hills, California',
    price: 5250000,
    priceFormat: 'total',
    bedrooms: 5,
    bathrooms: 4.5,
    area: 4200,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCra-FKp81t0_OM8bWD55m2o9OOSnR_v7D0UilyExMImxyIcr9tIMZ2Py3HcC0ra_MtSsBkduMcwxUNKI9_iSXFFr_YRON1SF9hNM3fcYy-uG7N7uusL0Z367WINi1V7_GwfNQx-gsbUqLtzVi4ivFyqFQGb4qBs79bALeSFb6i3_ZnJnI1VVrN-VeZYHjfYyQI5C6zy90N3uxWZpwzIBhNoUDKKQjQ8EOEYPoyPTzhnh6b6AS3dkkFJ8t4xSDC6qjhMrQUoUPnAeM',
    imageAlt: 'Luxury modern villa exterior with pool',
    type: 'Villa',
    status: 'FOR SALE',
    isFeatured: true,
    featuredBadgeText: 'Exclusive'
  },
  {
    id: 'f2',
    title: 'Azure Heights Penthouse',
    address: 'Downtown, Vancouver',
    price: 3800000,
    priceFormat: 'total',
    bedrooms: 3,
    bathrooms: 3,
    area: 2100,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDurAGHzg_fpQxFal-obkFVy1Q3WLPdueAQpz0itcQiRV-WfvulnBEDJbNeV8J06q4mX7PTtXYVJjX4-mHVr_khZLZxQ_s8f6fruGqzeqALyMu8wEHRK1EsOs9f4_jPmS7FxcdzrDkR88Wz0GjaPLXkTZRoJQfur59rxYRLi-WYcW-VU_gKS39CPLOMlftvqGvW0IOk5tXgst5mJ4WQM-ICN4vkdel9ido9YFUQga0OI10i6NSe5W4owt33-2YRi_b_ltdZW2QZC5s',
    imageAlt: 'Modern interior living room with view',
    type: 'Penthouse',
    status: 'FOR SALE',
    isFeatured: true,
    isNewArrival: true,
    featuredBadgeText: 'New Arrival'
  }
];

export const newInMarketProperties: Property[] = [
  {
    id: 'n1',
    title: 'Modern Family Home',
    address: '123 Pine St, Seattle',
    price: 850000,
    priceFormat: 'total',
    bedrooms: 3,
    bathrooms: 2,
    area: 120,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDuQ9M7U6euA6_cXmYuXnej-N5IuawAW8ds-4G1mzfqmiBc13qXsPhf9_j_zTB8gfEunrBHo8xMsxYwCw_pl8fsxbxRkmyvLR1N9Tiye5ZJG7fwlLn9MwyBanXYhE0emGwp59es1FEyQTRQbmXLUKO74Yj34ZHqrqIkOtMKhP8CmRFvfoHT5LAe10105vUhKNkxIBvtt530nfLigSUTemOOcJMVNmsgactntRJUwOBU_TZzND7BYtDklr8uZcNYlQOK5U74-ufIf-E',
    imageAlt: 'Modern white house facade',
    type: 'House',
    status: 'FOR SALE'
  },
  {
    id: 'n2',
    title: 'Urban Loft',
    address: '456 Elm Ave, Portland',
    price: 3200,
    priceFormat: 'per_month',
    bedrooms: 1,
    bathrooms: 1,
    area: 85,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB4zNatD3vePhIZAi6OHHJKmamYSgeBNSKjEt32tvkkf4s6aBXCF8R4LNfDfPa9leA0t6N1OKOcP358WwZrnosbCBxSM7EaY2_P7qkx3MinRgmHQn7RvleNTwy8cLigMoR3iv0u83chBVbZYI6BcNMcqv80W-l1pIUgIWZcDIXEqtUatrsojSGfM0lTNDZpkBntBUkRY6NB4ZUymYNYvTHXKbO8NZ6N6uoyuuHqcaRWKzHCNXkOR3p-_EVFAHR8QwijIY_m1mefPZ4',
    imageAlt: 'Stylish apartment living room',
    type: 'Apartment',
    status: 'FOR RENT'
  },
  {
    id: 'n3',
    title: 'Highland Retreat',
    address: '789 Mountain Rd, Bend',
    price: 620000,
    priceFormat: 'total',
    bedrooms: 2,
    bathrooms: 2,
    area: 98,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuARQWC19e7mleUpjb8CWLztEv_svJeRFOaC2i-9r9GctFuX5Barzhfai9wNM1WW8bcGlqdFM32d3KPf7SItom5ijdHOz5rGGQPeT7PlWs8-y9LkfcsHLQqsLxalhxP94XJo76_mAMp7T2dVj3hPKHNzTDLLiS6ujSdSsyo3onxQthp4ZkVE8op92gyTLUUucaGaxO8vJvyhH3HuWB07EPqT1WsW0lr9Of5lUPonjG9eiqE1XiJXTqzXUZQt5JorfPwCO1MioZA_Zro',
    imageAlt: 'Cabin in the woods exterior',
    type: 'Cabin',
    status: 'FOR SALE'
  },
  {
    id: 'n4',
    title: 'Sea View Penthouse',
    address: '321 Ocean Dr, Miami',
    price: 4500,
    priceFormat: 'per_month',
    bedrooms: 3,
    bathrooms: 3,
    area: 180,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBGq4Phm0uDzCnjHAsnWpYTBVpOds_M6iOsJuRQQA5eUZHkztGgtc7eh_OE6wBeyW1-iZh7yyhROnvvmqkAZ9tyAWFGXk0FG52zU4kZ_EDLA0U0cRszy7byNXTeWe0_hS53SYmtCTEV8Y1AM-WxiIC38UMa15QwFDjXtCGQOxoh35K0Ol_70vfsxm0VqDbaWkr8tcEbLTLy0NXH_GcpGK4lAXizgxYOIlFWGyau-4OIfPZRpjCBDbz_qu3VlN201UUJGiuM9ajVd-U',
    imageAlt: 'Bright bedroom with large window',
    type: 'Penthouse',
    status: 'FOR RENT'
  },
  {
    id: 'n5',
    title: 'Zen Garden Villa',
    address: 'Kyoto, Japan',
    price: 2850000,
    priceFormat: 'total',
    bedrooms: 4,
    bathrooms: 3.5,
    area: 320,
    imageUrl: '/images/villa-zen.png',
    imageAlt: 'Modern Japanese style villa with zen garden',
    type: 'Villa',
    status: 'FOR SALE'
  },
  {
    id: 'n6',
    title: 'Nordic Minimalist House',
    address: 'Oslo, Norway',
    price: 1250000,
    priceFormat: 'total',
    bedrooms: 3,
    bathrooms: 2,
    area: 185,
    imageUrl: '/images/house-nordic.png',
    imageAlt: 'Minimalist Nordic house facade',
    type: 'House',
    status: 'FOR SALE'
  },
  {
    id: 'n7',
    title: 'Mediterranean Breeze',
    address: 'Ibiza, Spain',
    price: 5500,
    priceFormat: 'per_month',
    bedrooms: 5,
    bathrooms: 4,
    area: 450,
    imageUrl: '/images/villa-ibiza.png',
    imageAlt: 'Luxury white villa in Ibiza with infinity pool',
    type: 'Villa',
    status: 'FOR RENT'
  },
  {
    id: 'n8',
    title: 'Industrial Chic Loft',
    address: 'Brooklyn, New York',
    price: 4200,
    priceFormat: 'per_month',
    bedrooms: 2,
    bathrooms: 2,
    area: 140,
    imageUrl: '/images/loft-brooklyn.png',
    imageAlt: 'Modern industrial loft interior with exposed brick',
    type: 'Apartment',
    status: 'FOR RENT'
  },
  {
    id: 'n9',
    title: 'Alpine Sanctuary',
    address: 'St. Moritz, Switzerland',
    price: 4500000,
    priceFormat: 'total',
    bedrooms: 6,
    bathrooms: 5,
    area: 580,
    imageUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'Luxury alpine chalet with mountain views',
    type: 'Cabin',
    status: 'FOR SALE'
  },
  {
    id: 'n10',
    title: 'Oasis Penthouse',
    address: 'Dubai, UAE',
    price: 8900000,
    priceFormat: 'total',
    bedrooms: 4,
    bathrooms: 4.5,
    area: 420,
    // imageUrl: 'https://images.unsplash.com/photo-1512918728675-ed7a9ecddca0?q=80&w=2000&auto=format&fit=crop',
    imageUrl: 'https://www.realestate.com.au/news-image/w_1920,h_1200/v1657696293/news-lifestyle-content-assets/wp-content/production/HOLD9998_Cobden-St_IN12_Double-Height-Penthouse-Void.jpg?_i=AA',
    imageAlt: 'Ultra-modern penthouse with Dubai skyline view',
    type: 'Penthouse',
    status: 'FOR SALE'
  },
  {
    id: 'n11',
    title: 'Coastal Serenity',
    address: 'Malibu, California',
    price: 12500,
    priceFormat: 'per_month',
    bedrooms: 4,
    bathrooms: 3,
    area: 310,
    imageUrl: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'Beachfront luxury house in Malibu',
    type: 'House',
    status: 'FOR RENT'
  },
  {
    id: 'n12',
    title: 'Skyline Vista',
    address: 'London, UK',
    price: 6800,
    priceFormat: 'per_month',
    bedrooms: 2,
    bathrooms: 2,
    area: 125,
    imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'Modern London apartment with city views',
    type: 'Penthouse',
    status: 'FOR RENT'
  },
  {
    id: 'n13',
    title: 'Eco-Luxe Retreat',
    address: 'Bali, Indonesia',
    price: 1850000,
    priceFormat: 'total',
    bedrooms: 3,
    bathrooms: 3,
    area: 280,
    imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'Sustainable luxury villa in Bali',
    type: 'Villa',
    status: 'FOR SALE'
  },
  {
    id: 'n14',
    title: 'Golden Gate Manor',
    address: 'San Francisco, CA',
    price: 6200000,
    priceFormat: 'total',
    bedrooms: 5,
    bathrooms: 4,
    area: 390,
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'Historic luxury mansion in San Francisco',
    type: 'House',
    status: 'FOR SALE'
  }
];
