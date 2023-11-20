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
<<<<<<< HEAD
<<<<<<< HEAD
console.log('Compression rate: ' + doDecompression(byteStream, bitStreamLength, frequencyTable)[1]); // Compression rate ~= 2.18
=======
console.log('Compression rate: ' + doDecompression(byteStream, bitStreamLength, frequencyTable)[1]); // Compression rate ~= 0.901
>>>>>>> 0109f4e (Don't add extra byte when multiple of 8 + fix compression rate)
=======
console.log('Compression rate: ' + doDecompression(byteStream, bitStreamLength, frequencyTable)[1]); // Compression rate ~= 0.901
>>>>>>> database-scheduler
*/

import {
  MakeFrequencyTable,
  MakeNodeTable,
  MakeTree,
  assignBits,
  createByteStream,
  createMessage,
} from './compression-functions.mjs';

/*
 * This function translates a message to a corresponding bit stream using Huffman coding
 * It returns the bitstream in an Uint8Array, the length of the bitstream and the frequencytable of every character in the original message, so that it can be used in the decompression-function.
 */
export function doCompression(message: string): [Uint8Array, number, [string, number][]] {
  const frequencyTable = MakeFrequencyTable(message);
  const nodeTable = MakeNodeTable(frequencyTable);
  const startNode = MakeTree(nodeTable);
  const valueToBitRepresentation = assignBits(startNode, new Map<'', number[]>(), new Map<number[], ''>())[0];
  const byteStreamInformation = createByteStream(message, valueToBitRepresentation);
  const byteStream = byteStreamInformation[0];
  const bitStreamLength = byteStreamInformation[1];
  return [byteStream, bitStreamLength, frequencyTable];
}

/*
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
  const compressionRate = (byteStream.length + 9 * frequencyTable.length) / message.length; // 1 byte for the character, 8 bytes for the count
  return [message, compressionRate];
}
