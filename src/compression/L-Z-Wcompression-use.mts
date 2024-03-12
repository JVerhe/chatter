// @author Kobus Michielsen
// 2024-02-21

import { log } from 'console';
import {
  doStringDecompression,
  doArrayCompression,
  doAlt1ArrayCompression,
  convertToUint8Array,
  convertToNumberArray,
} from './L-Z-Wcompression-functions.mjs';
import {
  bytesToBase64,
  base64ToBytes,
  inEffConvertToNumberArray,
  inEffConvertToUint8Array,
} from './conversion-operations.mjs';

export function doCompression(message: string, dictionary: Map<string, number>): string {
  const dictionarySize = dictionary.size;
  //console.log(message);
  const commpressedArray = doArrayCompression(message, dictionary);
  //console.log(commpressedArray);
  const compressedUint8 = convertToUint8Array(commpressedArray, dictionarySize);
  //console.log('LZW', compressedUint8);
  const compressedB64 = bytesToBase64(compressedUint8);
  //console.log('LZW');
  //console.log(compressedB64);
  return compressedB64;
}

export function doDeCompression(compressedB64: string, inverseDictionary: Map<number, string>): string {
  const inverseDictionarySize = inverseDictionary.size;
  //console.log(compressedB64);
  const compressedUint8 = base64ToBytes(compressedB64);
  //console.log(compressedUint8);
  const commpressedArray = convertToNumberArray(compressedUint8, inverseDictionarySize);
  //console.log(commpressedArray);
  const message = doStringDecompression(commpressedArray, inverseDictionary);
  //console.log(message);
  return message;
}

export function doAlt1Compression(message: string, dictionary: Map<string, number>): string {
  //console.log(message);
  const commpressedArray = doArrayCompression(message, dictionary);
  //console.log(commpressedArray);
  const compressedUint8 = inEffConvertToUint8Array(commpressedArray);
  //console.log('Alt1', compressedUint8);
  const compressedB64 = bytesToBase64(compressedUint8);
  //console.log('Alt1');
  //console.log(compressedB64);
  return compressedB64;
}

export function doAlt1DeCompression(compressedB64: string, inverseDictionary: Map<number, string>): string {
  //console.log(compressedB64);
  const compressedUint8 = base64ToBytes(compressedB64);
  //console.log(compressedUint8);
  const commpressedArray = inEffConvertToNumberArray(compressedUint8);
  //console.log(commpressedArray);
  const message = doStringDecompression(commpressedArray, inverseDictionary);
  //console.log(message);
  return message;
}

//Only compression algoritm changed, not decompression, uses base decompression
export function doAlt2Compression(message: string, dictionary: Map<string, number>): string {
  const dictionarySize = dictionary.size;
  //console.log(message);
  const commpressedArray = doAlt1ArrayCompression(message, dictionary);
  //console.log(commpressedArray);
  const compressedUint8 = convertToUint8Array(commpressedArray, dictionarySize);
  //console.log('Alt1', compressedUint8);
  const compressedB64 = bytesToBase64(compressedUint8);
  //console.log('Alt1');
  //console.log(compressedB64);
  return compressedB64;
}

//Only compression algoritm changed, not decompression, uses base decompression
export function doAltTotalCompression(message: string, dictionary: Map<string, number>): string {
  //console.log(message);
  const commpressedArray = doAlt1ArrayCompression(message, dictionary);
  //console.log(commpressedArray);
  const compressedUint8 = inEffConvertToUint8Array(commpressedArray);
  //console.log('Alt1', compressedUint8);
  const compressedB64 = bytesToBase64(compressedUint8);
  //console.log('Alt1');
  //console.log(compressedB64);
  return compressedB64;
}

export function doAltTotalDeCompression(compressedB64: string, inverseDictionary: Map<number, string>): string {
  //console.log(compressedB64);
  const compressedUint8 = base64ToBytes(compressedB64);
  //console.log(compressedUint8);
  const commpressedArray = inEffConvertToNumberArray(compressedUint8);
  //console.log(commpressedArray);
  const message = doStringDecompression(commpressedArray, inverseDictionary);
  //console.log(message);
  return message;
}
