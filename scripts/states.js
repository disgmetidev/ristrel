// States of the examples that need an action, shared by the contact sheets and the site screenshots.
// A step that finds nothing is skipped by the caller, so older examples still capture.
const open = (page) => page.click('#open');

export const states = {
  'form.html': { invalid: (page) => page.click('button[type=submit]') },
  'button.html': { 'hover and focus': async (page) => { await page.hover('.rl-button >> nth=1'); await page.focus('.rl-button >> nth=2'); } },
  'accordion.html': { 'hover and focus': async (page) => { await page.hover('summary >> nth=1'); await page.focus('summary >> nth=2'); await page.keyboard.press('Shift'); } },
  'dialog.html': { open },
  'drawer.html': { open },
  'popover.html': {
    open,
    hover: async (page) => { await open(page); await page.hover('.rl-popover li > .rl-button >> nth=1'); },
    // Reached with the keyboard, so the browser draws the focus ring.
    'keyboard focus': async (page) => { await page.focus('#open'); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); },
  },
  'skip.html': { focused: (page) => page.focus('.rl-skip') },
};
