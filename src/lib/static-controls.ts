import { localizePath } from './locale.ts';
import type { PageKey } from './routes';

const textPages: readonly PageKey[] = ['about', 'faq', 'contact', 'privacy', 'terms'];

/** Only these routes have standalone controls in place of React hydration. */
export function staticControls(pathname: string) {
  const path = localizePath(pathname, 'en');
  if (path === '/') return '/arcade.js';
  if (textPages.some(page => path === `/${page}/`)) return '/text.js';
}
