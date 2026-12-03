import { h, replace_children, text } from '../../shared/dom.js';
import { icon } from '../../shared/icons.js';
import { kind_info, level_class, ruler_label } from '../../shared/constants.js';
import { node_icon, node_name } from './tree_canvas.js';

function snippet(node) {
  const lines = (node.body || '').split('\n').map((line) => line.trim()).filter(Boolean);
  if (lines.length === 0) return node.kind === 'contact' ? node.meta?.phone || '' : '';
  return lines.length > 1 ? `${lines[0]} +${lines.length - 1} more` : lines[0];
}

export function create_path_strip({ model, state, on_select }) {
  const list = h('ol', { class: 'plain_list path_strip_list' });
  const el = h('section', { class: 'path_strip', 'aria-label': 'Your pathway so far' }, list);

  function update() {
    const path = state.selected_id ? model.path_to(state.selected_id) : [];
    const items = path.map((node, index) => {
      const info = kind_info(node.kind);
      const last = index === path.length - 1;
      const done = node.kind === 'summary';
      const card = h(
        'button',
        { type: 'button', class: `path_card ${level_class(info.level)}${last ? ' is_current' : ''}`, title: node_name(node), 'aria-current': last ? 'step' : null, on: { click: () => on_select(node.id) } },
        h('span', { class: 'path_card_top' }, h('span', { class: 'path_card_badge' }, icon(node_icon(node))), h('span', { class: 'path_card_level' }, `Level ${node.depth}`, h('span', { class: 'path_card_kind' }, text(ruler_label(node.depth) === info.label ? info.label : info.label)))),
        h('span', { class: 'path_card_name' }, node_name(node)),
        snippet(node) ? h('span', { class: 'path_card_info' }, snippet(node)) : null
      );
      return h('li', { class: 'path_strip_item' }, card, done ? h('span', { class: 'path_ok', 'aria-label': 'Pathway complete' }, icon('check'), 'OK') : null);
    });
    replace_children(list, ...items);
    const current = list.querySelector('.is_current');
    if (current) current.scrollIntoView({ block: 'nearest', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  return { el, update };
}
