import type { GritVttSource } from '../models/schema.ts';

// Build-only source. Publish only the localized transcript, as plain text.
const fsModule: string = 'node:fs';
const { readFileSync }: {
  readFileSync(path: string, encoding: 'utf8'): string;
} = await import(fsModule);

const source: GritVttSource = JSON.parse(readFileSync('docs/grit-vtt-source.json', 'utf8'));
export const transcript: GritVttSource['transcript'] = source.transcript;
