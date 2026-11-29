// Sets the theme before first paint (kept as a file so the CSP can forbid inline scripts).
// A Light or Dark picked on this device wins; otherwise the phone's or computer's own setting.
(() => {
  let theme = 'light';
  try {
    const choice = localStorage.getItem('ss-theme-choice');
    theme =
      choice === 'light' || choice === 'dark'
        ? choice
        : window.matchMedia?.('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
  } catch {
    // keep light
  }
  document.documentElement.dataset.theme = theme;
})();

// Inside the Android apps: the animated splash (index.html) takes over from the native one at once.
// Its look starts exactly where the native splash ends, so the native one can go immediately.
(() => {
  try {
    const m = /ScholarsStackApp\/(student|partner)(\/[\d.]+)?/.exec(navigator.userAgent);
    if (!m) return;
    document.documentElement.dataset.appSplash = m[1];
    // From app 1.0.6 the phone's own splash is plain navy, so the logo is built here from nothing.
    // Older apps already show the logo, so the page only carries it on.
    if (m[2]) document.documentElement.dataset.appSplashBuild = '';
    window.__ssSplashAt = Date.now();
    const hideNative = () => {
      const s = window.Capacitor?.Plugins?.SplashScreen;
      if (s?.hide) s.hide({ fadeOutDuration: 0 }).catch(() => {});
    };
    // Once the splash below is on screen (two frames after the page starts showing).
    const go = () => requestAnimationFrame(() => requestAnimationFrame(hideNative));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go, { once: true });
    else go();
    // Never stuck: gone after 12 s whatever happens.
    setTimeout(() => {
      const el = document.getElementById('ss-splash');
      if (el) el.remove();
      delete document.documentElement.dataset.appSplash;
    }, 12000);
  } catch {
    // no splash: the app simply opens
  }
})();
