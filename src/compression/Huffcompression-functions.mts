// @author Thomas Borry, Florian De Smedt
// 2023-11-18

import type { EventEmitter } from 'node:stream';
import { modifyBytes, readBytes } from './byte-operations.mjs';
import type { StringValidation } from 'zod';
import {
  modifyBytes,
  modifyBytesFromString,
  modifyBytesFromStringAlt2,
  readBytes,
  readBytesAsString,
} from './byte-operations.mjs';
import { Node } from './node.mjs';
import { NodeAlt1 } from './nodeAlt1.mjs';
import { binaryToDecimal } from './conversion-operations.mjs';

/*
 * This function creates an array of tuples.
 * Each tuple contains a value of the gives string and the number of occurences of that value in a given string.
 * The array is sorted, based on the count of each value. The lowest value is at the end of the array.
 * This function will be used to create a compression tree later.
 */
export function MakeFrequencyTable(data: string): [string, number][] {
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

/*
 * This function is a helper function of frequencyTable.
 * It sorts a given map that holds a value and a count, from high to low (based on the count).
 */
export function sortTable(dict: Map<string, number>): [string, number][] {
  const result: [string, number][] = Array.from(dict).sort((a, b) => b[1] - a[1]);
  return result;
}

/*
 * This function uses a frequency table to create a table of all nodes. It gives each node the rigth value and count and adds a unique ID.
 */
export function MakeNodeTable(table: [string, number][]): Node[] {
  const nodeTable: Node[] = new Array<Node>(table.length);
  for (let i = 0; i < table.length; i++) {
    nodeTable[i] = new Node(table[i]![0], table[i]![1], i + 1);
  }
  return nodeTable;
}

/*
 * This function creates a tree that combines all nodes of the node table.
 * Every iteration, the 2 nodes with the lowest counts will be linked to a self made parent node, so that those 2 nodes become left and right.
 * The function expects a node table that is already sorted and gives back the root node of the tree.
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

/*
 * This function is a helper function of MakeTree.
 * Starting from a certain point in the array,
 *   it replaces the last node of the sub-array by the new node and inserts the node on the right place, so that the array is sorted.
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

/*
 * This function asigns a bit representation to all lead nodes.
 * The recursive algorithm gives every left branch of a given tree the value '1' and every right branch the value '0'.
 * In that way, every leaf node will have a bit representation that consists of ones and zeros. (for example: '101101')
 * The result of this function gives to maps, the first for value -> bit representation and the second for the other direction.
 */
export function assignBits(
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

/*
 * This function expects a string of characters and a map that holds the bit representations of those characters as input.
 * It creates a byte stream in the form of a Uint8Array and returns it together with the bitstream length.
 *
 * TODO Make progressbar load with argument.
 */
export function createByteStream(
  inputstring: string,
  valueToBitRepresentation: Map<string, number[]>,
  loadingBar?: EventEmitter,
): [Uint8Array, number] {
  const byteLength = 8;
  let bitStream: number[] = new Array<number>(byteLength * inputstring.length); // This will be probably too long, bit this way you don't need to make
  let bitStreamLength = 0;
  let progress = 1;
  const progressInterval = 0.05;
  let nextMilestone = 0;
  for (const char of inputstring) {
    const bitRepresentation = valueToBitRepresentation.get(char)!;
    for (const bit of bitRepresentation) {
      bitStream[bitStreamLength] = bit;
      bitStreamLength += 1;
    }
    if (progress / inputstring.length > nextMilestone) {
      // Give information about the compression proces
      const perc = (progress / inputstring.length) * 100;
      loadingBar?.emit('load', perc);
      nextMilestone += progressInterval;
    }

    progress++;*/
  }
  loadingBar?.emit('end');
  bitStream = bitStream.slice(0, bitStreamLength);
  let byteStreamLength = -1;
  if (bitStreamLength % byteLength === 0) {
    byteStreamLength = bitStreamLength / byteLength;
  } else {
    byteStreamLength = Math.floor(bitStreamLength / byteLength) + 1;
  }

  const byteStream = new Uint8Array(byteStreamLength);
  modifyBytes(bitStream, byteStream);

  return [byteStream, bitStreamLength];
}

/*
 * This function translates a given byte stream back to the original message.
 * It expects a byte stream, the length of the bit stream and a map in which every bit representation points to a character as input.
 * After iterating over the bit stream and checking if a bit representation is the representation of a character, it returns the original message.
 */
export function createMessage(
  byteStream: Uint8Array,
  bitrepresentationToValue: Map<number[], string>,
  bitStreamLength: number,
  loadingBar?: EventEmitter,
): string {
  const byteLength = 8;
  let message = '';
  const bitRepresentation: number[] = new Array<number>(byteLength);
  const bitStream = readBytes(bitStreamLength, byteStream);
  let i = 0;
  //let progress = 1;
  //const logPercentageInterval = 0.05;
  //let progressMark = 0.05;
  for (const bit of bitStream) {
    bitRepresentation[i] = bit;
    i++;
    const informationOfCharacters = getInformationOfCharacters(bitRepresentation.slice(0, i), bitrepresentationToValue);
    const isCharacter = informationOfCharacters[0];
    /*
    if (progress / bitStreamLength > progressMark) {
      // Give information about the compression proces
      const progress_mark2 = progressMark * 100;
      // const progress_print: string = progress_mark2.toFixed(2);
      loadingBar?.emit('load', progress_mark2);
      // process.stdout.write(' - ' + progress_print + '%');
      progressMark += logPercentageInterval;
    }
    progress++;*/
    if (isCharacter) {
      const character = informationOfCharacters[1];
      message += character;
      i = 0;
    }
  }
  loadingBar?.emit('end');
  return message;
}

/*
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

export function isEqualArray(array1: number[], array2: number[]): boolean {
  if (array1.length !== array2.length) return false;
  for (let i = 0; i < array1.length; i++) {
    if (array1[i] !== array2[i]) return false;
  }
  return true;
}

/*Not in use*/
export function createNumberArrayAlt1(
  inputstring: string,
  valueToBitRepresentation: Map<string, string>,
): Array<number> {
  const numberArray = new Array<number>();
  const quickLookupTable = new Map<string, number>();
  for (const char of inputstring) {
    if (quickLookupTable.has(char)) {
      numberArray.push(quickLookupTable.get(char)!);
    } else {
      const decimalValue = binaryToDecimal(valueToBitRepresentation.get(char)!);
      quickLookupTable.set(char, decimalValue);
      numberArray.push(decimalValue);
    }
  }
  return numberArray;
}

/*
 * This function asigns a bit representation to all lead nodes.
 * The recursive algorithm gives every left branch of a given tree the value '1' and every right branch the value '0'.
 * In that way, every leaf node will have a bit representation that consists of ones and zeros. (for example: '101101')
 * The result of this function gives to maps, the first for value -> bit representation and the second for the other direction.
 */
export function assignBitsAlt1(
  parentNode: NodeAlt1,
  valueToBitRepresentation: Map<string, string>,
  bitrepresentationToValue: Map<string, string>,
): [Map<string, string>, Map<string, string>] {
  if (parentNode.getValue() !== '') {
    valueToBitRepresentation.set(parentNode.getValue(), parentNode.getBitRepresentation());
    bitrepresentationToValue.set(parentNode.getBitRepresentation(), parentNode.getValue());
  } else {
    parentNode.getLeft().setBitRepresentation(parentNode.getBitRepresentation().concat('1'));
    parentNode.getRight().setBitRepresentation(parentNode.getBitRepresentation().concat('0'));
    assignBitsAlt1(parentNode.getLeft(), valueToBitRepresentation, bitrepresentationToValue);
    assignBitsAlt1(parentNode.getRight(), valueToBitRepresentation, bitrepresentationToValue);
  }
  return [valueToBitRepresentation, bitrepresentationToValue];
}

/*
 * This function is a helper function of MakeTree.
 * Starting from a certain point in the array,
 *   it replaces the last node of the sub-array by the new node and inserts the node on the right place, so that the array is sorted.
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

/*
 * This function creates a tree that combines all nodes of the node table.
 * Every iteration, the 2 nodes with the lowest counts will be linked to a self made parent node, so that those 2 nodes become left and right.
 * The function expects a node table that is already sorted and gives back the root node of the tree.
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

/*
 * This function uses a frequency table to create a table of all nodes. It gives each node the rigth value and count and adds a unique ID.
 */
export function MakeNodeTableAlt1(table: [string, number][]): NodeAlt1[] {
  const nodeTable: NodeAlt1[] = new Array<NodeAlt1>(table.length);
  for (let i = 0; i < table.length; i++) {
    nodeTable[i] = new NodeAlt1(table[i]![0], table[i]![1], i + 1);
  }
  return nodeTable;
}

/*
 * This function expects a string of characters and a map that holds the bit representations of those characters as input.
 * It creates a byte stream in the form of a Uint8Array and returns it together with the bitstream length.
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
  const byteStreamLength = Math.floor(bitStreamLength / byteLength) + 1;

  const byteStream = new Uint8Array(byteStreamLength);
  modifyBytesFromString(bitStream, byteStream);

  return [byteStream, bitStreamLength];
}

/*
 * This function expects a string of characters and a map that holds the bit representations of those characters as input.
 * It creates a byte stream in the form of a Uint8Array and returns it together with the bitstream length.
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
  const byteStreamLength = Math.floor(bitStreamLength / byteLength) + 1;

  let byteStream = new Uint8Array(byteStreamLength);
  byteStream = modifyBytesFromStringAlt2(bitStream, byteStream);

  return [byteStream, bitStreamLength];
}

/*
 * This function translates a given byte stream back to the original message.
 * It expects a byte stream, the length of the bit stream and a map in which every bit representation points to a character as input.
 * After iterating over the bit stream and checking if a bit representation is the representation of a character, it returns the original message.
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
