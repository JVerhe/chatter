// @author Kobus Michielsen
// 2024-02-21

import { log } from 'console';
import {
  doStringDecompression,
  doArrayCompression,
  doAlt2ArrayCompression,
  convertToUint8Array,
  convertToNumberArray,
} from './L-Z-Wcompression-functions.mjs';
import {
  bytesToBase64,
  base64ToBytes,
  inEffConvertToNumberArray,
  inEffConvertToUint8Array,
} from './conversion-operations.mjs';
import { decode, encode } from 'cborg';

export function doCompression(message: string, dictionary: Map<string, number>): string {
  const dictionarySize = dictionary.size;
  const commpressedArray = doArrayCompression(message, dictionary);
  const compressedUint8 = convertToUint8Array(commpressedArray, dictionarySize);
  const compressedB64 = bytesToBase64(compressedUint8);
  return compressedB64;
}

export function doDeCompression(compressedB64: string, inverseDictionary: Map<number, string>): string {
  const inverseDictionarySize = inverseDictionary.size;
  const compressedUint8 = base64ToBytes(compressedB64);
  const commpressedArray = convertToNumberArray(compressedUint8, inverseDictionarySize);
  const message = doStringDecompression(commpressedArray, inverseDictionary);
  return message;
}

export function doAlt1Compression(message: string, dictionary: Map<string, number>): string {
  const commpressedArray = doArrayCompression(message, dictionary);
  //Uses convertToUint8Array without packing the bits together
  const compressedUint8 = inEffConvertToUint8Array(commpressedArray);
  const compressedB64 = bytesToBase64(compressedUint8);
  return compressedB64;
}

export function doAlt1DeCompression(compressedB64: string, inverseDictionary: Map<number, string>): string {
  const compressedUint8 = base64ToBytes(compressedB64);
  //Does the decompression without this packing
  const commpressedArray = inEffConvertToNumberArray(compressedUint8);
  const message = doStringDecompression(commpressedArray, inverseDictionary);
  return message;
}

//Only compression algoritm changed, not decompression, uses base decompression
export function doAlt2Compression(message: string, dictionary: Map<string, number>): string {
  const dictionarySize = dictionary.size;
  //Uses a different compression algoritm
  const commpressedArray = doAlt2ArrayCompression(message, dictionary);
  const compressedUint8 = convertToUint8Array(commpressedArray, dictionarySize);
  const compressedB64 = bytesToBase64(compressedUint8);
  return compressedB64;
}

//The total result of all improvements
export function doAltTotalCompression(message: string, dictionary: Map<string, number>): string {
  const commpressedArray = doAlt2ArrayCompression(message, dictionary);
  const compressedUint8 = inEffConvertToUint8Array(commpressedArray);
  const compressedB64 = bytesToBase64(compressedUint8);
  return compressedB64;
}

//The total result of all improvements
export function doAltTotalDeCompression(compressedB64: string, inverseDictionary: Map<number, string>): string {
  const compressedUint8 = base64ToBytes(compressedB64);
  const commpressedArray = inEffConvertToNumberArray(compressedUint8);
  const message = doStringDecompression(commpressedArray, inverseDictionary);
  return message;
}
