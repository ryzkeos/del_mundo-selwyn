import { Logo } from "@/components/common/logo";

const COLS = 4;
const ROWS = 3;
const TILE = 96;
const GAP = 16;
const LEFT = (560 - (COLS * TILE + (COLS - 1) * GAP)) / 2;
const SOLD = new Set([1, 6, 8]);
const LIVE = 10;

function Item({ kind, x, y }: { kind: number; x: number; y: number }) {
  if (kind === 0) return <g><rect className="shelf_item" x={x + 34} y={y + 26} width="28" height="48" rx="6" /><rect className="shelf_item" x={x + 40} y={y + 16} width="16" height="12" rx="3" /></g>;
  if (kind === 1) return <polygon className="shelf_item_b" points={`${x + 20},${y + 66} ${x + 76},${y + 66} ${x + 62},${y + 30} ${x + 30},${y + 30}`} />;
  return <g><rect className="shelf_item_c" x={x + 24} y={y + 36} width="48" height="34" rx="8" /><rect className="shelf_item_c" x={x + 20} y={y + 28} width="56" height="10" rx="4" /></g>;
}

export function LoginVisual() {
  return (
    <aside className="login_visual" aria-hidden="true">
      <Logo size={52} className="login_logo" />
      <svg className="visual_art" viewBox="0 0 560 420" role="presentation" focusable="false">
        {Array.from({ length: COLS * ROWS }, (_, index) => {
          const x = LEFT + (index % COLS) * (TILE + GAP);
          const y = 12 + Math.floor(index / COLS) * (TILE + GAP);
          return (
            <g key={index}>
              <rect className="shelf_tile" x={x} y={y} width={TILE} height={TILE} rx="14" />
              <Item kind={index % 3} x={x} y={y} />
              {(SOLD.has(index) || index === LIVE) && (
                <g className={index === LIVE ? "shelf_cross shelf_cross_live" : "shelf_cross"}>
                  <line x1={x + 10} y1={y + 10} x2={x + TILE - 10} y2={y + TILE - 10} />
                  <line x1={x + TILE - 10} y1={y + 10} x2={x + 10} y2={y + TILE - 10} />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </aside>
  );
}
