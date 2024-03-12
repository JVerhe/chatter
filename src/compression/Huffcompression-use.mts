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
} from './Huffcompression-functions.mjs';

/*
 * This function translates a message to a corresponding bit stream using Huffman coding
 * It returns the bitstream in an Uint8Array, the length of the bitstream and the frequencytable of every character in the original message, so that it can be used in the decompression-function.
 */
export function doCompression(
  message: string,
  loadingBar: EventEmitter,
): [Uint8Array, number, [string, number][], number] {
  // console.log(' - Initializing compression process.');
  if (loadingBar !== undefined) {
    loadingBar.emit('init');
  }
  const frequencyTable = MakeFrequencyTable(message);
  const nodeTable = MakeNodeTable(frequencyTable);
  const startNode = MakeTree(nodeTable);
  const valueToBitRepresentation = assignBits(startNode, new Map<'', number[]>(), new Map<number[], ''>())[0];

  // console.log(' - Ready for compression.');
  const byteStreamInformation = createByteStream(message, valueToBitRepresentation, loadingBar);
  const byteStream = byteStreamInformation[0];
  const bitStreamLength = byteStreamInformation[1];

  // console.log(' - finished');
  const totalBytes = byteStream.length + 9 * frequencyTable.length + 8; // for frequency table: 1 byte for the character + 8 bytes for the count, 8 bytes for the length-parameter
  const compressionRate = message.length / totalBytes;

  // console.log('- Transfered the file with compression rate ' + compressionRate.toFixed(2) + '.');
  if (loadingBar !== undefined) {
    loadingBar.emit('rate', compressionRate.toFixed(2));
  }
  return [byteStream, bitStreamLength, frequencyTable, compressionRate];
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
  console.log(' - Initializing decompression process.');
  const nodeTable = MakeNodeTable(frequencyTable);
  const startNode = MakeTree(nodeTable);
  const bitRepresentationToValue = assignBits(startNode, new Map<'', number[]>(), new Map<number[], ''>())[1];
  console.log(' - Ready for decompression.');
  const message = createMessage(byteStream, bitRepresentationToValue, bitStreamLength);
  console.log(' - finished');
  const totalBytes = byteStream.length + 9 * frequencyTable.length + 8; // for frequency table: 1 byte for the character + 8 bytes for the count, 8 bytes for the length-parameter
  const compressionRate = message.length / totalBytes;
  return [message, compressionRate];
}

/**
 * Set up a loadingbar for the compression
 */
export function setUpLoadingBar() {
  const loadingProgressEmitter = new EventEmitter();
  let progress = 1;

  loadingProgressEmitter.on('load', () => {
    progress += 1;
    const left = 20 - progress;
    const percentage = progress * 5;
    if (left >= 0) {
      process.stdout.write('\r[' + '*'.repeat(progress) + ' '.repeat(left) + ']' + '   ' + `%${percentage}`);
    }
    if (left === 0) {
      process.stdout.write('\r[' + '*'.repeat(progress) + ' '.repeat(left) + ']' + '   ' + `%${percentage}`);
    }
  });

  loadingProgressEmitter.on('init', () => {
    process.stdout.write('[' + ' '.repeat(20) + ']');
  });

  // Currently not in use
  loadingProgressEmitter.on('end', () => {
    progress = 0;
    console.log('\n> Transfering File...');
  });

  loadingProgressEmitter.on('rate', (rate) => {
    console.log('\n> Transfered the file with compression rate ' + rate);
  });

  return loadingProgressEmitter;
}
