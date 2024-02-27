// @author Kobus Michielsen
// 2024-02-21

import { modifyBytes } from './byte-operations.mjs';

/**
 * @returns dictionary used for L-Z-W compression
 * Not currently in use
 *
 */
export function prepareDictionary(): Map<string, number> {
  const dict = new Map<string, number>();

  dict.set('#', 0);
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

  return dict;
}

/**
 * @returns dictionary used for L-Z-W decompression
 * Not currently in use
 *
 */
export function prepareInverseDictionary(): Map<number, string> {
  const dict = new Map<number, string>();

  dict.set(0, '#');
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

  return dict;
}
/** 
export function createByteStream(inputArray: Array<number>, startingSize: number): Uint8Array {
  for (const codeNumber of inputArray) {
    let i = startingSize;
    while (i > 1) {}
  }

  return byteStream;
}
*/
export function decimalToBinary(decimal: number, length: number): string {
  const binary = decimal.toString(2);
  return binary.padStart(length, '0');
}

export function binaryToDecimal(binary: string): number {
  const decimal = parseInt(binary, 2);
  return decimal;
}

export function lowestPowerAbove(test: number): number {
  let testnumber = 1;
  while (testnumber < test) {
    testnumber = testnumber ** 2;
  }
  return testnumber;
}
//Buffer.from(str,'base64')
