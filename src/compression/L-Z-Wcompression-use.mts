// @author Kobus Michielsen
// 2024-02-21

import { log } from 'console';
import { decimalToBinary, binaryDigits, binaryToDecimal } from './L-Z-Wcompression-functions.mjs';
import { convertToBase64 } from './L-Z-Wcompression-functions.mjs';

/**
 * @param message the message you want to encode
 * @param dictionary the starting library
 * @returns an array of codes based on the message, using the Lempel–Ziv–Welch algorithm
 * 
 * Note that the dictionary created during this process might include a 'garbage value', this could be 
 * remedied using:
 * if (position < end) {
      dictionary.set(substring.concat(message.charAt(position + 1)), nextNumber);
    }
 * But this would slow down the algoritms
 */

export function doCompression(message: string, dictionary: Map<string, number>): Array<number> {
  const end = message.length;
  let position = 0;
  let nextNumber = dictionary.size;
  const output = new Array<number>();
  //let bitoutput = '';
  while (position < end) {
    let substring = message.charAt(position);

    while (dictionary.has(substring.concat(message.charAt(position + 1))) && position < end) {
      substring = substring.concat(message.charAt(position + 1));
      position++;
    }

    output.push(dictionary.get(substring)!);
    //bitoutput = bitoutput.concat(decimalToBinary(dictionary.get(substring)!, lowestPowerAbove(dictionary.size)));

    if (position < end) {
      dictionary.set(substring.concat(message.charAt(position + 1)), nextNumber);
    }

    nextNumber++;
    position++;
  }
  //console.log(bitoutput);
  const u8 = new Uint8Array(output);
  console.log(Buffer.from(u8).toString('base64'));
  console.log('=======================================');
  console.log(convertToBase64(output, dictionary.size));
  console.log(output);
  return output;
}

/**
 * @param encodedMessage the message you want to decode
 * @param inverseDictionary the starting library, but inverted
 * @returns the original message, based on the array of codes, using the Lempel–Ziv–Welch algorithm
 */

export function doDecompression(encodedMessage: Array<number>, inverseDictionary: Map<number, string>): string {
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
