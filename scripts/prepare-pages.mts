import { cp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const baseHref = normalizeBaseHref(process.argv[2] ?? '');
const distDir = resolve(import.meta.dirname, '../dist');
const shellDir = join(distDir, 'shell', 'browser');
const mfe1Dir = join(distDir, 'mfe1', 'browser');
const pagesDir = join(distDir, 'pages');

// Validate the production inputs before replacing the previous Pages output.
await Promise.all([validateRemoteEntryJson(shellDir), validateRemoteEntryJson(mfe1Dir)]);
const shellIndex = await readFile(join(shellDir, 'index.html'), 'utf8');
const rootBaseTag = /<base href="\/"(?: \/)?>/;
if (!rootBaseTag.test(shellIndex)) {
  throw new Error('Expected the standard production shell base href /');
}
const pagesIndex = shellIndex.replace(rootBaseTag, `<base href="${baseHref}">`);

await rm(pagesDir, { recursive: true, force: true });
await cp(shellDir, pagesDir, { recursive: true });
await cp(mfe1Dir, join(pagesDir, 'mfe1'), { recursive: true });

const manifest = { mfe1: `${baseHref}mfe1/remoteEntry.json` };
await writeFile(join(pagesDir, 'index.html'), pagesIndex);
await writeFile(
  join(pagesDir, 'federation.manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
);

// GitHub Pages serves this shell for paths without a matching static file.
await writeFile(join(pagesDir, '404.html'), pagesIndex);

console.log(`Assembled shell + mfe1 in dist/pages with base ${baseHref}`);

function normalizeBaseHref(basePath: string): string {
  if (basePath === '' || basePath === '/') {
    return '/';
  }

  const baseHref = basePath.endsWith('/') ? basePath : `${basePath}/`;
  const segments = baseHref.slice(1, -1).split('/');
  const urlSegment = /^[A-Za-z0-9._~-]+$/;
  if (!baseHref.startsWith('/') || segments.some((segment) => !urlSegment.test(segment))) {
    throw new Error('Expected an empty base path, /, or an absolute URL path such as /nf-tutorial');
  }
  if (segments.some((segment) => segment === '.' || segment === '..')) {
    throw new Error('Base path must not contain dot segments');
  }

  return baseHref;
}

async function validateRemoteEntryJson(buildDir: string): Promise<void> {
  const json = await readFile(join(buildDir, 'remoteEntry.json'), 'utf8');
  JSON.parse(json);
}
