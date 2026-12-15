import { build } from 'esbuild';

export const dynamic = 'force-static';

/** Bundle the Home controls independently of the client router. */
export async function GET() {
  const { outputFiles } = await build({
    entryPoints: ['src/components/arcade/home.ts'],
    bundle: true,
    minify: process.env.NODE_ENV === 'production',
    define: { 'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV) },
    write: false,
  });
  return new Response(outputFiles[0].text, { headers: { 'Content-Type': 'text/javascript' } });
}
