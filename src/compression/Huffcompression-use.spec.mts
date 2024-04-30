// @author Thomas Borry, Kobus Michielsen
// 2023-11-18

import { expect, describe, it } from 'vitest';
import {
  doCompression,
  doCompressionAlt1,
  doCompressionAlt2,
  doCompressionAlt3,
  doDecompression,
  doDecompressionAlt1,
  doDecompressionAlt3,
  doDecompressionAlt2,
  doDecompressionAlt2Break,
} from './Huffcompression-use.mjs';
import { MakeFrequencyTable } from './Huffcompression-functions.mjs';

/*
 * Testen doCompression
 */
describe('doCompression', () => {
  it("creates the right byteStream for input 'so much words wow many compression'", () => {
    expect(doCompression('so much words wow many compression')[0]).toEqual(
      new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]),
    );
  });
  it("creates the right byteStream for input 'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.'", () => {
    expect(
      doCompression(
        'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.',
      )[0],
    ).toEqual(
      new Uint8Array([
        116, 40, 198, 49, 236, 108, 174, 160, 209, 74, 68, 121, 13, 59, 64, 8, 165, 87, 110, 13, 152, 186, 21, 42, 187,
        112, 105, 31, 98, 52, 179, 158, 27, 30, 132, 25, 112, 203, 197, 34, 43, 129, 10, 190, 179, 132, 97, 119, 241,
        185, 95, 143, 101, 153, 16, 132, 16, 41, 26, 84, 27, 238, 213, 100, 9, 38, 116, 241, 9, 93, 136, 210, 184, 96,
        102,
      ]),
    );
  });
  it("returns the right bit stream length for input 'so much words wow many compression'", () => {
    expect(doCompression('so much words wow many compression')[1]).toEqual(127);
  });
  it("returns the right bit stream length for input 'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.'", () => {
    expect(
      doCompression(
        'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.',
      )[1],
    ).toEqual(600);
  });
  it("creates the right frequency table for input 'so much words wow many compression'", () => {
    const frequencyTable = MakeFrequencyTable('so much words wow many compression');
    expect(doCompression('so much words wow many compression')[2]).toEqual(frequencyTable);
  });
  it("creates the right frequency table for input 'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.'", () => {
    const frequencyTable = MakeFrequencyTable(
      'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.',
    );
    expect(
      doCompression(
        'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.',
      )[2],
    ).toEqual(frequencyTable);
  });
  it("creates the right frequency table for input 'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.'", () => {
    const message =
      'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.';
    const byteStream = doCompression(message)[0];
    const frequencyTable = doCompression(message)[2];
    const totalBytes = byteStream.length + 9 * frequencyTable.length + 8;
    expect(doCompression(message)[3]).toEqual(message.length / totalBytes);
  });
});

/*
 * Testen decompression
 */
describe('doDecompression', () => {
  it("creates the right message when receiving the frequency table and byteStream for input 'so much words wow many compression'", () => {
    const frequencyTable = MakeFrequencyTable('so much words wow many compression');
    const byteStream = new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]); // Gives '0110000011111001001011001100101000001100100000110010100000010000111110001110110110001010100011110111110010100011011101010001101' as a Uint8Array
    const bitStreamLength = 127;
    expect(doDecompression(byteStream, bitStreamLength, frequencyTable)[0]).toEqual(
      'so much words wow many compression',
    );
  });
  it("creates the right message when receiving the frequency table and byteStream for input 'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.'", () => {
    const frequencyTable = MakeFrequencyTable(
      'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.',
    );
    const byteStream = new Uint8Array([
      116, 40, 198, 49, 236, 108, 174, 160, 209, 74, 68, 121, 13, 59, 64, 8, 165, 87, 110, 13, 152, 186, 21, 42, 187,
      112, 105, 31, 98, 52, 179, 158, 27, 30, 132, 25, 112, 203, 197, 34, 43, 129, 10, 190, 179, 132, 97, 119, 241, 185,
      95, 143, 101, 153, 16, 132, 16, 41, 26, 84, 27, 238, 213, 100, 9, 38, 116, 241, 9, 93, 136, 210, 184, 96, 102,
    ]);
    const bitStreamLength = 600;
    expect(doDecompression(byteStream, bitStreamLength, frequencyTable)[0]).toEqual(
      'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.',
    );
  });
  it("gives  the right compression rate when receiving the frequency table and byteStream for input 'so much words wow many compression'", () => {
    const message = 'so much words wow many compression';
    const frequencyTable = MakeFrequencyTable(message);
    const byteStream = new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]); // Gives '0110000011111001001011001100101000001100100000110010100000010000111110001110110110001010100011110111110010100011011101010001101' as a Uint8Array
    const bitStreamLength = 127;
    expect(doDecompression(byteStream, bitStreamLength, frequencyTable)[1]).toEqual(
      message.length / (byteStream.length + 9 * frequencyTable.length + 8),
    ); // Ofcourse, this gives a compression rate greater than 1 because of the few words in the message.
  });
  it("gives  the right compression rate when receiving the frequency table and byteStream for input 'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.'", () => {
    const message =
      'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.';
    const frequencyTable = MakeFrequencyTable(message);
    const byteStream = new Uint8Array([
      116, 40, 198, 49, 236, 108, 174, 160, 209, 74, 68, 121, 13, 59, 64, 8, 165, 87, 110, 13, 152, 186, 21, 42, 187,
      112, 105, 31, 98, 52, 179, 158, 27, 30, 132, 25, 112, 203, 197, 34, 43, 129, 10, 190, 179, 132, 97, 119, 241, 185,
      95, 143, 101, 153, 16, 132, 16, 41, 26, 84, 27, 238, 213, 100, 9, 38, 116, 241, 9, 93, 136, 210, 184, 96, 102,
    ]);
    const bitStreamLength = 600;
    expect(doDecompression(byteStream, bitStreamLength, frequencyTable)[1]).toEqual(
      message.length / (byteStream.length + 9 * frequencyTable.length + 8),
    ); // Ofcourse, this gives a compression rate greater than 1 because of the few words in the message.
  });
});

/**
 * Testen alternative versions
 *
 */
describe('testAltVersion', () => {
  it("creates the right byteStream for input 'so much words wow many compression'", () => {
    expect(doCompressionAlt1('so much words wow many compression')[0]).toEqual(
      new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]),
    );
    expect(doCompressionAlt2('so much words wow many compression')[0]).toEqual(
      new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]),
    );
    expect(doCompressionAlt3('so much words wow many compression')[0]).toEqual(
      new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]),
    );
  });

  it('creates the right byteStream for input empty', () => {
    //need to investigate further //Investigation has concluded
    expect(doCompression('')[0]).toEqual(new Uint8Array([]));
    expect(doCompressionAlt1('')[0]).toEqual(new Uint8Array([]));
    expect(doCompressionAlt2('')[0]).toEqual(new Uint8Array([]));
    expect(doCompressionAlt3('')[0]).toEqual(new Uint8Array([]));
  });

  it("can decompress 'so much words wow many compression'", () => {
    const compressed = doCompression('so much words wow many compression');
    expect(doDecompression(compressed[0], compressed[1], compressed[2])[0]).toEqual(
      'so much words wow many compression',
    );
    expect(doDecompressionAlt1(compressed[0], compressed[1], compressed[2])).toEqual(
      'so much words wow many compression',
    );
    expect(doDecompressionAlt2(compressed[0], compressed[1], compressed[2])).toEqual(
      'so much words wow many compression',
    );
    expect(doDecompressionAlt2Break(compressed[0], compressed[1], compressed[2])).toEqual(
      'so much words wow many compression',
    );
    expect(doDecompressionAlt3(compressed[0], compressed[1], compressed[2])[0]).toEqual(
      'so much words wow many compression',
    );
  });

  it("can decompress 'a'", () => {
    const compressed = doCompression('a');
    expect(doDecompression(compressed[0], compressed[1], compressed[2])[0]).toEqual('a');
    expect(doDecompressionAlt1(compressed[0], compressed[1], compressed[2])).toEqual('a');
    expect(doDecompressionAlt2(compressed[0], compressed[1], compressed[2])).toEqual('a');
    expect(doDecompressionAlt2Break(compressed[0], compressed[1], compressed[2])).toEqual('a');
    expect(doDecompressionAlt3(compressed[0], compressed[1], compressed[2])[0]).toEqual('a');
  });

  it('can decompress empty', () => {
    const compressed = doCompression('');
    expect(doDecompression(compressed[0], compressed[1], compressed[2])[0]).toEqual('');
    expect(doDecompressionAlt1(compressed[0], compressed[1], compressed[2])).toEqual('');
    expect(doDecompressionAlt2(compressed[0], compressed[1], compressed[2])).toEqual('');
    expect(doDecompressionAlt2Break(compressed[0], compressed[1], compressed[2])).toEqual('');
    expect(doDecompressionAlt3(compressed[0], compressed[1], compressed[2])[0]).toEqual('');
  });
});
