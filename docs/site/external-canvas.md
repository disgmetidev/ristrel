# A container for another renderer

Ristrel draws with HTML and CSS. It has no WebGL, no 3D, no canvas and no video, and it does not load or recommend anything that does. This page says how to give a place in the page to a renderer of your own and what the page has to keep.

## The container

A stage gives the place and the size. The renderer goes in an `rl-ratio`, so its box has a height before the script runs and the page does not move when it starts.

```html
<section class="rl-band" aria-labelledby="scene-title">
  <div class="rl-stage" data-rl-areas="md:split">
    <h2 class="rl-mega" id="scene-title" data-rl-area="title" data-rl-layer="2">The kiln</h2>
    <figure class="rl-stack" data-rl-area="media">
      <div class="rl-ratio" data-rl-ratio="3x2" id="scene">
        <div class="rl-placeholder" role="img" aria-label="Placeholder for the kiln, open"></div>
      </div>
      <figcaption>The kiln turns once every twelve seconds.</figcaption>
    </figure>
    <div class="rl-stack" data-rl-area="text">
      <p>What the drawing shows is also written here.</p>
      <button class="rl-button" type="button" aria-pressed="false" id="stop" hidden data-rl-justify="start">Pause</button>
    </div>
  </div>
</section>
```

The placeholder, or a picture, is the first state. The script replaces it when the renderer is ready.

```js
const box = document.getElementById('scene');
const stop = document.getElementById('stop');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

async function start() {
  // startScene is yours: it draws in the canvas and returns { play, pause, resize }.
  const { startScene } = await import('./scene.js');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', box.firstElementChild.getAttribute('aria-label'));
  const scene = await startScene(canvas);
  box.replaceChildren(canvas);
  new ResizeObserver(([{ contentRect }]) => scene.resize(contentRect.width, contentRect.height)).observe(box);
  stop.hidden = false;
  const set = (paused) => { stop.setAttribute('aria-pressed', String(paused)); if (paused) scene.pause(); else scene.play(); };
  stop.addEventListener('click', () => set(stop.getAttribute('aria-pressed') === 'false'));
  calm.addEventListener('change', () => set(calm.matches));
  set(calm.matches);
}

new IntersectionObserver((entries, watcher) => {
  if (!entries.some((entry) => entry.isIntersecting)) return;
  watcher.disconnect();
  start().catch(() => {});
}).observe(box);
```

## What the page has to keep

- A name. A canvas says nothing to a screen reader: `role="img"` and an `aria-label` with what is seen, and the same information as text in the page.
- A first state. If the script does not arrive or the device cannot draw, the picture stays and the page is complete.
- A pause. What moves for more than five seconds has a visible control that stops it (WCAG 2.2.2).
- Reduced motion. With `prefers-reduced-motion: reduce` it starts paused.
- No flashes: nothing blinks more than three times in a second (WCAG 2.3.1).
- The keyboard. If the drawing can be turned or pressed, the same actions are buttons outside it. The canvas never keeps the focus.
- A size from the box. The renderer reads the size of the `rl-ratio` and does not set it.

The colors of the look are in the custom properties: read them with `getComputedStyle(box).getPropertyValue('--rl-accent')`, and again when the mode changes.

## Limits

The renderer, its weight and its speed are yours: none of the measures of this site covers them. `ristrel check` reads the markup and not the drawing.

## Related

[Stage](../components/stage.md), [scroll motion](../components/scroll-motion.md), [limitations](limitations.md).
