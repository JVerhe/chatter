// @author Kobus Michielsen
// 2024-02-21

import { expect, describe, it } from 'vitest';
import {
  decimalToBinary,
  binaryToDecimal,
  amountOfBinaryDigits,
  inEffConvertToUint8Array,
  convertToUint8Array,
  convertToNumberArray,
  bytesToBase64,
  base64ToBytes,
  doArrayCompression,
  doStringDecompression,
  doAlt1ArrayCompression,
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

/**
 * Testen convertToUint8Array
 */
describe('createByteStream', () => {
  it("gives the right stream of bits, given input '5,6,8,14,1', with a starting dictionary size of 13", () => {
    const byteStream = new Uint8Array([86, 67, 130]); //corresponds to 0101 0110| 01000 011|10 00001 0 in binary
    const Testarray = [5, 6, 8, 14, 1];
    const result = convertToUint8Array(Testarray, 13);
    expect(result).toEqual(byteStream);
  });
  it("gives the right stream of bits, given input '5,6,8,14,1', with a starting dictionary size of 13", () => {
    const byteStream = new Uint8Array([0, 128, 128]); //corresponds to 00000000|1 0000000|10 in binary
    const Testarray = [1, 2];
    const result = convertToUint8Array(Testarray, 256);
    expect(result).toEqual(byteStream);
  });
});

describe('createNumberArray', () => {
  it("gives the right stream of bits, given input '86,67,130', with a starting dictionary size of 13", () => {
    const byteStream = new Uint8Array([86, 67, 130]); //corresponds to 0101 0110| 01000 011|10 00001 0 in binary
    const Testarray = [5, 6, 8, 14, 1];
    const result = convertToNumberArray(byteStream, 13);
    expect(result).toEqual(Testarray);
  });
  it("gives the right stream of bits, given input '0,128,128', with a starting dictionary size of 13", () => {
    const byteStream = new Uint8Array([0, 128, 128]); //corresponds to 00000000|1 0000000|10 in binary
    const Testarray = [1, 2];
    const result = convertToNumberArray(byteStream, 256);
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

/*
 * Testen doCompression
 */

describe('doCompression', () => {
  it("creates the right Array for input 'TOBEORNOTTOBEORTOBEORNOT#'", () => {
    const dictionary = new Map([
      ['#', 0],
      ['A', 1],
      ['B', 2],
      ['C', 3],
      ['D', 4],
      ['E', 5],
      ['F', 6],
      ['G', 7],
      ['H', 8],
      ['I', 9],
      ['J', 10],
      ['K', 11],
      ['L', 12],
      ['M', 13],
      ['N', 14],
      ['O', 15],
      ['P', 16],
      ['Q', 17],
      ['R', 18],
      ['S', 19],
      ['T', 20],
      ['U', 21],
      ['V', 22],
      ['W', 23],
      ['X', 24],
      ['Y', 25],
      ['Z', 26],
    ]);

    const outputTOBEORNOT = [20, 15, 2, 5, 15, 18, 14, 15, 20, 27, 29, 31, 36, 30, 32, 34, 0];
    expect(doArrayCompression('TOBEORNOTTOBEORTOBEORNOT#', dictionary)).toEqual(outputTOBEORNOT);
  });
  it("creates the right Array for input 'abcabcabcabcabcabcabcabcabcabcabcabc'", () => {
    const dictionary = new Map([
      ['a', 0],
      ['b', 1],
      ['c', 2],
    ]);
    const output = [0, 1, 2, 3, 5, 4, 6, 2, 8, 11, 7, 13, 6, 15, 4];
    expect(doArrayCompression('abcabcabcabccbcabcabcabcabcabcabcabc', dictionary)).toEqual(output);
  });

  it('creates the right Array for input long input string', () => {
    const dictionary = new Map([
      ['0', 0],
      ['1', 1],
      ['2', 2],
      ['3', 3],
      ['4', 4],
      ['5', 5],
      ['6', 6],
      ['7', 7],
      ['8', 8],
      ['9', 9],
      ['a', 10],
      ['b', 11],
      ['c', 12],
      ['d', 13],
      ['e', 14],
      ['f', 15],
      ['g', 16],
      ['h', 17],
      ['i', 18],
      ['j', 19],
      ['k', 20],
      ['l', 21],
      ['m', 22],
      ['n', 23],
      ['o', 24],
      ['p', 25],
      ['q', 26],
      ['r', 27],
      ['s', 28],
      ['t', 29],
      ['u', 30],
      ['v', 31],
      ['w', 32],
      ['x', 33],
      ['y', 34],
      ['z', 35],
    ]);

    const longString =
      'testesesslkdfjskfhejakhfkjbehqiwfebhqwbubjhfjashfkjhdjfhkjhjhhjjjhjhjhjhjhjhjhjhjjjjjjhhhhhhhhhhhh32642364782367467343737377777373773737fhsjhfkjewbn';
    const output = [
      29, 14, 28, 36, 28, 37, 28, 21, 20, 13, 15, 19, 28, 20, 15, 17, 14, 19, 10, 20, 17, 15, 20, 19, 11, 14, 17, 26,
      18, 32, 15, 14, 11, 62, 32, 11, 30, 11, 19, 56, 53, 28, 56, 58, 17, 13, 19, 50, 79, 74, 17, 19, 87, 86, 89, 74,
      91, 90, 86, 87, 95, 17, 97, 98, 99, 97, 3, 2, 6, 4, 2, 3, 104, 7, 8, 106, 6, 7, 4, 112, 3, 4, 3, 7, 118, 118, 7,
      122, 119, 124, 124, 118, 50, 28, 74, 57, 19, 14, 70, 23,
    ];
    expect(doArrayCompression(longString, dictionary)).toEqual(output);
  });
});

/*
 * Testen decompression
 */
describe('doDeCompression', () => {
  it("creates the right String for input '[20, 15, 2, 5, 15, 18, 14, 15, 20, 27, 29, 31, 36, 30, 32, 34, 0]'", () => {
    const inverseDictionary = new Map([
      [0, '#'],
      [1, 'A'],
      [2, 'B'],
      [3, 'C'],
      [4, 'D'],
      [5, 'E'],
      [6, 'F'],
      [7, 'G'],
      [8, 'H'],
      [9, 'I'],
      [10, 'J'],
      [11, 'K'],
      [12, 'L'],
      [13, 'M'],
      [14, 'N'],
      [15, 'O'],
      [16, 'P'],
      [17, 'Q'],
      [18, 'R'],
      [19, 'S'],
      [20, 'T'],
      [21, 'U'],
      [22, 'V'],
      [23, 'W'],
      [24, 'X'],
      [25, 'Y'],
      [26, 'Z'],
    ]);
    const OutputTOBEORNOT = [20, 15, 2, 5, 15, 18, 14, 15, 20, 27, 29, 31, 36, 30, 32, 34, 0];
    expect(doStringDecompression(OutputTOBEORNOT, inverseDictionary)).toEqual('TOBEORNOTTOBEORTOBEORNOT#');
  });

  it("creates the right String for input '[0, 1, 2, 3, 5, 4, 6, 9, 8, 11, 7, 13, 10, 2]'", () => {
    const inverseDictionary = new Map([
      [0, 'a'],
      [1, 'b'],
      [2, 'c'],
    ]);

    const output = [0, 1, 2, 3, 5, 4, 6, 2, 8, 11, 7, 13, 6, 15, 4];
    expect(doStringDecompression(output, inverseDictionary)).toEqual('abcabcabcabccbcabcabcabcabcabcabcabc');
  });
  it('creates the right String for a long string as input', () => {
    const inverseDictionary = new Map([
      [0, '0'],
      [1, '1'],
      [2, '2'],
      [3, '3'],
      [4, '4'],
      [5, '5'],
      [6, '6'],
      [7, '7'],
      [8, '8'],
      [9, '9'],
      [10, 'a'],
      [11, 'b'],
      [12, 'c'],
      [13, 'd'],
      [14, 'e'],
      [15, 'f'],
      [16, 'g'],
      [17, 'h'],
      [18, 'i'],
      [19, 'j'],
      [20, 'k'],
      [21, 'l'],
      [22, 'm'],
      [23, 'n'],
      [24, 'o'],
      [25, 'p'],
      [26, 'q'],
      [27, 'r'],
      [28, 's'],
      [29, 't'],
      [30, 'u'],
      [31, 'v'],
      [32, 'w'],
      [33, 'x'],
      [34, 'y'],
      [35, 'z'],
    ]);

    const longString =
      'testesesslkdfjskfhejakhfkjbehqiwfebhqwbubjhfjashfkjhdjfhkjhjhhjjjhjhjhjhjhjhjhjhjjjjjjhhhhhhhhhhhh32642364782367467343737377777373773737fhsjhfkjewbn';

    const output = [
      29, 14, 28, 36, 28, 37, 28, 21, 20, 13, 15, 19, 28, 20, 15, 17, 14, 19, 10, 20, 17, 15, 20, 19, 11, 14, 17, 26,
      18, 32, 15, 14, 11, 62, 32, 11, 30, 11, 19, 56, 53, 28, 56, 58, 17, 13, 19, 50, 79, 74, 17, 19, 87, 86, 89, 74,
      91, 90, 86, 87, 95, 17, 97, 98, 99, 97, 3, 2, 6, 4, 2, 3, 104, 7, 8, 106, 6, 7, 4, 112, 3, 4, 3, 7, 118, 118, 7,
      122, 119, 124, 124, 118, 50, 28, 74, 57, 19, 14, 70, 23,
    ];
    expect(doStringDecompression(output, inverseDictionary)).toEqual(longString);
  });
});

describe('doAlt1Compression', () => {
  it("creates the right Array for input 'TOBEORNOTTOBEORTOBEORNOT#'", () => {
    const dictionary = new Map([
      ['#', 0],
      ['A', 1],
      ['B', 2],
      ['C', 3],
      ['D', 4],
      ['E', 5],
      ['F', 6],
      ['G', 7],
      ['H', 8],
      ['I', 9],
      ['J', 10],
      ['K', 11],
      ['L', 12],
      ['M', 13],
      ['N', 14],
      ['O', 15],
      ['P', 16],
      ['Q', 17],
      ['R', 18],
      ['S', 19],
      ['T', 20],
      ['U', 21],
      ['V', 22],
      ['W', 23],
      ['X', 24],
      ['Y', 25],
      ['Z', 26],
    ]);

    const outputTOBEORNOT = [20, 15, 2, 5, 15, 18, 14, 15, 20, 27, 29, 31, 36, 30, 32, 34, 0];
    expect(doAlt1ArrayCompression('TOBEORNOTTOBEORTOBEORNOT#', dictionary)).toEqual(outputTOBEORNOT);
  });
  it("creates the right Array for input 'abcabcabcabcabcabcabcabcabcabcabcabc'", () => {
    const dictionary = new Map([
      ['a', 0],
      ['b', 1],
      ['c', 2],
    ]);
    const output = [0, 1, 2, 3, 5, 4, 6, 2, 8, 11, 7, 13, 6, 15, 4];
    expect(doAlt1ArrayCompression('abcabcabcabccbcabcabcabcabcabcabcabc', dictionary)).toEqual(output);
  });

  it('creates the right Array for input long input string', () => {
    const dictionary = new Map([
      ['0', 0],
      ['1', 1],
      ['2', 2],
      ['3', 3],
      ['4', 4],
      ['5', 5],
      ['6', 6],
      ['7', 7],
      ['8', 8],
      ['9', 9],
      ['a', 10],
      ['b', 11],
      ['c', 12],
      ['d', 13],
      ['e', 14],
      ['f', 15],
      ['g', 16],
      ['h', 17],
      ['i', 18],
      ['j', 19],
      ['k', 20],
      ['l', 21],
      ['m', 22],
      ['n', 23],
      ['o', 24],
      ['p', 25],
      ['q', 26],
      ['r', 27],
      ['s', 28],
      ['t', 29],
      ['u', 30],
      ['v', 31],
      ['w', 32],
      ['x', 33],
      ['y', 34],
      ['z', 35],
    ]);

    const longString =
      'testesesslkdfjskfhejakhfkjbehqiwfebhqwbubjhfjashfkjhdjfhkjhjhhjjjhjhjhjhjhjhjhjhjjjjjjhhhhhhhhhhhh32642364782367467343737377777373773737fhsjhfkjewbn';
    const output = [
      29, 14, 28, 36, 28, 37, 28, 21, 20, 13, 15, 19, 28, 20, 15, 17, 14, 19, 10, 20, 17, 15, 20, 19, 11, 14, 17, 26,
      18, 32, 15, 14, 11, 62, 32, 11, 30, 11, 19, 56, 53, 28, 56, 58, 17, 13, 19, 50, 79, 74, 17, 19, 87, 86, 89, 74,
      91, 90, 86, 87, 95, 17, 97, 98, 99, 97, 3, 2, 6, 4, 2, 3, 104, 7, 8, 106, 6, 7, 4, 112, 3, 4, 3, 7, 118, 118, 7,
      122, 119, 124, 124, 118, 50, 28, 74, 57, 19, 14, 70, 23,
    ];
    expect(doAlt1ArrayCompression(longString, dictionary)).toEqual(output);
  });
});
