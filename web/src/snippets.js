// The examples of the package and the screens of docs/screens, placed inside a page of the site. Their ids get a
// prefix, so that several of them can be on one page.
import { list, read } from '../lib/sources.js';

export function snippet(folder, name, prefix) {
  const html = read(`${folder}/${name}.html`);
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  const body = html.slice(html.indexOf('<body>') + 7, html.lastIndexOf('</body>')).replace(/<script[\s\S]*?<\/script>\n?/g, '').trim();
  const placed = body
    // A second main is not allowed in a page. One with an id keeps it, as a plain box, so that a link to it works.
    .replace(/<main([^>]*)>\n?/g, (all, attributes) => (attributes.includes(' id=') ? `<div${attributes.match(/ id="[^"]*"/)[0]}>` : '<div>'))
    .replace(/<\/main>/g, '</div>')
    // The page around it has a navigation with this name already.
    .replace(/aria-label="Main"/g, 'aria-label="Main, in the example"')
    .replace(/<h1([^>]*)>[\s\S]*?<\/h1>\n?/g, (all, attributes) => (attributes.match(/ id="[^"]*"/) ? `<span${attributes.match(/ id="[^"]*"/)[0]}></span>` : ''))
    .replace(/\s(id|for|commandfor|popovertarget|aria-labelledby|aria-controls|name)="([^"]+)"/g, (all, attribute, value) => (attribute === 'name' && !/<details/.test(body) ? all : ` ${attribute}="${prefix}-${value}"`))
    .replace(/href="#([^"]*)"/g, (all, id) => `href="#${prefix}${body.includes(`id="${id}"`) ? `-${id}` : ''}"`);
  return { name, title, body, placed };
}

export const names = (folder) => list(`${folder}/`, '.html').map((file) => file.slice(0, -5));
