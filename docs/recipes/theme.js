// Scaffolding of the demonstration: the recipe opens in the light or dark mode chosen on the site, or in that of the system.
// It runs in the head, before the first paint. The button is data-rl-theme-toggle of the behavior module.
{
  const root = document.documentElement;
  let theme;
  try { theme = localStorage.getItem('ristrel-theme'); } catch { /* no storage: the system decides */ }
  root.dataset.rlTheme = theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  // Two looks are dark by design. In the light their pages show the same HTML with the look named in data-sim-light.
  const { rlLook, simLight } = root.dataset;
  if (simLight) {
    const paint = () => { root.dataset.rlLook = root.dataset.rlTheme === 'light' ? simLight : rlLook; };
    paint();
    new MutationObserver(paint).observe(root, { attributeFilter: ['data-rl-theme'] });
  }
}
