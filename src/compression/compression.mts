import { Node } from '../compression/node.mjs';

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

export function sortTable(dict: Map<string, number>): [string, number][] {
  const result: [string, number][] = Array.from(dict).sort((a, b) => b[1] - a[1]);
  return result;
}

export function MakeNodeTable(table: [string, number][]): Node[] {
  const nodeTable: Node[] = new Array<Node>(table.length);
  for (let i = 0; i < table.length; i++) {
    nodeTable[i] = new Node(table[i]![0], table[i]![1]);
  }
  return nodeTable;
}

export function insertNode(nodeTable: Node[], newNode: Node, startIndex: number): Node[] {
  let i = startIndex;
  while (newNode.getCount() > nodeTable[i]!.getCount() && i > 0) {
    nodeTable[i] = nodeTable[i - 1]!;
    i -= 1;
  }
  nodeTable[i] = newNode;
  return nodeTable;
}

export function MakeTree(nodeTable: Node[]): [Set<Node>, Node] {
  const nodes: Set<Node> = new Set<Node>();
  for (let i = nodeTable.length - 1; i > 0; i--) {
    const node1: Node = nodeTable[i]!;
    const node2: Node = nodeTable[i - 1]!;
    nodes.add(node1);
    nodes.add(node2);
    const sum: Node = new Node('', node1.getCount() + node2.getCount());
    sum.setLeft(node1);
    sum.setRight(node2);
    nodeTable = insertNode(nodeTable, sum, i);
  }
  nodes.add(nodeTable[0]!);
  return [nodes, nodeTable[0]!];
}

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

export function assignBits2(parentNode: Node, map: Map<string, string>): Map<string, string> {
  if (parentNode.getValue() !== '') {
    map.set(parentNode.getValue(), parentNode.getBitRepresentation());
    console.log(parentNode.getValue() + parentNode.getBitRepresentation());
  } else {
    console.log('otherNode');
    console.log('left');
    parentNode.getLeft().setBitRepresentation(parentNode.getBitRepresentation() + '1');
    //console.log('left: ' + parentNode.getLeft().getBitRepresentation());
    console.log('right');
    parentNode.getRight().setBitRepresentation(parentNode.getBitRepresentation() + '0');
    //console.log('right: ' + parentNode.getRight().getBitRepresentation());
    assignBits2(parentNode.getLeft(), map);
    assignBits2(parentNode.getRight(), map);
  }
  return map;
}
