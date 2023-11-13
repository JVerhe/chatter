import { expect, describe, it, vi } from 'vitest';

import {
  frequencyTable,
  MakeNodeTable,
  MakeTree,
  insertNode,
  assignBits,
  assignBits2,
} from '../compression/compression.mjs';
import { Node } from '../compression/node.mjs';

const data: string = 'aaabbcd';

const ftable = frequencyTable(data);
const ntable = MakeNodeTable(ftable);
const tree = MakeTree(ntable)[0];
console.log(tree);

describe('InsertNode', () => {
  it('works correctly', () => {
    const node1 = new Node('a', 1);
    const node2 = new Node('b', 2);
    const node3 = new Node('c', 3);
    const node4 = new Node('d', 4);
    const node5 = new Node('e', 5);
    expect(insertNode([node4, node3, node2, node1], node5, 3)).toEqual([node5, node4, node3, node2]);
  });
});

describe('InsertNode', () => {
  it('works correctly', () => {
    const nodea = new Node('a', 3);
    const nodeb = new Node('b', 2);
    const nodec = new Node('c', 1);
    const noded = new Node('d', 1);
    const node2 = new Node('', 2);
    const node4 = new Node('', 4);
    const node7 = new Node('', 7);
    node7.setLeft(nodea);
    node7.setRight(node4);
    node4.setLeft(nodeb);
    node4.setRight(node2);
    node2.setLeft(nodec);
    node2.setRight(noded);
    console.log(assignBits2(node7, new Map<'', ''>()));
  });
});

console.log(assignBits2(MakeTree(ntable)[1], new Map<'', ''>()));
