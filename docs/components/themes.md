# Themes

Ready-made looks for a page or a part of it, in a file of their own.

Example: [themes.html](../examples/themes.html).

## Anatomy

`ristrel-themes.min.css` is imported after the main stylesheet. The main stylesheet does not contain it.

```css
@import '@disgmetidev/ristrel/css/min';
@import '@disgmetidev/ristrel/themes.css';

.pricing { --rl-radius-button: 4px; }
```

`data-rl-look` goes on `html`, `body` or any element, and the look applies to everything inside it. A look sets the eight color roles, the heading and body fonts where the theme has its own, the radius of buttons and fields, and a few more values that make the look: the bottom line of a field, the style of a shadow, how tight the spacing is, the weight, leading and size of headings, and the rules of a notice. It sets them only through custom properties. It does not change a component or add a class.

```html
<section data-rl-look="saas" aria-labelledby="t">
  <h2 id="t">Pricing</h2>
  <p><a class="rl-button" data-rl-emphasis="solid" href="#t">Start</a></p>
</section>
```

## Variants

The value of `data-rl-look` is the name of the theme. The table under Measured in this build lists them with their numbers.

- `bold-agency`: white or near black, a magenta accent, square edges, a very heavy and tight heading, a field line of 3px, no shadow.
- `editorial`: warm paper, a green accent, serif type for headings and text, square edges, wide spacing, a line height of 1.7 and a reading measure of 62 characters.
- `sober-consulting`: navy on white, radii of 2px, the default type, a field line of 3px, no shadow.
- `dark-dev`: always dark, a violet-blue accent, a monospace heading, radii of 4px, thin edges, spacing a little tighter.
- `clean-saas`: a teal accent, radii of 8px and 6px, system type, soft shadows. It covers product and software pages, including the quiet, restrained ones.
- `dark-security`: always dark, a green accent, square fields, monospace everywhere, thin edges and the tightest spacing.
- `warm-craft`: a warm ground, an ochre accent, a serif heading, soft radii of 14px and 10px, soft shadows and wide spacing. For food, craft and local trade.
- `playful`: a violet accent, pill buttons, fields of 14px, a rounded heading face, a hard offset shadow and thick button edges. For games, play and young products.
- `arcade`: always dark, a yellow accent on near black, cards of 16px and buttons of 10px, lines of one pixel, no shadow. The tone `ok` is green and not the accent. For game panels, servers and streaming.

`dark-dev`, `dark-security` and `arcade` stay dark when the person's system is light. `brutalist`, `editorial-mag`, `kinetic`, `mono` and `glass-aurora` are on [a page of their own](looks.md), each in light and dark. The others follow the system, or `data-rl-theme` on the same element.

## States

None. A look does not respond to the pointer.

## Properties

A look sets existing properties, and four tints for the shapes of the [stage](stage.md): `--rl-ground`, `--rl-plane`, `--rl-raised`, `--rl-line`, `--rl-ink`, `--rl-ink-soft`, `--rl-accent`, `--rl-alert`, `--rl-font-display`, `--rl-font-body`, `--rl-radius-button`, `--rl-radius-field` and, for `playful` and `bold-agency`, `--rl-radius-large`. It also sets `--rl-edge-field` and, in some looks, `--rl-edge-base`; `--rl-notice-bg`, `--rl-notice-border` and `--rl-notice-border-width`; `--rl-shadow-1` to `--rl-shadow-3`; `--rl-space-2`, `--rl-space-3`, `--rl-space-4`, `--rl-space-6` and `--rl-space-8`; `--rl-heading-weight`, `--rl-heading-leading`, `--rl-h1-size`, `--rl-h2-size` and the `--rl-display-*` properties; `--rl-leading-body` and `--rl-measure-prose`. Override any of them on the same element or inside it to adjust a look.

## Tokens

All eight color roles, `font-heading`, `font-body`, `radius-button`, `radius-field`, `radius-large`, `edge-field`, `edge-base`, `shadow-1` to `shadow-3`, `space-2` to `space-8`, `leading-body`, `measure-prose`.

## Accessibility

- Every theme keeps the pairs the core palette keeps, in light and in dark: ink, soft ink, accent and alert reach 4.5:1 on ground, plane and raised, and the text of a solid button reaches 4.5:1 on the accent and on the alert. `scripts/themes.js` checks the colors of `tokens/themes.json`, and a browser test checks the computed colors of every theme, including a solid button on hover and pressed.
- The outline of a secondary button and the edge of a field reach 3:1 on the ground of each theme.
- A placeholder takes the soft ink color at full opacity, so it reaches the same 4.5:1 as secondary text on ground, plane and raised. Without a look, a placeholder is drawn in the color the browser picks, which differs between engines.
- A notice takes its fill and its rule from the accent, or from the soft ink in some looks. The text and the alert text on the fill reach 4.5:1 and the rule reaches 3:1 on the ground, in light and in dark, in every theme.
- Fonts are system stacks. A theme loads no file, so it adds no request and no flash of other text. Each stack ends in a generic family, so a platform without the first faces still shows readable text: Charter and Iowan Old Style ship with Apple systems, Bahnschrift and Cascadia Code with Windows, and elsewhere the next face in the stack or the generic family is used. Contrast does not depend on the face. The themes page is tested at 320 px with only the generic family of each stack.
- `data-rl-shape` on an element wins over the radius of the look, because it is a more specific choice.
- Nothing here is checked against a screen reader.

## Keyboard

None.

## Limitations

- A look recolors the text and controls inside it. A picture, a logo or a drawing of your own does not change with it.
- `dark-dev`, `dark-security` and `arcade` have one palette. They do not have a light version, and `data-rl-theme="light"` does not make them light.
- A look is a choice of colors, radii and a few values of spacing, type and shadow, not a layout. Two pages with different looks and the same markup differ in feel, not in structure.
- Two looks whose accents are under 30 degrees of hue apart differ in at least two more things: the face, the radius, the shadow, the lines, the ground or the size of the titles. The alert color is at least 40 degrees of hue from the accent in every theme. That makes them tell apart; it does not make each a brand identity.
- The fonts are the ones the system has. The same theme looks different on Windows, macOS and Linux, and only Windows has been looked at.

## Related

The [Theme builder](https://disgmetidev.github.io/ristrel/theme-builder/) on this site derives a theme from one seed color, checks every pair at 4.5:1 in light and in dark, and writes the CSS and the JSON in the format of `themes.css`. It runs the same color code as the build (`scripts/theme-core.js`).

[Primitives](primitives.md), [Surfaces](surfaces.md), [Overlay](overlay.md).
