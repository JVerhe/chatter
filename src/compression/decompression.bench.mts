// @author Kobus Michielsen
// @date 2023-09-25

import { describe, bench } from 'vitest';
import {
  doCompression as HuffCompression,
  doDecompression as HuffDecompression,
  doCompressionAlt1 as HuffAlt1Compression,
  doCompressionAlt2 as HuffAlt2Compression,
  doDecompressionAlt1 as HuffAlt1Decompression,
  doDecompressionAlt2 as HuffAlt2Decompression,
  doDecompressionAlt2Break as HuffAlt2BreakDecompression,
  doDecompressionAlt3 as HuffAlt3Decompression,
} from './Huffcompression-use.mjs';
import {
  doCompression as LZWCompression,
  doDeCompression as LZWDecompression,
  doAlt1Compression as LZWAlt1Compression,
  doAlt1DeCompression as LZWAlt1Decompression,
  doAltTotalDecompression as LZWAltTDecompression,
  doAlt2Compression as LZWAlt2Compression,
  doAltTotalCompression as LZWAltTCompression,
} from './L-Z-Wcompression-use.mjs';
import { fileToString } from '../file-tools/read-file.mjs';
import {
  prepareSmallSafeDictionary,
  prepareSmallSafeInverseDictionary,
  prepareBigDictionary,
  prepareBigInverseDictionary,
} from './L-Z-Wcompression-functions.mjs';
import { decode, encode } from 'cborg';

describe.each([
  { text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
  { text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
  { text: await fileToString('assets/txtfiles/BENCHMARKsample.txt') },
])('compression', ({ text }) => {
  const compressedHuff = HuffCompression(text);
  bench('Huffman', () => {
    HuffDecompression(compressedHuff[0], compressedHuff[1], compressedHuff[2]);
  });
  bench('Huffman Alt1', () => {
    HuffAlt1Decompression(compressedHuff[0], compressedHuff[1], compressedHuff[2]);
  });
  bench('Huffman Alt2', () => {
    HuffAlt2Decompression(compressedHuff[0], compressedHuff[1], compressedHuff[2]);
  });
  bench('Huffman Alt2Break', () => {
    HuffAlt2BreakDecompression(compressedHuff[0], compressedHuff[1], compressedHuff[2]);
  });
  bench('Huffman Alt3', () => {
    HuffAlt3Decompression(compressedHuff[0], compressedHuff[1], compressedHuff[2]);
  });
  const compressedLZW = LZWCompression(text, prepareBigDictionary());
  const compressedLZWAlt = LZWAlt1Compression(text, prepareBigDictionary());
  bench('LZW', () => {
    LZWDecompression(compressedLZW, prepareBigInverseDictionary());
  });
  bench('LZW Alt1', () => {
    LZWAlt1Decompression(compressedLZWAlt, prepareBigInverseDictionary());
  });
  bench('LZW AltTotal', () => {
    LZWAltTDecompression(compressedLZWAlt, prepareBigInverseDictionary());
  });
});
