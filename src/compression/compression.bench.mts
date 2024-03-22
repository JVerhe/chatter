// @author Kobus Michielsen
// @date 2023-09-25

import { describe, bench } from 'vitest';
import {
  doCompression as HuffCompression,
  doDecompression as HuffDecompression,
  doCompressionAlt1 as HuffAlt1Compression,
  doCompressionAlt2 as HuffAlt2Compression,
  doDecompressionAlt1 as HuffAlt1Decompression,
} from './Huffcompression-use.mjs';
import {
  doCompression as LZWCompression,
  doDeCompression as LZWDecompression,
  doAlt1Compression as LZWAlt1Compression,
  doAlt1DeCompression as LZWAlt1Decompression,
  doAltTotalDeCompression as LZWAltTDecompression,
  doAlt2Compression as LZWAlt2Compression,
  doAltTotalCompression as LZWAltTCompression,
} from './L-Z-Wcompression-use.mjs';
import { fileToString } from '../file-tools/read-file.mjs';
import {
  prepareSmallDictionary,
  prepareSmallInverseDictionary,
  prepareBigDictionary,
  prepareBigInverseDictionary,
} from './L-Z-Wcompression-functions.mjs';
import { decode, encode } from 'cborg';

const enableCompressionRate = false;

describe.each([
  { text: 'aaaaaaa' },
  { text: 'SJDHJASHDJHAJSDHHWGJHHJAGSFHGJASDHGASHJDHJKBHJHJKDBHAGJDHJAWBDJ' },
  { text: await fileToString('/home/kobus/chatter/team-08/assets/txtfiles/smallConvo.txt') },
  { text: await fileToString('/home/kobus/chatter/team-08/assets/txtfiles/smallSample.txt') },
])('compression', ({ text }) => {
  bench('Huffman', () => {
    const compressed = HuffCompression(text);
    HuffDecompression(compressed[0], compressed[1], compressed[2]);
  });
  bench('Huffman Alt1', () => {
    const compressed = HuffAlt1Compression(text);
    HuffAlt1Decompression(compressed[0], compressed[1], compressed[2]);
  });
  bench('Huffman Alt2', () => {
    const compressed = HuffAlt2Compression(text);
    HuffAlt1Decompression(compressed[0], compressed[1], compressed[2]);
  });
  bench('LZW', () => {
    const compressed = LZWCompression(text, prepareBigDictionary());
    LZWDecompression(compressed, prepareBigInverseDictionary());
  });
  bench('LZW Alt1', () => {
    const compressed = LZWAlt1Compression(text, prepareBigDictionary());
    LZWAlt1Decompression(compressed, prepareBigInverseDictionary());
  });
  bench('LZW Alt2', () => {
    const compressed = LZWAlt2Compression(text, prepareBigDictionary());
    LZWDecompression(compressed, prepareBigInverseDictionary());
  });
  bench('LZW AltTotal', () => {
    const compressed = LZWAltTCompression(text, prepareBigDictionary());
    LZWAltTDecompression(compressed, prepareBigInverseDictionary());
  });

  if (enableCompressionRate) {
    console.log('=================================================================');
    console.log('original message length', Buffer.byteLength(encode(text)));
    console.log('original message length', Buffer.byteLength(encode(text)));
    console.log('LZW Default end length', Buffer.byteLength(encode(LZWCompression(text, prepareBigDictionary()))));
    console.log('LZW Alt1 end length', Buffer.byteLength(encode(LZWAlt1Compression(text, prepareBigDictionary()))));
    console.log('LZW Alt2 end length', Buffer.byteLength(encode(LZWAlt2Compression(text, prepareBigDictionary()))));
    console.log('LZW AltT end length', Buffer.byteLength(encode(LZWAltTCompression(text, prepareBigDictionary()))));

    console.log('Huffman text length', Buffer.byteLength(encode(HuffCompression(text)[0])));
    console.log('Huffman bitstreamlength length', Buffer.byteLength(encode(HuffCompression(text)[1])));
    console.log('Huffman table length', Buffer.byteLength(encode(HuffCompression(text)[2])));
    console.log('Huffman compressionrate length', Buffer.byteLength(encode(HuffCompression(text)[3])));
    console.log(
      'Huffman misc. length',
      Buffer.byteLength(encode(HuffCompression(text))) -
        (Buffer.byteLength(encode(HuffCompression(text)[0])) +
          Buffer.byteLength(encode(HuffCompression(text)[1])) +
          Buffer.byteLength(encode(HuffCompression(text)[2])) +
          Buffer.byteLength(encode(HuffCompression(text)[3]))),
    );
    console.log('HuffmanCompression end length', Buffer.byteLength(encode(HuffCompression(text))));
    console.log('=================================================================');
  }
});
