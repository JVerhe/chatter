// @author Thomas Borry
// 2023-11-17

import {
  MakeFrequencyTable,
  MakeNodeTable,
  MakeTree,
  assignBits,
  createBitStream,
  createMessage,
} from './compression-functions.mjs';

/*
 * This function translates a message to a corresponding bit stream using Huffman coding
 */
export function doCompression(message: string): [string, [string, number][]] {
  const frequencyTable = MakeFrequencyTable(message);
  const nodeTable = MakeNodeTable(frequencyTable);
  const startNode = MakeTree(nodeTable);
  const valueToBitRepresentation = assignBits(startNode, new Map<'', ''>(), new Map<'', ''>())[0];
  const bitStream = createBitStream(message, valueToBitRepresentation);
  return [bitStream, frequencyTable];
}

/*
 * This function translates a bitstream back to the corresponding message using Huffman coding
 */
export function doDecompression(bitStream: string, frequencyTable: [string, number][]) {
  const nodeTable = MakeNodeTable(frequencyTable);
  const startNode = MakeTree(nodeTable);
  const bitRepresentationToValue = assignBits(startNode, new Map<'', ''>(), new Map<'', ''>())[1];
  const message = createMessage(bitStream, bitRepresentationToValue);
  return message;
}
