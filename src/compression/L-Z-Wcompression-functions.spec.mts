// @author Kobus Michielsen
// 2024-02-21

import { expect, describe, it } from 'vitest';
import {
  convertToUint8Array,
  convertToNumberArray,
  doArrayCompression,
  doStringDecompression,
  doAlt2ArrayCompression,
  prepareSmallSafeDictionary,
  prepareSmallSafeInverseDictionary,
  prepareBigDictionary,
  prepareBigInverseDictionary,
} from './L-Z-Wcompression-functions.mjs';

/**
 * Testen createdictionary
 * This test is basically redundant since it is so simple, but this makes it easier to check coverage
 */
describe('createDictionary', () => {
  it('gives the right dictionary for small', () => {
    const dict = new Map<string, number>();

    dict.set('', 0);
    dict.set('A', 1);
    dict.set('B', 2);
    dict.set('C', 3);
    dict.set('D', 4);
    dict.set('E', 5);
    dict.set('F', 6);
    dict.set('G', 7);
    dict.set('H', 8);
    dict.set('I', 9);
    dict.set('J', 10);
    dict.set('K', 11);
    dict.set('L', 12);
    dict.set('M', 13);
    dict.set('N', 14);
    dict.set('O', 15);
    dict.set('P', 16);
    dict.set('Q', 17);
    dict.set('R', 18);
    dict.set('S', 19);
    dict.set('T', 20);
    dict.set('U', 21);
    dict.set('V', 22);
    dict.set('W', 23);
    dict.set('X', 24);
    dict.set('Y', 25);
    dict.set('Z', 26);
    dict.set('#', 27);

    expect(prepareSmallSafeDictionary()).toEqual(dict);
  });
  it('gives the right dictionary for small inverse', () => {
    const dict = new Map<number, string>();

    dict.set(0, '');
    dict.set(1, 'A');
    dict.set(2, 'B');
    dict.set(3, 'C');
    dict.set(4, 'D');
    dict.set(5, 'E');
    dict.set(6, 'F');
    dict.set(7, 'G');
    dict.set(8, 'H');
    dict.set(9, 'I');
    dict.set(10, 'J');
    dict.set(11, 'K');
    dict.set(12, 'L');
    dict.set(13, 'M');
    dict.set(14, 'N');
    dict.set(15, 'O');
    dict.set(16, 'P');
    dict.set(17, 'Q');
    dict.set(18, 'R');
    dict.set(19, 'S');
    dict.set(20, 'T');
    dict.set(21, 'U');
    dict.set(22, 'V');
    dict.set(23, 'W');
    dict.set(24, 'X');
    dict.set(25, 'Y');
    dict.set(26, 'Z');
    dict.set(27, '#');

    expect(prepareSmallSafeInverseDictionary()).toEqual(dict);
  });

  it('gives the right dictionary for big', () => {
    const dict = new Map<string, number>();

    dict.set('0', 0);
    dict.set('1', 1);
    dict.set('2', 2);
    dict.set('3', 3);
    dict.set('4', 4);
    dict.set('5', 5);
    dict.set('6', 6);
    dict.set('7', 7);
    dict.set('8', 8);
    dict.set('9', 9);
    dict.set('a', 10);
    dict.set('b', 11);
    dict.set('c', 12);
    dict.set('d', 13);
    dict.set('e', 14);
    dict.set('f', 15);
    dict.set('g', 16);
    dict.set('h', 17);
    dict.set('i', 18);
    dict.set('j', 19);
    dict.set('k', 20);
    dict.set('l', 21);
    dict.set('m', 22);
    dict.set('n', 23);
    dict.set('o', 24);
    dict.set('p', 25);
    dict.set('q', 26);
    dict.set('r', 27);
    dict.set('s', 28);
    dict.set('t', 29);
    dict.set('u', 30);
    dict.set('v', 31);
    dict.set('w', 32);
    dict.set('x', 33);
    dict.set('y', 34);
    dict.set('z', 35);
    dict.set('A', 36);
    dict.set('B', 37);
    dict.set('C', 38);
    dict.set('D', 39);
    dict.set('E', 40);
    dict.set('F', 41);
    dict.set('G', 42);
    dict.set('H', 43);
    dict.set('I', 44);
    dict.set('J', 45);
    dict.set('K', 46);
    dict.set('L', 47);
    dict.set('M', 48);
    dict.set('N', 49);
    dict.set('O', 50);
    dict.set('P', 51);
    dict.set('Q', 52);
    dict.set('R', 53);
    dict.set('S', 54);
    dict.set('T', 55);
    dict.set('U', 56);
    dict.set('V', 57);
    dict.set('W', 58);
    dict.set('X', 59);
    dict.set('Y', 60);
    dict.set('Z', 61);
    dict.set(',', 62);
    dict.set('.', 63);
    dict.set('!', 64);
    dict.set('?', 65);
    dict.set(':', 66);
    dict.set(';', 67);
    dict.set('@', 68);
    dict.set('#', 69);
    dict.set('$', 70);
    dict.set('%', 71);
    dict.set('^', 72);
    dict.set('&', 73);
    dict.set('*', 74);
    dict.set('(', 75);
    dict.set(')', 76);
    dict.set('{', 77);
    dict.set('}', 78);
    dict.set('[', 79);
    dict.set(']', 80);
    dict.set('-', 81);
    dict.set('_', 82);
    dict.set('=', 83);
    dict.set('+', 84);
    dict.set('"', 85);
    dict.set("'", 86);
    dict.set('`', 87);
    dict.set('~', 88);
    dict.set('<', 89);
    dict.set('>', 90);
    dict.set('/', 91);
    dict.set('|', 92);
    dict.set('\\', 93);
    dict.set(' ', 94);
    dict.set('\n', 95);

    expect(prepareBigDictionary()).toEqual(dict);
  });
  it('gives the right dictionary for big inverse', () => {
    const dict = new Map<number, string>();

    dict.set(0, '0');
    dict.set(1, '1');
    dict.set(2, '2');
    dict.set(3, '3');
    dict.set(4, '4');
    dict.set(5, '5');
    dict.set(6, '6');
    dict.set(7, '7');
    dict.set(8, '8');
    dict.set(9, '9');
    dict.set(10, 'a');
    dict.set(11, 'b');
    dict.set(12, 'c');
    dict.set(13, 'd');
    dict.set(14, 'e');
    dict.set(15, 'f');
    dict.set(16, 'g');
    dict.set(17, 'h');
    dict.set(18, 'i');
    dict.set(19, 'j');
    dict.set(20, 'k');
    dict.set(21, 'l');
    dict.set(22, 'm');
    dict.set(23, 'n');
    dict.set(24, 'o');
    dict.set(25, 'p');
    dict.set(26, 'q');
    dict.set(27, 'r');
    dict.set(28, 's');
    dict.set(29, 't');
    dict.set(30, 'u');
    dict.set(31, 'v');
    dict.set(32, 'w');
    dict.set(33, 'x');
    dict.set(34, 'y');
    dict.set(35, 'z');
    dict.set(36, 'A');
    dict.set(37, 'B');
    dict.set(38, 'C');
    dict.set(39, 'D');
    dict.set(40, 'E');
    dict.set(41, 'F');
    dict.set(42, 'G');
    dict.set(43, 'H');
    dict.set(44, 'I');
    dict.set(45, 'J');
    dict.set(46, 'K');
    dict.set(47, 'L');
    dict.set(48, 'M');
    dict.set(49, 'N');
    dict.set(50, 'O');
    dict.set(51, 'P');
    dict.set(52, 'Q');
    dict.set(53, 'R');
    dict.set(54, 'S');
    dict.set(55, 'T');
    dict.set(56, 'U');
    dict.set(57, 'V');
    dict.set(58, 'W');
    dict.set(59, 'X');
    dict.set(60, 'Y');
    dict.set(61, 'Z');
    dict.set(62, ',');
    dict.set(63, '.');
    dict.set(64, '!');
    dict.set(65, '?');
    dict.set(66, ':');
    dict.set(67, ';');
    dict.set(68, '@');
    dict.set(69, '#');
    dict.set(70, '$');
    dict.set(71, '%');
    dict.set(72, '^');
    dict.set(73, '&');
    dict.set(74, '*');
    dict.set(75, '(');
    dict.set(76, ')');
    dict.set(77, '{');
    dict.set(78, '}');
    dict.set(79, '[');
    dict.set(80, ']');
    dict.set(81, '-');
    dict.set(82, '_');
    dict.set(83, '=');
    dict.set(84, '+');
    dict.set(85, '"');
    dict.set(86, "'");
    dict.set(87, '`');
    dict.set(88, '~');
    dict.set(89, '<');
    dict.set(90, '>');
    dict.set(91, '/');
    dict.set(92, '|');
    dict.set(93, '\\');
    dict.set(94, ' ');
    dict.set(95, '\n');

    expect(prepareBigInverseDictionary()).toEqual(dict);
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
  it("gives the right stream of bits, given input '0,128,128', with a starting dictionary size of 256", () => {
    const byteStream = new Uint8Array([0, 128, 128]); //corresponds to 00000000|1 0000000|10 in binary
    const Testarray = [1, 2];
    const result = convertToNumberArray(byteStream, 256);
    expect(result).toEqual(Testarray);
  });
  it("gives the right stream of bits, given input '0,128,128', with a starting dictionary size of 8", () => {
    const byteStream = new Uint8Array([18, 113]); //corresponds to 0001 0010|0111 0001 in binary
    const Testarray = [1, 2, 7, 1];
    const result = convertToNumberArray(byteStream, 8);
    expect(result).toEqual(Testarray);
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

describe('doAlt2Compression', () => {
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
    expect(doAlt2ArrayCompression('TOBEORNOTTOBEORTOBEORNOT#', dictionary)).toEqual(outputTOBEORNOT);
  });
  it("creates the right Array for input 'abcabcabcabcabcabcabcabcabcabcabcabc'", () => {
    const dictionary = new Map([
      ['a', 0],
      ['b', 1],
      ['c', 2],
    ]);
    const output = [0, 1, 2, 3, 5, 4, 6, 2, 8, 11, 7, 13, 6, 15, 4];
    expect(doAlt2ArrayCompression('abcabcabcabccbcabcabcabcabcabcabcabc', dictionary)).toEqual(output);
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
    expect(doAlt2ArrayCompression(longString, dictionary)).toEqual(output);
  });
});
