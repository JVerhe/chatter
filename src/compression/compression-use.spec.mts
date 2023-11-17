// @author Thomas Borry, Florian De Smedt
// 2023-11-17

import { expect, describe, it } from 'vitest';
import { doCompression, doDecompression } from './compression-use.mjs';
import { MakeFrequencyTable } from './compression-functions.mjs';

/*
 * Testen compression
 */
describe('compression', () => {
  it("creates the right bitstream for input 'aaabbcd'", () => {
    expect(doCompression('aaabbcd')[0]).toEqual('1110000010011');
  });
  it("creates the right bitstream for input 'so much words wow many compression'", () => {
    expect(doCompression('so much words wow many compression')[0]).toEqual(
      '0110000011111001001011001100101000001100100000110010100000010000111110001110110110001010100011110111110010100011011101010001101',
    );
  });
  it("creates the right frequency table for input 'aaabbcd'", () => {
    const frequencyTable = MakeFrequencyTable('aaabbcd');
    expect(doCompression('aaabbcd')[1]).toEqual(frequencyTable);
  });
  it("creates the right frequency table for input 'so much words wow many compression'", () => {
    const frequencyTable = MakeFrequencyTable('so much words wow many compression');
    expect(doCompression('so much words wow many compression')[1]).toEqual(frequencyTable);
  });
});

/*
 * Testen decompression
 */
describe('decompression', () => {
  it("creates the right message when receiving the frequency table and bitstream for input 'aaabbcd'", () => {
    const frequencyTable = MakeFrequencyTable('aaabbcd');
    const bitstream = '1110000010011';
    expect(doDecompression(bitstream, frequencyTable)).toEqual('aaabbcd');
  });
  it("creates the right message when receiving the frequency table and bitstream for input 'so much words wow many compression'", () => {
    const frequencyTable = MakeFrequencyTable('so much words wow many compression');
    const bitstream =
      '0110000011111001001011001100101000001100100000110010100000010000111110001110110110001010100011110111110010100011011101010001101';
    expect(doDecompression(bitstream, frequencyTable)).toEqual('so much words wow many compression');
  });
});
