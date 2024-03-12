// @author Kobus Michielsen
// @date 2023-09-25

import { describe, bench } from 'vitest';
import { doCompression as HuffCompression } from './Huffcompression-use.mjs';
import {
  doCompression as LZWCompression,
  doAlt1Compression as LZWAlt1Compression,
  doAlt2Compression as LZWAlt2Compression,
  doAltTotalCompression as LZWAltTCompression,
} from './L-Z-Wcompression-use.mjs';
import { fileToString } from '../file-tools/read-file.mjs';
import { prepareDictionary } from './L-Z-Wcompression-functions.mjs';

describe.each([
  { text: 'AAAAAAAABBBBBBBB' },
  { text: 'SJDHJASHDJHAJSDHHWGJHHJAGSFHGJASDHGASHJDHJKBHJHJKDBHAGJDHJAWBDJ' },
  { text: await fileToString('/home/kobus/chatter/team-08/assets/txtfiles/smallSample.txt') },
  //{ text: await fileToString('/home/kobus/chatter/team-08/assets/txtfiles/bible.txt') }, // not usable yet, since dictionarys not made
])('compression', ({ text }) => {
  bench('Huffman', () => {
    HuffCompression(text);
  });
  bench('LZW', () => {
    LZWCompression(text, prepareDictionary());
  });
  bench('LZW Alt1', () => {
    LZWAlt1Compression(text, prepareDictionary());
  });
  bench('LZW Alt2', () => {
    LZWAlt2Compression(text, prepareDictionary());
  });
  bench('LZW AltTotal', () => {
    LZWAltTCompression(text, prepareDictionary());
  });

  console.log('original message length', new TextEncoder().encode(LZWCompression(text, prepareDictionary())).length);
  console.log('LZW end length', new TextEncoder().encode(LZWCompression(text, prepareDictionary())).length);
  console.log('LZW Alt1 end length', new TextEncoder().encode(LZWAlt1Compression(text, prepareDictionary())).length);
  console.log('LZW Alt2 end length', new TextEncoder().encode(LZWAlt2Compression(text, prepareDictionary())).length);
  console.log('LZW AltT end length', new TextEncoder().encode(LZWAltTCompression(text, prepareDictionary())).length);

  const compression = HuffCompression(text);
  console.log('Huff end length', compression[0].length + 9 * compression[2].length + 8);
});
