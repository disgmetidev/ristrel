# Case study

The page of one project: a cover, the facts, the text, a gallery and the link to the next one. In `ristrel-stage.min.css`.

Example: [case-study.html](../examples/case-study.html).

## Anatomy

`rl-case` on the `article`. Its parts keep the reading column, and a cover with `data-rl-bleed` reaches the edges of the window.

```html
<article class="rl-case">
  <header class="rl-stack">
    <h2 class="rl-mega">Harbor</h2>
    <p class="rl-lead">Signs and tickets for a ferry line.</p>
  </header>
  <dl class="rl-facts">
    <div><dt>Client</dt><dd>Harbor line</dd></div>
    <div><dt>Year</dt><dd>2026</dd></div>
  </dl>
  <div class="rl-case-gallery">
    <div class="rl-ratio" data-rl-ratio="2x1"><div class="rl-placeholder" role="img" aria-label="Placeholder for a sign"></div></div>
    <div class="rl-ratio" data-rl-ratio="3x2"><div class="rl-placeholder" role="img" aria-label="Placeholder for a ticket"></div></div>
  </div>
  <a class="rl-case-next" href="#next"><span>Next project</span><strong id="next">Mill bakery</strong></a>
</article>
```

`dl.rl-facts` holds the short facts in a row. `a.rl-case-next` is the link to the next project, as wide as the page.

## Variants

In an `rl-case-gallery` the first of every three pictures takes the whole width and the other two are beside each other. Give the wide one a ratio such as `2x1`.

## States

The link to the next project changes its ground under the pointer and with the focus.

## Properties

None of its own. The parts take the properties of [primitives](primitives.md) and [stage](stage.md).

## Tokens

`space-8`, `space-24`, `line`, `text-display`.

## Accessibility

The facts are a `dl`, so each value is read with its name. The text of the link says where it goes: the name of the project and not only "Next".

## Keyboard

The link is the only stop.

## Related

The recipe that uses it: [Studio case](../recipes/studio-case.html).

The recipes use this block with no CSS of their own: [Studio, case study](../recipes/studio-case.html).

[Stage](stage.md), [scroll motion](scroll-motion.md).
