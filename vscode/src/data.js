// The names the extension knows, indexed for lookup. The JSON is generated from the package sources.
const bundled = require('../data/ristrel.json');
const bundledIcons = require('../data/icons.json');
const { createIconIndex } = require('./icons');

// The icon package adds one class, the sizes of data-rl-size and two custom properties to what the core has.
function withIcons(data, icons) {
  const attributes = data.attributes.map((a) => {
    const extra = icons.attributes.find((b) => b.name === a.name);
    return extra ? { ...a, values: [...new Set([...a.values, ...extra.values])].sort() } : a;
  });
  for (const extra of icons.attributes) if (!attributes.some((a) => a.name === extra.name)) attributes.push(extra);
  return { ...data, classes: [...data.classes, ...icons.classes], attributes, properties: [...data.properties, ...icons.properties] };
}

function createIndex(core = bundled, iconData = bundledIcons) {
  const data = withIcons(core, iconData);
  const byName = (list) => new Map(list.map((item) => [item.name, item]));
  const page = (path) => (path ? `${data.site}${path}` : data.site);
  return {
    version: data.ristrel,
    classes: byName(data.classes),
    attributes: byName(data.attributes),
    properties: byName(data.properties),
    pages: data.pages.map((item) => ({ title: item.title, url: page(item.page) })),
    examples: data.examples.map((name) => ({ name, url: `${data.site}demo/${name}.html` })),
    icons: createIconIndex(iconData),
    url: page,
  };
}

module.exports = { createIndex };
