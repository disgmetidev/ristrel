// The markup of a button for the Button page. The page draws it in the preview and prints it in the code block from this one
// function, in the browser and in the build, so the two cannot differ. `sprite` is the address of the icon sprite.
export const DEFAULTS = { emphasis: 'solid', tone: 'default', size: 'default', state: 'default', icon: 'none', label: 'Add to cart' };
export const CHOICES = {
  emphasis: ['default', 'solid', 'quiet'],
  tone: ['default', 'alert'],
  size: ['small', 'default', 'large'],
  state: ['default', 'pressed', 'disabled'],
  icon: ['none', 'before', 'after'],
};

const escapeText = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function buttonMarkup(state, sprite) {
  const attrs = ['class="rl-button"', 'type="button"'];
  if (state.emphasis !== 'default') attrs.push(`data-rl-emphasis="${state.emphasis}"`);
  if (state.tone !== 'default') attrs.push(`data-rl-tone="${state.tone}"`);
  if (state.size !== 'default') attrs.push(`data-rl-size="${state.size}"`);
  if (state.state === 'pressed') attrs.push('aria-pressed="true"');
  if (state.state === 'disabled') attrs.push('disabled');
  const label = escapeText(state.label.trim() || 'Button');
  const icon = `<svg class="rl-icon" aria-hidden="true" focusable="false"><use href="${sprite}#cart-add"/></svg>`;
  if (state.icon === 'none') return `<button ${attrs.join(' ')}>${label}</button>`;
  return `<button ${attrs.join(' ')}>\n  ${state.icon === 'before' ? `${icon}\n  ${label}` : `${label}\n  ${icon}`}\n</button>`;
}
