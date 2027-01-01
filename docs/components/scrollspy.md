# Scrollspy and collapse

Two attributes read by the behavior module: `data-rl-spy` marks the link of the section in view, `data-rl-toggle` shows and hides a region.

Example: [scrollspy.html](../examples/scrollspy.html).

## Anatomy

`data-rl-spy` goes on a `nav` whose links point at ids of the page. `data-rl-toggle` goes on a button with `aria-controls`; the region starts with `hidden` when it is closed.

```html
<nav class="rl-toc" data-rl-spy aria-label="On this page">
  <a href="#arrival">Arrival</a>
  <a href="#leaving">Leaving</a>
</nav>
<button class="rl-button" type="button" data-rl-toggle aria-controls="more">More</button>
<p id="more" hidden>The rest of the text.</p>
```

## Variants

The navigation can be an `rl-toc`, the `rl-nav` of a header or any list of links.

## States

The link of the current section has `aria-current="true"`. A link that was followed stays marked until the reader scrolls, also when its section is too short to reach the top. Before the first section no link is marked. When it changes,  the navigation emits `rl:change` with `detail.id`. The button has `aria-expanded`, and the region emits `rl:open` and `rl:close`; both can be stopped with `preventDefault()`.

## Properties

None of its own. An `rl-toc` takes `--rl-toc-*`.

## Tokens

The ones of the navigation it is on.

## Accessibility

The links work without script. Do not hide with `data-rl-toggle` content that a page without script needs: use a [details](accordion.md), which needs none.

## Keyboard

Links and buttons take Tab. Enter or Space presses the button.

## Related

The recipes use this component with no CSS of their own: [Blog](../recipes/blog.html), [Courses](../recipes/courses.html), [News](../recipes/news.html), [SaaS](../recipes/saas.html). Copy the page that is closest to yours and change its content.

[Accordion](accordion.md), [Navigation](navigation.md), [Screens](screens.md).
