// @author Kobus Michielsen
// 2024-02-21

import { number } from 'zod';
import { modifyBytes } from './byte-operations.mjs';
import { readBytes } from './byte-operations.mjs';
import {
  decimalToBinary,
  binaryToDecimal,
  amountOfBinaryDigits,
  bytesToBase64,
  base64ToBytes,
  inEffConvertToNumberArray,
  inEffConvertToUint8Array,
} from './conversion-operations.mjs';

/**
 * @returns small dictionary used for L-Z-W compression
 *
 */
export function prepareSmallDictionary(): Map<string, number> {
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
 * @returns small dictionary used for L-Z-W decompression
 *
 */
export function prepareSmallInverseDictionary(): Map<number, string> {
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
 * @returns big dictionary used for L-Z-W compression
 *
 */
export function prepareBigDictionary(): Map<string, number> {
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
  dict.set('\n', 96);
  return dict;
}

/**
 * @returns big dictionary used for L-Z-W decompression
 *
 */
export function prepareBigInverseDictionary(): Map<number, string> {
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
  dict.set(96, '\n');

  return dict;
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

/**
 * @param message
 * @param dictionary
 * @returns
 * A different version of doArrayCompression the major change is that instead
 * of taking the characters one by one, we pick them in pairs this should result in less iterating over loops and thus
 * in a faster run time
 */
export function doAlt2ArrayCompression(message: string, dictionary: Map<string, number>): Array<number> {
  const end = message.length;
  //With the resulting algoritm the last character is skipped, thus we insert a dummy character in this place
  message = message.concat('#');
  let position = 0;
  let nextNumber = dictionary.size;
  const output = new Array<number>();

  while (position < end) {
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
  return output;
}

/*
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
*/
