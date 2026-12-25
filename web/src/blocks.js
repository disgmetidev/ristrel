// Pieces shared by the pages: the code block with its strip and the quiet Copy button.
import { BASE } from '../config.js';
import { escape } from '../lib/markdown.js';
import { highlight } from './highlight.js';

// An icon of @disgmetidev/ristrel-icons, from the sprite of the site. The name of the control is its text or its aria-label.
export const icon = (name, size = 20) => `<svg class="rl-icon" data-rl-size="${size}" aria-hidden="true" focusable="false"><use href="${BASE}assets/icons.svg#${name}"/></svg>`;
export const quiet = 'class="rl-button" data-rl-emphasis="quiet" data-rl-size="small"';
export const copy = (label) => `<button type="button" ${quiet} data-copy aria-label="Copy ${escape(label)}">${icon('copy', 16)}<span>Copy</span></button>`;

const LANGUAGES = { js: 'JavaScript', html: 'HTML', css: 'CSS', sh: 'Shell', jsx: 'JSX', vue: 'Vue', svelte: 'Svelte' };

// `info` is what follows the fence: a language and, for HTML that is not a whole piece of markup, "fragment".
// Every other HTML block is rendered and tested as it is written (web/tests/blocks.test.js).
export function codeBlock(source, heading, info = '') {
  const [language, ...flags] = info.split(' ');
  const label = source.startsWith('npm install') ? 'npm' : LANGUAGES[language] ?? 'Text';
  const marks = `data-language="${escape(language || 'text')}"${flags.includes('fragment') ? ' data-fragment' : ''}${flags.includes('wrap') ? ' data-wrap' : ''}`;
  return `<div class="rl-code" ${marks}><div class="rl-code-head"><span>${label}</span>${copy(`${label} code, ${heading}`)}</div><pre tabindex="0" role="region" aria-label="${label} code, ${escape(heading)}"><code>${highlight(source, language)}</code></pre></div>`;
}
