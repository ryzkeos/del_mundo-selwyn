import { useRef, type KeyboardEvent } from 'react';
import { address } from '../lib/format';
import { layout_options } from '../lib/slide_form';
import type { Slide } from '../lib/types';

interface NodeChainProps {
  slides: Slide[];
  selected_id: number | null;
  flash_id: number | null;
  onSelect: (id: number) => void;
}

export function NodeChain({ slides, selected_id, flash_id, onSelect }: NodeChainProps) {
  const root = useRef<HTMLOListElement>(null);

  const on_key = (event: KeyboardEvent<HTMLOListElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return;
    const nodes = Array.from(root.current?.querySelectorAll<HTMLElement>('button.ll_node') ?? []);
    const index = nodes.indexOf(document.activeElement as HTMLElement);
    if (index === -1) return;
    event.preventDefault();
    const target =
      event.key === 'Home' ? 0 : event.key === 'End' ? nodes.length - 1 : Math.min(nodes.length - 1, Math.max(0, index + (event.key === 'ArrowRight' ? 1 : -1)));
    nodes[target]?.focus();
  };

  return (
    <div className="ll_scroll">
      <ol className="ll_chain" ref={root} aria-label="Linked Slides" onKeyDown={on_key}>
        <li className="ll_item">
          <span className="ll_tag ll_tag_head">Head</span>
          <span className="ll_wire" aria-hidden="true" />
        </li>
        {slides.map((slide, index) => (
          <li key={slide.id} className="ll_item">
            <button
              type="button"
              className={`ll_node accent_${slide.accent}${selected_id === slide.id ? ' is_selected' : ''}${flash_id === slide.id ? ' is_flash' : ''}`}
              aria-pressed={selected_id === slide.id}
              onClick={() => onSelect(slide.id)}
              aria-label={`${slide.title}, address ${address(slide.id)}, position ${index + 1} of ${slides.length}, next ${address(slide.next_id)}`}
            >
              <span className="ll_data">
                <span className="ll_addr">{address(slide.id)}</span>
                <span className="ll_title" title={slide.title}>
                  {slide.title}
                </span>
                <span className="ll_kind">{layout_options.find((option) => option.value === slide.layout)?.label ?? slide.layout}</span>
              </span>
              <span className="ll_ptr">
                <span className="ll_ptr_dot" aria-hidden="true" />
                <span className="ll_ptr_val">{address(slide.next_id)}</span>
              </span>
            </button>
            <span className="ll_wire" aria-hidden="true" />
          </li>
        ))}
        <li className="ll_item">
          <span className="ll_tag ll_tag_null">NULL</span>
        </li>
      </ol>
    </div>
  );
}
