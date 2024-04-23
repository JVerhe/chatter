// @author Kobus Michielsen
// @date 2024-04-19

import { describe, bench } from 'vitest';
import { fileToString } from './read-file.mjs';

describe.each([
  { textlink: 'assets/txtfiles/BENCHMARKaaa.txt' },
  { textlink: 'assets/txtfiles/BENCHMARKlogo.txt' },
  { textlink: 'assets/txtfiles/BENCHMARKsample.txt' },
  { textlink: 'assets/txtfiles/bible.txt' },
])('loading files', ({ textlink }) => {
  bench('fileToString', async () => {
    await fileToString(textlink);
  });
});
