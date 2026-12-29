# Live-site extraction — SHARP-TRADER

Extracted from the site the WebAPK manifest points to: **https://yohooooyea.vercel.app/**
(the start URL embedded in `../webapk-analysis/WebAPK_raw_extracted.zip` → `AndroidManifest.xml`).

Fetched 2026-12-27. All files are the exact bytes served by that host.

## Contents

| File | Size | Notes |
| --- | --- | --- |
| `index.html` | 1.1 KB | `<title>Deriv Platform</title>`, loads `assets/index-B0LewqUI.js` + `assets/index-CDXq7RXT.css` |
| `manifest.json` | 493 B | PWA manifest ("Deriv" / "Deriv Trading Platform") |
| `sw.js` | 299 B | pass-through service worker |
| `favicon.ico`, `logo192.jpeg`, `logo512.jpeg` | — | PWA icons |
| `assets/index-B0LewqUI.js` | 1,593,145 B | full app bundle (React 18 + supabase-js + Blockly + app code) |
| `assets/index-CDXq7RXT.css` | 75,143 B | app styles |
| `assets/*` (50 files) | 4.0 MB total | images / webp / svg / webm referenced by the bundle |

No source map is published (`index-B0LewqUI.js.map` → 404), so the bundle cannot be
de-assembled into original modules. `../src/bundle.js` is byte-identical to
`assets/index-B0LewqUI.js` (SHA-256 `9f57c848…7df47`), and `../src/bundle.pretty.js` is the
Prettier-formatted version of the same file for reading.
