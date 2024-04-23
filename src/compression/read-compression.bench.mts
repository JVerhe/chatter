// @author Kobus Michielsen
// @date 2024-04-19

import { describe, bench } from 'vitest';
import { fileToArray as fileToArray } from './read-file-compress.mjs';
import { doCompressionFromLink } from './L-Z-Wcompression-use.mjs';

describe.each([
  { textlink: 'assets/txtfiles/BENCHMARKaaa.txt' },
  { textlink: 'assets/txtfiles/BENCHMARKlogo.txt' },
  { textlink: 'assets/txtfiles/BENCHMARKsample.txt' },
  { textlink: 'assets/txtfiles/bible.txt' },
])('loading files', ({ textlink }) => {
  bench('Compressfromlink', async () => {
    await doCompressionFromLink(textlink);
  });
});
