// @author Kobus Michielsen
// 2024-02-21

import { number } from 'zod';
import { modifyBytes } from './byte-operations.mjs';
import { readBytes } from './byte-operations.mjs';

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
export function amountOfBinaryDigits(test: number): number {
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
export function inEffConvertToUint8Array(numberArray: number[]): Uint8Array {
  const uInt8Array = new Uint8Array(numberArray);
  return uInt8Array;
}

export function inEffConvertToNumberArray(uInt8Array: Uint8Array): number[] {
  const array = Array.from(uInt8Array);
  return array;
}

/**
 * @param numberArray the array of numbers you want to convert to base64
 * @param dictionarySize the initial size of the dictionary
 * @returns
 */
export function convertToUint8Array(numberArray: number[], dictionarySize: number): Uint8Array {
  const byteLength = 8;
  let bitStreamLength = 0;
  let maxlength = dictionarySize;
  let bitStream = new Array<number>();

  for (const number of numberArray) {
    maxlength++;
    const bitRepresentation = decimalToBinary(number, amountOfBinaryDigits(maxlength));
    //console.log('help', number, bitRepresentation, maxlength, amountOfBinaryDigits(maxlength));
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
  //console.log('num', bitStream);
  bitStream = bitStream.slice(0, bitStreamLength);
  let byteStreamLength = -1;
  if (bitStreamLength % byteLength === 0) {
    byteStreamLength = bitStreamLength / byteLength;
  } else {
    byteStreamLength = Math.floor(bitStreamLength / byteLength) + 1;
  }

  const byteStream = new Uint8Array(byteStreamLength);
  modifyBytes(bitStream, byteStream);
  return byteStream;
}

/*
 * This function translates a given byte stream back to the original Number array
 * It expects a byte stream, the length of the bit stream and a map in which every bit representation points to a character as input.
 * After iterating over the bit stream and checking if a bit representation is the representation of a character, it returns the original message.
 */
export function convertToNumberArray(byteStream: Uint8Array, dictionarySize: number): Array<number> {
  const byteLength = 8;
  let bitStreamLength = 0;
  let maxlength = dictionarySize;
  const bitStream = new Array<number>();
  const numberStream = new Array<number>();

  for (const byte of byteStream) {
    const bitRepresentation = decimalToBinary(byte, byteLength);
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

    while (bitStreamLength >= amountOfBinaryDigits(maxlength)) {
      maxlength++;
      bitStreamLength -= amountOfBinaryDigits(maxlength);
      let byteString = '';
      const newBits: Array<number> = bitStream.splice(0, amountOfBinaryDigits(maxlength));
      for (const bit of newBits) {
        switch (bit) {
          case 1:
            byteString = byteString.concat('1');
            break;
          case 0:
            byteString = byteString.concat('0');
            break;
        }
      }
      numberStream.push(binaryToDecimal(byteString));
    }
  }
  if (bitStreamLength === 0) {
    numberStream.pop();
  }
  return numberStream;
}

/**
 * @param base64 the base64 encoded string
 * @returns a Uint8Array containing the same information bitwise
 */
export function base64ToBytes(base64: string): Uint8Array {
  return Uint8Array.from(base64, (m) => m.codePointAt(0)!);
}

/**
 * @param bytes the Uint8array
 * @returns a base64 encode string containing the same information
 */
export function bytesToBase64(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => String.fromCodePoint(byte)).join('');
}

/**
 * @param message the message you want to encode
 * @param dictionary the starting library
 * @returns an array of codes based on the message, using the Lempel–Ziv–Welch algorithm
 * 
 * Note that the dictionary created during this process might include a 'garbage value' at the tail end, this could be 
 * remedied using:
 * if (position < end) {
      dictionary.set(substring.concat(message.charAt(position + 1)), nextNumber);
    }
 * But this would slow down the algoritms
 */

export function doArrayCompression(message: string, dictionary: Map<string, number>): Array<number> {
  const end = message.length;
  let position = 0;
  let nextNumber = dictionary.size;
  const output = new Array<number>();

  while (position < end) {
    let substring = message.charAt(position);

    while (dictionary.has(substring.concat(message.charAt(position + 1))) && position < end) {
      substring = substring.concat(message.charAt(position + 1));
      position++;
    }

    output.push(dictionary.get(substring)!);

    if (position < end) {
      dictionary.set(substring.concat(message.charAt(position + 1)), nextNumber);
    }

    nextNumber++;
    position++;
  }
  return output;
}

/**
 * @param encodedMessage the message you want to decode
 * @param inverseDictionary the starting library, but inverted
 * @returns the original message, based on the array of codes, using the Lempel–Ziv–Welch algorithm
 */

export function doStringDecompression(encodedMessage: Array<number>, inverseDictionary: Map<number, string>): string {
  let output = '';
  const end = encodedMessage.length;
  let position = 1;
  let nextNumber = inverseDictionary.size;

  let startfragment = '';
  let endfragment = '';

  startfragment = inverseDictionary.get(encodedMessage[0]!)!;
  output = output.concat(startfragment);

  while (position < end) {
    // Dit werkt, want in het geval dat char-groep nog niet in dict begint het met de vorige char-groep en eindigt het
    // met de eerste letter van de vorige char-groep.
    endfragment = inverseDictionary.get(encodedMessage[position]!) || startfragment.concat(startfragment.charAt(0));
    output = output.concat(endfragment);

    inverseDictionary.set(nextNumber, startfragment.concat(endfragment.charAt(0)));
    nextNumber++;

    startfragment = endfragment;
    position++;
  }
  return output;
}

//When implemented (without the last number working) this was 1.25x faster for long strings
/*
export function doAlt1ArrayCompression(message: string, dictionary: Map<string, number>): Array<number> {
  const end = message.length;
  let position = 0;
  let nextNumber = dictionary.size;
  const output = new Array<number>();

  while (position < end - 1) {
    let substring = message.charAt(position).concat(message.charAt(position + 1));
    position++;

    while (dictionary.has(substring) && position < end) {
      substring = substring.concat(message.charAt(position + 1));
      position++;
    }

    output.push(dictionary.get(substring.slice(0, substring.length - 1))!);

    dictionary.set(substring, nextNumber);

    nextNumber++;
  }
  if (position === end - 1) {
    output.push(dictionary.get(message.charAt(end - 1))!);
  }
  return output;
}*/

export function doAlt1ArrayCompression(message: string, dictionary: Map<string, number>): Array<number> {
  const end = message.length;
  let position = 0;
  let nextNumber = dictionary.size;
  const output = new Array<number>();

  while (position < end) {
    let substring = message.charAt(position);

    while (dictionary.has(substring.concat(message.charAt(position + 1))) && position < end) {
      substring = substring.concat(message.charAt(position + 1));
      position++;
    }

    output.push(dictionary.get(substring)!);

    dictionary.set(substring.concat(message.charAt(position + 1)), nextNumber);

    nextNumber++;
    position++;
  }
  return output;
}
