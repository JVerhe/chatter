// @author Thomas Borry
// 2023-11-18

import { expect, describe, it } from 'vitest';
import { doCompression, doDecompression } from './compression-use.mjs';
import { MakeFrequencyTable } from './compression-functions.mjs';

/*
 * Testen doCompression
 */
describe('doCompression', () => {
  it("creates the right byteStream for input 'aaabbcd'", () => {
    expect(doCompression('aaabbcd')[0]).toEqual(new Uint8Array([224, 152]));
  });
  it("creates the right byteStream for input 'so much words wow many compression'", () => {
    expect(doCompression('so much words wow many compression')[0]).toEqual(
      new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]),
    );
  });
  it("return the right bit stream length for input 'aaabbcd'", () => {
    expect(doCompression('aaabbcd')[1]).toEqual(13);
  });
  it("returns the right bit stream length for input 'so much words wow many compression'", () => {
    expect(doCompression('so much words wow many compression')[1]).toEqual(127);
  });
  it("creates the right frequency table for input 'aaabbcd'", () => {
    const frequencyTable = MakeFrequencyTable('aaabbcd');
    expect(doCompression('aaabbcd')[2]).toEqual(frequencyTable);
  });
  it("creates the right frequency table for input 'so much words wow many compression'", () => {
    const frequencyTable = MakeFrequencyTable('so much words wow many compression');
    expect(doCompression('so much words wow many compression')[2]).toEqual(frequencyTable);
  });
});

/*
 * Testen decompression
 */
describe('doDecompression', () => {
  it("creates the right message when receiving the frequency table and byteStream for input 'aaabbcd'", () => {
    const frequencyTable = MakeFrequencyTable('aaabbcd');
    const byteStream = new Uint8Array([224, 152]); // Gives '1110000010011' as a Uint8Array
    const bitStreamLength = 13;
    expect(doDecompression(byteStream, bitStreamLength, frequencyTable)[0]).toEqual('aaabbcd');
  });
  it("creates the right message when receiving the frequency table and byteStream for input 'so much words wow many compression'", () => {
    const frequencyTable = MakeFrequencyTable('so much words wow many compression');
    const bytestream = new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]); // Gives '0110000011111001001011001100101000001100100000110010100000010000111110001110110110001010100011110111110010100011011101010001101' as a Uint8Array
    const bitStreamLength = 127;
    expect(doDecompression(bytestream, bitStreamLength, frequencyTable)[0]).toEqual(
      'so much words wow many compression',
    );
  });
  it("gives the right compression rate when receiving the frequency table and byteStream for input 'aaabbcd'", () => {
    const message = 'aaabbcd';
    const frequencyTable = MakeFrequencyTable(message);
    const byteStream = new Uint8Array([224, 152]); // Gives '1110000010011' as a Uint8Array
    const bitStreamLength = 13;
    expect(doDecompression(byteStream, bitStreamLength, frequencyTable)[1]).toEqual(byteStream.length / message.length);
  });
  it("gives  the right compression rate when receiving the frequency table and byteStream for input 'so much words wow many compression'", () => {
    const message = 'so much words wow many compression';
    const frequencyTable = MakeFrequencyTable(message);
    const byteStream = new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]); // Gives '0110000011111001001011001100101000001100100000110010100000010000111110001110110110001010100011110111110010100011011101010001101' as a Uint8Array
    const bitStreamLength = 127;
    expect(doDecompression(byteStream, bitStreamLength, frequencyTable)[1]).toEqual(byteStream.length / message.length);
  });
});
