// @author Kobus Michielsen
// 2023-11-18

import { expect, describe, it } from 'vitest';
import { prepareDictionary, prepareInverseDictionary } from './L-Z-Wcompression-functions.mjs';
//import { doCompression, doDecompression } from './L-Z-Wcompression-use.mjs';
import { array } from 'zod';

/*
 * Testen doCompression
 */
// output: [20, 15, 2, 5, 15, 18, 14, 15, 20, 27, 29, 31, 36, 30, 32, 34, 0]
/*
describe('doCompression', () => {
  it("creates the right byteStream for input 'TOBEORNOTTOBEORTOBEORNOT#'", () => {
    const OutputTOBEORNOT = [20, 15, 2, 5, 15, 18, 14, 15, 20, 27, 29, 31, 36, 30, 32, 34, 0];
    expect(doCompression('TOBEORNOTTOBEORTOBEORNOT#', prepareDictionary())).toEqual(OutputTOBEORNOT);
  });
});
*/

/*
 * Testen deCompression
 */
// output: [20, 15, 2, 5, 15, 18, 14, 15, 20, 27, 29, 31, 36, 30, 32, 34, 0]
/*
describe('doCompression', () => {
  it("creates the right byteStream for input 'TOBEORNOTTOBEORTOBEORNOT#'", () => {
    const OutputTOBEORNOT = [20, 15, 2, 5, 15, 18, 14, 15, 20, 27, 29, 31, 36, 30, 32, 34, 0];
    expect(doDecompression(OutputTOBEORNOT, prepareInverseDictionary())).toEqual('TOBEORNOTTOBEORTOBEORNOT#');
  });
});
*/
