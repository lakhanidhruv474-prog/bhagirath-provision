export const FREE_DELIVERY_THRESHOLD = 499;
export const COUPON_THRESHOLD = 1499;
export const BAGASARA_UNDER_LIMIT_FEE = 30;

export const DELIVERY_LOCATIONS = [
  { id: 'bagasara', nameEn: 'Bagasara', nameGu: 'બગસરા', distanceKm: 0, keywords: ['bagasara', '365440', 'બગસરા', '૩૬૫૪૪૦'] },
  { id: 'hadala', nameEn: 'Hadala', nameGu: 'હડાળા', distanceKm: 7, keywords: ['hadala', 'હડાળા'] },
  { id: 'munjiyasar', nameEn: 'Munjiyasar', nameGu: 'મુંજીયાસર', distanceKm: 8, keywords: ['munjiyasar', 'મુંજીયાસર'] },
  { id: 'halariya', nameEn: 'Halariya', nameGu: 'હલારીયા', distanceKm: 10, keywords: ['halariya', 'હલારીયા'] },
  { id: 'kunkavav', nameEn: 'Kunkavav', nameGu: 'કુંકાવાવ', distanceKm: 15, keywords: ['kunkavav', '365450', 'કુંકાવાવ'] },
  { id: 'chalala', nameEn: 'Chalala', nameGu: 'ચલાળા', distanceKm: 16, keywords: ['chalala', '365630', 'ચલાળા'] },
  { id: 'dhari', nameEn: 'Dhari', nameGu: 'ધારી', distanceKm: 22, keywords: ['dhari', '365640', 'ધારી'] },
  { id: 'vadia', nameEn: 'Vadia', nameGu: 'વડિયા', distanceKm: 24, keywords: ['vadia', 'vadiya', '365480', 'વડિયા'] },
  { id: 'amreli', nameEn: 'Amreli', nameGu: 'અમરેલી', distanceKm: 32, keywords: ['amreli', '365601', 'અમરેલી'] },
  { id: 'visavadar', nameEn: 'Visavadar', nameGu: 'વિસાવદર', distanceKm: 34, keywords: ['visavadar', '362130', 'વિસાવદર'] },
  { id: 'jetpur', nameEn: 'Jetpur', nameGu: 'જેતપુર', distanceKm: 36, keywords: ['jetpur', '360370', 'જેતપુર'] },
  { id: 'savarkundla', nameEn: 'Savarkundla', nameGu: 'સાવરકુંડલા', distanceKm: 46, keywords: ['savarkundla', 'kundla', '364515', 'સાવરકુંડલા'] },
  { id: 'lathi', nameEn: 'Lathi', nameGu: 'લાઠી', distanceKm: 48, keywords: ['lathi', '365430', 'લાઠી'] },
  { id: 'babra', nameEn: 'Babra', nameGu: 'બાબરા', distanceKm: 52, keywords: ['babra', '365421', 'બાબરા'] },
  { id: 'gondal', nameEn: 'Gondal', nameGu: 'ગોંડલ', distanceKm: 55, keywords: ['gondal', '360311', 'ગોંડલ'] },
  { id: 'junagadh', nameEn: 'Junagadh', nameGu: 'જુનાગઢ', distanceKm: 58, keywords: ['junagadh', '362001', 'જુનાગઢ'] },
  { id: 'dhoraji', nameEn: 'Dhoraji', nameGu: 'ધોરાજી', distanceKm: 58, keywords: ['dhoraji', '360410', 'ધોરાજી'] },
  { id: 'rajula', nameEn: 'Rajula', nameGu: 'રાજુલા', distanceKm: 75, keywords: ['rajula', '365560', 'રાજુલા'] },
  { id: 'keshod', nameEn: 'Keshod', nameGu: 'કેશોદ', distanceKm: 85, keywords: ['keshod', '362220', 'કેશોદ'] },
  { id: 'una', nameEn: 'Una', nameGu: 'ઉના', distanceKm: 92, keywords: ['una', '362560', 'ઉના'] },
  { id: 'rajkot', nameEn: 'Rajkot', nameGu: 'રાજકોટ', distanceKm: 95, keywords: ['rajkot', '36000', 'રાજકોટ'] },
  { id: 'veraval', nameEn: 'Veraval / Somnath', nameGu: 'વેરાવળ / સોમનાથ', distanceKm: 100, keywords: ['veraval', 'somnath', '362265', 'વેરાવળ', 'સોમનાથ'] },
  { id: 'porbandar', nameEn: 'Porbandar', nameGu: 'પોરબંદર', distanceKm: 145, keywords: ['porbandar', '360575', 'પોરબંદર'] },
  { id: 'bhavnagar', nameEn: 'Bhavnagar', nameGu: 'ભાવનગર', distanceKm: 145, keywords: ['bhavnagar', '36400', 'ભાવનગર'] },
  { id: 'morbi', nameEn: 'Morbi', nameGu: 'મોરબી', distanceKm: 160, keywords: ['morbi', '363641', 'મોરબી'] },
  { id: 'jamnagar', nameEn: 'Jamnagar', nameGu: 'જામનગર', distanceKm: 170, keywords: ['jamnagar', '36100', 'જામનગર'] },
  { id: 'surendranagar', nameEn: 'Surendranagar', nameGu: 'સુરેન્દ્રનગર', distanceKm: 185, keywords: ['surendranagar', '36300', 'સુરેન્દ્રનગર'] },
  { id: 'ahmedabad', nameEn: 'Ahmedabad', nameGu: 'અમદાવાદ', distanceKm: 280, keywords: ['ahmedabad', 'amdavad', '3800', 'અમદાવાદ'] },
  { id: 'vadodara', nameEn: 'Vadodara', nameGu: 'વડોદરા', distanceKm: 340, keywords: ['vadodara', 'baroda', '3900', 'વડોદરા'] },
  { id: 'surat', nameEn: 'Surat', nameGu: 'સુરત', distanceKm: 450, keywords: ['surat', '3950', 'સુરત'] },
  { id: 'other_near', nameEn: 'Other Nearby Village (1–15 km)', nameGu: 'આસપાસનું અન્ય ગામ (૧–૧૫ કિ.મી.)', distanceKm: 12, keywords: [] },
  { id: 'other_mid', nameEn: 'Other Town (16–50 km)', nameGu: 'અન્ય તાલુકો/શહેર (૧૬–૫૦ કિ.મી.)', distanceKm: 40, keywords: [] },
  { id: 'other_far', nameEn: 'Other City (120+ km)', nameGu: 'દૂરનું અન્ય શહેર (૧૨૦+ કિ.મી.)', distanceKm: 150, keywords: [] },
];

export function detectLocationFromAddress(address) {
  const clean = String(address || '').trim().toLowerCase();
  if (!clean) return null;
  for (let i = 0; i < DELIVERY_LOCATIONS.length; i++) {
    const loc = DELIVERY_LOCATIONS[i];
    if (loc.keywords.some((kw) => clean.includes(kw))) {
      return loc;
    }
  }
  return null;
}

export function getLocationById(cityId) {
  return DELIVERY_LOCATIONS.find((l) => l.id === cityId) || null;
}

export function feeForDistance(distanceKm, netSubtotal) {
  if (netSubtotal <= 0) return 0;
  if (distanceKm === 0) {
    return netSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : BAGASARA_UNDER_LIMIT_FEE;
  }
  if (distanceKm <= 15) return 40;
  if (distanceKm <= 35) return 60;
  if (distanceKm <= 70) return 90;
  if (distanceKm <= 120) return 130;
  return 180;
}

export function calculateDeliveryDetails(netSubtotal, address, selectedCityId) {
  const detected = detectLocationFromAddress(address);
  const chosen = getLocationById(selectedCityId);
  const location = chosen || detected;
  const hasAddress = Boolean(String(address || '').trim());

  if (!location && !hasAddress) {
    return { location: null, distanceKm: null, fee: null, isBagasara: false };
  }

  // If user typed an unrecognized town/village without selecting from dropdown, treat as other mid-range town
  const resolved = location || getLocationById('other_mid');
  const fee = feeForDistance(resolved.distanceKm, netSubtotal);

  return {
    location: resolved,
    distanceKm: resolved.distanceKm,
    fee,
    isBagasara: resolved.id === 'bagasara',
  };
}

export function isBagasaraAddress(address) {
  const det = detectLocationFromAddress(address);
  return Boolean(det && det.id === 'bagasara');
}

export function calculateDeliveryFee(netSubtotal, address, selectedCityId) {
  return calculateDeliveryDetails(netSubtotal, address, selectedCityId).fee;
}

export function calculateCouponDiscount(code, subtotal) {
  if (!code || subtotal < COUPON_THRESHOLD) return 0;
  const normalized = String(code).trim().toUpperCase();
  if (normalized === 'KIRANA10') {
    return Math.min(Math.round(subtotal * 0.1), 150);
  }
  if (normalized === 'FIRST50') {
    return 50;
  }
  return 0;
}
