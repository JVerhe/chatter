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
    nodeTable[i] = new Node(table[i]![0], table[i]![1], i);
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

export function MakeTree(nodeTable: Node[]): Set<Node> {
  const nodes: Set<Node> = new Set<Node>();
  let NumberOfNodes = nodeTable.length;
  for (let i = nodeTable.length - 1; i > 0; i--) {
    const node1: Node = nodeTable[i]!;
    const node2: Node = nodeTable[i - 1]!;
    nodes.add(node1);
    nodes.add(node2);
    const sum: Node = new Node('', node1.getCount() + node2.getCount(), NumberOfNodes);
    NumberOfNodes += 1;
    sum.setLeft(node1);
    sum.setRight(node2);
    nodeTable = insertNode(nodeTable, sum, i);
  }
  nodes.add(nodeTable[0]!);
  console.log(nodes);
  return nodes;
}
