import { expect, describe, it, vi } from 'vitest';

import { frequencyTable, MakeNodeTable, MakeTree, insertNode, assignBits2 } from '../compression/compression.mjs';
import { Node } from '../compression/node.mjs';

const data: string = 'so much words wow compression';

const ftable = frequencyTable(data);
const ntable = MakeNodeTable(ftable);
const tree = MakeTree(ntable)[0];
//console.log(tree);

describe('InsertNode', () => {
  it('works correctly', () => {
    const node1 = new Node('a', 1, 1);
    const node2 = new Node('b', 2, 2);
    const node3 = new Node('c', 3, 3);
    const node4 = new Node('d', 4, 4);
    const node5 = new Node('e', 5, 5);
    expect(insertNode([node4, node3, node2, node1], node5, 3)).toEqual([node5, node4, node3, node2]);
  });
});

describe('assign bits', () => {
  it('works correctly', () => {
    const nodea = new Node('a', 3, 0);
    const nodeb = new Node('b', 2, 1);
    const nodec = new Node('c', 1, 2);
    const noded = new Node('d', 1, 3);
    const node2 = new Node('', 2, 5);
    const node4 = new Node('', 4, 6);
    const node7 = new Node('', 7, 7);
    node7.setLeft(nodea);
    node7.setRight(node4);
    node4.setLeft(nodeb);
    node4.setRight(node2);
    node2.setLeft(nodec);
    node2.setRight(noded);
    //console.log(assignBits2(node7, new Map<'', ''>()));
  });
});

const nodea = new Node('a', 3, 0);
const nodeb = new Node('b', 2, 1);
const nodec = new Node('c', 1, 2);
const noded = new Node('d', 1, 3);
const node2 = new Node('', 2, 5);
const node4 = new Node('', 4, 6);
const node7 = new Node('', 7, 7);
node7.setLeft(nodea);
node7.setRight(node4);
node4.setLeft(nodeb);
node4.setRight(node2);
node2.setLeft(nodec);
node2.setRight(noded);
const nodes: Set<Node> = new Set<Node>([nodea, nodeb, nodec, noded, node2, node4, node7]);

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

console.log(assignBits2(MakeTree(ntable)[1], new Map<'', ''>()));
