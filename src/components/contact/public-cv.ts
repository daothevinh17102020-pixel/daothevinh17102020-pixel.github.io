// Keep these server-only imports compatible with the portfolio's TypeScript setup.
const fsModule: string = 'node:fs';
const processModule: string = 'node:process';
const [{ existsSync }, { cwd }]: [
  { existsSync(path: string): boolean },
  { cwd(): string },
] = await Promise.all([
  import(/* @vite-ignore */ fsModule),
  import(/* @vite-ignore */ processModule),
]);

const pdf = '/cv/Dao-The-Vinh-Business-Analyst-CV.pdf';

export function getPublicCvHref() {
  // Resolve from the Astro project root in dev and in the prerendered build.
  return existsSync(`${cwd()}/public${pdf}`) ? pdf : undefined;
}
