import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { routes } from '../src/routes.js';

const root = new URL('../dist/', import.meta.url);
const homepage = new URL('index.html', root);
const shell = await readFile(homepage, 'utf8');
const base = process.env.UBEBA_BASE || '/';
const heroPreload = `<link rel="preload" as="image" href="${base}assets/home.webp" fetchpriority="high">`;
await writeFile(homepage, shell.replace('</head>', `  ${heroPreload}\n  </head>`));
for (const [path, title] of Object.entries(routes)) {
  if (path === '/') continue;
  const folder = new URL(path.slice(1) + '/', root);
  await mkdir(folder, { recursive: true });
  const safeTitle = title.replaceAll('&', '&amp;');
  await writeFile(
    new URL('index.html', folder),
    shell.replace(
      /<title>[^<]+<\/title>/,
      '<title>' + safeTitle + ' · Ubeba</title>',
    ),
  );
}
await writeFile(new URL('404.html', root), shell);
