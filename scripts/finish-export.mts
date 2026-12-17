import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { parse, serialize, type DefaultTreeAdapterTypes as Html } from 'parse5';
import { ar } from '../src/content/ar.ts';
import { en } from '../src/content/en.ts';
import { staticControls } from '../src/lib/static-controls.ts';

// Pages serves the closest 404.html to the missing URL. Keep both fallbacks
// independent of the client router, even on deeply nested links.
function notFound(locale: 'en' | 'ar') {
  const { title, message, home } = (locale === 'ar' ? ar : en).notFound;
  const text = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return `<!doctype html>
<html lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>404 | ${text(title)} | GameNGrow</title>
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/arcade/not-found.css">
</head>
<body>
  <main>
    <div>
      <h1>${text(title)}</h1>
      <p>${text(message)}</p>
      <a href="${locale === 'ar' ? '/ar/' : '/'}">${text(home)}</a>
    </div>
    <span dir="ltr"><b>404</b></span>
  </main>
</body>
</html>`;
}

const english = notFound('en');
writeFileSync('out/404.html', english);
writeFileSync('out/404/index.html', english);
writeFileSync('out/ar/404.html', notFound('ar'));

const headers: string[] = [];
const hash = (text: string) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

// Home and the text pages use standalone controls and full document links.
// Keep Next's rendered HTML and metadata, but omit hydration on those routes.
for (const file of readdirSync('out', { recursive: true, encoding: 'utf8' })) {
  if (!file.endsWith('.html')) continue;
  const path = join('out', file);
  const url = '/' + file.split(sep).join('/').replace(/index\.html$/, '');
  const controls = staticControls(url);
  const html = readFileSync(path, 'utf8');
  const doc = parse(html);
  const scripts = new Set<string>();
  const styles = new Set<string>();
  const attributes = new Set<string>();
  let hasControls = false;
  function visit(parent: Html.ParentNode) {
    parent.childNodes = parent.childNodes.filter(node => {
      if (!('tagName' in node)) return true;
      const attr = (name: string) => node.attrs.find(a => a.name === name)?.value;
      if (controls && node.tagName === 'link' && attr('as') === 'script' && attr('href')?.startsWith('/_next/')) return false;
      if (node.tagName === 'script') {
        const src = attr('src');
        if (controls && src === controls) hasControls = true;
        if (controls && (src?.startsWith('/_next/') || (!src && attr('id') !== 'locale'))) return false;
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
  if (controls) {
    if (!hasControls || !existsSync(join('out', controls))) throw Error(`Missing ${controls} for ${file}`);
    if (scripts.size !== 1) throw Error(`Missing locale script in ${file}`);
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
