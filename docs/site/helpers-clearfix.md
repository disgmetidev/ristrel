# Clearfix

`rl-clearfix` makes a box contain its floated children. It adds an empty block at the end that clears the floats.

```css
.rl-clearfix::after { content: ""; display: block; clear: both; }
```

```html
<div class="rl-clearfix">
  <img style="float: inline-start" width="96" height="64" alt="Stacked boards" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 64'%3E%3Crect width='96' height='64' fill='%2355737a'/%3E%3C/svg%3E">
  <p>The text wraps around the picture, and the box still ends below it.</p>
</div>
```

The float itself is a utility: `rl-float-start`, `rl-float-end` and `rl-float-none`. See [Float](utilities-float.md). The side follows the writing direction.

## Limits

A float is for text that wraps around a picture. For layout use [Grid](grid.md), [Sidebar](sidebar.md) or `rl-row`.

## Related

[Helpers](helpers.md), [Float](utilities-float.md).
