// @author Kobus Michielsen
// 2024-02-21

import { log } from 'console';
import {
  doStringDecompression,
  doArrayCompression,
  convertToUint8Array,
  bytesToBase64,
  base64ToBytes,
  convertToNumberArray,
} from './L-Z-Wcompression-functions.mjs';

export function doCompression(message: string, dictionary: Map<string, number>): string {
  const dictionarySize = dictionary.size;
  //console.log(message);
  const commpressedArray = doArrayCompression(message, dictionary);
  //console.log(commpressedArray);
  const compressedUint8 = convertToUint8Array(commpressedArray, dictionarySize);
  //console.log(compressedUint8);
  const compressedB64 = bytesToBase64(compressedUint8);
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
