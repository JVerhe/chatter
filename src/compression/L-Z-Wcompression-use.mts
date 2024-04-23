// @author Kobus Michielsen
// 2024-02-21

import {
  doStringDecompression,
  doArrayCompression,
  doAlt2ArrayCompression,
  convertToUint8Array,
  convertToNumberArray,
} from './L-Z-Wcompression-functions.mjs';
import { inEffConvertToNumberArray, inEffConvertToUint8Array } from './conversion-operations.mjs';
import { fileToArray } from './read-file-compress.mjs';

/**
 * Compresses using L-Z-W compression
 * @param message
 * @param dictionary starting dictionary containing letters and their corresponding number
 * @returns
 */
export function doCompression(message: string, dictionary: Map<string, number>): Uint8Array {
  const dictionarySize = dictionary.size;
  const commpressedArray = doArrayCompression(message, dictionary);
  return convertToUint8Array(commpressedArray, dictionarySize);
}

/**
 * Decompresses using L-Z-W compression
 * @param compressedUint8
 * @param inverseDictionary starting dictionary containing numbers and their corresponding letter
 * @returns
 */
export function doDeCompression(compressedUint8: Uint8Array, inverseDictionary: Map<number, string>): string {
  const inverseDictionarySize = inverseDictionary.size;
  const commpressedArray = convertToNumberArray(compressedUint8, inverseDictionarySize);
  const message = doStringDecompression(commpressedArray, inverseDictionary);
  return message;
}

/**
 * Compresses using L-Z-W compression
 * @difference does not pack the bits together
 * @param message
 * @param dictionary starting dictionary containing letters and their corresponding number
 * @returns
 */
export function doAlt1Compression(message: string, dictionary: Map<string, number>): Uint8Array {
  const commpressedArray = doArrayCompression(message, dictionary);
  //Uses convertToUint8Array without packing the bits together
  return inEffConvertToUint8Array(commpressedArray);
}

/**
 * Decompresses using L-Z-W compression
 * @difference works with not packed bits
 * @param compressedUint8
 * @param inverseDictionary starting dictionary containing numbers and their corresponding letter
 * @returns
 */
export function doAlt1DeCompression(compressedUint8: Uint8Array, inverseDictionary: Map<number, string>): string {
  //Does the decompression without this packing
  const commpressedArray = inEffConvertToNumberArray(compressedUint8);
  const message = doStringDecompression(commpressedArray, inverseDictionary);
  return message;
}

/**
 * Decompresses using L-Z-W compression
 * @difference works the other compression algorithms combined
 * @param compressedUint8
 * @param inverseDictionary starting dictionary containing numbers and their corresponding letter
 * @returns
 */
export function doAltTotalDecompression(compressedUint8: Uint8Array, inverseDictionary: Map<number, string>): string {
  const commpressedArray = inEffConvertToNumberArray(compressedUint8);
  const message = doStringDecompression(commpressedArray, inverseDictionary);
  return message;
}

/**
 * Compresses using L-Z-W compression
 * @difference characters are taken in a more efficient manner
 * @param message
 * @param dictionary starting dictionary containing letters and their corresponding number
 * @returns
 */
export function doAlt2Compression(message: string, dictionary: Map<string, number>): Uint8Array {
  const dictionarySize = dictionary.size;
  //Uses a different compression algoritm
  const commpressedArray = doAlt2ArrayCompression(message, dictionary);
  return convertToUint8Array(commpressedArray, dictionarySize);
}

/**
 * Compresses using L-Z-W compression
 * @difference the differences of all other things combined
 * @param message
 * @param dictionary starting dictionary containing letters and their corresponding number
 * @returns
 */
export function doAltTotalCompression(message: string, dictionary: Map<string, number>): Uint8Array {
  const commpressedArray = doAlt2ArrayCompression(message, dictionary);
  return inEffConvertToUint8Array(commpressedArray);
}

/**
 * Compresses using L-Z-W compression
 * @param message
 * @param dictionary starting dictionary containing letters and their corresponding number
 * @returns
 */
export async function doCompressionFromLink(filelLink: string): Promise<Uint8Array> {
  const commpressedArray = fileToArray(filelLink);
  return inEffConvertToUint8Array(await commpressedArray);
}
