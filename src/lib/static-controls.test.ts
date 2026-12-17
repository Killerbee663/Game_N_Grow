import { expect, it } from 'vitest';
import { localizePath } from './locale';
import { englishPaths } from './routes';
import { staticControls } from './static-controls';

it('strips hydration only on Home and the five text pages in each language', () => {
  for (const locale of ['en', 'ar'] as const) {
    const controls = (path: string) => staticControls(localizePath(path, locale));
    expect(controls('/')).toBe('/arcade.js');
    expect(englishPaths.filter(controls).sort()).toEqual([
      '/', '/about/', '/contact/', '/faq/', '/privacy/', '/terms/',
    ]);
    expect(controls('/book/pay/')).toBeUndefined();
  }
});
