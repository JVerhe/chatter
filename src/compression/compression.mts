import { Node } from '../compression/node.mjs';

/*
 * This function creates an array of tuples.
 * Each tuple contains a value of the gives string and the number of occurences of that value in a given string.
 * The array is sorted, based on the count of each value. The lowest value is at the end of the array.
 * This function will be used to create a compression tree later.
 */
export function frequencyTable(data: string): [string, number][] {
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
 * Every iteration, the 2 nodes with the lowest counts will be added to a set and a parent node will be made, so that those 2 nodes become left and right.
 * The function expects a node table that is already sorted.
 */
export function MakeTree(nodeTable: Node[]): [Set<Node>, Node] {
  const nodes: Set<Node> = new Set<Node>();
  let NumberOfNodes = nodeTable.length;
  for (let i = nodeTable.length - 1; i > 0; i--) {
    const node1: Node = nodeTable[i]!;
    const node2: Node = nodeTable[i - 1]!;
    nodes.add(node1);
    nodes.add(node2);
    NumberOfNodes += 1;
    const sum: Node = new Node('', node1.getCount() + node2.getCount(), NumberOfNodes);
    sum.setLeft(node1);
    sum.setRight(node2);
    nodeTable = insertNode(nodeTable, sum, i);
  }
  nodes.add(nodeTable[0]!);
  for (const node of nodes) {
    console.log(
      'Node: ' +
        node.getID() +
        ', ' +
        node.getValue() +
        ' ' +
        'Left: ' +
        node.getLeft().getID() +
        ' ' +
        'Right' +
        node.getRight().getID(),
    );
  }
  return [nodes, nodeTable[0]!];
}

/*
 * This function is a helper function of MakeTree.
 * Starting from a certain point in the array,
 *   it replaces the last node of the sub-array by the new node and inserts the node on the right place, so that the array is sorted.
 */
export function insertNode(nodeTable: Node[], newNode: Node, startIndex: number): Node[] {
  let i = startIndex;
  while (newNode.getCount() > nodeTable[i]!.getCount() && i > 0) {
    nodeTable[i] = nodeTable[i - 1]!;
    i -= 1;
  }
  nodeTable[i] = newNode;
  return nodeTable;
}

/*
export function assignBits(startNode: Node, nodes: Set<Node>): Map<string, string> {
  if (startNode.getValue() !== '') {
    return new Map<'', ''>();
  }
  console.log('left');
  const leftMapBitRepresentation: Map<string, string> = assignNextNode(startNode.getLeft(), nodes, '');
  //console.log(leftMapBitRepresentation);
  //return leftMapBitRepresentation;
  console.log('right');
  const rightMapBitRepresentation: Map<string, string> = assignNextNode(startNode.getRight(), nodes, '');

  leftMapBitRepresentation.forEach((value, key) => {
    rightMapBitRepresentation.set(key, value);
  });
  console.log(rightMapBitRepresentation);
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

  console.log('both');
  console.log(bitRepresentation);

  leftMapBitRepresentation.forEach((value, key) => {
    rightMapBitRepresentation.set(key, value);
  });
  console.log(rightMapBitRepresentation);
  return rightMapBitRepresentation;
}
*/

/*
 * This function asigns a bit representation to all lead nodes.
 * The recursive algorithm gives every left branch of a given tree the value '1' and every right branch the value '0'.
 * In that way, every leaf node will have a bit representation that consists of ones and zeros. (for example: '101101')
 */
export function assignBits2(parentNode: Node, map: Map<string, string>): Map<string, string> {
  if (parentNode.getValue() !== '') {
    map.set(parentNode.getValue(), parentNode.getBitRepresentation());
    //console.log(parentNode.getValue() + parentNode.getBitRepresentation());
  } else {
    parentNode.getLeft().setBitRepresentation(parentNode.getBitRepresentation() + '1');
    //console.log('left: ' + parentNode.getLeft().getBitRepresentation());
    parentNode.getRight().setBitRepresentation(parentNode.getBitRepresentation() + '0');
    //console.log('right: ' + parentNode.getRight().getBitRepresentation());
    assignBits2(parentNode.getLeft(), map);
    assignBits2(parentNode.getRight(), map);
  }
  return map;
}
