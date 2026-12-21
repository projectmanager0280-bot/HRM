import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { publicPaths, render } from '../dist-ssr/entry-server.js';

const template = await readFile('dist/index.html', 'utf8');
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
for (const url of [...publicPaths, '/login/']) {
  const page = render(url);
  const file = join('dist', url.replace(/^\//,''), 'index.html');
  const html = template
    .replace('<body>', () => '<body class="' + page.bodyClass + '">')
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + esc(page.title) + '</title>')
    .replace(/(<meta name="description" content=")[^"]+/, (_, start) => start + esc(page.description))
    .replace('<div id="root"></div>', () => '<div id="root">' + page.markup + '</div>');
  await mkdir(dirname(file), { recursive:true });
  await writeFile(file, html);
}
await copyFile('dist/404/index.html','dist/404.html');
console.log('Prerendered ' + publicPaths.length + ' public React pages and one Login handoff.');
