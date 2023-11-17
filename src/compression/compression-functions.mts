// @author Thomas Borry, Florian De Smedt
// 2023-11-17

import { Node } from './node.mjs';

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
  valueToBitRepresentation: Map<string, string>,
  bitrepresentationToValue: Map<string, string>,
): [Map<string, string>, Map<string, string>] {
  if (parentNode.getValue() !== '') {
    valueToBitRepresentation.set(parentNode.getValue(), parentNode.getBitRepresentation());
    bitrepresentationToValue.set(parentNode.getBitRepresentation(), parentNode.getValue());
  } else {
    parentNode.getLeft().setBitRepresentation(parentNode.getBitRepresentation() + '1');
    parentNode.getRight().setBitRepresentation(parentNode.getBitRepresentation() + '0');
    assignBits(parentNode.getLeft(), valueToBitRepresentation, bitrepresentationToValue);
    assignBits(parentNode.getRight(), valueToBitRepresentation, bitrepresentationToValue);
  }
  return [valueToBitRepresentation, bitrepresentationToValue];
}

/*
 * This function expects a string of characters and a map that holds the bit representations of those characters as input.
 * It creates a bitstream in the form of a string.
 */
export function createBitStream(inputstring: string, valueToBitRepresentation: Map<string, string>): string {
  let bitStream = '';
  for (const char of inputstring) {
    bitStream += valueToBitRepresentation.get(char);
  }
  return bitStream;
}

/*
 * This function translates a given bitStream back to the original message.
 * It uses a map in which every bit representation points to a charactar.
 */
export function createMessage(bitStream: string, bitrepresentationToValue: Map<string, string>): string {
  let message = '';
  let bitRepresentation = '';
  for (const bit of bitStream) {
    bitRepresentation += bit;
    if (isCharacter(bitRepresentation, bitrepresentationToValue)) {
      message += bitrepresentationToValue.get(bitRepresentation);
      bitRepresentation = '';
    }
  }
  return message;
}

/*
 * This function is a helper function of decompression. It checks if the given bit representation is pointing to a value.
 */
export function isCharacter(bitRepresentation: string, dict: Map<string, string>): boolean {
  return dict.has(bitRepresentation);
}

//// Below is an extra version of assignBits, which doesn't work completely correctly
/*
export function assignBits(startNode: Node, nodes: Set<Node>): Map<string, string> {
  if (startNode.getValue() !== '') {
    return new Map<'', ''>();
  }
  const leftMapBitRepresentation: Map<string, string> = assignNextNode(startNode.getLeft(), nodes, '');
  const rightMapBitRepresentation: Map<string, string> = assignNextNode(startNode.getRight(), nodes, '');

  leftMapBitRepresentation.forEach((value, key) => {
    rightMapBitRepresentation.set(key, value);
  });
  return rightMapBitRepresentation;
}

export function assignNextNode(currentNode: Node, nodes: Set<Node>, bitRepresentation: string): Map<string, string> {
  let leftMapBitRepresentation: Map<string, string> = new Map<'', ''>();
  let rightMapBitRepresentation: Map<string, string> = new Map<'', ''>();

  if (currentNode.getValue() !== '') {
    return leftMapBitRepresentation.set(currentNode.getValue(), bitRepresentation);
  } else {
    leftMapBitRepresentation = assignNextNode(currentNode.getLeft(), nodes, bitRepresentation + '0');
    rightMapBitRepresentation = assignNextNode(currentNode.getRight(), nodes, bitRepresentation + '1');
  }

  leftMapBitRepresentation.forEach((value, key) => {
    rightMapBitRepresentation.set(key, value);
  });
  return rightMapBitRepresentation;
}
*/
