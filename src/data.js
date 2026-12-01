// Every product name, brand and wordmark here is invented.
export const PRODUCTS = [
  { id: 'radiance-serum', name: 'Radiance dropper serum', label: 'Illuminate', sub: 'Niacinamide 10%', price: 48, img: 'base:0', alt: 'styled:0', size: '30 ml', rating: 4.9, reviews: 1284 },
  { id: 'velvet-gel', name: 'Velvet cleansing gel', label: 'Unify', sub: 'Tighten pores', price: 32, img: 'base:1', alt: 'styled:1', size: '150 ml', rating: 4.8, reviews: 902 },
  { id: 'cloud-cream', name: 'Cloud peptide cream', label: 'Natural glow', sub: 'Barrier repair', price: 54, compare: 62, img: 'base:4', alt: 'styled2:1', size: '50 ml', rating: 4.9, reviews: 1530 },
  { id: 'dew-oil', name: 'Dew radiance day oil', label: 'Protect', sub: 'Illuminate', price: 42, img: 'base:3', alt: 'styled:3', size: '30 ml', rating: 4.7, reviews: 641 },
];

export const SETS = [
  { id: 'glow-ritual', name: 'Full glow ritual set', label: 'Bestseller set', sub: 'Serum · gel · cream', price: 118, compare: 134, img: 'prod:0', alt: 'ringa:0', size: '3 pieces', rating: 4.9, reviews: 488 },
  { id: 'night-repair', name: 'Night repair duo', label: 'Overnight', sub: 'Serum · cream', price: 89, compare: 102, img: 'base:5', alt: 'styled:5', size: '2 pieces', rating: 4.8, reviews: 312 },
  { id: 'hydra-pair', name: 'Petal hydration pair', label: 'Hydrate', sub: 'Gel · cream', price: 76, compare: 86, img: 'styled:2', alt: 'ringb:0', size: '2 pieces', rating: 4.8, reviews: 207 },
  { id: 'sunlit-kit', name: 'Sunlit travel kit', label: 'Travel', sub: 'Minis', price: 39, img: 'styled2:3', alt: 'life:2', size: '4 minis', rating: 4.6, reviews: 156 },
];

export const ALL = [...PRODUCTS, ...SETS];
export const byId = (id) => ALL.find((p) => p.id === id);

export const CATEGORIES = [
  { name: 'face', video: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260518_203023_87a26602-2898-4acc-a396-c7a2b5ad84fd.mp4' },
  { name: 'beauty tools', video: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260518_203415_b86e3f19-2aec-46cd-9a86-b64c40118e38.mp4' },
  { name: 'body', video: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260518_203051_85fee398-ea01-4aa0-972b-137a74213be5.mp4' },
];

export const FREE_SHIPPING = 60;
export const eur = (n) => `€${n.toFixed(2).replace('.', ',')}`;
