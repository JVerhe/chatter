// @author Thomas Borry
// 2023-11-18

import { getBit, setBit } from './bit-operations.mjs';
import { binaryToDecimal } from './conversion-operations.mjs';

/*
 * This function modifies an input dataArray so that the bits of the array are similar to the input bits.
 */
export function modifyBytes(bits: number[], dataArray: Uint8Array) {
  const byteLength = 8;
  for (let i = 0; i < bits.length; i++) {
    const byteIndex = Math.floor(i / byteLength);
    const bitIndex = i % byteLength;
    setBit(bits[i]!, 7 - bitIndex, byteIndex, dataArray);
  }
}

/*
 * This function modifies an input dataArray so that the bits of the array are similar to the input bits.
 */
export function modifyBytesFromString(bits: string, dataArray: Uint8Array) {
  const byteLength = 8;
  for (let i = 0; i < bits.length; i++) {
    const byteIndex = Math.floor(i / byteLength);
    const bitIndex = i % byteLength;
    setBit(Number(bits.charAt(i))!, 7 - bitIndex, byteIndex, dataArray);
  }
}

/*
 * This function modifies an input dataArray so that the bits of the array are similar to the input bits.
 */
export function modifyBytesFromStringAlt2(bits: string, dataArray: Uint8Array) {
  const byteLength = 8;
  for (let i = 0; i < bits.length; i += byteLength) {
    dataArray[i] = binaryToDecimal(bits.substring(i, i + byteLength));
  }
  return dataArray;
}

/*
 * This function reads the bits of an input dataArray. It reads in total 'bitStreamLength' bits.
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

/*
 * This function reads the bits of an input dataArray. It reads in total 'bitStreamLength' bits.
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

/*
// Bytes worden van rechts naar links uitgelezen
const byteLength = 8;
const dataArray = new Uint8Array(2);
const bitstream = '1000111011101';
const bitArray = bitstream.split('');
const bits = bitArray.map((char) => parseInt(char, 10));

// Vul elke bit met een eigen inputbit

// Lees alle bits uit

console.log(dataArray);
*/
