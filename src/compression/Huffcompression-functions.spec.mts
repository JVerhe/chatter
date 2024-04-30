// @author Thomas Borry, Florian De Smedt, Kobus Michielsen
// 2023-11-18

import { expect, describe, it } from 'vitest';

import {
  sortTable,
  MakeFrequencyTable,
  MakeNodeTable,
  MakeTree,
  insertNode,
  assignBits,
  createByteStream,
  createMessage,
  getInformationOfCharacters,
  createMessageAlt1,
  assignBitsAlt1,
  MakeTreeAlt1,
  MakeNodeTableAlt1,
  createByteStreamAlt1,
  createByteStreamAlt2,
  createByteStreamAlt3,
  createMessageAlt2,
  oldsortTable,
  oldMakeFrequencyTable,
  oldMakeNodeTable,
  createMessageAlt3,
  oldAssignBits,
  createMessageAlt2Break,
} from './Huffcompression-functions.mjs';
import { Node } from './node.mjs';
import { NodeAlt1 } from './nodeAlt1.mjs';

/**
 * Testen sortTable
 */
describe('sortTable sorts a table the right way', () => {
  it('with input of all the same counts', () => {
    const dict = new Map<string, number>();
    dict.set('a', 1);
    dict.set('b', 1);
    dict.set('c', 1);
    expect(sortTable(dict)).toEqual([
      ['a', 1],
      ['b', 1],
      ['c', 1],
    ]);
  });
  it('with random count', () => {
    const dict = new Map<string, number>();
    dict.set('a', 3);
    dict.set('b', 2);
    dict.set('c', 1);
    dict.set('d', 1);
    expect(sortTable(dict)).toEqual([
      ['a', 3],
      ['b', 2],
      ['c', 1],
      ['d', 1],
    ]);
  });
  it('with random count', () => {
    const dict = new Map<string, number>();
    dict.set('s', 4);
    dict.set('o', 5);
    dict.set(' ', 5);
    dict.set('m', 3);
    dict.set('u', 1);
    dict.set('c', 2);
    dict.set('h', 1);
    dict.set('w', 3);
    dict.set('r', 2);
    dict.set('d', 1);
    dict.set('a', 1);
    dict.set('n', 2);
    dict.set('y', 1);
    dict.set('p', 1);
    dict.set('e', 1);
    dict.set('i', 1);
    expect(sortTable(dict)).toEqual([
      ['o', 5],
      [' ', 5],
      ['s', 4],
      ['m', 3],
      ['w', 3],
      ['c', 2],
      ['r', 2],
      ['n', 2],
      ['u', 1],
      ['h', 1],
      ['d', 1],
      ['a', 1],
      ['y', 1],
      ['p', 1],
      ['e', 1],
      ['i', 1],
    ]);
  });
});

/**
 * Testen MakeFrequencyTable
 */

describe('MakeFrequencyTable creates a sorted table of tuples', () => {
  it("with input 'aaabbcd'", () => {
    expect(MakeFrequencyTable('aaabbcd')).toEqual([
      ['a', 3],
      ['b', 2],
      ['c', 1],
      ['d', 1],
    ]);
  });
  it("with input 'hello'", () => {
    expect(MakeFrequencyTable('hello')).toEqual([
      ['l', 2],
      ['h', 1],
      ['e', 1],
      ['o', 1],
    ]);
  });
  it("with input 'so much words wow many compression'", () => {
    expect(MakeFrequencyTable('so much words wow many compression')).toEqual([
      ['o', 5],
      [' ', 5],
      ['s', 4],
      ['m', 3],
      ['w', 3],
      ['c', 2],
      ['r', 2],
      ['n', 2],
      ['u', 1],
      ['h', 1],
      ['d', 1],
      ['a', 1],
      ['y', 1],
      ['p', 1],
      ['e', 1],
      ['i', 1],
    ]);
  });
});

/**
 * Testen MakeNodeTable
 */
describe('MakeNodeTable creates a sorted table of nodes', () => {
  it("with input 'aaabbcd'", () => {
    const frequencytable = MakeFrequencyTable('aaabbcd');
    expect(MakeNodeTable(frequencytable)).toEqual([
      new Node('a', 3, 1),
      new Node('b', 2, 2),
      new Node('c', 1, 3),
      new Node('d', 1, 4),
    ]);
  });
  it("with input 'hello'", () => {
    const frequencytable = MakeFrequencyTable('hello');
    expect(MakeNodeTable(frequencytable)).toEqual([
      new Node('l', 2, 1),
      new Node('h', 1, 2),
      new Node('e', 1, 3),
      new Node('o', 1, 4),
    ]);
  });
  it("with input 'so much words wow many compression'", () => {
    const frequencytable = MakeFrequencyTable('so much words wow many compression');
    expect(MakeNodeTable(frequencytable)).toEqual([
      new Node('o', 5, 1),
      new Node(' ', 5, 2),
      new Node('s', 4, 3),
      new Node('m', 3, 4),
      new Node('w', 3, 5),
      new Node('c', 2, 6),
      new Node('r', 2, 7),
      new Node('n', 2, 8),
      new Node('u', 1, 9),
      new Node('h', 1, 10),
      new Node('d', 1, 11),
      new Node('a', 1, 12),
      new Node('y', 1, 13),
      new Node('p', 1, 14),
      new Node('e', 1, 15),
      new Node('i', 1, 16),
    ]);
  });
});

/**
 * Testen MakeTree
 */
describe('MakeTree creates a set of nodes and the start node, all combined in a tree', () => {
  /* Test 1:
            x3
           /  \
          /   x2
         /   /  \
        /   x1   \
       /   /  \   \
      a   d    c   b
  */

  it("with input 'aaabbcd' ", () => {
    const nodeTable = MakeNodeTable(MakeFrequencyTable('aaabbcd'));
    const a = new Node('a', 3, 1);
    const b = new Node('b', 2, 2);
    const c = new Node('c', 1, 3);
    const d = new Node('d', 1, 4);
    const x1 = new Node('', 2, 5);
    const x2 = new Node('', 4, 6);
    const x3 = new Node('', 7, 7);

    x1.setLeft(d);
    x1.setRight(c);
    x2.setLeft(x1);
    x2.setRight(b);
    x3.setLeft(a);
    x3.setRight(x2);

    const startNode = MakeTree(nodeTable);
    expect(startNode).toEqual(x3); // This line checks the nodes that are linked to startNode in all degrees
  });

  /* Test 2:
                         /-----------------x15-----------------\
                        /                                       \
              /--------x13--------\                              \
             /                     \                              \
            /               /------x10-----\                   /--x14--\
           /               /                \                 /         \
          x9            /-x6-\            /-x5-\             x11         \
         /  \          /      \          /      \           /  \          \
        /   x7        x2       x1       x4       x3        /    x8        x12
       /   /  \      /  \     /  \     /  \     /  \      /    /  \      /   \
      m   n    r    p    y   i    e   h    u   a    d    s    c    w    " "   o
  */
  it("with input 'so much words wow many compression' => a", () => {
    const nodeTable = MakeNodeTable(MakeFrequencyTable('so much words wow many compression'));
    const o = new Node('o', 5, 1);
    const spatie = new Node(' ', 5, 2);
    const s = new Node('s', 4, 3);
    const m = new Node('m', 3, 4);
    const w = new Node('w', 3, 5);
    const c = new Node('c', 2, 6);
    const r = new Node('r', 2, 7);
    const n = new Node('n', 2, 8);
    const u = new Node('u', 1, 9);
    const h = new Node('h', 1, 10);
    const d = new Node('d', 1, 11);
    const a = new Node('a', 1, 12);
    const y = new Node('y', 1, 13);
    const p = new Node('p', 1, 14);
    const e = new Node('e', 1, 15);
    const i = new Node('i', 1, 16);
    const x1 = new Node('', 2, 17);
    const x2 = new Node('', 2, 18);
    const x3 = new Node('', 2, 19);
    const x4 = new Node('', 2, 20);
    const x5 = new Node('', 4, 21);
    const x6 = new Node('', 4, 22);
    const x7 = new Node('', 4, 23);
    const x8 = new Node('', 5, 24);
    const x9 = new Node('', 7, 25);
    const x10 = new Node('', 8, 26);
    const x11 = new Node('', 9, 27);
    const x12 = new Node('', 10, 28);
    const x13 = new Node('', 15, 29);
    const x14 = new Node('', 19, 30);
    const x15 = new Node('', 34, 31);

    x1.setLeft(i);
    x1.setRight(e);
    x2.setLeft(p);
    x2.setRight(y);
    x3.setLeft(a);
    x3.setRight(d);
    x4.setLeft(h);
    x4.setRight(u);
    x5.setLeft(x4);
    x5.setRight(x3);
    x6.setLeft(x2);
    x6.setRight(x1);
    x7.setLeft(n);
    x7.setRight(r);
    x8.setLeft(c);
    x8.setRight(w);
    x9.setLeft(m);
    x9.setRight(x7);
    x10.setLeft(x6);
    x10.setRight(x5);
    x11.setLeft(s);
    x11.setRight(x8);
    x12.setLeft(spatie);
    x12.setRight(o);
    x13.setLeft(x9);
    x13.setRight(x10);
    x14.setLeft(x11);
    x14.setRight(x12);
    x15.setLeft(x13);
    x15.setRight(x14);

    const startNode = MakeTree(nodeTable);
    expect(startNode).toEqual(x15); // This line checks the nodes that are linked to startNode in all degrees
  });
});

/**
 * Testen InsertNode
 */
describe('InsertNode', () => {
  const node1 = new Node('a', 1, 1);
  const node2 = new Node('b', 2, 2);
  const node3 = new Node('c', 3, 3);
  const node4 = new Node('d', 4, 4);
  const node5 = new Node('e', 5, 5);
  it('sorts the array, excepts the last element (the inserted element will always be higher than the last element), correctly for startindex = end-1', () => {
    expect(insertNode([node4, node3, node2, node1], node5, 2)).toEqual([node5, node4, node3, node2]);
    expect(insertNode([node5, node3, node2, node1], node4, 2)).toEqual([node5, node4, node3, node2]);
  });
  it('sorts the array correctly for startindex in middle', () => {
    expect(insertNode([node4, node3, node2, node1], node5, 1)).toEqual([node5, node4, node3, node1]);
    expect(insertNode([node5, node3, node3, node2], node4, 1)).toEqual([node5, node4, node3, node2]);
  });
  it('sorts the array correctly for startindex = start', () => {
    expect(insertNode([node4, node3, node2, node1], node5, 0)).toEqual([node5, node4, node2, node1]);
    expect(insertNode([node3, node3, node2, node2], node5, 0)).toEqual([node5, node3, node2, node2]);
  });
});

/**
 * Testen oldAssignBits
 */
describe('oldAssignbits', () => {
  it('gives error for input nothing', () => {
    const valueToBitRepresentation = new Map<string, number[]>();
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('')));
    expect(() => oldAssignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0]).toThrowError();
  });
  it("gives error for input 'aaa'", () => {
    const a = new Node('a', 3, 1);
    a.setBitRepresentation([1]);
    const valueToBitRepresentation = new Map<string, number[]>();
    valueToBitRepresentation.set(a.getValue(), a.getBitRepresentation());
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('aaa')));
    expect(oldAssignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0]).not.toEqual(a);
  });
  it("gives the desired result for input 'aaabbcd'", () => {
    const a = new Node('a', 3, 1);
    const b = new Node('b', 2, 2);
    const c = new Node('c', 1, 3);
    const d = new Node('d', 1, 4);
    a.setBitRepresentation([1]);
    b.setBitRepresentation([0, 0]);
    c.setBitRepresentation([0, 1, 0]);
    d.setBitRepresentation([0, 1, 1]);
    const valueToBitRepresentation = new Map<string, number[]>();
    valueToBitRepresentation.set(a.getValue(), a.getBitRepresentation());
    valueToBitRepresentation.set(b.getValue(), b.getBitRepresentation());
    valueToBitRepresentation.set(c.getValue(), c.getBitRepresentation());
    valueToBitRepresentation.set(d.getValue(), d.getBitRepresentation());

    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('aaabbcd')));
    expect(oldAssignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0]).toEqual(valueToBitRepresentation);
  });
  it("gives the desired result for input 'so much words wow many compression'", () => {
    const o = new Node('o', 5, 1);
    const spatie = new Node(' ', 5, 2);
    const s = new Node('s', 4, 3);
    const m = new Node('m', 3, 4);
    const w = new Node('w', 3, 5);
    const c = new Node('c', 2, 6);
    const r = new Node('r', 2, 7);
    const n = new Node('n', 2, 8);
    const u = new Node('u', 1, 9);
    const h = new Node('h', 1, 10);
    const d = new Node('d', 1, 11);
    const a = new Node('a', 1, 12);
    const y = new Node('y', 1, 13);
    const p = new Node('p', 1, 14);
    const e = new Node('e', 1, 15);
    const i = new Node('i', 1, 16);

    o.setBitRepresentation([0, 0, 0]);
    spatie.setBitRepresentation([0, 0, 1]);
    s.setBitRepresentation([0, 1, 1]);
    m.setBitRepresentation([1, 1, 1]);
    w.setBitRepresentation([0, 1, 0, 0]);
    c.setBitRepresentation([0, 1, 0, 1]);
    r.setBitRepresentation([1, 1, 0, 0]);
    n.setBitRepresentation([1, 1, 0, 1]);
    u.setBitRepresentation([1, 0, 0, 1, 0]);
    h.setBitRepresentation([1, 0, 0, 1, 1]);
    d.setBitRepresentation([1, 0, 0, 0, 0]);
    a.setBitRepresentation([1, 0, 0, 0, 1]);
    y.setBitRepresentation([1, 0, 1, 1, 0]);
    p.setBitRepresentation([1, 0, 1, 1, 1]);
    e.setBitRepresentation([1, 0, 1, 0, 0]);
    i.setBitRepresentation([1, 0, 1, 0, 1]);
    const valueToBitRepresentation = new Map<string, number[]>();
    valueToBitRepresentation.set(o.getValue(), o.getBitRepresentation());
    valueToBitRepresentation.set(spatie.getValue(), spatie.getBitRepresentation());
    valueToBitRepresentation.set(s.getValue(), s.getBitRepresentation());
    valueToBitRepresentation.set(m.getValue(), m.getBitRepresentation());
    valueToBitRepresentation.set(w.getValue(), w.getBitRepresentation());
    valueToBitRepresentation.set(c.getValue(), c.getBitRepresentation());
    valueToBitRepresentation.set(r.getValue(), r.getBitRepresentation());
    valueToBitRepresentation.set(n.getValue(), n.getBitRepresentation());
    valueToBitRepresentation.set(u.getValue(), u.getBitRepresentation());
    valueToBitRepresentation.set(h.getValue(), h.getBitRepresentation());
    valueToBitRepresentation.set(d.getValue(), d.getBitRepresentation());
    valueToBitRepresentation.set(a.getValue(), a.getBitRepresentation());
    valueToBitRepresentation.set(y.getValue(), y.getBitRepresentation());
    valueToBitRepresentation.set(p.getValue(), p.getBitRepresentation());
    valueToBitRepresentation.set(e.getValue(), e.getBitRepresentation());
    valueToBitRepresentation.set(i.getValue(), i.getBitRepresentation());

    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('so much words wow many compression')));
    expect(oldAssignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0]).toEqual(valueToBitRepresentation);
  });
});

/**
 * Testen AssignBits
 */
describe('Assignbits', () => {
  it('gives the desired result for input nothing', () => {
    const valueToBitRepresentation = new Map<string, number[]>();
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('')));
    expect(assignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0]).toEqual(valueToBitRepresentation);
  });
  it("gives the desired result for input 'aaa'", () => {
    const a = new Node('a', 3, 1);
    a.setBitRepresentation([1]);
    const valueToBitRepresentation = new Map<string, number[]>();
    valueToBitRepresentation.set(a.getValue(), a.getBitRepresentation());
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('aaa')));
    expect(assignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0]).toEqual(valueToBitRepresentation);
  });
  it("gives the desired result for input 'aaabbcd'", () => {
    const a = new Node('a', 3, 1);
    const b = new Node('b', 2, 2);
    const c = new Node('c', 1, 3);
    const d = new Node('d', 1, 4);
    a.setBitRepresentation([1]);
    b.setBitRepresentation([0, 0]);
    c.setBitRepresentation([0, 1, 0]);
    d.setBitRepresentation([0, 1, 1]);
    const valueToBitRepresentation = new Map<string, number[]>();
    valueToBitRepresentation.set(a.getValue(), a.getBitRepresentation());
    valueToBitRepresentation.set(b.getValue(), b.getBitRepresentation());
    valueToBitRepresentation.set(c.getValue(), c.getBitRepresentation());
    valueToBitRepresentation.set(d.getValue(), d.getBitRepresentation());

    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('aaabbcd')));
    expect(assignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0]).toEqual(valueToBitRepresentation);
  });
  it("gives the desired result for input 'so much words wow many compression'", () => {
    const o = new Node('o', 5, 1);
    const spatie = new Node(' ', 5, 2);
    const s = new Node('s', 4, 3);
    const m = new Node('m', 3, 4);
    const w = new Node('w', 3, 5);
    const c = new Node('c', 2, 6);
    const r = new Node('r', 2, 7);
    const n = new Node('n', 2, 8);
    const u = new Node('u', 1, 9);
    const h = new Node('h', 1, 10);
    const d = new Node('d', 1, 11);
    const a = new Node('a', 1, 12);
    const y = new Node('y', 1, 13);
    const p = new Node('p', 1, 14);
    const e = new Node('e', 1, 15);
    const i = new Node('i', 1, 16);

    o.setBitRepresentation([0, 0, 0]);
    spatie.setBitRepresentation([0, 0, 1]);
    s.setBitRepresentation([0, 1, 1]);
    m.setBitRepresentation([1, 1, 1]);
    w.setBitRepresentation([0, 1, 0, 0]);
    c.setBitRepresentation([0, 1, 0, 1]);
    r.setBitRepresentation([1, 1, 0, 0]);
    n.setBitRepresentation([1, 1, 0, 1]);
    u.setBitRepresentation([1, 0, 0, 1, 0]);
    h.setBitRepresentation([1, 0, 0, 1, 1]);
    d.setBitRepresentation([1, 0, 0, 0, 0]);
    a.setBitRepresentation([1, 0, 0, 0, 1]);
    y.setBitRepresentation([1, 0, 1, 1, 0]);
    p.setBitRepresentation([1, 0, 1, 1, 1]);
    e.setBitRepresentation([1, 0, 1, 0, 0]);
    i.setBitRepresentation([1, 0, 1, 0, 1]);
    const valueToBitRepresentation = new Map<string, number[]>();
    valueToBitRepresentation.set(o.getValue(), o.getBitRepresentation());
    valueToBitRepresentation.set(spatie.getValue(), spatie.getBitRepresentation());
    valueToBitRepresentation.set(s.getValue(), s.getBitRepresentation());
    valueToBitRepresentation.set(m.getValue(), m.getBitRepresentation());
    valueToBitRepresentation.set(w.getValue(), w.getBitRepresentation());
    valueToBitRepresentation.set(c.getValue(), c.getBitRepresentation());
    valueToBitRepresentation.set(r.getValue(), r.getBitRepresentation());
    valueToBitRepresentation.set(n.getValue(), n.getBitRepresentation());
    valueToBitRepresentation.set(u.getValue(), u.getBitRepresentation());
    valueToBitRepresentation.set(h.getValue(), h.getBitRepresentation());
    valueToBitRepresentation.set(d.getValue(), d.getBitRepresentation());
    valueToBitRepresentation.set(a.getValue(), a.getBitRepresentation());
    valueToBitRepresentation.set(y.getValue(), y.getBitRepresentation());
    valueToBitRepresentation.set(p.getValue(), p.getBitRepresentation());
    valueToBitRepresentation.set(e.getValue(), e.getBitRepresentation());
    valueToBitRepresentation.set(i.getValue(), i.getBitRepresentation());

    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('so much words wow many compression')));
    expect(assignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0]).toEqual(valueToBitRepresentation);
  });
});

/**
 * Testen createByteStream
 */
describe('createByteStream', () => {
  it("gives the right stream of bits, given input 'aaabbcd'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('aaabbcd')));
    const valueToBitRepresentation = assignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0];
    const byteStream = new Uint8Array([224, 152]); // Gives '1110000010011' as a Uint8Array
    const bitStreamLength = 13;
    const result = createByteStream('aaabbcd', valueToBitRepresentation);
    expect(result[0]).toEqual(byteStream);
    expect(result[1]).toEqual(bitStreamLength);
  });
  it("gives the right stream of bits, given input 'so much words wow many compression'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('so much words wow many compression')));
    const valueToBitRepresentation = assignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0];
    const byteStream = new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]); // Gives '0110000011111001001011001100101000001100100000110010100000010000111110001110110110001010100011110111110010100011011101010001101' as a Uint8Array
    const bitStreamLength = 127;
    const result = createByteStream('so much words wow many compression', valueToBitRepresentation);
    expect(result[0]).toEqual(byteStream);
    expect(result[1]).toEqual(bitStreamLength);
  });
  it("gives the right stream of bits, given input 'aaaaaab'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('aaaaaaab')));
    const valueToBitRepresentation = assignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0];
    const byteStream = new Uint8Array([1]); // Gives '00000001' as a Uint8Array
    const bitStreamLength = 8;
    const result = createByteStream('aaaaaaab', valueToBitRepresentation);
    expect(result[0]).toEqual(byteStream);
    expect(result[1]).toEqual(bitStreamLength);
  });
});

/**
 * Testen getInformationOfCharacters
 */
describe('getInformationOfCharacters', () => {
  it('checks correctly if a map contains a given bit representation', () => {
    const bitrepresentationToValue = new Map<number[], string>();
    bitrepresentationToValue.set([1], 'a');
    bitrepresentationToValue.set([0, 0], 'b');
    bitrepresentationToValue.set([0, 1, 0], 'c');
    bitrepresentationToValue.set([0, 1, 1], 'd');
    expect(getInformationOfCharacters([1], bitrepresentationToValue)[0]).toBe(true);
    expect(getInformationOfCharacters([0, 0], bitrepresentationToValue)[0]).toBe(true);
    expect(getInformationOfCharacters([0, 1, 0], bitrepresentationToValue)[0]).toBe(true);
    expect(getInformationOfCharacters([1, 1], bitrepresentationToValue)[0]).toBe(false);
    expect(getInformationOfCharacters([0, 0, 0], bitrepresentationToValue)[0]).toBe(false);
    expect(getInformationOfCharacters([1, 1, 0], bitrepresentationToValue)[0]).toBe(false);
  });
  it('checks correctly if a map gives the right element when it contains a given bit representation', () => {
    const bitrepresentationToValue = new Map<number[], string>();
    bitrepresentationToValue.set([1], 'a');
    bitrepresentationToValue.set([0, 0], 'b');
    bitrepresentationToValue.set([0, 1, 0], 'c');
    bitrepresentationToValue.set([0, 1, 1], 'd');
    expect(getInformationOfCharacters([1], bitrepresentationToValue)[0]).toBe(true);
    expect(getInformationOfCharacters([1], bitrepresentationToValue)[1]).toEqual('a');

    expect(getInformationOfCharacters([0, 0], bitrepresentationToValue)[0]).toBe(true);
    expect(getInformationOfCharacters([0, 0], bitrepresentationToValue)[1]).toEqual('b');
    expect(getInformationOfCharacters([0, 1, 0], bitrepresentationToValue)[0]).toBe(true);
    expect(getInformationOfCharacters([0, 1, 0], bitrepresentationToValue)[1]).toEqual('c');
    expect(getInformationOfCharacters([1, 1], bitrepresentationToValue)[0]).toBe(false);
    expect(getInformationOfCharacters([1, 1], bitrepresentationToValue)[1]).toEqual('');
    expect(getInformationOfCharacters([0, 0, 0], bitrepresentationToValue)[0]).toBe(false);
    expect(getInformationOfCharacters([0, 0, 0], bitrepresentationToValue)[1]).toEqual('');
    expect(getInformationOfCharacters([1, 1, 0], bitrepresentationToValue)[0]).toBe(false);
    expect(getInformationOfCharacters([1, 1, 0], bitrepresentationToValue)[1]).toEqual('');
  });
});

/**
 * Testen createMessage
 */
describe('createMessage', () => {
  it('translates a byte stream back to the original message, given input nothing', () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('')));
    const dicts = assignBits(startNode, new Map<'', []>(), new Map<[], ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStream('', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessage(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('');
  });
  it("translates a byte stream back to the original message, given input 'aaa'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('aaa')));
    const dicts = assignBits(startNode, new Map<'', []>(), new Map<[], ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStream('aaa', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessage(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('aaa');
  });
  it("translates a byte stream back to the original message, given input 'aaabbcd'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('aaabbcd')));
    const dicts = assignBits(startNode, new Map<'', []>(), new Map<[], ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStream('aaabbcd', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessage(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('aaabbcd');
  });
  it("translates a byte stream back to the original message, given input 'so much words wow many compression'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('so much words wow many compression')));
    const dicts = assignBits(startNode, new Map<'', []>(), new Map<[], ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStream('so much words wow many compression', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessage(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual(
      'so much words wow many compression',
    );
  });
  it("translates a byte stream back to the original message, given input 'Woohoow deze feature is volledig afgewerkt! :))'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('Woohoow deze feature is volledig afgewerkt! :))')));
    const dicts = assignBits(startNode, new Map<'', []>(), new Map<[], ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStream(
      'Woohoow deze feature is volledig afgewerkt! :))',
      valueToBitRepresentation,
    );
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessage(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual(
      'Woohoow deze feature is volledig afgewerkt! :))',
    );
  });
});

/**
 * Testen van alternative versions
 *
 */

/**
 * Testen AssignBitsAlt
 */
describe('AssignbitsAlt', () => {
  it('gives the desired result for input nothing', () => {
    const valueToBitRepresentation = new Map<string, string>();
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('')));
    expect(assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0]).toEqual(valueToBitRepresentation);
  });
  it("gives the desired result for input 'aaa'", () => {
    const a = new NodeAlt1('a', 3, 1);
    a.setBitRepresentation('1');
    const valueToBitRepresentation = new Map<string, string>();
    valueToBitRepresentation.set(a.getValue(), a.getBitRepresentation());
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('aaa')));
    expect(assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0]).toEqual(valueToBitRepresentation);
  });
  it("gives the desired result for input 'aaabbcd'", () => {
    const a = new NodeAlt1('a', 3, 1);
    const b = new NodeAlt1('b', 2, 2);
    const c = new NodeAlt1('c', 1, 3);
    const d = new NodeAlt1('d', 1, 4);
    a.setBitRepresentation('1');
    b.setBitRepresentation('00');
    c.setBitRepresentation('010');
    d.setBitRepresentation('011');
    const valueToBitRepresentation = new Map<string, string>();
    valueToBitRepresentation.set(a.getValue(), a.getBitRepresentation());
    valueToBitRepresentation.set(b.getValue(), b.getBitRepresentation());
    valueToBitRepresentation.set(c.getValue(), c.getBitRepresentation());
    valueToBitRepresentation.set(d.getValue(), d.getBitRepresentation());

    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('aaabbcd')));
    expect(assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0]).toEqual(valueToBitRepresentation);
  });
  it("gives the desired result for input 'so much words wow many compression'", () => {
    const o = new NodeAlt1('o', 5, 1);
    const spatie = new NodeAlt1(' ', 5, 2);
    const s = new NodeAlt1('s', 4, 3);
    const m = new NodeAlt1('m', 3, 4);
    const w = new NodeAlt1('w', 3, 5);
    const c = new NodeAlt1('c', 2, 6);
    const r = new NodeAlt1('r', 2, 7);
    const n = new NodeAlt1('n', 2, 8);
    const u = new NodeAlt1('u', 1, 9);
    const h = new NodeAlt1('h', 1, 10);
    const d = new NodeAlt1('d', 1, 11);
    const a = new NodeAlt1('a', 1, 12);
    const y = new NodeAlt1('y', 1, 13);
    const p = new NodeAlt1('p', 1, 14);
    const e = new NodeAlt1('e', 1, 15);
    const i = new NodeAlt1('i', 1, 16);

    o.setBitRepresentation('000');
    spatie.setBitRepresentation('001');
    s.setBitRepresentation('011');
    m.setBitRepresentation('111');
    w.setBitRepresentation('0100');
    c.setBitRepresentation('0101');
    r.setBitRepresentation('1100');
    n.setBitRepresentation('1101');
    u.setBitRepresentation('10010');
    h.setBitRepresentation('10011');
    d.setBitRepresentation('10000');
    a.setBitRepresentation('10001');
    y.setBitRepresentation('10110');
    p.setBitRepresentation('10111');
    e.setBitRepresentation('10100');
    i.setBitRepresentation('10101');
    const valueToBitRepresentation = new Map<string, string>();
    valueToBitRepresentation.set(o.getValue(), o.getBitRepresentation());
    valueToBitRepresentation.set(spatie.getValue(), spatie.getBitRepresentation());
    valueToBitRepresentation.set(s.getValue(), s.getBitRepresentation());
    valueToBitRepresentation.set(m.getValue(), m.getBitRepresentation());
    valueToBitRepresentation.set(w.getValue(), w.getBitRepresentation());
    valueToBitRepresentation.set(c.getValue(), c.getBitRepresentation());
    valueToBitRepresentation.set(r.getValue(), r.getBitRepresentation());
    valueToBitRepresentation.set(n.getValue(), n.getBitRepresentation());
    valueToBitRepresentation.set(u.getValue(), u.getBitRepresentation());
    valueToBitRepresentation.set(h.getValue(), h.getBitRepresentation());
    valueToBitRepresentation.set(d.getValue(), d.getBitRepresentation());
    valueToBitRepresentation.set(a.getValue(), a.getBitRepresentation());
    valueToBitRepresentation.set(y.getValue(), y.getBitRepresentation());
    valueToBitRepresentation.set(p.getValue(), p.getBitRepresentation());
    valueToBitRepresentation.set(e.getValue(), e.getBitRepresentation());
    valueToBitRepresentation.set(i.getValue(), i.getBitRepresentation());

    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('so much words wow many compression')));
    expect(assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0]).toEqual(valueToBitRepresentation);
  });
});

/**
 * Testen AltcreateByteStream
 */
describe('createByteStreamAlt1', () => {
  it("gives the right stream of bits, given input 'aaabbcd'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('aaabbcd')));
    const valueToBitRepresentation = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0];
    const byteStream = new Uint8Array([224, 152]); // Gives '1110000010011' as a Uint8Array
    const bitStreamLength = 13;
    const result = createByteStreamAlt1('aaabbcd', valueToBitRepresentation);
    expect(result[0]).toEqual(byteStream);
    expect(result[1]).toEqual(bitStreamLength);
  });
  it("gives the right stream of bits, given input 'so much words wow many compression'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('so much words wow many compression')));
    const valueToBitRepresentation = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0];
    const byteStream = new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]); // Gives '0110000011111001001011001100101000001100100000110010100000010000111110001110110110001010100011110111110010100011011101010001101' as a Uint8Array
    const bitStreamLength = 127;
    const result = createByteStreamAlt1('so much words wow many compression', valueToBitRepresentation);
    expect(result[0]).toEqual(byteStream);
    expect(result[1]).toEqual(bitStreamLength);
  });
});

/**
 * Testen AltcreateByteStream2
 */
describe('createByteStreamAlt2', () => {
  it("gives the right stream of bits, given input 'aaabbcd'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('aaabbcd')));
    const valueToBitRepresentation = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0];
    const byteStream = new Uint8Array([224, 152]); // Gives '1110000010011' as a Uint8Array
    const bitStreamLength = 13;
    const result = createByteStreamAlt2('aaabbcd', valueToBitRepresentation);
    expect(result[0]).toEqual(byteStream);
    expect(result[1]).toEqual(bitStreamLength);
  });
  it("gives the right stream of bits, given input 'so much words wow many compression'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('so much words wow many compression')));
    const valueToBitRepresentation = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>())[0];
    const byteStream = new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]); // Gives '0110000011111001001011001100101000001100100000110010100000010000111110001110110110001010100011110111110010100011011101010001101' as a Uint8Array
    const bitStreamLength = 127;
    const result = createByteStreamAlt2('so much words wow many compression', valueToBitRepresentation);
    expect(result[0]).toEqual(byteStream);
    expect(result[1]).toEqual(bitStreamLength);
  });
});

/**
 * Testen AltcreateByteStream3
 */
describe('createByteStreamAlt3', () => {
  it("gives the right stream of bits, given input 'aaabbcd'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('aaabbcd')));
    const valueToBitRepresentation = assignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0];
    const byteStream = new Uint8Array([224, 152]); // Gives '1110000010011' as a Uint8Array
    const bitStreamLength = 13;
    const result = createByteStreamAlt3('aaabbcd', valueToBitRepresentation);
    expect(result[0]).toEqual(byteStream);
    expect(result[1]).toEqual(bitStreamLength);
  });
  it("gives the right stream of bits, given input 'so much words wow many compression'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('so much words wow many compression')));
    const valueToBitRepresentation = assignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0];
    const byteStream = new Uint8Array([96, 249, 44, 202, 12, 131, 40, 16, 248, 237, 138, 143, 124, 163, 117, 26]); // Gives '0110000011111001001011001100101000001100100000110010100000010000111110001110110110001010100011110111110010100011011101010001101' as a Uint8Array
    const bitStreamLength = 127;
    const result = createByteStreamAlt3('so much words wow many compression', valueToBitRepresentation);
    expect(result[0]).toEqual(byteStream);
    expect(result[1]).toEqual(bitStreamLength);
  });
  it("gives the right stream of bits, given input 'aaaaaab'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('aaaaaaab')));
    const valueToBitRepresentation = assignBits(startNode, new Map<'', []>(), new Map<[], ''>())[0];
    const byteStream = new Uint8Array([1]); // Gives '00000001' as a Uint8Array
    const bitStreamLength = 8;
    const result = createByteStreamAlt3('aaaaaaab', valueToBitRepresentation);
    expect(result[0]).toEqual(byteStream);
    expect(result[1]).toEqual(bitStreamLength);
  });
});

/**
 * Testen Alt createMessage
 */
describe('createMessageAlt1', () => {
  it('translates a byte stream back to the original message, given input nothing', () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt1(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('');
  });
  it("translates a byte stream back to the original message, given input 'aaa'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('aaa')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('aaa', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt1(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('aaa');
  });
  it("translates a byte stream back to the original message, given input 'aaabbcd'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('aaabbcd')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('aaabbcd', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt1(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('aaabbcd');
  });
  it("translates a byte stream back to the original message, given input 'so much words wow many compression'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('so much words wow many compression')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('so much words wow many compression', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt1(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual(
      'so much words wow many compression',
    );
  });
  it("translates a byte stream back to the original message, given input 'Woohoow deze feature is volledig afgewerkt! :))'", () => {
    const startNode = MakeTreeAlt1(
      MakeNodeTableAlt1(MakeFrequencyTable('Woohoow deze feature is volledig afgewerkt! :))')),
    );
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1(
      'Woohoow deze feature is volledig afgewerkt! :))',
      valueToBitRepresentation,
    );
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt1(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual(
      'Woohoow deze feature is volledig afgewerkt! :))',
    );
  });
});

/**
 * Testen Alt createMessage
 */

describe('createMessageAlt2', () => {
  it('translates a byte stream back to the original message, given input nothing', () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt2(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('');
  });
  it("translates a byte stream back to the original message, given input 'aaa'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('aaa')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('aaa', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt2(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('aaa');
  });
  it("translates a byte stream back to the original message, given input 'aaabbcd'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('aaabbcd')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('aaabbcd', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt2(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('aaabbcd');
  });
  it("translates a byte stream back to the original message, given input 'so much words wow many compression'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('so much words wow many compression')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('so much words wow many compression', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt2(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual(
      'so much words wow many compression',
    );
  });
  it("translates a byte stream back to the original message, given input 'Woohoow deze feature is volledig afgewerkt! :))'", () => {
    const startNode = MakeTreeAlt1(
      MakeNodeTableAlt1(MakeFrequencyTable('Woohoow deze feature is volledig afgewerkt! :))')),
    );
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1(
      'Woohoow deze feature is volledig afgewerkt! :))',
      valueToBitRepresentation,
    );
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt2(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual(
      'Woohoow deze feature is volledig afgewerkt! :))',
    );
  });
});

/**
 * Testen Alt createMessage
 */

describe('createMessageAlt2Break', () => {
  it('translates a byte stream back to the original message, given input nothing', () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt2Break(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('');
  });
  it("translates a byte stream back to the original message, given input 'aaa'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('aaa')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('aaa', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt2Break(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('aaa');
  });
  it("translates a byte stream back to the original message, given input 'aaabbcd'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('aaabbcd')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('aaabbcd', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt2Break(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual('aaabbcd');
  });
  it("translates a byte stream back to the original message, given input 'so much words wow many compression'", () => {
    const startNode = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable('so much words wow many compression')));
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1('so much words wow many compression', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt2Break(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual(
      'so much words wow many compression',
    );
  });
  it("translates a byte stream back to the original message, given input 'Woohoow deze feature is volledig afgewerkt! :))'", () => {
    const startNode = MakeTreeAlt1(
      MakeNodeTableAlt1(MakeFrequencyTable('Woohoow deze feature is volledig afgewerkt! :))')),
    );
    const dicts = assignBitsAlt1(startNode, new Map<'', ''>(), new Map<'', ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStreamAlt1(
      'Woohoow deze feature is volledig afgewerkt! :))',
      valueToBitRepresentation,
    );
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt2Break(byteStream, bitrepresentationToValue, bitStreamLength)).toEqual(
      'Woohoow deze feature is volledig afgewerkt! :))',
    );
  });
});

/**
 * Testen Alt createMessage
 */
describe('createMessageAlt3', () => {
  it('translates a byte stream back to the original message, given input nothing', () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('')));
    const dicts = assignBits(startNode, new Map<'', []>(), new Map<[], ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStream('', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt3(byteStream, startNode, bitStreamLength)).toEqual('');
  });
  it("translates a byte stream back to the original message, given input 'aaa'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('aaa')));
    const dicts = assignBits(startNode, new Map<'', []>(), new Map<[], ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStream('aaa', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];
    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt3(byteStream, startNode, bitStreamLength)).toEqual('aaa');
  });
  it("translates a byte stream back to the original message, given input 'aaabbcd'", () => {
    const frequencyTable = MakeFrequencyTable('aaabbcd');
    const nodeTable = MakeNodeTable(frequencyTable);
    const startNode = MakeTree(nodeTable);

    const dicts = assignBits(startNode, new Map<'', []>(), new Map<[], ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStream('aaabbcd', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];

    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt3(byteStream, startNode, bitStreamLength)).toEqual('aaabbcd');
  });
  it("translates a byte stream back to the original message, given input 'so much words wow many compression'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('so much words wow many compression')));
    const dicts = assignBits(startNode, new Map<'', []>(), new Map<[], ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStream('so much words wow many compression', valueToBitRepresentation);
    const byteStream = byteStreamInformation[0];

    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt3(byteStream, startNode, bitStreamLength)).toEqual('so much words wow many compression');
  });
  it("translates a byte stream back to the original message, given input 'Woohoow deze feature is volledig afgewerkt! :))'", () => {
    const startNode = MakeTree(MakeNodeTable(MakeFrequencyTable('Woohoow deze feature is volledig afgewerkt! :))')));
    const dicts = assignBits(startNode, new Map<'', []>(), new Map<[], ''>());
    const valueToBitRepresentation = dicts[0];
    const bitrepresentationToValue = dicts[1];
    const byteStreamInformation = createByteStream(
      'Woohoow deze feature is volledig afgewerkt! :))',
      valueToBitRepresentation,
    );
    const byteStream = byteStreamInformation[0];

    const bitStreamLength = byteStreamInformation[1];
    expect(createMessageAlt3(byteStream, startNode, bitStreamLength)).toEqual(
      'Woohoow deze feature is volledig afgewerkt! :))',
    );
  });
});

/**
 * Old functions
 */

/**
 * Testen OldsortTable
 */
describe('OldsortTable sorts a table the right way', () => {
  it('with input of all the same counts', () => {
    const dict = new Map<string, number>();
    dict.set('a', 1);
    dict.set('b', 1);
    dict.set('c', 1);
    expect(oldsortTable(dict)).toEqual([
      ['a', 1],
      ['b', 1],
      ['c', 1],
    ]);
  });
  it('with random count', () => {
    const dict = new Map<string, number>();
    dict.set('a', 3);
    dict.set('b', 2);
    dict.set('c', 1);
    dict.set('d', 1);
    expect(oldsortTable(dict)).toEqual([
      ['a', 3],
      ['b', 2],
      ['c', 1],
      ['d', 1],
    ]);
  });
  it('with random count', () => {
    const dict = new Map<string, number>();
    dict.set('s', 4);
    dict.set('o', 5);
    dict.set(' ', 5);
    dict.set('m', 3);
    dict.set('u', 1);
    dict.set('c', 2);
    dict.set('h', 1);
    dict.set('w', 3);
    dict.set('r', 2);
    dict.set('d', 1);
    dict.set('a', 1);
    dict.set('n', 2);
    dict.set('y', 1);
    dict.set('p', 1);
    dict.set('e', 1);
    dict.set('i', 1);
    expect(oldsortTable(dict)).toEqual([
      ['o', 5],
      [' ', 5],
      ['s', 4],
      ['m', 3],
      ['w', 3],
      ['c', 2],
      ['r', 2],
      ['n', 2],
      ['u', 1],
      ['h', 1],
      ['d', 1],
      ['a', 1],
      ['y', 1],
      ['p', 1],
      ['e', 1],
      ['i', 1],
    ]);
  });
});

/**
 * Testen OldMakeFrequencyTable
 */
describe('OldMakeFrequencyTable creates a sorted table of tuples', () => {
  it("with input 'aaabbcd'", () => {
    expect(oldMakeFrequencyTable('aaabbcd')).toEqual([
      ['a', 3],
      ['b', 2],
      ['c', 1],
      ['d', 1],
    ]);
  });
  it("with input 'hello'", () => {
    expect(oldMakeFrequencyTable('hello')).toEqual([
      ['l', 2],
      ['h', 1],
      ['e', 1],
      ['o', 1],
    ]);
  });
  it("with input 'so much words wow many compression'", () => {
    expect(oldMakeFrequencyTable('so much words wow many compression')).toEqual([
      ['o', 5],
      [' ', 5],
      ['s', 4],
      ['m', 3],
      ['w', 3],
      ['c', 2],
      ['r', 2],
      ['n', 2],
      ['u', 1],
      ['h', 1],
      ['d', 1],
      ['a', 1],
      ['y', 1],
      ['p', 1],
      ['e', 1],
      ['i', 1],
    ]);
  });
});

/**
 * Testen OldMakeNodeTable
 */
describe('MakeNodeTable creates a sorted table of nodes', () => {
  it("with input 'aaabbcd'", () => {
    const frequencytable = MakeFrequencyTable('aaabbcd');
    expect(oldMakeNodeTable(frequencytable)).toEqual([
      new Node('a', 3, 1),
      new Node('b', 2, 2),
      new Node('c', 1, 3),
      new Node('d', 1, 4),
    ]);
  });
  it("with input 'hello'", () => {
    const frequencytable = MakeFrequencyTable('hello');
    expect(oldMakeNodeTable(frequencytable)).toEqual([
      new Node('l', 2, 1),
      new Node('h', 1, 2),
      new Node('e', 1, 3),
      new Node('o', 1, 4),
    ]);
  });
  it("with input 'so much words wow many compression'", () => {
    const frequencytable = MakeFrequencyTable('so much words wow many compression');
    expect(oldMakeNodeTable(frequencytable)).toEqual([
      new Node('o', 5, 1),
      new Node(' ', 5, 2),
      new Node('s', 4, 3),
      new Node('m', 3, 4),
      new Node('w', 3, 5),
      new Node('c', 2, 6),
      new Node('r', 2, 7),
      new Node('n', 2, 8),
      new Node('u', 1, 9),
      new Node('h', 1, 10),
      new Node('d', 1, 11),
      new Node('a', 1, 12),
      new Node('y', 1, 13),
      new Node('p', 1, 14),
      new Node('e', 1, 15),
      new Node('i', 1, 16),
    ]);
  });
});
