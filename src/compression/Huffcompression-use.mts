// @author Thomas Borry, Kobus Michielsen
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
  createByteStreamAlt3,
  createMessageAlt3,
  createMessageAlt2,
  createMessageAlt2Break,
} from './Huffcompression-functions.mjs';

/**
 * This function translates a message to a corresponding bit stream using Huffman coding
 * It returns the bitstream in an Uint8Array, the length of the bitstream and the frequencytable of every character in the original message, so that it can be used in the decompression-function.
 */
export function doCompression(message: string): [Uint8Array, number, [string, number][], number] {
  const frequencyTable = MakeFrequencyTable(message);
  const nodeTable = MakeNodeTable(frequencyTable);
  const startNode = MakeTree(nodeTable);
  const valueToBitRepresentation = assignBits(startNode, new Map<'', number[]>(), new Map<number[], ''>())[0];

  const byteStreamInformation = createByteStream(message, valueToBitRepresentation);
  const byteStream = byteStreamInformation[0];
  const bitStreamLength = byteStreamInformation[1];

  const totalBytes = byteStream.length + 9 * frequencyTable.length + 8; // for frequency table: 1 byte for the character + 8 bytes for the count, 8 bytes for the length-parameter
  const compressionRate = message.length / totalBytes;

  return [byteStream, bitStreamLength, frequencyTable, compressionRate];
}

/**
 * This function translates a bitstream back to the corresponding message using Huffman coding. It expects the bitstream as an Uint8Array.
 * It returns the original sent message together with the obtained compression rate.
 */
export function doDecompression(
  byteStream: Uint8Array,
  bitStreamLength: number,
  frequencyTable: [string, number][],
): [string, number] {
  const nodeTable = MakeNodeTable(frequencyTable);
  const startNode = MakeTree(nodeTable);
  const bitRepresentationToValue = assignBits(startNode, new Map<'', number[]>(), new Map<number[], ''>())[1];

  const message = createMessage(byteStream, bitRepresentationToValue, bitStreamLength);

  const totalBytes = byteStream.length + 9 * frequencyTable.length + 8; // for frequency table: 1 byte for the character + 8 bytes for the count, 8 bytes for the length-parameter
  const compressionRate = message.length / totalBytes;
  return [message, compressionRate];
}

/*
The alternative functions are down here
*/

/**
 * This function translates a message to a corresponding bit stream using Huffman coding
 * It returns the bitstream in an Uint8Array, the length of the bitstream and the frequencytable of every character in the original message, so that it can be used in the decompression-function.
 * @difference represents bits as strings instead of arrays
 */
export function doCompressionAlt1(message: string): [Uint8Array, number, [string, number][]] {
  const frequencyTable = MakeFrequencyTable(message);
  const nodeTable = MakeNodeTableAlt1(frequencyTable);
  const startNode = MakeTreeAlt1(nodeTable);
  const valueToBitRepresentation = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0];

  const byteStreamInformation = createByteStreamAlt1(message, valueToBitRepresentation);
  const byteStream = byteStreamInformation[0];
  const bitStreamLength = byteStreamInformation[1];

  return [byteStream, bitStreamLength, frequencyTable];
}

/**
 * This function translates a message to a corresponding bit stream using Huffman coding
 * It returns the bitstream in an Uint8Array, the length of the bitstream and the frequencytable of every character in the original message, so that it can be used in the decompression-function.
 * @difference represents bits as strings instead of arrays
 * @difference uses new Uint8Array function
 */
export function doCompressionAlt2(message: string): [Uint8Array, number, [string, number][]] {
  const frequencyTable = MakeFrequencyTable(message);
  const nodeTable = MakeNodeTableAlt1(frequencyTable);
  const startNode = MakeTreeAlt1(nodeTable);
  const valueToBitRepresentation = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0];

  const byteStreamInformation = createByteStreamAlt2(message, valueToBitRepresentation);
  const byteStream = byteStreamInformation[0];
  const bitStreamLength = byteStreamInformation[1];

  return [byteStream, bitStreamLength, frequencyTable];
}

/**
 * This function translates a message to a corresponding bit stream using Huffman coding
 * It returns the bitstream in an Uint8Array, the length of the bitstream and the frequencytable of every character in the original message, so that it can be used in the decompression-function.
 * @difference uses a buffer
 */
export function doCompressionAlt3(message: string): [Uint8Array, number, [string, number][]] {
  const frequencyTable = MakeFrequencyTable(message);
  const nodeTable = MakeNodeTable(frequencyTable);
  const startNode = MakeTree(nodeTable);
  const valueToBitRepresentation = assignBits(startNode, new Map(), new Map())[0];

  const byteStreamInformation = createByteStreamAlt3(message, valueToBitRepresentation);
  const byteStream = byteStreamInformation[0];
  const bitStreamLength = byteStreamInformation[1];
  return [byteStream, bitStreamLength, frequencyTable];
}

/**
 * This function translates a bitstream back to the corresponding message using Huffman coding. It expects the bitstream as an Uint8Array.
 * It returns the original sent message together with the obtained compression rate.
 * @difference bits are represented as strings and not arrays
 */
export function doDecompressionAlt1(
  byteStream: Uint8Array,
  bitStreamLength: number,
  frequencyTable: [string, number][],
): string {
  const nodeTable = MakeNodeTableAlt1(frequencyTable);
  const startNode = MakeTreeAlt1(nodeTable);
  const bitRepresentationToValue = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[1];

  const message = createMessageAlt1(byteStream, bitRepresentationToValue, bitStreamLength);

  return message;
}

/**
 * This function translates a bitstream back to the corresponding message using Huffman coding. It expects the bitstream as an Uint8Array.
 * It returns the original sent message together with the obtained compression rate.
 * @difference bits are represented as strings and not arrays
 * @difference instead of taking bit by bit from the message and comparing that to the dictionary, we compare the things in the dictionary to the things in the message
 */
export function doDecompressionAlt2(
  byteStream: Uint8Array,
  bitStreamLength: number,
  frequencyTable: [string, number][],
): string {
  const nodeTable = MakeNodeTableAlt1(frequencyTable);
  const startNode = MakeTreeAlt1(nodeTable);
  const bitRepresentationToValue = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[1];

  const message = createMessageAlt2(byteStream, bitRepresentationToValue, bitStreamLength);
  return message;
}

/**
 * This function translates a bitstream back to the corresponding message using Huffman coding. It expects the bitstream as an Uint8Array.
 * It returns the original sent message together with the obtained compression rate.
 * @difference bits are represented as strings and not arrays
 * @difference instead of taking bit by bit from the message and comparing that to the dictionary, we compare the things in the dictionary to the things in the message
 */
export function doDecompressionAlt2Break(
  byteStream: Uint8Array,
  bitStreamLength: number,
  frequencyTable: [string, number][],
): string {
  const nodeTable = MakeNodeTableAlt1(frequencyTable);
  const startNode = MakeTreeAlt1(nodeTable);
  const bitRepresentationToValue = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[1];

  const message = createMessageAlt2Break(byteStream, bitRepresentationToValue, bitStreamLength);
  return message;
}

/**
 * This function translates a bitstream back to the corresponding message using Huffman coding. It expects the bitstream as an Uint8Array.
 * It returns the original sent message together with the obtained compression rate.
 * @difference uses the tree structure inherent to Huffman to find the right word in O(sqrt(x))
 */
export function doDecompressionAlt3(
  byteStream: Uint8Array,
  bitStreamLength: number,
  frequencyTable: [string, number][],
): [string, number] {
  const nodeTable = MakeNodeTable(frequencyTable);
  const startNode = MakeTree(nodeTable);

  const message = createMessageAlt3(byteStream, startNode, bitStreamLength);
  const totalBytes = byteStream.length + 9 * frequencyTable.length + 8; // for frequency table: 1 byte for the character + 8 bytes for the count, 8 bytes for the length-parameter
  const compressionRate = message.length / totalBytes;
  return [message, compressionRate];
}
