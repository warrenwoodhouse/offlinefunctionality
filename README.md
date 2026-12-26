# Offline Functionality

Reusable offline functionality files by Warren Woodhouse for static websites, games, generators, maps, blogs, GitHub Pages projects.

## Files

- `serviceworker.js` — main service worker
- `sw.js` — identical fallback copy for projects expecting short filename
- `register-offline.js` — registration, update event, cache clearing helper
- `offline.html` — offline fallback page
- `manifest.json` — installable web app manifest template
- `offline-status.js` — optional online/offline status pill
- `install-prompt.js` — optional install button helper
- `index.html` — demo plus instructions page

## Quick start

Copy files beside your `index.html`.

Add to page head:

```html
<link rel="manifest" href="manifest.json">
<script src="register-offline.js" defer></script>
```

Edit `CONFIG` inside `serviceworker.js`:

```js
const CONFIG = {
  appName: 'my-project',
  version: 'v1',
  offlinePage: 'offline.html',
  precache: ['./', 'index.html', 'offline.html', 'manifest.json', 'style.css', 'app.js', 'logo.png']
};
```

Bump `version` whenever cached files change.

## GitHub Pages notes

Service workers require HTTPS or localhost. GitHub Pages provides HTTPS.

Place service worker at highest folder it should control. A worker inside `games/chess/` controls that folder. A worker at repository root controls wider scope where hosting allows.

## Update prompt

Listen for update event:

```js
window.addEventListener('offline-update-available', () => {
  if (confirm('Update available. Reload now?')) OfflineFunctionality.applyUpdate();
});
```

## Licence

Use in personal plus commercial projects. Credit appreciated: Offline Functionality by Warren Woodhouse.

©2026 Warren Woodhouse
