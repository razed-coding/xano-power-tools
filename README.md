# Xano Power Tools

A **Manifest V3** Chrome extension that adds developer productivity overlays to the [Xano](https://xano.com) dashboard. It only modifies the UI layer — no backend data or API requests are touched.

## Features

| Module | Status | Description |
|--------|--------|-------------|
| **Live Branch Warning** | Shipped | Modal alert when you are editing the **live/production branch** — reminds you to work on a dev branch and merge when ready |
| Trigger Organizer | Planned | Groups database triggers by `[GROUP] Name` naming convention |
| Recent & Pinned | Planned | Browser-local favorites and recent items |
| Dependency Map | Planned | Workspace-wide "where is this used?" panel |

### Live Branch Warning

- Detects the live branch via Xano's footer branch toggle (`data-pw="status-footer-live-indicator"`)
- Works regardless of branch name (`production`, `v1`, etc.)
- Ignores the **Data source** selector (so `live` data on a `development` branch won't trigger a false alarm)
- Dismissible per session, with optional "Don't show again today"

## Quick install (for colleagues)

1. **Clone this repo**
   ```bash
   git clone https://github.com/angelobendrot/xano-power-tools.git
   cd xano-power-tools
   ```

2. **Build**
   ```bash
   npm install
   npm run build
   ```

3. **Load in Chrome**
   - Open `chrome://extensions`
   - Enable **Developer mode**
   - Click **Load unpacked**
   - Select the **`dist`** folder

4. **Open your Xano workspace** — hosted (`*.xano.com`) or a custom domain with `/workspace/` in the URL.

## Development

```bash
npm run watch   # rebuilds dist/ on file changes — reload extension in Chrome after each build
```

### Project structure

```
├── manifest.json       # MV3 manifest (source)
├── content.js          # Entry point
├── scripts/build.mjs   # esbuild → dist/
├── dist/               # Load THIS in Chrome (generated — run npm run build)
├── styles/xpt.css
├── core/               # Module registry, observers, utilities
└── modules/            # Feature modules
    └── branchGuard.js  # Live Branch Warning
```

### Adding a feature module

1. Create `modules/yourFeature.js`:

```js
/** @type {import('../core/types.js').FeatureModule} */
const yourFeature = {
  id: 'yourFeature',
  name: 'Your Feature',
  init(context) { /* ... */ },
  destroy() { /* ... */ },
};

export default yourFeature;
```

2. Register it in `content.js` → `MODULES` array.
3. Add styles to `styles/xpt.css` using the `xpt-` prefix.
4. Run `npm run build`.

## Safety

- **UI only** — no `fetch` / API calls
- **No data mutation** — DOM overlays only
- **Graceful degradation** — each module is wrapped in try/catch
- **Scoped CSS** — all classes use the `xpt-` prefix

## Troubleshooting

Open DevTools → Console and look for `[XPT]` logs.

**Live Branch Warning not appearing?**

- Confirm you are on the **live branch** (footer branch toggle shows the live indicator)
- Clear today's dismissal: `sessionStorage.removeItem('xpt-branch-guard-dismissed')` in the console
- Reload the extension after `npm run build`

## License

MIT — see [LICENSE](LICENSE).
