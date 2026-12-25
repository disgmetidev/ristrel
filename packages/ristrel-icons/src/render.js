const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Returns the markup of an icon. Without a title the icon is decorative and hidden from assistive technology.
 * With a title it is an image named by that text.
 */
export function svg(icon, { size, stroke = 1.5, title, className } = {}) {
  const solid = icon.solid;
  const box = size === undefined ? '' : ` width="${escape(size)}" height="${escape(size)}"`;
  const cls = className === undefined ? '' : ` class="${escape(className)}"`;
  const label = title === undefined ? ' aria-hidden="true" focusable="false"' : ' role="img"';
  const name = title === undefined ? '' : `<title>${escape(title)}</title>`;
  // The paint of a solid icon is on its path, where the rules of .rl-icon do not reach it.
  const path = solid ? `<path fill="currentColor" stroke="none" d="${solid}"/>` : `<path d="${icon}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg"${cls}${box} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${escape(stroke)}" stroke-linecap="round" stroke-linejoin="round"${label}>${name}${path}</svg>`;
}
