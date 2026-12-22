// What is tested with dir="rtl". The writing direction page lists these descriptions and web/tests/rtl.test.js
// runs one check per entry that says where it is run, so the list and the tests cannot drift apart.
export const RTL_CHECKS = [
  { id: 'physical', description: 'The built stylesheet contains no physical left, right, margin-left, margin-right, padding-left, padding-right, border-left, border-right or float.' },
  { id: 'form', description: 'A form: the label column is on the right of the fields, and the label of a field is to the right of its control.' },
  { id: 'section', description: 'A section: the heading column is on the right of the content.' },
  { id: 'table', description: 'A table: header and body cells align to the right edge.' },
  { id: 'nav', description: 'A navigation list: the bar of the current item in a vertical list is on the right edge of the item.' },
  { id: 'tabs', description: 'Tabs: the arrow keys move focus in the direction of the writing (`tests/browser.test.js`).', elsewhere: true },
  { id: 'drawer', description: 'A drawer on the end side opens from the left edge (`tests/browser.test.js`).', elsewhere: true },
];
