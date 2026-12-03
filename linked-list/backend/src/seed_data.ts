import { insert_slide, verify_deck } from './linked_list.js';
import { count_decks, insert_deck } from './queries.js';
import type { Accent, Layout, SlideInput } from './types.js';

type Facts = { temperature_c?: number; shelf_life_days?: number; price_php?: number };

function slide(layout: Layout, accent: Accent, title: string, subtitle: string, body: string, facts: Facts = {}): SlideInput {
  return {
    layout,
    accent,
    title,
    subtitle,
    body,
    temperature_c: facts.temperature_c ?? null,
    shelf_life_days: facts.shelf_life_days ?? null,
    price_php: facts.price_php ?? null,
  };
}

const sample_decks = [
  {
    title: 'Cheddar Cheese',
    subtitle: 'Aged Blocks For The Deli Counter',
    category: 'Cheese',
    slides: [
      slide('cover', 'cheddar', 'Cheddar Cheese', 'Sharp, creamy and aged with care', 'Kept chilled at 4 °C and cut fresh at the counter.'),
      slide('product', 'cheddar', 'Sharp Cheddar', '200 g block', 'Aged for twelve months. Firm, tangy and great for sandwiches.', { temperature_c: 4, shelf_life_days: 120, price_php: 189 }),
      slide('product', 'butter', 'Mild Cheddar', '200 g block', 'Soft and mellow. A good first cheddar and a favorite for melting.', { temperature_c: 4, shelf_life_days: 120, price_php: 169 }),
      slide('product', 'herb', 'Cheddar With Chives', '170 g block', 'Fresh chives folded into young cheddar. Try it on crackers.', { temperature_c: 4, shelf_life_days: 90, price_php: 209 }),
      slide('product', 'milk', 'Shredded Cheddar', '500 g bag', 'Ready for pizza, pasta bakes and quesadillas.', { temperature_c: 4, shelf_life_days: 75, price_php: 249 }),
      slide('tips', 'butter', 'Storing Cheese', 'Three rules for the customer', 'Wrap in wax paper, then loosely in foil.\nKeep it in the vegetable drawer.\nTake it out 30 minutes before serving.'),
      slide('note', 'slate', 'Ask The Counter', 'Tasting slices on request', 'Ask for a sample before you buy a whole block.'),
    ],
  },
  {
    title: 'Fresh Milk',
    subtitle: 'Bottled Daily From Local Farms',
    category: 'Milk',
    slides: [
      slide('cover', 'milk', 'Fresh Milk', 'Collected at dawn, bottled the same day', 'Pasteurized and chilled at 4 °C from farm to shelf.'),
      slide('product', 'milk', 'Whole Milk', '1 L bottle', 'Rich and creamy with the full natural cream.', { temperature_c: 4, shelf_life_days: 10, price_php: 98 }),
      slide('product', 'herb', 'Low Fat Milk', '1 L bottle', 'The same fresh taste with half the fat.', { temperature_c: 4, shelf_life_days: 10, price_php: 98 }),
      slide('product', 'berry', 'Strawberry Milk', '250 ml bottle', 'Real strawberry puree and a light sweetness. A lunchbox treat.', { temperature_c: 4, shelf_life_days: 7, price_php: 42 }),
      slide('tips', 'butter', 'Keep It Cold', 'Small habits, fresher milk', 'Store in the main shelf, not the door.\nClose the cap right after pouring.\nDrink within three days of opening.'),
    ],
  },
  {
    title: 'Yogurt Cups',
    subtitle: 'Creamy Cups For Every Breakfast',
    category: 'Yogurt',
    slides: [
      slide('cover', 'berry', 'Yogurt Cups', 'Live cultures in every spoonful', 'Made in small batches and kept chilled at 4 °C.'),
      slide('product', 'milk', 'Plain Yogurt', '450 g tub', 'Tangy and smooth. Good with fruit, honey or granola.', { temperature_c: 4, shelf_life_days: 21, price_php: 135 }),
      slide('product', 'berry', 'Blueberry Yogurt', '150 g cup', 'Whole blueberries swirled into creamy yogurt.', { temperature_c: 4, shelf_life_days: 18, price_php: 58 }),
      slide('product', 'butter', 'Mango Yogurt', '150 g cup', 'Ripe Guimaras mango in a mild, sweet yogurt.', { temperature_c: 4, shelf_life_days: 18, price_php: 58 }),
      slide('tips', 'herb', 'Make It A Bowl', 'Quick breakfast ideas', 'Top plain yogurt with banana and oats.\nMix in a spoon of honey for sweetness.\nUse leftover yogurt in pancake batter.'),
    ],
  },
  {
    title: 'Revised Prices',
    subtitle: 'Updated Counter Prices This Month',
    category: 'Price Updates',
    slides: [
      slide('cover', 'butter', 'Revised Prices', 'New counter prices this month', 'Prices below replace the earlier list. Old price tags come down today.'),
      slide('product', 'cheddar', 'Sharp Cheddar', '200 g block, was 189', 'Slightly higher because of the longer aging time.', { temperature_c: 4, shelf_life_days: 120, price_php: 195 }),
      slide('product', 'milk', 'Whole Milk', '1 L bottle, was 98', 'Farm delivery costs went up this quarter.', { temperature_c: 4, shelf_life_days: 10, price_php: 102 }),
      slide('product', 'berry', 'Blueberry Yogurt', '150 g cup, was 58', 'Price held for regular customers until the end of the month.', { temperature_c: 4, shelf_life_days: 18, price_php: 58 }),
      slide('note', 'slate', 'Questions', 'Talk to the counter', 'Only the admin can change prices in the system. Report wrong tags to the store admin.'),
    ],
  },
];

export interface SeedSummary {
  decks: number;
  slides: number;
}

export function seed_sample_data(): SeedSummary | null {
  if (count_decks() > 0) return null;
  let slides = 0;
  for (const sample of sample_decks) {
    const deck = insert_deck(sample.title, sample.subtitle, sample.category);
    for (const input of sample.slides) {
      insert_slide(deck.id, input, { kind: 'tail' });
      slides += 1;
    }
    const check = verify_deck(deck.id);
    if (!check.ok) throw new Error(`sample presentation ${sample.title} is broken: ${check.problems.join('; ')}`);
  }
  return { decks: sample_decks.length, slides };
}
