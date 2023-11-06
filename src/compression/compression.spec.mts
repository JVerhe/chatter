import { expect, describe, it, vi } from 'vitest';

import { frequencyTable, MakeNodeTable, MakeTree, insertNode } from '../compression/compression.mjs';
import { Node } from '../compression/node.mjs';

const data: string = 'so much words wow many compression';

const ftable = frequencyTable(data);
const ntable = MakeNodeTable(ftable);
const tree = MakeTree(ntable);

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
