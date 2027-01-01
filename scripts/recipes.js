// The list of recipes (docs/recipes/*.html) for the places that name them: llms.txt, llms-full.txt, the recipes page and the AI guide.
// What each recipe is for is written here once; the title, the look and the description are read from the page itself.
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../docs/recipes/', import.meta.url);
export const SITE = 'https://disgmetidev.github.io/ristrel/';
export const RAW = 'https://raw.githubusercontent.com/disgmetidev/ristrel/main/docs/recipes/';

// Page you need -> the recipe to copy.
export const KINDS = {
  'store.html': 'An online store: a photograph with text over it, departments in arches, a catalog with filters, a bag in a side panel, a product with sizes, a band of repairs with its steps, a shop finder to search',
  'shop.html': 'A clothing shop with a bag that works: categories with photos, a list with filters, search, order and saved pieces, quantities in a side panel, a slider of degrees that picks the clothes, blocks of text of different sizes, a lookbook, a letter to sign up for',
  'agency.html': 'A studio or agency: a hero of shapes and a masked photo, projects in columns of different heights, services that open, a contact form with a list of several choices',
  'saas.html': 'A software product: a product shown in three tabs, blocks of different sizes with a chart, pricing, a table that compares the plans, questions',
  'blog.html': 'A blog or magazine: a featured article with a wide photo, a list with filters, a reading column, the months in a row that scrolls',
  'hosting.html': 'Game server hosting: a hero of cards one over the other, games in a carousel, mods to pick as tiles, a price that follows a slider, a status table, release notes',
  'news.html': 'A news site: a front page with a lead story, the last hour in a row that scrolls, a chart, opinion, a poll, a letter to sign up for',
  'cooking.html': 'A cooking site: photos in shapes, dishes you can filter, a recipe whose quantities follow the servings, steps in a carousel',
  'dashboard.html': 'A dashboard: figures that update, charts that follow the period, a table of alerts with undo, meters, a panel with the inside of each server, side navigation',
  'restaurant.html': 'A restaurant: a menu in tabs, photos in steps, the night hour by hour, opening hours, a booking dialog with a calendar',
  'courses.html': 'Online courses: a catalog with photos, the weeks as cards that stack, a lesson with a progress bar, plans',
  'conference.html': 'A conference or event: a cut hero with very large type, speakers, a schedule in tabs, a venue with a pinned photo, tickets with the seats that are left, registration',
  'settings.html': 'Sign in and account settings: a sign-in form with floating labels, a side menu, switches, a list of several choices, a time zone to search, days away in a calendar, use of the plan, a delete dialog',
  'studio.html': 'A design studio with its own identity: very large type over shapes, cut bands, projects in a bento, work read sideways, stacked cards',
  'studio-case.html': 'A case study: a cover, the facts of the job, a pinned picture, a gallery, figures that count and the next project',
  'kinetic.html': 'An event or a launch told with type: letters that enter one by one, lines that cross with the scroll, a marquee with its pause, quotes read sideways',
  'scrollstory.html': 'A story read by scrolling: parallax, a pinned picture drawn with shapes, a photo that fills the window, a bar of reading progress',
  'taskboard.html': 'A task manager: a board of cards with labels and days, a filter by person, a command palette, a panel that can be resized with a calendar',
  'inbox.html': 'An inbox or a list of orders: folders in a tree, a data table with filters and pages, messages that open at the side with a draft, a searchable list of people',
  'server-panel.html': 'The panel of a game server host: server cards with a cover that start and stop, a dashboard with meters, SFTP details and server info, a console that answers, a tree of files, plugins with switches, players, backups, a command palette',
  'booking-admin.html': 'The office side of a booking site: a calendar, figures and a chart that follow it, a table of bookings, the tables of the room as tiles, a form in steps',
};

export function recipeList() {
  return readdirSync(dir).filter((f) => f.endsWith('.html')).sort().map((name) => {
    const html = readFileSync(new URL(name, dir), 'utf8');
    return {
      name,
      kind: KINDS[name],
      look: html.match(/data-rl-look="([^"]+)"/)?.[1],
      // The look of a page whose own look is dark by design, when the reader has chosen the light.
      light: html.match(/data-sim-light="([^"]+)"/)?.[1],
      title: html.match(/<title>([^<]+)/)?.[1] ?? name,
      about: html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? '',
      url: `${SITE}recipes/${name}`,
      raw: `${RAW}${name}`,
    };
  });
}

// One line per recipe for the AI files: the address of the page, what it is for and its look.
export const recipeLines = () => recipeList().map((r) => `- [${r.title}](${r.url}): ${r.kind}. Look \`${r.look}\`. Source: ${r.raw}`).join('\n');
