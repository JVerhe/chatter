// @author Kobus Michielsen
// 2024-02-21

import { expect, describe, it } from 'vitest';
import { doCompression, doDecompression } from './L-Z-Wcompression-use.mjs';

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

    const OutputTOBEORNOT = [20, 15, 2, 5, 15, 18, 14, 15, 20, 27, 29, 31, 36, 30, 32, 34, 0];
    expect(doCompression('TOBEORNOTTOBEORTOBEORNOT#', dictionary)).toEqual(OutputTOBEORNOT);
  });
});

/*
 * Testen decompression
 */
describe('doCompression', () => {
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
    expect(doDecompression(OutputTOBEORNOT, inverseDictionary)).toEqual('TOBEORNOTTOBEORTOBEORNOT#');
  });
});
