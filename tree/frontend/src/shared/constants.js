export const KINDS = {
  hub: { label: 'Dairy Pathway', plural: 'Pathways', icon: 'tree', level: 1 },
  category: { label: 'Product Group', plural: 'Product Groups', icon: 'layers', level: 2 },
  situation: { label: 'Product', plural: 'Products', icon: 'droplet', level: 3 },
  question: { label: 'Decision', plural: 'Decisions', icon: 'help', level: 4 },
  answer: { label: 'Option', plural: 'Options', icon: 'check_circle', level: 5 },
  step: { label: 'Process Info', plural: 'Process Info', icon: 'list_check', level: 6 },
  contact: { label: 'Supplier', plural: 'Suppliers', icon: 'phone', level: 7 },
  summary: { label: 'Pathway Complete', plural: 'Results', icon: 'check_circle', level: 8 }
};

export const RULER_LEVELS = ['Dairy Pathway', 'Product Group', 'Product', 'Decision', 'Option', 'Make It', 'Pack It', 'Store and Ship', 'Pathway Complete'].map((label, index) => ({ depth: index + 1, label }));
export const MAX_DEPTH = 14;

export const kind_info = (kind) => KINDS[kind] || KINDS.hub;
export const ruler_label = (depth) => (depth <= RULER_LEVELS.length ? RULER_LEVELS[depth - 1].label : 'Extra Step');
export const level_class = (depth) => `level_${Math.min(Math.max(depth, 1), 8)}`;

export const SEVERITIES = {
  chilled: { label: 'Chilled', hint: 'Keep at 0 to 4 C.' },
  frozen: { label: 'Frozen', hint: 'Keep at minus 18 C or colder.' },
  ambient: { label: 'Room Temperature', hint: 'Shelf stable until opened.' }
};

export const TONES = {
  milk: { label: 'Milk', icon: 'droplet' },
  cheese: { label: 'Cheese', icon: 'cheese' },
  yogurt: { label: 'Yogurt', icon: 'jar' },
  butter: { label: 'Butter', icon: 'cube' },
  frozen: { label: 'Frozen', icon: 'snowflake' },
  other: { label: 'Other', icon: 'layers' }
};

export const KIND_BLURBS = {
  category: 'A product group, like Milk or Cheese.',
  situation: 'A dairy product inside a group.',
  question: 'A decision that splits the path in two or more.',
  answer: 'One option for a decision.',
  step: 'Process info. Write one instruction per line.',
  contact: 'A supplier or partner with a phone number.',
  summary: 'The last stop, with a short result headline.'
};

export const AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
