// @author Kobus Michielsen
// 2024-02-21

import { number } from 'zod';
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

/**
 * @param decimal the number in decimal
 * @param length the resulting length of the string
 * @returns a string containing 1 and 0, the number in binary padded with 0's to fit the length
 */
export function decimalToBinary(decimal: number, length: number): string {
  const binary = decimal.toString(2);
  return binary.padStart(length, '0');
}

/**
 * @param binary a string containing 1 and 0
 * @returns the decimal number corresponding to the 1 and 0 in binary
 */
export function binaryToDecimal(binary: string): number {
  const decimal = parseInt(binary, 2);
  return decimal;
}

/**
 * @param test any non-negative number
 *
 * @returns how many binary digits are needed to display this number
 */
export function binaryDigits(test: number): number {
  if (test === 0) {
    return 1;
  }
  let testnumber = 1;
  let iterations = 0;
  while (testnumber <= test) {
    testnumber = testnumber * 2;
    iterations++;
  }
  return iterations;
}

/**
 * Does not work yet Does not work yet Does not work yet Does not work yet Does not work yet
 * inefficient converter
 * @param numberArray numberArray to be converted to base64
 * @returns
 */
export function inEffConvertToBase64(numberArray: number[]): string {
  const uInt8Array = new Uint8Array(numberArray);
  const buffer64 = Buffer.from(uInt8Array).toString('base64');
  return buffer64;
}
/**
 * Does not work yet Does not work yet Does not work yet Does not work yet Does not work yet
 * inefficient converter
 * @param base64 base64 number to be converted
 * @returns
 */
export function inEffConvertToNumberArray(base64: string): Array<number> {
  const uInt8Array = Uint8Array.from(base64, (v) => v.charCodeAt(0));
  const array = Array.from(uInt8Array);
  return array;
}

/**
 * @param numberArray the array of numbers you want to convert to base64
 * @param dictionarySize the initial size of the dictionary
 * @returns
 */
export function convertToBase64(numberArray: number[], dictionarySize: number): string {
  const byteLength = 8;
  let bitStreamLength = 0;
  let maxlength = dictionarySize;
  let bitStream = new Array<number>();
  //console.log(numberArray);

  for (const number of numberArray) {
    maxlength++;
    const bitRepresentation = decimalToBinary(number, binaryDigits(maxlength));
    //console.log(number, bitRepresentation, maxlength);
    for (const bit of bitRepresentation) {
      switch (bit) {
        case '1':
          bitStream.push(1);
          break;
        case '0':
          bitStream.push(0);
          break;
      }
      bitStreamLength++;
    }
  }
  bitStream = bitStream.slice(0, bitStreamLength);
  let byteStreamLength = -1;
  if (bitStreamLength % byteLength === 0) {
    byteStreamLength = bitStreamLength / byteLength;
  } else {
    byteStreamLength = Math.floor(bitStreamLength / byteLength) + 1;
  }

  const byteStream = new Uint8Array(byteStreamLength);
  modifyBytes(bitStream, byteStream);
  const b64 = Buffer.from(byteStream).toString('base64');
  return b64;
}

export function convertToNumberArray(base64: string, dictionarySize: number): Array<number> {
  return [1];
}
