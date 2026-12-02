import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { load_picks, store_picks } from '../lib/saved_summaries';

interface PicksValue {
  picks: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  replace: (ids: string[]) => void;
  clear: () => void;
}

const PicksContext = createContext<PicksValue | null>(null);

export function PicksProvider({ children }: { children: ReactNode }) {
  const [picks, set_picks] = useState<string[]>(() => load_picks());

  const update = useCallback((next: string[]) => {
    set_picks(next);
    store_picks(next);
  }, []);

  const value = useMemo<PicksValue>(
    () => ({
      picks,
      has: (id) => picks.includes(id),
      toggle: (id) => update(picks.includes(id) ? picks.filter((item) => item !== id) : [...picks, id]),
      replace: (ids) => update([...new Set(ids)]),
      clear: () => update([]),
    }),
    [picks, update],
  );

  return <PicksContext.Provider value={value}>{children}</PicksContext.Provider>;
}

export function use_picks(): PicksValue {
  const value = useContext(PicksContext);
  if (!value) throw new Error('use_picks must be used inside PicksProvider');
  return value;
}
