// @author Kobus Michielsen
// 2024-03-12

import { expect, describe, it } from 'vitest';
import {
  decimalToBinary,
  binaryToDecimal,
  amountOfBinaryDigits,
  inEffConvertToNumberArray,
  inEffConvertToUint8Array,
  base64ToBytes,
  bytesToBase64,
} from './conversion-operations.mjs';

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

describe('tests the amountOfBinaryDigits function', () => {
  it('Works for 44', () => {
    expect(amountOfBinaryDigits(44)).toEqual(6);
  });
  it('Works for 2163871', () => {
    expect(amountOfBinaryDigits(2163871)).toEqual(22);
  });
  it('Works for 3', () => {
    expect(amountOfBinaryDigits(3)).toEqual(2);
  });
  it('Works for 1', () => {
    expect(amountOfBinaryDigits(1)).toEqual(1);
  });
  it('Works for 0', () => {
    expect(amountOfBinaryDigits(1)).toEqual(1);
  });
});

/**
 * Testen raw convertToUint8Array
 */
describe('Inefficient createByteStream', () => {
  it("gives the right stream of bits, given input '0,1,2,3,4,5,6,7,8,9'", () => {
    const byteStream = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const Testarray = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const result = inEffConvertToUint8Array(Testarray);
    expect(result).toEqual(byteStream);
  });
  it("gives the right stream of bits, given input '12,133,152,230'", () => {
    const byteStream = new Uint8Array([12, 133, 152, 230]);
    const Testarray = [12, 133, 152, 230];
    const result = inEffConvertToUint8Array(Testarray);
    expect(result).toEqual(byteStream);
  });
});

/**
 * Testen raw convertToNumberArray
 */
describe('Inefficient createNumberArray', () => {
  it("gives the right stream of bits, given input '0,1,2,3,4,5,6,7,8,9'", () => {
    const byteStream = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const Testarray = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const result = inEffConvertToNumberArray(byteStream);
    expect(result).toEqual(Testarray);
  });
  it("gives the right stream of bits, given input '12,133,152,230'", () => {
    const byteStream = new Uint8Array([12, 133, 152, 230]);
    const Testarray = [12, 133, 152, 230];
    const result = inEffConvertToNumberArray(byteStream);
    expect(result).toEqual(Testarray);
  });
});

describe('tests the Uint8Array to Base64 conversion', () => {
  it('[15,21,76,27,12]', () => {
    const uInt8Array = new Uint8Array([15, 21, 76, 27, 12]);
    expect(base64ToBytes(bytesToBase64(uInt8Array))).toEqual(uInt8Array);
  });
  it('ABCDEFGH', () => {
    const base64String = 'ABCDEFGH';
    expect(bytesToBase64(base64ToBytes(base64String))).toEqual(base64String);
  });
});
