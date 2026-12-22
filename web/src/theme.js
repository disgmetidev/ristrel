// Runs in the head before the first paint, so a stored theme never flashes.
try {
  const theme = localStorage.getItem('ristrel-theme');
  if (theme) document.documentElement.dataset.rlTheme = theme;
} catch {}
