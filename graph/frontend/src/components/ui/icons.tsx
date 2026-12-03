import { Beaker, CupSoda, Droplet, IceCreamCone, Milk, Package, Sprout, Store, ShoppingBasket, ShoppingCart, Warehouse, Candy, Cookie, Wheat, type LucideProps } from 'lucide-react';
import type { ComponentType } from 'react';

const CATEGORY_ICONS: Record<string, ComponentType<LucideProps>> = {
  ice_cream: IceCreamCone,
  milk: Milk,
  cheese: Cookie,
  yogurt: Beaker,
  butter: Droplet,
  can: Package,
  powder: Wheat,
  bottle: CupSoda,
  leaf: Sprout,
  candy: Candy,
};

export function CategoryIcon({ name, size = 18 }: { name: string; size?: number }) {
  const Icon = CATEGORY_ICONS[name] ?? Milk;
  return <Icon size={size} aria-hidden="true" />;
}

export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICONS);

const TYPE_ICONS: Record<string, ComponentType<LucideProps>> = {
  dairy_shop: Milk,
  supermarket: ShoppingCart,
  convenience: Store,
  farm_stand: Sprout,
  wholesale: Warehouse,
  ice_cream: IceCreamCone,
};

export function StoreTypeIcon({ type, size = 18 }: { type: string; size?: number }) {
  const Icon = TYPE_ICONS[type] ?? ShoppingBasket;
  return <Icon size={size} aria-hidden="true" />;
}
