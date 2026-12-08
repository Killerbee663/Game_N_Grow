import { Anton, Cairo, IBM_Plex_Sans } from 'next/font/google';

// Self-hosted at build time. globals.css maps the variables to the display and body faces.
const anton = Anton({ weight: '400', subsets: ['latin'], display: 'swap', variable: '--font-anton' });
const plex = IBM_Plex_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-plex' });
const cairo = Cairo({ subsets: ['arabic', 'latin'], display: 'swap', variable: '--font-cairo' });

/** Class names that declare every font variable, for the `<html>` element. */
export const fontVariables = [anton, plex, cairo].map((font) => font.variable).join(' ');
