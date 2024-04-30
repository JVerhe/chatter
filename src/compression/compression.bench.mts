// @author Kobus Michielsen
// @date 2023-09-25

import { describe, bench } from 'vitest';
import {
  doCompression as HuffCompression,
  doDecompression as HuffDecompression,
  doCompressionAlt1 as HuffAlt1Compression,
  doCompressionAlt2 as HuffAlt2Compression,
  doCompressionAlt3 as HuffAlt3Compression,
  doDecompressionAlt1 as HuffAlt1Decompression,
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

const enableCompressionRate = false;

describe.each([
  //{ text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
  //{ text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
  { text: await fileToString('assets/txtfiles/BENCHMARKsample.txt') },
  //{ text: await fileToString('assets/txtfiles/bible.txt') },
])('compression', ({ text }) => {
  bench('Huffman', () => {
    HuffCompression(text);
  });
  bench('Huffman Alt1', () => {
    HuffAlt1Compression(text);
  });
  bench('Huffman Alt2', () => {
    HuffAlt2Compression(text);
  });
  bench('Huffman Alt3', () => {
    HuffAlt3Compression(text);
  });
  bench('LZW', () => {
    LZWCompression(text, prepareBigDictionary());
  });
  bench('LZW Alt1', () => {
    LZWAlt1Compression(text, prepareBigDictionary());
  });
  bench('LZW Alt2', () => {
    LZWAlt2Compression(text, prepareBigDictionary());
  });
  bench('LZW AltTotal', () => {
    LZWAltTCompression(text, prepareBigDictionary());
  });

  //console.log(text.length);
  //console.log(HuffCompression(text)[0].length * 8);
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
