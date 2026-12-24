import { cp, copyFile, writeFile } from 'node:fs/promises';
import { build } from 'vite';

process.env.VITE_CATALOG_PREVIEW = 'true';
await build();
await cp(new URL('./catalog-demo/', import.meta.url), new URL('./dist/', import.meta.url), { recursive: true });
await copyFile(new URL('./dist/index.html', import.meta.url), new URL('./dist/404.html', import.meta.url));
await writeFile(new URL('./dist/_redirects', import.meta.url), '/* /index.html 200\n');
