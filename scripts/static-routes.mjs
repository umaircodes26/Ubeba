import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { routes } from '../src/routes.js';

const root = new URL('../dist/', import.meta.url);
const shell = await readFile(new URL('index.html', root), 'utf8');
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
