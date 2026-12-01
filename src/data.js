// Every product name, brand and wordmark here is invented.
export const PRODUCTS = [
  {
    id: 'radiance-serum', cat: 'Serums', concerns: ['glow', 'pores'], name: 'Radiance dropper serum', label: 'Illuminate', sub: 'Niacinamide 10%', price: 1450, size: '30 ml', rating: 4.9, reviews: 1284,
    img: 'base:0', alt: 'styled:0', gallery: ['base:0', 'styled:0', 'studio:3', 'styled2:0', 'ringb:2'],
    short: 'A weightless serum that refines pores, fades dullness and leaves a lit-from-within glow.',
    desc: 'Our signature serum pairs 10% niacinamide with lilac-flower extract to visibly even tone, minimise the look of pores and boost radiance in four weeks. The water-light texture sinks in within seconds, so it layers under everything.',
    ingredients: [['Niacinamide 10%', 'Refines pores and evens tone'], ['Lilac flower extract', 'Antioxidant, brightening'], ['Panthenol', 'Soothes and hydrates'], ['Zinc PCA', 'Balances shine']],
    how: 'Morning and night, press three drops into clean skin before moisturiser. Patch test first if your skin is sensitive.',
    tags: ['Vegan', 'Fragrance-free', 'Non-comedogenic'],
  },
  {
    id: 'velvet-gel', cat: 'Cleansers', concerns: ['pores', 'sensitive'], name: 'Velvet cleansing gel', label: 'Unify', sub: 'Tighten pores', price: 950, size: '150 ml', rating: 4.8, reviews: 902,
    img: 'base:1', alt: 'styled:1', gallery: ['base:1', 'styled:1', 'ringa:2', 'life:1'],
    short: 'A pH-balanced, low-foam gel that lifts sunscreen and makeup without the tight feeling.',
    desc: 'Amino-acid cleansers and a touch of lactic acid melt away the day while respecting your moisture barrier. Skin is left soft, clear and ready for serum, never squeaky.',
    ingredients: [['Amino-acid surfactants', 'Gentle, low-foam cleansing'], ['Lactic acid 1%', 'Smooths and refines'], ['Oat extract', 'Calms redness'], ['Glycerin', 'Keeps skin supple']],
    how: 'Massage one pump into damp skin for 30 seconds, then rinse with lukewarm water. Use morning and night.',
    tags: ['pH 5.5', 'Sulfate-free', 'Vegan'],
  },
  {
    id: 'cloud-cream', cat: 'Moisturisers', concerns: ['dryness', 'lines'], name: 'Cloud peptide cream', label: 'Natural glow', sub: 'Barrier repair', price: 1650, compare: 1900, size: '50 ml', rating: 4.9, reviews: 1530,
    img: 'base:4', alt: 'styled2:1', gallery: ['base:4', 'styled2:1', 'styled:4', 'base:2', 'styled2:3'],
    short: 'A whipped peptide moisturiser that rebuilds the barrier overnight and plumps fine lines.',
    desc: 'Five peptides, ceramides and squalane in a cloud-soft texture that feels rich without residue. Wake up to calmer, bouncier skin that holds moisture all day.',
    ingredients: [['Peptide complex', 'Visibly firms and plumps'], ['Ceramides NP, AP, EOP', 'Repairs the barrier'], ['Squalane', 'Lightweight nourishment'], ['Rose petal water', 'Softens and refreshes']],
    how: 'Warm a pea-sized amount between fingertips and press over face and neck as the last step of your routine.',
    tags: ['Vegan', 'Dermatologist tested', 'Refillable jar'],
  },
  {
    id: 'dew-oil', cat: 'Face oils', concerns: ['glow', 'dryness'], name: 'Dew radiance day oil', label: 'Protect', sub: 'Illuminate', price: 1250, size: '30 ml', rating: 4.7, reviews: 641,
    img: 'base:3', alt: 'styled:3', gallery: ['base:3', 'styled:3', 'styled2:2', 'life:0'],
    short: 'An antioxidant facial oil that sits beautifully under SPF for a soft-focus glow.',
    desc: 'Vitamin E, squalane and sea buckthorn shield skin from daily stressors while giving a dewy, never greasy finish. Two drops is all it takes.',
    ingredients: [['Vitamin E', 'Antioxidant protection'], ['Squalane', 'Weightless moisture'], ['Sea buckthorn oil', 'Golden radiance'], ['Jojoba oil', 'Balances skin']],
    how: 'Press two drops into skin after moisturiser in the morning, then follow with sunscreen.',
    tags: ['Vegan', 'Non-comedogenic', 'Cold-pressed'],
  },
];

export const SETS = [
  {
    id: 'glow-ritual', cat: 'Sets', concerns: ['glow', 'dryness', 'pores'], name: 'Full glow ritual set', label: 'Signature set', sub: 'Serum · gel · cream', price: 3650, compare: 4050, size: '3 pieces', rating: 4.9, reviews: 488,
    img: 'prod:0', alt: 'ringa:0', gallery: ['prod:0', 'ringa:0', 'base:0', 'base:1', 'base:4'],
    short: 'The complete AnfiSkin routine in one box: cleanse, treat and hydrate.',
    desc: 'Our three hero formulas, full size, built to layer. Saves ৳400 compared with buying them separately and arrives in a recyclable gift box.',
    ingredients: [['Velvet cleansing gel', '150 ml'], ['Radiance dropper serum', '30 ml'], ['Cloud peptide cream', '50 ml']],
    how: 'Cleanse with the gel, press in three drops of serum, then seal with the cream. Morning and night.',
    tags: ['Save ৳400', 'Gift ready', 'Full size'],
  },
  {
    id: 'night-repair', cat: 'Sets', concerns: ['lines', 'dryness'], name: 'Night repair duo', label: 'Overnight', sub: 'Serum · cream', price: 2750, compare: 3100, size: '2 pieces', rating: 4.8, reviews: 312,
    img: 'base:5', alt: 'styled:5', gallery: ['base:5', 'styled:5', 'styled:4'],
    short: 'Serum plus cream for an overnight reset you can see in the morning.',
    desc: 'Pair the Radiance serum with the Cloud peptide cream for your evening routine. Wake up to calmer, smoother, more even skin.',
    ingredients: [['Radiance dropper serum', '30 ml'], ['Cloud peptide cream', '50 ml']],
    how: 'After cleansing at night, apply three drops of serum and follow with a pea-sized amount of cream.',
    tags: ['Save ৳350', 'Evening routine'],
  },
  {
    id: 'hydra-pair', cat: 'Sets', concerns: ['dryness', 'sensitive'], name: 'Petal hydration pair', label: 'Hydrate', sub: 'Gel · cream', price: 2350, compare: 2600, size: '2 pieces', rating: 4.8, reviews: 207,
    img: 'styled:2', alt: 'ringb:0', gallery: ['styled:2', 'ringb:0', 'base:2'],
    short: 'The essentials for thirsty skin: a gentle cleanse and a cloud of moisture.',
    desc: 'The Velvet cleansing gel and Cloud peptide cream together, for skin that feels tight, dry or stressed.',
    ingredients: [['Velvet cleansing gel', '150 ml'], ['Cloud peptide cream', '50 ml']],
    how: 'Cleanse morning and night, then finish with the cream.',
    tags: ['Save ৳250', 'Dry skin'],
  },
  {
    id: 'sunlit-kit', cat: 'Sets', concerns: ['glow', 'sensitive'], name: 'Sunlit travel kit', label: 'Travel', sub: 'Minis', price: 1190, size: '4 minis', rating: 4.6, reviews: 156,
    img: 'styled2:3', alt: 'life:2', gallery: ['styled2:3', 'life:2', 'life:3'],
    short: 'Four flight-friendly minis of the full ritual in a lilac zip pouch.',
    desc: 'Every AnfiSkin formula in a carry-on size, perfect for weekends away or trying the routine before committing to full size.',
    ingredients: [['Velvet cleansing gel', '30 ml'], ['Radiance dropper serum', '10 ml'], ['Cloud peptide cream', '15 ml'], ['Dew radiance day oil', '10 ml']],
    how: 'Use as you would the full-size ritual. All minis are under 100 ml for hand luggage.',
    tags: ['TSA friendly', 'Try the ritual'],
  },
];

export const ALL = [...PRODUCTS, ...SETS];

export const CATS = ['Serums', 'Cleansers', 'Moisturisers', 'Face oils', 'Sets'];
export const CONCERNS = [
  ['glow', 'Glow'], ['pores', 'Pores'], ['dryness', 'Dryness'], ['lines', 'Fine lines'], ['sensitive', 'Sensitive'],
];
export const byId = (id) => ALL.find((p) => p.id === id);
export const productUrl = (id) => `/products/${id}`;

export const CATEGORIES = [
  { name: 'face', video: '/video/face.mp4', poster: '/video/face.webp' },
  { name: 'beauty tools', video: '/video/tools.mp4', poster: '/video/tools.webp' },
  { name: 'body', video: '/video/body.mp4', poster: '/video/body.webp' },
];

// Delivery (cash on delivery only). Amounts in Bangladeshi taka.
export const FREE_SHIPPING = 3000;
export const DELIVERY = { inside: 70, outside: 130 };
export const deliveryFee = (zone, subtotal) => (subtotal >= FREE_SHIPPING ? 0 : DELIVERY[zone] ?? DELIVERY.outside);
export const tk = (n) => `৳${Math.round(n).toLocaleString('en-IN')}`;

// Shown publicly on the Privacy and Terms pages. Change to a dedicated support address any time.
export const CONTACT_EMAIL = 'ahmedimtiaz44914@gmail.com';
export const POLICY_DATE = '1 December 2026';
