import fs from 'node:fs';
import path from 'node:path';

import type { OpenApiDescription } from '../openapi.types.mjs';

const NOTES_API__SOURCE = fs.readFileSync(
  path.join(import.meta.dirname, 'notes-api.json'),
  'utf8',
);

/** A small API with one of everything the pages show. A new one each time: a test may change it */
const createNotesApi = (): OpenApiDescription => JSON.parse(NOTES_API__SOURCE);

export { NOTES_API__SOURCE, createNotesApi };
