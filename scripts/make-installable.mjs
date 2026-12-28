// Runs after `expo export`. Adds the two files that make the web app installable and work offline.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { generateSW } from 'workbox-build';

const dist = path.resolve(import.meta.dirname, '../dist');
const { expo } = JSON.parse(await readFile(path.resolve(import.meta.dirname, '../app.json'), 'utf8'));

const icon = (size, purpose) => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose });
const manifest = {
  id: '/',
  name: expo.name,
  short_name: expo.name,
  description: expo.description,
  lang: 'en',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  orientation: expo.orientation,
  background_color: expo.backgroundColor,
  theme_color: expo.backgroundColor,
  // The same picture fits both: the stone sits inside the part Android may crop to.
  icons: [icon(192, 'any'), icon(512, 'any'), icon(512, 'maskable')],
};
await writeFile(path.join(dist, 'manifest.json'), JSON.stringify(manifest, null, 2));

/** Makes phones refuse a file that isn't exactly the one built, as the host can serve old ones just after publishing. */
async function addFingerprints(entries) {
  const checked = await Promise.all(
    entries.map(async (entry) => {
      const file = await readFile(path.join(dist, entry.url));
      return { ...entry, integrity: `sha384-${createHash('sha384').update(file).digest('base64')}` };
    }),
  );
  return { manifest: checked, warnings: [] };
}

const { count, size, warnings } = await generateSW({
  globDirectory: dist,
  globPatterns: ['**/*.{html,js,css,wasm,ttf,png,ico,json}'],
  // Workbox skips node_modules unless told otherwise, and the fonts and database code are in there.
  // Keep this list short. The host refuses visitors who ask for too many files at once.
  globIgnores: [
    'sw.js',
    'metadata.json',
    // Second copies and templates of pages, and Expo Router pictures that no screen shows.
    '(tabs)/**',
    '**/[[]id[]].html',
    '_sitemap.html',
    '+not-found.html',
    'assets/node_modules/expo-router/**',
  ],
  // These have their fingerprint in the name, so a copy the page has already downloaded is safe to use.
  dontCacheBustURLsMatching: /[.-][0-9a-f]{32}\./,
  maximumFileSizeToCacheInBytes: 5_000_000,
  manifestTransforms: [addFingerprints],
  // Pages such as /write/habit?for=amethyst are the same file whatever follows the question mark.
  ignoreURLParametersMatching: [/./],
  cleanupOutdatedCaches: true,
  // A new version waits until the app is fully closed, so it can't swap mid-sentence and lose unsaved words.
  skipWaiting: false,
  clientsClaim: false,
  inlineWorkboxRuntime: true,
  sourcemap: false,
  swDest: path.join(dist, 'sw.js'),
});
if (warnings.length > 0) throw new Error(warnings.join('\n'));

console.log(`Ready to install: ${count} files, ${(size / 1_000_000).toFixed(1)} MB kept for offline use.`);
