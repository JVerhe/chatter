// @author Thomas Borry
// 2023-11-18

/*
 * Example of how you can implement the compression-decompression algorithm
 */
/* const message =
  'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.';
const compressionInformation = doCompression(message);
const byteStream = compressionInformation[0]!;
const bitStreamLength = compressionInformation[1];
const frequencyTable = compressionInformation[2];
console.log('Message: ' + doDecompression(byteStream, bitStreamLength, frequencyTable)[0]); // Original message
console.log('Compression rate: ' + doDecompression(byteStream, bitStreamLength, frequencyTable)[1]); // Compression rate ~= ...
*/

import { EventEmitter } from 'node:events';
import {
  MakeFrequencyTable,
  MakeNodeTable,
  MakeTree,
  assignBits,
  createByteStream,
  createMessage,
  MakeTreeAlt1,
  MakeNodeTableAlt1,
  assignBitsAlt1,
  createByteStreamAlt1,
  createByteStreamAlt2,
  createMessageAlt1,
} from './Huffcompression-functions.mjs';
import { bytesToBase64, base64ToBytes } from './conversion-operations.mjs';
import { inEffConvertToUint8Array } from './conversion-operations.mjs';

/*
 * This function translates a message to a corresponding bit stream using Huffman coding
 * It returns the bitstream in an Uint8Array, the length of the bitstream and the frequencytable of every character in the original message, so that it can be used in the decompression-function.
 */
export function doCompression(
  message: string,
  loadingBar?: EventEmitter,
): [string, number, [string, number][], number] {
  //console.log(' - Initializing compression process.');
  loadingBar?.emit('init');
  const frequencyTable = MakeFrequencyTable(message);
  const nodeTable = MakeNodeTable(frequencyTable);
  const startNode = MakeTree(nodeTable);
  const valueToBitRepresentation = assignBits(startNode, new Map<'', number[]>(), new Map<number[], ''>())[0];

  //console.log(' - Ready for compression.');
  const byteStreamInformation = createByteStream(message, valueToBitRepresentation, loadingBar);
  const byteStream = byteStreamInformation[0];
  const bitStreamLength = byteStreamInformation[1];
  //console.log(' - finished');
  const totalBytes = byteStream.length + 9 * frequencyTable.length + 8; // for frequency table: 1 byte for the character + 8 bytes for the count, 8 bytes for the length-parameter
  const compressionRate = message.length / totalBytes;
  //console.log('- Transfered the file with compression rate ' + compressionRate.toFixed(2) + '.');
  loadingBar?.emit('rate', compressionRate.toFixed(2));
  //console.log(byteStream);
  //console.log(bytesToBase64(byteStream));
  return [bytesToBase64(byteStream), bitStreamLength, frequencyTable, compressionRate];
}

/*
 * This function translates a bitstream back to the corresponding message using Huffman coding. It expects the bitstream as an Uint8Array.
 * It returns the original sent message together with the obtained compression rate.
 */
export function doDecompression(
  stringStream: string,
  bitStreamLength: number,
  frequencyTable: [string, number][],
  loadingBar?: EventEmitter,
): [string, number] {
  const byteStream = base64ToBytes(stringStream);
  //console.log(' - Initializing decompression process.');
  loadingBar?.emit('init');
  const nodeTable = MakeNodeTable(frequencyTable);
  const startNode = MakeTree(nodeTable);
  const bitRepresentationToValue = assignBits(startNode, new Map<'', number[]>(), new Map<number[], ''>())[1];
  //console.log(' - Ready for decompression.');
  const message = createMessage(byteStream, bitRepresentationToValue, bitStreamLength, loadingBar);
  //console.log(' - finished');
  const totalBytes = byteStream.length + 9 * frequencyTable.length + 8; // for frequency table: 1 byte for the character + 8 bytes for the count, 8 bytes for the length-parameter
  const compressionRate = message.length / totalBytes;
  return [message, compressionRate];
}

/*
 * This function currently does not work
 */
export function doCompressionAlt1(message: string): [string, number, [string, number][]] {
  //console.log(' - Initializing compression process.');
  const frequencyTable = MakeFrequencyTable(message);
  const nodeTable = MakeNodeTableAlt1(frequencyTable);
  const startNode = MakeTreeAlt1(nodeTable);
  const valueToBitRepresentation = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0];
  //console.log(' - Ready for compression.');
  const byteStreamInformation = createByteStreamAlt1(message, valueToBitRepresentation);
  const byteStream = byteStreamInformation[0];
  const bitStreamLength = byteStreamInformation[1];

  return [bytesToBase64(byteStream), bitStreamLength, frequencyTable];
}

/*
 * This function currently does not work
 */
export function doCompressionAlt2(message: string): [string, number, [string, number][]] {
  //console.log(' - Initializing compression process.');
  const frequencyTable = MakeFrequencyTable(message);
  const nodeTable = MakeNodeTableAlt1(frequencyTable);
  const startNode = MakeTreeAlt1(nodeTable);
  const valueToBitRepresentation = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0];
  //console.log(' - Ready for compression.');
  const byteStreamInformation = createByteStreamAlt2(message, valueToBitRepresentation);
  const byteStream = byteStreamInformation[0];
  const bitStreamLength = byteStreamInformation[1];
  return [bytesToBase64(byteStream), bitStreamLength, frequencyTable];
}

/*
 * This function translates a bitstream back to the corresponding message using Huffman coding. It expects the bitstream as an Uint8Array.
 * It returns the original sent message together with the obtained compression rate.
 */
export function doDecompressionAlt1(
  stringStream: string,
  bitStreamLength: number,
  frequencyTable: [string, number][],
): [string, number] {
  const byteStream = base64ToBytes(stringStream);
  //console.log(' - Initializing decompression process.');
  const nodeTable = MakeNodeTableAlt1(frequencyTable);
  const startNode = MakeTreeAlt1(nodeTable);
  const bitRepresentationToValue = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[1];
  //console.log(' - Ready for decompression.');
  const message = createMessageAlt1(byteStream, bitRepresentationToValue, bitStreamLength);
  //console.log(' - finished');
  const totalBytes = byteStream.length + 9 * frequencyTable.length + 8; // for frequency table: 1 byte for the character + 8 bytes for the count, 8 bytes for the length-parameter
  const compressionRate = message.length / totalBytes;
  return [message, compressionRate];
}
