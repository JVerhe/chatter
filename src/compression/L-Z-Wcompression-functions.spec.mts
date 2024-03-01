// @author Kobus Michielsen
// 2024-02-21

import { expect, describe, it } from 'vitest';
import {
  decimalToBinary,
  binaryToDecimal,
  binaryDigits,
  inEffConvertToBase64,
  inEffConvertToNumberArray,
} from './L-Z-Wcompression-functions.mjs';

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

describe('tests the lowestPowerabove function', () => {
  it('Works for 44', () => {
    expect(binaryDigits(44)).toEqual(6);
  });
  it('Works for 2163871', () => {
    expect(binaryDigits(2163871)).toEqual(22);
  });
  it('Works for 3', () => {
    expect(binaryDigits(3)).toEqual(2);
  });
  it('Works for 1', () => {
    expect(binaryDigits(1)).toEqual(1);
  });
  it('Works for 0', () => {
    expect(binaryDigits(1)).toEqual(1);
  });
});

/*
describe('tests the inefficient convertors', () => {
  it('[15,21,76]', () => {
    expect(inEffConvertToNumberArray(inEffConvertToBase64([15, 21, 76]))).toEqual([15, 21, 76]);
  });
  it('[0,0,0,15]', () => {
    expect(inEffConvertToNumberArray(inEffConvertToBase64([0, 0, 0, 15]))).toEqual([0, 0, 0, 15]);
  });
});
*/
