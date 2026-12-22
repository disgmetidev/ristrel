# Gutters

The space between the cells of a grid is two custom properties, one for rows and one for columns. Both default to `space-6`.

```css
.catalog { --rl-grid-row-gap: var(--rl-space-4); --rl-grid-column-gap: var(--rl-space-8); }
```

## One value for both

The utilities write `gap` for both directions, or one direction alone. They are in the last layer, so they win over the grid.

```html
<ul class="rl-grid rl-gap-2">
  <li>Oak</li>
  <li>Pine</li>
  <li>Ash</li>
</ul>
```

## One direction

```html
<ul class="rl-grid rl-gap-x-8 rl-gap-y-2">
  <li>Oak</li>
  <li>Pine</li>
  <li>Ash</li>
</ul>
```

| Class | Declaration |
|---|---|
| `rl-gap-N` | `gap` |
| `rl-gap-x-N` | `column-gap` |
| `rl-gap-y-N` | `row-gap` |

`N` is a step of the spacing scale. See [Spacing](utilities-spacing.md). The generator writes the classes a project uses; see [Utilities generator](utilities.md).

## Stack and row

`rl-stack` and `rl-row` have their own gap: `--rl-stack-gap` and `--rl-row-gap`, both `space-4` and `space-3` by default.

## Related

[Columns](columns.md), [Page and sections](page-and-sections.md).
