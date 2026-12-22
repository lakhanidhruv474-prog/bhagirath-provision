import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');

export const CATEGORIES = [
  { id: 'popular', nameEn: 'Popular Items', nameGu: 'લોકપ્રિય વસ્તુઓ', icon: 'star' },
  { id: 'daily', nameEn: 'Daily Items', nameGu: 'દૈનિક વસ્તુઓ', icon: 'basket' },
  { id: 'dal', nameEn: 'Dal', nameGu: 'દાળ', icon: 'bean' },
  { id: 'whole_spices', nameEn: 'Whole Spices', nameGu: 'આખા મસાલા (Whole Spices)', icon: 'flame' },
  { id: 'masala', nameEn: 'Masala', nameGu: 'મસાલા', icon: 'soup' },
  { id: 'kitchen_masala', nameEn: 'Kitchen Masala', nameGu: 'કિચન મસાલા', icon: 'cooking_pot' },
  { id: 'jaggery', nameEn: 'Jaggery', nameGu: 'ગોળ (Jaggery)', icon: 'hexagon' },
  { id: 'dryfruits', nameEn: 'Dry Fruits', nameGu: 'સુકો મેવો (Dry Fruits)', icon: 'nut' },
  { id: 'ghee', nameEn: 'Ghee', nameGu: 'ઘી (Ghee)', icon: 'droplet' },
  { id: 'dairy', nameEn: 'Tea, Coffee & Sugar', nameGu: 'ચા, કોફી અને ખાંડ', icon: 'coffee' },
  { id: 'snacks', nameEn: 'Snacks', nameGu: 'નાસ્તો (Snacks)', icon: 'cookie' },
  { id: 'grains', nameEn: 'Atta & Grains', nameGu: 'લોટ અને અનાજ', icon: 'wheat' },
  { id: 'toothpaste', nameEn: 'Toothpastes', nameGu: 'ટૂથપેસ્ટ (Toothpastes)', icon: 'smile' },
  { id: 'soap_powder_liquid', nameEn: 'Soap, Powder & Liquid', nameGu: 'સાબુ, પાવડર અને લિક્વિડ', icon: 'sparkles' },
  { id: 'bath_shampoo', nameEn: 'Bath Soap & Shampoo', nameGu: 'નહાવાના સાબુ અને શેમ્પૂ', icon: 'bath' },
];

export const INITIAL_PRODUCTS = [
  {
    id: 'prod-sugar',
    nameEn: 'Sugar',
    nameGu: 'ખાંડ',
    category: 'dairy',
    brand: 'Bhagirath Select',
    badgeEn: 'Fresh Stock',
    badgeGu: 'તાજો સ્ટોક',
    descriptionEn: 'Clean, crystal-white fine grain sugar for daily tea and sweets.',
    descriptionGu: 'રોજિંદી ચા અને મીઠાઈ માટે શુદ્ધ અને દાણેદાર ખાંડ.',
    illustration: 'dairy',
    imageUrl: '',
    variants: [{ label: '1 kg', price: 58, mrp: 62, stock: 25 }],
  },
  {
    id: 'prod-sharbati-atta',
    nameEn: 'MP Sharbati Chakki Atta',
    nameGu: 'એમ.પી. શરબતી ચક્કી આટો',
    category: 'grains',
    brand: 'Bhagirath Mill Fresh',
    badgeEn: 'Bestseller',
    badgeGu: 'લોકપ્રિય',
    descriptionEn: 'Stone-ground whole wheat flour for soft rotis all day.',
    descriptionGu: 'આખો દિવસ નરમ રોટલી માટે તાજો દળેલો શરબતી ઘઉંનો લોટ.',
    illustration: 'atta',
    imageUrl: '',
    variants: [
      { label: '5 kg', price: 245, mrp: 280, stock: 34 },
      { label: '10 kg', price: 470, mrp: 540, stock: 22 },
    ],
  },
  {
    id: 'prod-toor-dal',
    nameEn: 'Unpolished Desi Toor Dal',
    nameGu: 'દેશી અનપોલિશ્ડ તુવેર દાળ',
    category: 'dal',
    brand: 'Gujarat Farm Harvest',
    badgeEn: 'Farm Fresh',
    badgeGu: 'તાજી ઉપજ',
    descriptionEn: 'Naturally aged, zero oil or chemical polish, cooks evenly.',
    descriptionGu: 'કોઈ પણ તેલ કે કેમિકલ પોલિશ વગરની શુદ્ધ દેશી તુવેર દાળ.',
    illustration: 'dal',
    imageUrl: '',
    variants: [
      { label: '1 kg', price: 168, mrp: 195, stock: 45 },
      { label: '2 kg', price: 325, mrp: 380, stock: 28 },
      { label: '5 kg', price: 790, mrp: 920, stock: 12 },
    ],
  },
  {
    id: 'prod-basmati-rice',
    nameEn: 'Royal Aged Basmati Rice',
    nameGu: 'રોયલ જૂના બાસમતી ચોખા',
    category: 'grains',
    brand: 'Dawat Heritage',
    badgeEn: '2 Yr Aged',
    badgeGu: '૨ વર્ષ જૂના',
    descriptionEn: 'Extra-long aromatic grains ideal for pulao and biryani.',
    descriptionGu: 'પુલાવ અને બિરયાની માટે લાંબા અને સુગંધિત બાસમતી દાણા.',
    illustration: 'rice',
    imageUrl: '',
    variants: [
      { label: '1 kg', price: 145, mrp: 175, stock: 40 },
      { label: '5 kg', price: 685, mrp: 825, stock: 18 },
    ],
  },
  {
    id: 'prod-moong-dal',
    nameEn: 'Yellow Moong Dal Split',
    nameGu: 'પીળી મગની મોગર દાળ',
    category: 'dal',
    brand: 'Bhagirath Select',
    badgeEn: 'Light & Pure',
    badgeGu: 'શુદ્ધ અને હલકી',
    descriptionEn: 'Easy-to-digest protein-rich split yellow moong for khichdi & dal.',
    descriptionGu: 'ખીચડી અને દાળ માટે પચવામાં હલકી અને પૌષ્ટિક મગની દાળ.',
    illustration: 'dal',
    imageUrl: '',
    variants: [
      { label: '500 g', price: 72, mrp: 85, stock: 50 },
      { label: '1 kg', price: 138, mrp: 165, stock: 32 },
    ],
  },
  {
    id: 'prod-haldi',
    nameEn: 'Salem Turmeric (Haldi) Powder',
    nameGu: 'સેલમ હળદર પાવડર',
    category: 'masala',
    brand: 'Vasant Masala',
    badgeEn: 'High Curcumin',
    badgeGu: 'શુદ્ધ રંગ',
    descriptionEn: 'Vibrant natural colour and earthy immunity-boosting aroma.',
    descriptionGu: 'કુદરતી પીળો રંગ અને સુગંધ ધરાવતો શુદ્ધ હળદર પાવડર.',
    illustration: 'spices',
    imageUrl: '',
    variants: [
      { label: '200 g', price: 68, mrp: 82, stock: 55 },
      { label: '500 g', price: 158, mrp: 190, stock: 30 },
    ],
  },
  {
    id: 'prod-kashmiri-mirch',
    nameEn: 'Kashmiri Red Chilli Powder',
    nameGu: 'કાશ્મીરી લાલ મરચું પાવડર',
    category: 'masala',
    brand: 'Vasant Masala',
    badgeEn: 'Rich Red',
    badgeGu: 'ચટાકેદાર',
    descriptionEn: 'Bright crimson colour with mild, balanced heat for daily sabzi.',
    descriptionGu: 'શાક અને દાળમાં સરસ લાલ રંગ અને માફકસર તીખાશ માટે.',
    illustration: 'spices',
    imageUrl: '',
    variants: [
      { label: '200 g', price: 112, mrp: 135, stock: 42 },
      { label: '500 g', price: 265, mrp: 310, stock: 24 },
    ],
  },
  {
    id: 'prod-dhana-jeera',
    nameEn: 'Roasted Dhana Jeera Powder',
    nameGu: 'શેકેલું ધાણાજીરું પાવડર',
    category: 'masala',
    brand: 'Bhagirath Mill Fresh',
    badgeEn: 'Fresh Ground',
    badgeGu: 'તાજું દળેલું',
    descriptionEn: '60:40 blend of roasted coriander and Unjha cumin seeds.',
    descriptionGu: 'ઊંઝાના જીરા અને શેકેલા ધાણાનું સુગંધિત મિશ્રણ.',
    illustration: 'masala',
    imageUrl: '',
    variants: [
      { label: '200 g', price: 78, mrp: 95, stock: 48 },
      { label: '500 g', price: 182, mrp: 220, stock: 27 },
    ],
  },
  {
    id: 'prod-garam-masala',
    nameEn: 'Shahi Garam Masala Blend',
    nameGu: 'શાહી ગરમ મસાલા પાવડર',
    category: 'masala',
    brand: 'Vasant Masala',
    badgeEn: 'Aromatic',
    badgeGu: 'સુગંધિત',
    descriptionEn: 'Slow-roasted whole spice blend for rich dal, sabzi, and farsan.',
    descriptionGu: 'દાળ, શાક અને ફરસાણમાં અનોખા સ્વાદ માટે શુદ્ધ ગરમ મસાલો.',
    illustration: 'masala',
    imageUrl: '',
    variants: [
      { label: '100 g', price: 65, mrp: 78, stock: 40 },
      { label: '200 g', price: 124, mrp: 148, stock: 25 },
    ],
  },
  {
    id: 'prod-kitchen-king',
    nameEn: 'Everest Kitchen King Masala',
    nameGu: 'એવરેસ્ટ કિચન કિંગ મસાલો',
    category: 'kitchen_masala',
    brand: 'Everest Spices',
    badgeEn: 'Chef Choice',
    badgeGu: 'રસોઈની શાન',
    descriptionEn: 'All-purpose aromatic curry masala for everyday vegetables & paneer.',
    descriptionGu: 'રોજિંદા શાક અને પનીરની વાનગીઓ માટે સુગંધિત કિચન કિંગ મસાલો.',
    illustration: 'kitchen_masala',
    imageUrl: '',
    variants: [
      { label: '100 g', price: 86, mrp: 98, stock: 45 },
      { label: '200 g', price: 165, mrp: 188, stock: 25 },
    ],
  },
  {
    id: 'prod-assam-tea',
    nameEn: 'Kadak Assam CTC Leaf Tea',
    nameGu: 'કડક આસામ CTC ચાની પત્તી',
    category: 'dairy',
    brand: 'Wagh Bakri Heritage',
    badgeEn: 'Morning Must',
    badgeGu: 'સવારની પસંદ',
    descriptionEn: 'Strong, malty brew with rich golden colour for Gujarati chai.',
    descriptionGu: 'કડક અને સુગંધિત મસાલા ચા માટે ઉત્તમ આસામ ચાની પત્તી.',
    illustration: 'tea',
    imageUrl: '',
    variants: [
      { label: '250 g', price: 148, mrp: 170, stock: 46 },
      { label: '500 g', price: 285, mrp: 330, stock: 34 },
      { label: '1 kg', price: 545, mrp: 630, stock: 19 },
    ],
  },
  {
    id: 'prod-khakhra',
    nameEn: 'Hand-Roasted Methi Masala Khakhra',
    nameGu: 'હાથથી શેકેલા મેથી મસાલા ખાખરા',
    category: 'snacks',
    brand: 'Kathiyawad Gruh Udhyog',
    badgeEn: 'Vacuum Pack',
    badgeGu: 'વેક્યુમ પેક',
    descriptionEn: 'Crisp whole-wheat methi khakhra packed fresh in airtight pouch.',
    descriptionGu: 'શુદ્ધ સામગ્રીથી બનાવેલા ક્રિસ્પી મેથી મસાલા ખાખરા.',
    illustration: 'snacks',
    imageUrl: '',
    variants: [
      { label: '200 g', price: 75, mrp: 90, stock: 44 },
      { label: '500 g', price: 175, mrp: 210, stock: 26 },
    ],
  },
  {
    id: 'prod-almonds',
    nameEn: 'California Premium Badam (Almonds)',
    nameGu: 'કેલિફોર્નિયા પ્રીમિયમ બદામ',
    category: 'dryfruits',
    brand: 'NutriBite',
    badgeEn: 'Crunchy Grade A',
    badgeGu: 'ગ્રેડ-A બદામ',
    descriptionEn: 'Whole sweet crunchy almonds packed fresh in airtight pouch.',
    descriptionGu: 'રોજિંદા પોષણ માટે તાજી અને મીઠી કેલિફોર્નિયા બદામ.',
    illustration: 'dryfruits',
    imageUrl: '',
    variants: [
      { label: '250 g', price: 235, mrp: 280, stock: 36 },
      { label: '500 g', price: 455, mrp: 540, stock: 20 },
    ],
  },
  {
    id: 'prod-salt',
    nameEn: 'Iodised Pure Table Salt',
    nameGu: 'શુદ્ધ આયોડાઇઝ્ડ મીઠું',
    category: 'daily',
    brand: 'Tata Salt',
    badgeEn: 'Daily Essential',
    badgeGu: 'દૈનિક જરૂરિયાત',
    descriptionEn: 'Vacuum evaporated pure iodised salt for everyday cooking.',
    descriptionGu: 'રોજિંદી રસોઈ માટે શુદ્ધ અને આયોડાઇઝ્ડ મીઠું.',
    illustration: 'daily',
    imageUrl: '',
    variants: [{ label: '1 kg', price: 28, mrp: 30, stock: 80 }],
  },
  {
    id: 'prod-poha',
    nameEn: 'Thick Indori Poha',
    nameGu: 'જાડા ઇન્દોરી પૌંઆ',
    category: 'daily',
    brand: 'Bhagirath Select',
    badgeEn: 'Breakfast Pick',
    badgeGu: 'સવારનો નાસ્તો',
    descriptionEn: 'Clean, fluffy flattened rice flakes for quick morning poha.',
    descriptionGu: 'ઝડપી અને સ્વાદિષ્ટ બટાકા પૌંઆ માટે સાફ ઇન્દોરી પૌંઆ.',
    illustration: 'daily',
    imageUrl: '',
    variants: [
      { label: '500 g', price: 42, mrp: 50, stock: 45 },
      { label: '1 kg', price: 80, mrp: 95, stock: 30 },
    ],
  },
  {
    id: 'prod-kolhapuri-jaggery',
    nameEn: 'Desi Kolhapuri Jaggery',
    nameGu: 'દેશી કોલ્હાપુરી ગોળ',
    category: 'jaggery',
    brand: 'Bhagirath Select',
    badgeEn: 'Chemical Free',
    badgeGu: 'શુદ્ધ દેશી',
    descriptionEn: 'Natural chemical-free golden jaggery rich in iron and sweetness.',
    descriptionGu: 'કોઈ પણ કેમિકલ વગરનો શુદ્ધ, કુદરતી મીઠાશવાળો દેશી ગોળ.',
    illustration: 'jaggery',
    imageUrl: '',
    variants: [
      { label: '1 kg', price: 75, mrp: 90, stock: 40 },
      { label: '2 kg', price: 145, mrp: 175, stock: 22 },
    ],
  },
  {
    id: 'prod-gir-ghee',
    nameEn: 'Pure A2 Gir Cow Bilona Ghee',
    nameGu: 'શુદ્ધ ગીર ગાયનું બિલોના ઘી',
    category: 'ghee',
    brand: 'Gokul Dairy Craft',
    badgeEn: 'A2 Bilona',
    badgeGu: 'A2 બિલોના',
    descriptionEn: 'Traditional curd-churned golden granular ghee with rich aroma.',
    descriptionGu: 'દહીં વલોવીને બનાવેલું દાણેદાર અને સુગંધિત શુદ્ધ ગીર ગાયનું ઘી.',
    illustration: 'ghee',
    imageUrl: '',
    variants: [
      { label: '500 ml', price: 690, mrp: 799, stock: 20 },
      { label: '1 L', price: 1340, mrp: 1550, stock: 14 },
    ],
  },
  {
    id: 'prod-colgate-paste',
    nameEn: 'Colgate Strong Teeth Toothpaste',
    nameGu: 'કોલગેટ સ્ટ્રોંગ ટીથ ટૂથપેસ્ટ',
    category: 'toothpaste',
    brand: 'Colgate',
    badgeEn: 'Mint Fresh',
    badgeGu: 'તાજગીભર્યું',
    descriptionEn: 'Amino Shakti formula for strong teeth and fresh morning breath.',
    descriptionGu: 'મજબૂત દાંત અને તાજગી માટે ઉત્તમ ટૂથપેસ્ટ.',
    illustration: 'toothpaste',
    imageUrl: '',
    variants: [
      { label: '100 g', price: 58, mrp: 65, stock: 50 },
      { label: '200 g', price: 110, mrp: 125, stock: 30 },
    ],
  },
  {
    id: 'prod-detergent',
    nameEn: 'Surf Excel Matic Detergent Powder',
    nameGu: 'સર્ફ એક્સેલ ડિટર્જન્ટ પાવડર',
    category: 'soap_powder_liquid',
    brand: 'Surf Excel Matic',
    badgeEn: 'Value Pack',
    badgeGu: 'વેલ્યુ પેક',
    descriptionEn: 'Tough stain removal with colour protection and fresh scent.',
    descriptionGu: 'કપડાંના રંગની જાળવણી સાથે મુશ્કેલ ડાઘ દૂર કરે.',
    illustration: 'soap_powder_liquid',
    imageUrl: '',
    variants: [
      { label: '1 kg', price: 215, mrp: 245, stock: 32 },
      { label: '2 kg', price: 410, mrp: 475, stock: 18 },
    ],
  },
  {
    id: 'prod-dishwash',
    nameEn: 'Vim Lemon Dishwash Liquid Gel',
    nameGu: 'વિમ લેમન ડીશવોશ લિક્વિડ જેલ',
    category: 'soap_powder_liquid',
    brand: 'Vim Fresh',
    badgeEn: 'Grease Cut',
    badgeGu: 'ચમકતા વાસણ',
    descriptionEn: 'Cuts tough ghee and oil grease with one spoonful.',
    descriptionGu: 'તેલ અને ઘીની ચીકાશ મિનિટોમાં દૂર કરતી લીંબુની શક્તિ.',
    illustration: 'soap_powder_liquid',
    imageUrl: '',
    variants: [
      { label: '500 ml', price: 112, mrp: 129, stock: 40 },
      { label: '1 L Refill', price: 199, mrp: 235, stock: 24 },
    ],
  },
  {
    id: 'prod-dettol-soap',
    nameEn: 'Dettol Original Bathing Soap',
    nameGu: 'ડેટોલ ઓરિજિનલ નહાવાનો સાબુ',
    category: 'bath_shampoo',
    brand: 'Dettol',
    badgeEn: 'Germ Protection',
    badgeGu: 'જંતુ રક્ષણ',
    descriptionEn: 'Trusted daily germ protection with refreshing pine fragrance.',
    descriptionGu: 'તાજગીભરી સુગંધ અને રોજિંદા જંતુ રક્ષણ માટે વિશ્વાસપાત્ર સાબુ.',
    illustration: 'bath_shampoo',
    imageUrl: '',
    variants: [
      { label: 'Pack of 4 (125g)', price: 155, mrp: 175, stock: 36 },
      { label: 'Single (125g)', price: 42, mrp: 45, stock: 60 },
    ],
  },
  {
    id: 'prod-clinic-shampoo',
    nameEn: 'Clinic Plus Strong & Long Shampoo',
    nameGu: 'ક્લિનિક પ્લસ શેમ્પૂ',
    category: 'bath_shampoo',
    brand: 'Clinic Plus',
    badgeEn: 'Milk Protein',
    badgeGu: 'મજબૂત વાળ',
    descriptionEn: 'Nourishing daily shampoo for strong, healthy and shiny hair.',
    descriptionGu: 'મજબૂત, સ્વસ્થ અને ચમકદાર વાળ માટે ઉત્તમ શેમ્પૂ.',
    illustration: 'bath_shampoo',
    imageUrl: '',
    variants: [
      { label: '175 ml', price: 105, mrp: 120, stock: 35 },
      { label: '340 ml', price: 195, mrp: 225, stock: 25 },
    ],
  },
  {
    id: 'prod-besan',
    nameEn: 'Chana Besan (Gram Flour)',
    nameGu: 'શુદ્ધ ચણાનો લોટ (બેસન)',
    category: 'popular',
    brand: 'Bhagirath Mill Fresh',
    badgeEn: 'Customer Choice',
    badgeGu: 'લોકપ્રિય',
    descriptionEn: 'Fine aromatic chana dal besan ideal for bhajiya, dhokla, and kadhi.',
    descriptionGu: 'ભજીયા, ઢોકળા અને કઢી માટે તાજો અને સુગંધિત ચણાનો લોટ.',
    illustration: 'popular',
    imageUrl: '',
    variants: [
      { label: '500 g', price: 58, mrp: 68, stock: 45 },
      { label: '1 kg', price: 112, mrp: 130, stock: 30 },
    ],
  },
  {
    id: 'prod-parle-g',
    nameEn: 'Parle-G Gold Biscuits Family Pack',
    nameGu: 'પાર્લે-જી ગોલ્ડ બિસ્કિટ ફેમિલી પેક',
    category: 'popular',
    brand: 'Parle',
    badgeEn: 'All-Time Hit',
    badgeGu: 'સૌની પસંદ',
    descriptionEn: 'Crisp, wholesome glucose biscuits loved with morning and evening chai.',
    descriptionGu: 'સવાર-સાંજની ચા સાથે સૌને ભાવતા ક્રિસ્પી પાર્લે-જી બિસ્કિટ.',
    illustration: 'popular',
    imageUrl: '',
    variants: [
      { label: '400 g', price: 55, mrp: 60, stock: 50 },
      { label: '800 g', price: 102, mrp: 115, stock: 28 },
    ],
  },
  {
    id: 'prod-unjha-jeera',
    nameEn: 'Unjha Whole Cumin Seeds (Jeera)',
    nameGu: 'ઊંઝાનું આખું જીરું',
    category: 'whole_spices',
    brand: 'Bhagirath Select',
    badgeEn: 'Unjha Bold',
    badgeGu: 'શુદ્ધ ઊંઝા',
    descriptionEn: 'Machine-cleaned aromatic Unjha cumin seeds for daily tadka.',
    descriptionGu: 'દાળ અને શાકના વઘાર માટે સાફ અને સુગંધિત ઊંઝાનું આખું જીરું.',
    illustration: 'whole_spices',
    imageUrl: '',
    variants: [
      { label: '200 g', price: 98, mrp: 115, stock: 45 },
      { label: '500 g', price: 230, mrp: 270, stock: 25 },
    ],
  },
  {
    id: 'prod-whole-black-pepper',
    nameEn: 'Whole Black Pepper (Mari)',
    nameGu: 'આખા કાળા મરી',
    category: 'whole_spices',
    brand: 'Bhagirath Select',
    badgeEn: 'Bold Grade',
    badgeGu: 'તીખા અને મોટા દાણા',
    descriptionEn: 'Naturally sun-dried pungent black peppercorns for masala & kadha.',
    descriptionGu: 'મસાલા, ચા અને ઉકાળા માટે કુદરતી રીતે સુકવેલા આખા કાળા મરી.',
    illustration: 'whole_spices',
    imageUrl: '',
    variants: [
      { label: '100 g', price: 95, mrp: 112, stock: 40 },
      { label: '250 g', price: 225, mrp: 265, stock: 20 },
    ],
  },
];

const INITIAL_ORDERS = [
  {
    id: 'ORD-1042',
    userId: 'user-demo',
    username: 'demo',
    customerName: 'Kiranbhai Patel',
    phone: '9825012345',
    address: 'Meghani High School Road, Bagasara-365440',
    slot: '',
    paymentMethod: 'COD',
    items: [
      {
        productId: 'prod-toor-dal',
        nameEn: 'Unpolished Desi Toor Dal',
        nameGu: 'દેશી અનપોલિશ્ડ તુવેર દાળ',
        variant: '1 kg',
        price: 168,
        qty: 2,
      },
      {
        productId: 'prod-assam-tea',
        nameEn: 'Kadak Assam CTC Leaf Tea',
        nameGu: 'કડક આસામ CTC ચાની પત્તી',
        variant: '500 g',
        price: 285,
        qty: 1,
      },
    ],
    subtotal: 621,
    discount: 0,
    deliveryFee: 0,
    total: 621,
    couponCode: '',
    status: 'out_for_delivery',
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
];

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createDefaultUsers() {
  return [
    {
      id: 'user-admin',
      username: 'admin',
      fullName: 'Bhagirath Store Owner',
      phone: '9426281439',
      role: 'admin',
      passwordHash: hashPassword('admin123'),
      createdAt: new Date().toISOString(),
    },
    {
      id: 'user-demo',
      username: 'demo',
      fullName: 'Kiranbhai Patel',
      phone: '9825012345',
      role: 'customer',
      passwordHash: hashPassword('1234'),
      createdAt: new Date().toISOString(),
    },
    {
      id: 'user-dhruv',
      username: 'dhruv',
      fullName: 'Dhruv Lakhani',
      phone: '9426281439',
      role: 'customer',
      passwordHash: hashPassword('123456'),
      createdAt: new Date().toISOString(),
    },
  ];
}

function ensureDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initialData = {
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      users: createDefaultUsers(),
      authSecret: crypto.randomBytes(32).toString('hex'),
      nextOrderNum: 1043,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

export function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, 'utf-8').replace(/^\uFEFF/, '');
  const db = JSON.parse(raw);
  let mutated = false;
  if (!Array.isArray(db.users) || db.users.length === 0) {
    db.users = createDefaultUsers();
    mutated = true;
  }
  if (!db.authSecret) {
    db.authSecret = crypto.randomBytes(32).toString('hex');
    mutated = true;
  }
  if (mutated) {
    writeDb(db);
  }
  return db;
}

export function writeDb(data) {
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}
