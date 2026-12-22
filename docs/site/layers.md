# Layers and z-index

## Cascade layers

The stylesheet declares its layers first, so the order is fixed whatever is imported after it:

{{order}}

Later layers beat earlier ones. CSS written outside any layer beats all of them, so a project changes a component without raising specificity.

## Your own CSS

Two places work, and neither needs `!important` or a longer selector.

- Outside any layer. This beats every library layer whatever the order of the files, and it is the simplest choice.
- In a layer of your own that comes last, named `rl.user`. Write the full order once, at the top of the first stylesheet your page loads, so the position of `rl.user` holds even when your file is loaded before the library's:

```css
@layer rl.reset, rl.tokens, rl.layout, rl.components, rl.utilities, rl.user;

@layer rl.user {
  .rl-button { --rl-button-radius: 999px; }
}
```

A layer of your own beats the library's layers and loses to CSS outside any layer. Use `rl.user` when you also use other layered code and need to say which of yours wins.

Setting a custom property is the first thing to try: [Customize](customize.md) lists the three levels.

## What each layer holds

{{holds}}

## Important

{{important}}

## Stacking

{{stacking}}

Dialogs, drawers and popovers are drawn in the top layer of the browser, above everything on the page whatever the `z-index` of other elements. They need no `z-index` and the library sets none for them.

## Limitations

- The library does not manage stacking for your own fixed or sticky elements.

## Related

[Approach](approach.md), [Skip link](skip-link.md), [Optimize](optimize.md).
