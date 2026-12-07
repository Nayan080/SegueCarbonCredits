import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

export async function buildStoryMotion(output = 'dist') {
  await build({
    entryPoints: [resolve('src/story-motion.tsx')],
    outfile: resolve(output, 'src/story-motion.js'),
    bundle: true,
    format: 'esm',
    jsx: 'automatic',
    minify: true,
    target: 'es2022',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await buildStoryMotion();
}
