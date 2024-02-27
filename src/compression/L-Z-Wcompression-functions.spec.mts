// @author Kobus Michielsen
// 2024-02-21

import { expect, describe, it } from 'vitest';
import { decimalToBinary, binaryToDecimal } from './L-Z-Wcompression-functions.mjs';
/**
 * Dummy so npm test isn't angry
 */
describe('tests the decimalToBinary function', () => {
  it('Binary 7', () => {
    expect(decimalToBinary(7, 6)).toEqual('000111');
  });
  it('Binary 2163871', () => {
    expect(decimalToBinary(2163871, 22)).toEqual('1000010000010010011111');
  });
});

describe('tests the binaryToDecimal function', () => {
  it('Binary 7', () => {
    expect(binaryToDecimal('000111')).toEqual(7);
  });
  it('Binary 2163871', () => {
    expect(binaryToDecimal('1000010000010010011111')).toEqual(2163871);
  });
});
