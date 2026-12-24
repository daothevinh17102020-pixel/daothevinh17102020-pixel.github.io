import { validateEditorialPack } from '../models/validate.ts';

// Build-only input. Never import this module from browser scripts.
// The static site has no dependency on the Node type package.
const fsModule: string = 'node:fs';
const { existsSync, readFileSync }: {
  existsSync(path: string): boolean;
  readFileSync(path: string, encoding: 'utf8'): string;
} = await import(fsModule);
function readPack(): unknown {
  const source = readFileSync('docs/editorial-pack.json', 'utf8');
  try {
    return JSON.parse(source);
  } catch {
    throw new Error('editorial-pack.json: invalid JSON');
  }
}
const pack = readPack();
validateEditorialPack(pack);

export const { person, experience, projects, locales } = pack;
const pdf = '/cv/Dao-The-Vinh-Business-Analyst-CV.pdf';
export const cvHref = existsSync('public' + pdf) ? pdf : undefined;
