export interface CategorySeed {
  slug: string;
  name: string;
  icon: string;
}

export interface ProductTemplate {
  name: string;
  size: string;
  min: number;
  max: number;
  tags: string[];
}

export const CATEGORIES: CategorySeed[] = [
  { slug: 'fresh_milk', name: 'Fresh Milk', icon: 'milk' },
  { slug: 'cheese', name: 'Cheese', icon: 'cheese' },
  { slug: 'yogurt', name: 'Yogurt', icon: 'yogurt' },
  { slug: 'butter_cream', name: 'Butter and Cream', icon: 'butter' },
  { slug: 'ice_cream', name: 'Ice Cream', icon: 'ice_cream' },
  { slug: 'canned_milk', name: 'Evaporated and Condensed Milk', icon: 'can' },
  { slug: 'powdered_milk', name: 'Powdered Milk', icon: 'powder' },
  { slug: 'milk_drinks', name: 'Flavored Milk Drinks', icon: 'bottle' },
];

export const PRODUCTS: Record<string, ProductTemplate[]> = {
  fresh_milk: [
    { name: 'Fresh Whole Milk', size: '1 L', min: 95, max: 140, tags: [] },
    { name: 'Low Fat Milk', size: '1 L', min: 100, max: 150, tags: ['low_fat'] },
    { name: 'Lactose Free Milk', size: '1 L', min: 150, max: 210, tags: ['lactose_free'] },
    { name: 'Carabao Milk', size: '500 ml', min: 90, max: 150, tags: [] },
    { name: 'Organic Fresh Milk', size: '1 L', min: 160, max: 240, tags: ['organic'] },
    { name: 'Fresh Milk', size: '250 ml', min: 35, max: 60, tags: [] },
  ],
  cheese: [
    { name: 'Cheddar Cheese Block', size: '200 g', min: 110, max: 190, tags: [] },
    { name: 'Processed Cheese Slices', size: '12 slices', min: 90, max: 160, tags: [] },
    { name: 'Kesong Puti', size: '200 g', min: 80, max: 140, tags: [] },
    { name: 'Mozzarella Cheese', size: '250 g', min: 150, max: 260, tags: [] },
    { name: 'Cream Cheese', size: '200 g', min: 120, max: 210, tags: [] },
    { name: 'Quickmelt Cheese', size: '165 g', min: 60, max: 100, tags: [] },
  ],
  yogurt: [
    { name: 'Plain Yogurt', size: '500 g', min: 90, max: 160, tags: [] },
    { name: 'Greek Yogurt', size: '450 g', min: 160, max: 260, tags: ['low_fat'] },
    { name: 'Strawberry Yogurt Drink', size: '180 ml', min: 20, max: 40, tags: [] },
    { name: 'Fruit Yogurt Cup', size: '100 g', min: 28, max: 50, tags: [] },
    { name: 'Lactose Free Yogurt', size: '200 g', min: 70, max: 120, tags: ['lactose_free'] },
  ],
  butter_cream: [
    { name: 'Salted Butter', size: '225 g', min: 130, max: 210, tags: [] },
    { name: 'Unsalted Butter', size: '225 g', min: 140, max: 220, tags: [] },
    { name: 'All Purpose Cream', size: '250 ml', min: 50, max: 90, tags: [] },
    { name: 'Whipping Cream', size: '250 ml', min: 110, max: 190, tags: [] },
    { name: 'Margarine', size: '200 g', min: 40, max: 80, tags: [] },
  ],
  ice_cream: [
    { name: 'Vanilla Ice Cream', size: '1.5 L tub', min: 180, max: 320, tags: [] },
    { name: 'Chocolate Ice Cream', size: '1.5 L tub', min: 180, max: 320, tags: [] },
    { name: 'Ube Ice Cream', size: '1 L tub', min: 150, max: 280, tags: [] },
    { name: 'Cheese Ice Cream', size: '1 L tub', min: 150, max: 260, tags: [] },
    { name: 'Ice Cream Cups', size: 'Box of 6', min: 120, max: 220, tags: [] },
  ],
  canned_milk: [
    { name: 'Evaporated Milk', size: '370 ml', min: 35, max: 60, tags: [] },
    { name: 'Sweetened Condensed Milk', size: '390 g', min: 45, max: 80, tags: [] },
    { name: 'Filled Milk', size: '300 ml', min: 25, max: 45, tags: [] },
    { name: 'Coffee Creamer', size: '400 g', min: 90, max: 150, tags: [] },
  ],
  powdered_milk: [
    { name: 'Full Cream Milk Powder', size: '900 g', min: 380, max: 560, tags: [] },
    { name: 'Skim Milk Powder', size: '700 g', min: 320, max: 480, tags: ['low_fat'] },
    { name: 'Powdered Milk Sachet', size: '33 g', min: 10, max: 20, tags: [] },
    { name: 'Milk Powder for Kids', size: '1.6 kg', min: 650, max: 980, tags: [] },
  ],
  milk_drinks: [
    { name: 'Chocolate Milk', size: '1 L', min: 90, max: 150, tags: [] },
    { name: 'Strawberry Milk', size: '200 ml', min: 25, max: 45, tags: [] },
    { name: 'Melon Milk', size: '200 ml', min: 25, max: 45, tags: [] },
    { name: 'Coffee Milk', size: '250 ml', min: 35, max: 60, tags: [] },
  ],
};

export const BRANDS = ['Magnolia', 'Selecta', 'Nestle', 'Alaska', 'Birch Tree', 'Anchor', 'Bear Brand', 'Local Farm'];

export const DIETARY_TAGS = ['halal', 'lactose_free', 'organic', 'low_fat'];

export const STORE_TYPES = ['dairy_shop', 'supermarket', 'convenience', 'farm_stand', 'wholesale', 'ice_cream'] as const;

export const TYPE_CATEGORIES: Record<string, { core: string[]; extra: string[] }> = {
  dairy_shop: { core: ['fresh_milk', 'cheese', 'yogurt', 'butter_cream'], extra: ['ice_cream', 'milk_drinks', 'canned_milk'] },
  supermarket: { core: ['fresh_milk', 'cheese', 'yogurt', 'canned_milk', 'powdered_milk'], extra: ['butter_cream', 'ice_cream', 'milk_drinks'] },
  convenience: { core: ['fresh_milk', 'canned_milk', 'milk_drinks'], extra: ['yogurt', 'ice_cream', 'powdered_milk'] },
  farm_stand: { core: ['fresh_milk', 'cheese'], extra: ['yogurt', 'butter_cream'] },
  wholesale: { core: ['fresh_milk', 'powdered_milk', 'canned_milk', 'cheese', 'butter_cream'], extra: ['yogurt', 'ice_cream'] },
  ice_cream: { core: ['ice_cream'], extra: ['milk_drinks', 'yogurt'] },
};

export const OSM_KIND_TO_TYPE: Record<string, string> = {
  frozen_food: 'dairy_shop',
  supermarket: 'supermarket',
  mall: 'supermarket',
  department_store: 'supermarket',
  convenience: 'convenience',
  variety_store: 'convenience',
  general: 'convenience',
  food: 'convenience',
  greengrocer: 'farm_stand',
  deli: 'dairy_shop',
  butcher: 'farm_stand',
  seafood: 'farm_stand',
  wholesale: 'wholesale',
  ice_cream: 'ice_cream',
};
