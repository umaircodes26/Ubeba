import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { routeAliases, routes } from '../src/routes.js';
import { readdir } from 'node:fs/promises';

const root = new URL('../dist/', import.meta.url);
const homepage = new URL('index.html', root);
const shell = await readFile(homepage, 'utf8');
const base = process.env.UBEBA_BASE || '/';
const heroFonts = (await readdir(new URL('assets/', root)))
  .filter((name) => /^(fredoka|outfit|plus-jakarta-sans)-latin-wght-normal-.*\.woff2$/.test(name))
  .map((name) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}assets/${name}">`);
const fallbackPreload = `<link rel="preload" as="image" href="${base}assets/home.webp" fetchpriority="high" media="(max-width: 760px), (prefers-reduced-motion: reduce)">`;
const homePreloads = [...heroFonts, fallbackPreload].map((tag) => `    ${tag}\n`).join('');
const homeShell = shell.replace('  </head>', `${homePreloads}  </head>`);
await writeFile(homepage, homeShell);
const staticPaths = [...Object.keys(routes), ...Object.keys(routeAliases)];
for (const path of staticPaths) {
  if (path === '/') continue;
  const canonical = routeAliases[path] || path;
  const folder = new URL(path.slice(1) + '/', root);
  await mkdir(folder, { recursive: true });
  const safeTitle = routes[canonical].replaceAll('&', '&amp;');
  await writeFile(
    new URL('index.html', folder),
    (canonical === '/' ? homeShell : shell).replace(
      /<title>[^<]+<\/title>/,
      '<title>' + safeTitle + ' · Ubeba</title>',
    ),
  );
}
await writeFile(new URL('404.html', root), shell);
