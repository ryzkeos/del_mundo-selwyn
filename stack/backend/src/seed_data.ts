import { randomUUID } from 'node:crypto';
import { transaction } from './database.js';
import { add_days, today_iso } from './dates.js';
import { count_rows, insert_batch, insert_brand, insert_category, insert_product } from './queries.js';

interface ProductPlan {
  name: string;
  form: string;
  pack_size_g: number;
  price_php: number;
  shelf_life_days: number;
  allergens: string;
  ingredients: string;
  nutrition: [number, number, number, number];
  description: string;
}

interface BrandPlan {
  name: string;
  origin: string;
  founded: number;
  description: string;
  products: ProductPlan[];
}

interface CategoryPlan {
  name: string;
  description: string;
  brands: BrandPlan[];
}

const locations = ['chiller a1', 'chiller a2', 'chiller b1', 'display fridge', 'cold room', 'dock cooler'];

const plans: CategoryPlan[] = [
  {
    name: 'Milk',
    description: 'Fresh, UHT and flavored milk kept cold and sealed.',
    brands: [
      {
        name: 'Green Pasture', origin: 'Bukidnon, Philippines', founded: 1992,
        description: 'Highland dairy farm bottling fresh milk within a day of milking.',
        products: [
          { name: 'Fresh Whole Milk', form: 'bottle', pack_size_g: 1000, price_php: 125, shelf_life_days: 10, allergens: 'milk', ingredients: 'Pasteurized cow milk', nutrition: [61, 3, 3, 5], description: 'Pasteurized whole milk, shake before use.' },
          { name: 'Low Fat Milk', form: 'bottle', pack_size_g: 1000, price_php: 118, shelf_life_days: 10, allergens: 'milk', ingredients: 'Pasteurized skimmed and whole cow milk', nutrition: [42, 3, 1, 5], description: 'Lighter milk with one percent fat.' },
          { name: 'Chocolate Milk', form: 'bottle', pack_size_g: 500, price_php: 79, shelf_life_days: 14, allergens: 'milk', ingredients: 'Milk, sugar, cocoa, stabilizer', nutrition: [83, 3, 2, 13], description: 'Milk with cocoa, served cold.' },
        ],
      },
      {
        name: 'Daily Pail', origin: 'Laguna, Philippines', founded: 2004,
        description: 'Long life milk in cartons that need no fridge until opened.',
        products: [
          { name: 'UHT Full Cream Milk', form: 'carton', pack_size_g: 1000, price_php: 99, shelf_life_days: 270, allergens: 'milk', ingredients: 'UHT cow milk', nutrition: [64, 3, 3, 5], description: 'Shelf stable milk, chill after opening.' },
          { name: 'Evaporated Milk', form: 'can', pack_size_g: 410, price_php: 58, shelf_life_days: 540, allergens: 'milk', ingredients: 'Concentrated cow milk', nutrition: [134, 7, 8, 10], description: 'Rich canned milk for coffee and desserts.' },
        ],
      },
    ],
  },
  {
    name: 'Cheese',
    description: 'Soft, fresh and aged cheese in blocks, slices and tubs.',
    brands: [
      {
        name: 'Kesong Kubo', origin: 'Laguna, Philippines', founded: 1998,
        description: 'Small cheese makers known for fresh white cheese.',
        products: [
          { name: 'Kesong Puti', form: 'block', pack_size_g: 200, price_php: 95, shelf_life_days: 14, allergens: 'milk', ingredients: 'Carabao milk, salt, rennet', nutrition: [270, 17, 21, 3], description: 'Soft white cheese made from carabao milk.' },
          { name: 'Cream Cheese', form: 'tub', pack_size_g: 200, price_php: 145, shelf_life_days: 60, allergens: 'milk', ingredients: 'Milk, cream, salt, culture', nutrition: [342, 6, 34, 4], description: 'Smooth spread for bread and baking.' },
        ],
      },
      {
        name: 'Old Barrel', origin: 'Cebu, Philippines', founded: 2007,
        description: 'Aged cheese for the table and the kitchen.',
        products: [
          { name: 'Cheddar Block', form: 'block', pack_size_g: 440, price_php: 285, shelf_life_days: 180, allergens: 'milk', ingredients: 'Milk, salt, culture, rennet', nutrition: [403, 25, 33, 1], description: 'Sharp cheddar, slice or grate.' },
          { name: 'Sliced Cheese', form: 'slices', pack_size_g: 150, price_php: 89, shelf_life_days: 120, allergens: 'milk', ingredients: 'Cheese, milk solids, emulsifier', nutrition: [310, 18, 24, 4], description: 'Ten individually wrapped slices.' },
          { name: 'Mozzarella Shreds', form: 'shredded', pack_size_g: 250, price_php: 165, shelf_life_days: 90, allergens: 'milk', ingredients: 'Mozzarella, anti caking starch', nutrition: [280, 22, 20, 2], description: 'Melting cheese for pizza and pasta.' },
        ],
      },
    ],
  },
  {
    name: 'Yogurt',
    description: 'Cups, tubs and drinks with live cultures.',
    brands: [
      {
        name: 'Cultured Cup', origin: 'Batangas, Philippines', founded: 2010,
        description: 'Yogurt made in small batches with live cultures.',
        products: [
          { name: 'Plain Yogurt', form: 'tub', pack_size_g: 500, price_php: 135, shelf_life_days: 21, allergens: 'milk', ingredients: 'Milk, live cultures', nutrition: [61, 4, 3, 5], description: 'Unsweetened and tangy, good with fruit.' },
          { name: 'Strawberry Yogurt', form: 'cup', pack_size_g: 125, price_php: 38, shelf_life_days: 28, allergens: 'milk', ingredients: 'Milk, strawberry, sugar, cultures', nutrition: [95, 3, 2, 16], description: 'Single serve cup with fruit.' },
          { name: 'Greek Yogurt', form: 'tub', pack_size_g: 450, price_php: 195, shelf_life_days: 30, allergens: 'milk', ingredients: 'Strained milk, live cultures', nutrition: [97, 9, 5, 4], description: 'Thick and high in protein.' },
        ],
      },
      {
        name: 'Sip and Smile', origin: 'Quezon City, Philippines', founded: 2013,
        description: 'Drinkable yogurt for school and work.',
        products: [
          { name: 'Yogurt Drink Original', form: 'bottle', pack_size_g: 700, price_php: 85, shelf_life_days: 30, allergens: 'milk', ingredients: 'Milk, sugar, cultures', nutrition: [70, 2, 1, 13], description: 'Sweet drinkable yogurt.' },
        ],
      },
    ],
  },
  {
    name: 'Butter and Cream',
    description: 'Butter, cream and spreads for cooking and baking.',
    brands: [
      {
        name: 'Golden Churn', origin: 'Davao, Philippines', founded: 1985,
        description: 'Butter makers using fresh cream from local farms.',
        products: [
          { name: 'Salted Butter', form: 'block', pack_size_g: 225, price_php: 165, shelf_life_days: 180, allergens: 'milk', ingredients: 'Cream, salt', nutrition: [717, 1, 81, 0], description: 'Classic salted butter block.' },
          { name: 'Unsalted Butter', form: 'block', pack_size_g: 225, price_php: 165, shelf_life_days: 180, allergens: 'milk', ingredients: 'Cream', nutrition: [717, 1, 81, 0], description: 'For baking where you control the salt.' },
          { name: 'All Purpose Cream', form: 'carton', pack_size_g: 250, price_php: 52, shelf_life_days: 240, allergens: 'milk', ingredients: 'Cream, stabilizer', nutrition: [195, 2, 20, 3], description: 'Shelf stable cream for sauces and desserts.' },
        ],
      },
      {
        name: 'Soft Whip', origin: 'Manila, Philippines', founded: 2002,
        description: 'Whipping cream and toppings for bakeries.',
        products: [
          { name: 'Whipping Cream', form: 'carton', pack_size_g: 1000, price_php: 310, shelf_life_days: 120, allergens: 'milk', ingredients: 'Cream, stabilizer', nutrition: [292, 2, 30, 3], description: 'Whips to firm peaks, keep chilled.' },
        ],
      },
    ],
  },
];

export interface SeedSummary {
  categories: number;
  brands: number;
  products: number;
  batches: number;
}

function pick<T>(items: T[], seed: number): T {
  return items[seed % items.length]!;
}

export function seed_sample_data(): SeedSummary | null {
  if (count_rows('categories') > 0) return null;
  const summary: SeedSummary = { categories: 0, brands: 0, products: 0, batches: 0 };
  const today = today_iso();
  let counter = 0;

  transaction(() => {
    for (const plan of plans) {
      const category_id = randomUUID();
      insert_category({ id: category_id, name: plan.name, description: plan.description, image_url: '' });
      summary.categories += 1;

      for (const brand_plan of plan.brands) {
        const brand_id = randomUUID();
        insert_brand({
          id: brand_id, category_id, name: brand_plan.name, origin: brand_plan.origin,
          founded_year: brand_plan.founded, description: brand_plan.description, image_url: '',
        });
        summary.brands += 1;

        for (const product_plan of brand_plan.products) {
          counter += 1;
          const product_id = randomUUID();
          const [calories, protein, fat, carbs] = product_plan.nutrition;
          insert_product({
            id: product_id, brand_id, name: product_plan.name,
            sku: `DD-${String(counter).padStart(4, '0')}`,
            form: product_plan.form, pack_size_g: product_plan.pack_size_g, price_php: product_plan.price_php,
            storage_temp_c: 4, shelf_life_days: product_plan.shelf_life_days,
            allergens: product_plan.allergens, ingredients: product_plan.ingredients,
            calories_kcal: calories, protein_g: protein, fat_g: fat, carbs_g: carbs,
            origin: brand_plan.origin, description: product_plan.description, image_url: '',
          });
          summary.products += 1;

          const offsets = [(counter * 3) % 10 - 3, 8 + (counter * 5) % 14, 20 + (counter * 7) % 40];
          offsets.forEach((days_left, index) => {
            if (index === 0 && counter % 4 === 0) return;
            const expires_on = add_days(today, days_left);
            const received_on = add_days(expires_on, -Math.min(product_plan.shelf_life_days, 30));
            insert_batch({
              id: randomUUID(), product_id,
              lot_code: `L${String(counter).padStart(2, '0')}-${String(index + 1).padStart(2, '0')}`,
              received_on: received_on > today ? today : received_on,
              expires_on,
              quantity: 6 + ((counter * 5 + index * 9) % 54),
              location: pick(locations, counter + index),
            });
            summary.batches += 1;
          });
        }
      }
    }
  });
  return summary;
}
