// @author Thomas Borry, Kobus Michielsen
// 2023-11-18

import { array } from 'zod';
import { getBit, setBit } from './bit-operations.mjs';
import { binaryToDecimal } from './conversion-operations.mjs';
import { uint8array } from '../protocol/common.mjs';

/**
 * This function MODIFIES an input dataArray so that the bits of the array are similar to the input bits.
 * @param bits an array with ones and zeros representing bits
 */

export function modifyBytes(bits: number[], dataArray: Uint8Array) {
  const byteLength = 8;
  for (let i = 0; i < bits.length; i++) {
    const byteIndex = Math.floor(i / byteLength);
    const bitIndex = i % byteLength;
    setBit(bits[i]!, 7 - bitIndex, byteIndex, dataArray);
  }
}

/**
 * This function MODIFIES an input dataArray so that the bits of the array are similar to the input bits.
 * @param bits string made from '1' and '0'
 */
export function modifyBytesFromString(bits: string, dataArray: Uint8Array) {
  const byteLength = 8;
  for (let i = 0; i < bits.length; i++) {
    const byteIndex = Math.floor(i / byteLength);
    const bitIndex = i % byteLength;
    setBit(Number(bits.charAt(i))!, 7 - bitIndex, byteIndex, dataArray);
  }
}

/**
 * This function CREATES a dataArray so that the bits of the array are similar to the input bits.
 * @param bits string made from '1' and '0'
 * @param dataArrayLength the length of the dataArray
 */
export function bytesFromStringAlt2(bits: string, dataArrayLength: number): Uint8Array {
  const byteLength = 8;
  const dataArray = new Uint8Array(dataArrayLength);
  for (let i = 0; i < bits.length; i += byteLength) {
    dataArray[i / byteLength] = binaryToDecimal(bits.substring(i, i + byteLength).padEnd(8, '0'));
  }
  return dataArray;
}

/**
 * This function reads the bits of an input dataArray. It reads in total 'bitStreamLength' bits.
 * @param bitStreamLength the amount of bits read
 * @param dataArray the dataArray where the info is read from
 * @returns an array with ones and zeros representing bits
 */
export function readBytes(bitStreamLength: number, dataArray: Uint8Array): number[] {
  const byteLength = 8;
  const bitStream: number[] = new Array<number>(bitStreamLength);
  let i = 0;
  while (i < bitStreamLength) {
    const byteIndex = Math.floor(i / byteLength);
    const bitIndex = i % byteLength;
    const bit = getBit(7 - bitIndex, byteIndex, dataArray);
    bitStream[i] = bit;
    i++;
  }
  bitStream.slice(0, i);
  return bitStream;
}

/**
 * This function reads the bits of an input dataArray. It reads in total 'bitStreamLength' bits.
 * @param bitStreamLength the amount of bits read
 * @param dataArray the dataArray where the info is read from
 * @returns string made from '1' and '0'
 */
export function readBytesAsString(bitStreamLength: number, dataArray: Uint8Array): string {
  const byteLength = 8;
  let bitStream: string = '';
  let i = 0;
  while (i < bitStreamLength) {
    const byteIndex = Math.floor(i / byteLength);
    const bitIndex = i % byteLength;
    const bit = getBit(7 - bitIndex, byteIndex, dataArray);
    bitStream = bitStream.concat(String(bit));
    i++;
  }
  bitStream.slice(0, i);
  return bitStream;
}
