import { build } from 'esbuild';

/** Bundle standalone controls independently of the client router. */
export async function bundleControls(entry: string) {
  const { outputFiles } = await build({
    entryPoints: [entry],
    bundle: true,
    minify: process.env.NODE_ENV === 'production',
    define: {
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV),
      'process.env.NEXT_PUBLIC_CAL_EVENTS': JSON.stringify(process.env.NEXT_PUBLIC_CAL_EVENTS) ?? 'undefined',
    },
    write: false,
  });
  return new Response(outputFiles[0].text, { headers: { 'Content-Type': 'text/javascript' } });
}
