// The list of recipes (docs/recipes/*.html) for the places that name them: llms.txt, llms-full.txt, the recipes page and the AI guide.
// What each recipe is for is written here once; the title, the look and the description are read from the page itself.
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../docs/recipes/', import.meta.url);
export const SITE = 'https://disgmetidev.github.io/ristrel/';
export const RAW = 'https://raw.githubusercontent.com/disgmetidev/ristrel/main/docs/recipes/';

// Page you need -> the recipe to copy.
export const KINDS = {
  'store.html': 'An online store: a photograph with text over it, categories, a catalog with filters, a bag in a side panel, a product with sizes',
  'shop.html': 'A clothing shop with a bag that works: categories with photos, a list with filters, search, order and saved pieces, quantities in a side panel, blocks of text of different sizes, a lookbook, a letter to sign up for',
  'agency.html': 'A studio or agency: a hero beside a picture, projects of different sizes, a contact form',
  'saas.html': 'A software product: a landing page with features, pricing and questions',
  'blog.html': 'A blog or magazine: a featured article, a list, a reading column',
  'hosting.html': 'Game server hosting: games in a carousel, a price that follows a slider, a status table',
  'news.html': 'A news site: a front page with a lead story, the last hour, sections, a letter to sign up for',
  'cooking.html': 'A cooking site: dishes you can filter, a recipe whose quantities follow the servings',
  'dashboard.html': 'A dashboard: figures that update, a table, side navigation',
  'restaurant.html': 'A restaurant: a menu in tabs, opening hours, a booking dialog',
  'courses.html': 'Online courses: a catalog, lessons with a progress bar, plans',
  'conference.html': 'A conference or event: a schedule in tabs, a venue, tickets and registration',
  'settings.html': 'Sign in and account settings: a sign-in form, a side menu, switches, a dropdown, a delete dialog',
  'studio.html': 'A design studio with its own identity: very large type over shapes, a cut band, projects in a bento, work read sideways, stacked cards',
  'studio-case.html': 'A case study: a cover, the facts of the job, a pinned picture, a gallery and the next project',
  'kinetic.html': 'An event or a launch told with type: letters that enter one by one, lines that cross with the scroll, a marquee with its pause',
  'scrollstory.html': 'A story read by scrolling: parallax, a pinned picture and a bar of reading progress',
  'taskboard.html': 'A task manager: a board of cards, a command palette and a panel that can be resized',
  'inbox.html': 'An inbox or a list of orders: folders in a tree, a data table with filters and pages, a searchable list of people',
  'booking-admin.html': 'The office side of a booking site: a calendar, a table of bookings and a form in steps',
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
