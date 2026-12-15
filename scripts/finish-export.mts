import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { parse, serialize, type DefaultTreeAdapterTypes as Html } from 'parse5';

const headers: string[] = [];
const hash = (text: string) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

// Home has its own controls and uses full document links. Keep Next's rendered
// HTML and metadata, but omit hydration and its duplicate copy of the scene.
for (const file of readdirSync('out', { recursive: true, encoding: 'utf8' })) {
  if (!file.endsWith('.html')) continue;
  const path = join('out', file);
  const url = '/' + file.split(sep).join('/').replace(/index\.html$/, '');
  const home = url === '/' || url === '/ar/';
  const html = readFileSync(path, 'utf8');
  const doc = parse(html);
  const scripts = new Set<string>();
  const styles = new Set<string>();
  const attributes = new Set<string>();
  let controls = false;
  function visit(parent: Html.ParentNode) {
    parent.childNodes = parent.childNodes.filter(node => {
      if (!('tagName' in node)) return true;
      const attr = (name: string) => node.attrs.find(a => a.name === name)?.value;
      if (home && node.tagName === 'link' && attr('as') === 'script' && attr('href')?.startsWith('/_next/')) return false;
      if (node.tagName === 'script') {
        const src = attr('src');
        if (src === '/arcade.js') controls = true;
        if (home && (src?.startsWith('/_next/') || (!src && attr('id') !== 'locale'))) return false;
        if (!src) scripts.add(hash(serialize(node)));
      }
      if (node.tagName === 'style') styles.add(hash(serialize(node)));
      const style = attr('style');
      if (style) attributes.add(hash(style));
      visit(node);
      return true;
    });
  }
  visit(doc);
  if (home) {
    if (!controls || scripts.size !== 1) throw Error(`Missing Home controls or locale script in ${file}`);
    writeFileSync(path, serialize(doc));
  }

  // Each route has different hydration data. Authorize only the exact bytes in this export.
  const policy = ["default-src 'none'", `script-src 'self' ${[...scripts].join(' ')}`,
    `style-src 'self' ${[...styles].join(' ')}`.trim(),
    ...(attributes.size ? [`style-src-attr 'unsafe-hashes' ${[...attributes].join(' ')}`] : []),
    "font-src 'self'", "img-src 'self'", "connect-src 'self'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'",
  ].join('; ');
  if (policy.length > 1950) throw Error(`Content security policy too long for ${file}`);
  headers.push(`${url}\n  Content-Security-Policy: ${policy}\n`);
}
writeFileSync('out/_headers', headers.join('\n'));
