// @author Thomas Borry, Florian De Smedt, Kobus Michielsen
// 2023-11-18

import type { StringValidation } from 'zod';
import {
  modifyBytes,
  modifyBytesFromString,
  bytesFromStringAlt2,
  readBytes,
  readBytesAsString,
} from './byte-operations.mjs';
import { Node } from './node.mjs';
import { NodeAlt1 } from './nodeAlt1.mjs';
import { binaryToDecimal } from './conversion-operations.mjs';
import type EventEmitter from 'node:events';

/**
 * This function creates an array of tuples.
 * Each tuple contains a value of the gives string and the number of occurences of that value in a given string.
 * The array is sorted, based on the count of each value. The lowest value is at the end of the array.
 * This function will be used to create a compression tree later
 * @param data the message of which the frequency needs to be known
 * @returns
 */
export function oldMakeFrequencyTable(data: string): [string, number][] {
  const dict: Map<string, number> = new Map<string, number>();
  for (const letter of data) {
    if (dict.has(letter)) {
      const count: number = dict.get(letter)!;
      dict.set(letter, count + 1);
    } else {
      dict.set(letter, 1);
    }
  }
  const result = sortTable(dict);
  return result;
}

/**
 * This function uses a frequency table to create a table of all nodes. It gives each node the rigth value and count and adds a unique ID.
 * @param table an array sorted in decreasing order
 * @returns
 */
export function oldMakeNodeTable(table: [string, number][]): Node[] {
  const nodeTable: Node[] = new Array<Node>(table.length);
  for (let i = 0; i < table.length; i++) {
    nodeTable[i] = new Node(table[i]![0], table[i]![1], i + 1);
  }
  return nodeTable;
}

/**
 * This function is a helper function of frequencyTable.
 * It sorts a given map that holds a value and a count, from high to low (based on the count).
 * @param dict that holds each letter as key and a number as value
 * @returns an array sorted in decreasing order
 */
export function oldsortTable(dict: Map<string, number>): [string, number][] {
  const result: [string, number][] = Array.from(dict).sort((a, b) => b[1] - a[1]);
  return result;
}

/**
 * This function recursively asigns a bit representation to all lead nodes.
 * The recursive algorithm gives every left branch of a given tree the value '1' and every right branch the value '0'.
 * In that way, every leaf node will have a bit representation that consists of ones and zeros. (for example: '101101')
 * The result of this function gives to maps, the first for value -> bit representation and the second for the other direction.
 * @returns 2 maps containing the translation from value -> bitrepresentation and bitrepresentation -> value
 * @bug faulty values if parent bits are not configured good
 */

export function oldAssignBits(
  parentNode: Node,
  valueToBitRepresentation: Map<string, number[]>,
  bitrepresentationToValue: Map<number[], string>,
): [Map<string, number[]>, Map<number[], string>] {
  if (parentNode.getValue() !== '') {
    valueToBitRepresentation.set(parentNode.getValue(), parentNode.getBitRepresentation());
    bitrepresentationToValue.set(parentNode.getBitRepresentation(), parentNode.getValue());
  } else {
    parentNode.getLeft().setBitRepresentation([...parentNode.getBitRepresentation(), ...[1]]);
    parentNode.getRight().setBitRepresentation([...parentNode.getBitRepresentation(), ...[0]]);
    assignBits(parentNode.getLeft(), valueToBitRepresentation, bitrepresentationToValue);
    assignBits(parentNode.getRight(), valueToBitRepresentation, bitrepresentationToValue);
  }
  return [valueToBitRepresentation, bitrepresentationToValue];
}

/**
 * This function creates an array of tuples.
 * Each tuple contains a value of the gives string and the number of occurences of that value in a given string.
 * The array is sorted, based on the count of each value. The lowest value is at the end of the array.
 * This function will be used to create a compression tree later
 * @param data the message of which the frequency needs to be known
 * @returns
 */
export function MakeFrequencyTable(data: string): [string, number][] {
  const dict: Map<string, number> = new Map<string, number>();
  for (const letter of data) {
    const count = dict.get(letter) ?? 0;
    dict.set(letter, count + 1);
  }
  return sortTable(dict);
}

/**
 * This function is a helper function of frequencyTable.
 * It sorts a given map that holds a value and a count, from high to low (based on the count).
 * @param dict that holds each letter as key and a number as value
 * @returns an array sorted in decreasing order
 */
export function sortTable(dict: Map<string, number>): [string, number][] {
  return Array.from(dict).sort((a, b) => b[1] - a[1]);
}

/**
 * This function uses a frequency table to create a table of all nodes. It gives each node the rigth value and count and adds a unique ID.
 * @param table an array sorted in decreasing order
 * @returns
 */
export function MakeNodeTable(table: [string, number][]): Node[] {
  return table.map(([letter, number], idx) => {
    return new Node(letter, number, idx + 1);
  });
}

/**
 * This function creates a tree that combines all nodes of the node table.
 * Every iteration, the 2 nodes with the lowest counts will be linked to a self made parent node, so that those 2 nodes become left and right.
 * @param nodeTable a node table that is already sorted
 * @returns the root node of the tree.
 */
export function MakeTree(nodeTable: Node[]): Node {
  let NumberOfNodes = nodeTable.length;
  for (let i = nodeTable.length - 1; i > 0; i--) {
    const node1: Node = nodeTable[i]!;
    const node2: Node = nodeTable[i - 1]!;
    NumberOfNodes += 1;
    const sum: Node = new Node('', node1.getCount() + node2.getCount(), NumberOfNodes);
    sum.setLeft(node1);
    sum.setRight(node2);
    nodeTable = insertNode(nodeTable, sum, i - 1);
  }
  return nodeTable[0]!;
}

/**
 * This function is a helper function of MakeTree.
 * Starting from a certain point in the array, it replaces the last node of the sub-array by the new node and inserts the node on the right place, so that the array is sorted.
 */
export function insertNode(nodeTable: Node[], newNode: Node, startIndex: number): Node[] {
  let i = startIndex;
  while (i >= 0 && newNode.getCount() > nodeTable[i]!.getCount()) {
    nodeTable[i + 1] = nodeTable[i]!;
    i -= 1;
  }
  nodeTable[i + 1] = newNode;
  return nodeTable;
}

/**
 * This function recursively asigns a bit representation to all lead nodes.
 * The recursive algorithm gives every left branch of a given tree the value '1' and every right branch the value '0'.
 * In that way, every leaf node will have a bit representation that consists of ones and zeros. (for example: '101101')
 * The result of this function gives to maps, the first for value -> bit representation and the second for the other direction.
 * @returns 2 maps containing the translation from value -> bitrepresentation and bitrepresentation -> value
 * @bugfix
 * @alternative change nodetree to contain dummy values
 */

export function assignBits(
  parentNode: Node,
  valueToBitRepresentation: Map<string, number[]>,
  bitrepresentationToValue: Map<number[], string>,
): [Map<string, number[]>, Map<number[], string>] {
  if (parentNode !== undefined) {
    if (parentNode.getValue() !== '') {
      valueToBitRepresentation.set(parentNode.getValue(), parentNode.getBitRepresentation());
      bitrepresentationToValue.set(parentNode.getBitRepresentation(), parentNode.getValue());
    } else {
      parentNode.getLeft().setBitRepresentation([...parentNode.getBitRepresentation(), ...[1]]);
      parentNode.getRight().setBitRepresentation([...parentNode.getBitRepresentation(), ...[0]]);
      assignBits(parentNode.getLeft(), valueToBitRepresentation, bitrepresentationToValue);
      assignBits(parentNode.getRight(), valueToBitRepresentation, bitrepresentationToValue);
    }

    //This bit was added to the original function by revision team
    if (parentNode.getValue() !== '' && parentNode.getBitRepresentation().length === 0) {
      valueToBitRepresentation.set(parentNode.getValue(), [1]);
      bitrepresentationToValue.set([1], parentNode.getValue());
    }
    return [valueToBitRepresentation, bitrepresentationToValue];
  }
  return [new Map<string, number[]>(), new Map<number[], string>()];
}

/**
 * This function expects a string of characters and a map that holds the bit representations of those characters as input.
 * It creates a byte stream in the form of a Uint8Array and returns it together with the bitstream length.
 * @param inputstring the original message
 * @param valueToBitRepresentation a map containing the translation value -> bitrepresentation
 * @returns an array containing 0. the compressed message 1. the length of the compressed message
 */
export function createByteStream(
  inputstring: string,
  valueToBitRepresentation: Map<string, number[]>,
): [Uint8Array, number] {
  const byteLength = 8;
  let bitStream: number[] = new Array<number>(byteLength * inputstring.length); // This will be probably too long, bit this way you don't need to make
  let bitStreamLength = 0;
  for (const char of inputstring) {
    const bitRepresentation = valueToBitRepresentation.get(char)!;
    for (const bit of bitRepresentation) {
      bitStream[bitStreamLength] = bit;
      bitStreamLength += 1;
    }
  }
  bitStream = bitStream.slice(0, bitStreamLength);
  let byteStreamLength = -1;

  byteStreamLength = Math.ceil(bitStreamLength / byteLength);

  const byteStream = new Uint8Array(byteStreamLength);
  modifyBytes(bitStream, byteStream);

  return [byteStream, bitStreamLength];
}

/**
 * This function translates a given byte stream back to the original message.
 * It expects a byte stream, the length of the bit stream and a map in which every bit representation points to a character as input.
 * After iterating over the bit stream and checking if a bit representation is the representation of a character, it returns the original message.
 */
export function createMessage(
  byteStream: Uint8Array,
  bitrepresentationToValue: Map<number[], string>,
  bitStreamLength: number,
): string {
  const byteLength = 8;
  let message = '';
  const bitRepresentation: number[] = new Array<number>(byteLength);
  const bitStream = readBytes(bitStreamLength, byteStream);
  let i = 0;
  for (const bit of bitStream) {
    bitRepresentation[i] = bit;
    i++;
    const informationOfCharacters = getInformationOfCharacters(bitRepresentation.slice(0, i), bitrepresentationToValue);
    const isCharacter = informationOfCharacters[0];
    if (isCharacter) {
      const character = informationOfCharacters[1];
      message += character;
      i = 0;
    }
  }
  return message;
}

/**
 * This function is a helper function of decompression. It checks if a given bit representation is the bit representation of a character.
 * It returns a boolean and the character if true.
 */
export function getInformationOfCharacters(
  possibleBitRepresentation: number[],
  bitrepresentationToValue: Map<number[], string>,
): [boolean, string] {
  for (const bitRepresentation of bitrepresentationToValue.keys()) {
    if (isEqualArray(bitRepresentation, possibleBitRepresentation))
      return [true, bitrepresentationToValue.get(bitRepresentation)!];
  }
  return [false, ''];
}

/**
 * checks if 2 arrays are equal i.e. the length is the same and the content is the same
 */
export function isEqualArray(array1: number[], array2: number[]): boolean {
  if (array1.length !== array2.length) return false;
  for (let i = 0; i < array1.length; i++) {
    if (array1[i] !== array2[i]) return false;
  }
  return true;
}

/*
The alternative functions are down here
*/

/**
 * This function recursively asigns a bit representation to all lead nodes.
 * The recursive algorithm gives every left branch of a given tree the value '1' and every right branch the value '0'.
 * In that way, every leaf node will have a bit representation that consists of ones and zeros. (for example: '101101')
 * The result of this function gives to maps, the first for value -> bit representation and the second for the other direction.
 * @difference bits are represented as strings and not arrays
 * @returns 2 maps containing the translation from value -> bitrepresentation and bitrepresentation -> value
 */
export function assignBitsAlt1(
  parentNode: NodeAlt1,
  valueToBitRepresentation: Map<string, string>,
  bitrepresentationToValue: Map<string, string>,
): [Map<string, string>, Map<string, string>] {
  if (parentNode !== undefined) {
    if (parentNode.getValue() !== '') {
      valueToBitRepresentation.set(parentNode.getValue(), parentNode.getBitRepresentation());
      bitrepresentationToValue.set(parentNode.getBitRepresentation(), parentNode.getValue());
    } else {
      parentNode.getLeft().setBitRepresentation(parentNode.getBitRepresentation().concat('1'));
      parentNode.getRight().setBitRepresentation(parentNode.getBitRepresentation().concat('0'));
      assignBitsAlt1(parentNode.getLeft(), valueToBitRepresentation, bitrepresentationToValue);
      assignBitsAlt1(parentNode.getRight(), valueToBitRepresentation, bitrepresentationToValue);
    }
    if (parentNode.getValue() !== '' && parentNode.getBitRepresentation().length === 0) {
      valueToBitRepresentation.set(parentNode.getValue(), '1');
      bitrepresentationToValue.set('1', parentNode.getValue());
    }
    return [valueToBitRepresentation, bitrepresentationToValue];
  }
  return [new Map<string, string>(), new Map<string, string>()];
}

/**
 * This function is a helper function of MakeTree.
 * Starting from a certain point in the array, it replaces the last node of the sub-array by the new node and inserts the node on the right place, so that the array is sorted.
 * @difference bits are represented as strings and not arrays
 */
export function insertNodeAlt1(nodeTable: NodeAlt1[], newNode: NodeAlt1, startIndex: number): NodeAlt1[] {
  let i = startIndex;
  while (i >= 0 && newNode.getCount() > nodeTable[i]!.getCount()) {
    nodeTable[i + 1] = nodeTable[i]!;
    i -= 1;
  }
  nodeTable[i + 1] = newNode;
  return nodeTable;
}

/**
 * This function creates a tree that combines all nodes of the node table.
 * Every iteration, the 2 nodes with the lowest counts will be linked to a self made parent node, so that those 2 nodes become left and right.
 * @difference bits are represented as strings and not arrays
 * @param nodeTable a node table that is already sorted
 * @returns the root node of the tree.
 */
export function MakeTreeAlt1(nodeTable: NodeAlt1[]): NodeAlt1 {
  let NumberOfNodes = nodeTable.length;
  for (let i = nodeTable.length - 1; i > 0; i--) {
    const node1: NodeAlt1 = nodeTable[i]!;
    const node2: NodeAlt1 = nodeTable[i - 1]!;
    NumberOfNodes += 1;
    const sum: NodeAlt1 = new NodeAlt1('', node1.getCount() + node2.getCount(), NumberOfNodes);
    sum.setLeft(node1);
    sum.setRight(node2);
    nodeTable = insertNodeAlt1(nodeTable, sum, i - 1);
  }
  return nodeTable[0]!;
}

/**
 * This function uses a frequency table to create a table of all nodes. It gives each node the rigth value and count and adds a unique ID.
 * @difference bits are represented as strings and not arrays
 * @param table an array sorted in decreasing order
 * @returns
 */
export function MakeNodeTableAlt1(table: [string, number][]): NodeAlt1[] {
  const nodeTable: NodeAlt1[] = new Array<NodeAlt1>(table.length);
  for (let i = 0; i < table.length; i++) {
    nodeTable[i] = new NodeAlt1(table[i]![0], table[i]![1], i + 1);
  }
  return nodeTable;
}

/**
 * This function expects a string of characters and a map that holds the bit representations of those characters as input.
 * It creates a byte stream in the form of a Uint8Array and returns it together with the bitstream length.
 * @difference bits are represented as strings and not arrays
 * @param inputstring the original message
 * @param valueToBitRepresentation a map containing the translation value -> bitrepresentation
 * @returns an array containing 0. the compressed message 1. the length of the compressed message
 */
export function createByteStreamAlt1(
  inputstring: string,
  valueToBitRepresentation: Map<string, string>,
): [Uint8Array, number] {
  const byteLength = 8;
  let bitStream: string = ''; // This will be probably too long, bit this way you don't need to make
  let bitStreamLength = 0;

  for (const char of inputstring) {
    const bitRepresentation = valueToBitRepresentation.get(char)!;
    bitStream = bitStream.concat(bitRepresentation);
    bitStreamLength += bitRepresentation.length;
  }

  const byteStreamLength = Math.ceil(bitStreamLength / byteLength);

  const byteStream = new Uint8Array(byteStreamLength);
  modifyBytesFromString(bitStream, byteStream);

  return [byteStream, bitStreamLength];
}

/**
 * This function expects a string of characters and a map that holds the bit representations of those characters as input.
 * It creates a byte stream in the form of a Uint8Array and returns it together with the bitstream length.
 * @difference bits are represented as strings and not arrays
 * @difference uses new Uint8Array function
 * @param inputstring the original message
 * @param valueToBitRepresentation a map containing the translation value -> bitrepresentation
 * @returns an array containing 0. the compressed message 1. the length of the compressed message
 */
export function createByteStreamAlt2(
  inputstring: string,
  valueToBitRepresentation: Map<string, string>,
): [Uint8Array, number] {
  const byteLength = 8;
  let bitStream: string = ''; // This will be probably too long, bit this way you don't need to make
  let bitStreamLength = 0;

  for (const char of inputstring) {
    const bitRepresentation = valueToBitRepresentation.get(char)!;
    bitStream = bitStream.concat(bitRepresentation);
    bitStreamLength += bitRepresentation.length;
  }
  const byteStreamLength = Math.ceil(bitStreamLength / byteLength);

  const byteStream = bytesFromStringAlt2(bitStream, byteStreamLength);

  return [byteStream, bitStreamLength];
}

/**
 * This function expects a string of characters and a map that holds the bit representations of those characters as input.
 * It creates a byte stream in the form of a Uint8Array and returns it together with the bitstream length.
 * @difference uses a buffer, numbers are build up to 8 bits and then pushed when 8 bits are added
 * @param inputstring the original message
 * @param valueToBitRepresentation a map containing the translation value -> bitrepresentation
 * @returns an array containing 0. the compressed message 1. the length of the compressed message
 */
export function createByteStreamAlt3(
  inputstring: string,
  valueToBitRepresentation: Map<string, number[]>,
): [Uint8Array, number] {
  let bitStreamLength = 0;
  const array = [];

  let buffer = 0;
  let buffered_bits = 0;
  for (const char of inputstring) {
    const bitRepresentation = valueToBitRepresentation.get(char)!;
    bitStreamLength += bitRepresentation.length;
    for (const bit of bitRepresentation) {
      buffer = (buffer << 1) | bit;
      buffered_bits += 1;
      if (buffered_bits === 8) {
        array.push(buffer);
        buffered_bits = 0;
        buffer = 0;
      }
    }
  }
  if (buffered_bits > 0) {
    array.push(buffer << (8 - buffered_bits));
  }

  const byteStream = Uint8Array.of(...array);
  return [byteStream, bitStreamLength];
}

/**
 * This function translates a given byte stream back to the original message.
 * It expects a byte stream, the length of the bit stream and a map in which every bit representation points to a character as input.
 * After iterating over the bit stream and checking if a bit representation is the representation of a character, it returns the original message.
 * @difference bits are represented as strings and not arrays
 */
export function createMessageAlt1(
  byteStream: Uint8Array,
  bitrepresentationToValue: Map<string, string>,
  bitStreamLength: number,
): string {
  const byteLength = 8;
  let message = '';
  let bitRepresentation: string = '';
  const bitStream = readBytesAsString(bitStreamLength, byteStream);

  for (const bit of bitStream) {
    bitRepresentation = bitRepresentation.concat(bit);
    if (bitrepresentationToValue.has(bitRepresentation)) {
      message += bitrepresentationToValue.get(bitRepresentation);
      bitRepresentation = '';
    }
  }
  return message;
}

/**
 * This function translates a given byte stream back to the original message.
 * It expects a byte stream, the length of the bit stream and a map in which every bit representation points to a character as input.
 * After iterating over the bit stream and checking if a bit representation is the representation of a character, it returns the original message.
 * @difference bits are represented as strings and not arrays
 * @difference instead of taking bit by bit from the message and comparing that to the dictionary, we compare the things in the dictionary to the things in the message
 */
export function createMessageAlt2(
  byteStream: Uint8Array,
  bitrepresentationToValue: Map<string, string>,
  bitStreamLength: number,
): string {
  const byteLength = 8;
  let message = '';
  const bitStream = readBytesAsString(bitStreamLength, byteStream);

  let startAt = 0;

  while (startAt < bitStream.length) {
    for (const key of bitrepresentationToValue.keys()) {
      if (bitStream.startsWith(key, startAt)) {
        const value = bitrepresentationToValue.get(key);
        message += value;
        startAt += key.length || 1; //something strang happens here, an empty key has a value if it is the only node could have a value,
      }
    }
  }
  return message;
}

/**
 * This function translates a given byte stream back to the original message.
 * It expects a byte stream, the length of the bit stream and a map in which every bit representation points to a character as input.
 * After iterating over the bit stream and checking if a bit representation is the representation of a character, it returns the original message.
 * @difference bits are represented as strings and not arrays
 * @difference instead of taking bit by bit from the message and comparing that to the dictionary, we compare the things in the dictionary to the things in the message
 */
export function createMessageAlt2Break(
  byteStream: Uint8Array,
  bitrepresentationToValue: Map<string, string>,
  bitStreamLength: number,
): string {
  const byteLength = 8;
  let message = '';
  const bitStream = readBytesAsString(bitStreamLength, byteStream);
  bitrepresentationToValue = new Map([...bitrepresentationToValue.entries()].sort((a, b) => a[0].length - b[0].length));
  let startAt = 0;

  while (startAt < bitStream.length) {
    for (const key of bitrepresentationToValue.keys()) {
      if (bitStream.startsWith(key, startAt)) {
        const value = bitrepresentationToValue.get(key);
        message += value;
        startAt += key.length || 1; //something strang happens here, an empty key has a value if it is the only node could have a value,
        break;
      }
    }
  }
  return message;
}

/**
 * This function translates a given byte stream back to the original message.
 * It expects a byte stream, the length of the bit stream and a map in which every bit representation points to a character as input.
 * After iterating over the bit stream and checking if a bit representation is the representation of a character, it returns the original message.
 * @difference uses the tree structure inherent to Huffman to find the right word in O(sqrt(x)), this algoritm works directly from the tree structure and does not build the table
 */
export function createMessageAlt3(byteStream: Uint8Array, tree: Node, bitStreamLength: number): string {
  let message = '';
  const bitStream = readBytes(bitStreamLength, byteStream);
  let node = tree;
  for (const bit of bitStream) {
    if (bit === 1) {
      node = node.getLeft();
    } else {
      node = node.getRight();
    }
    if (node.getValue() !== '') {
      message += node.getValue();
      node = tree;
    }
  }
  return message;
}
