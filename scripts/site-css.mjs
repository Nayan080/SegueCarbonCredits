import { readFile } from 'node:fs/promises';

const sources = ['fonts.css','styles.css','homepage.css','admin.css','experience.css','audit.css','i18n.css','opportunities.css','market-tools.css','growth.css','navigation.css','page-layouts.css'];

export async function readSiteCss() {
  const styles = await Promise.all(sources.map(name =>
    readFile(new URL(`../src/${name}`,import.meta.url),'utf8')));
  return styles.join('\n');
}
