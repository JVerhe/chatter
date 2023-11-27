// @author Thomas Borry, Florian De Smedt
// 2023-11-17

import { expect, describe, it } from 'vitest';
import { Node } from './node.mjs';

describe('Constructor of node', () => {
  it("doesn't give an error", () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    expect(() => new Node(value, count, ID)).not.toThrow();
  });
});

describe('Getters of node - ', () => {
  it('getValue gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    expect(testNode.getValue()).toEqual(value);
  });
  it('getCount gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    expect(testNode.getCount()).toEqual(count);
  });
  it('getID gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    expect(testNode.getID()).toEqual(ID);
  });
  it('getBitRepresentation gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    expect(testNode.getBitRepresentation()).toEqual([]);
  });
  it('getParent gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    expect(testNode.getParent()).toEqual(testNode);
  });
  it('getLeft gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    expect(testNode.getLeft()).toEqual(testNode);
  });
  it('getRight gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    expect(testNode.getRight()).toEqual(testNode);
  });
});

describe('Setters of node - ', () => {
  it('setID gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    expect(testNode.getID()).toEqual(ID);
    testNode.setID(1);
    expect(testNode.getID()).toEqual(1);
  });
  it('setBitRepresentation gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    testNode.setBitRepresentation([1, 1, 0]);
    expect(testNode.getBitRepresentation()).toEqual([1, 1, 0]);
  });
  it('setLeft gives the right result and pays attention to bidirectional relation', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    const newNode = new Node(value, count, ID + 1);
    testNode.setLeft(newNode);
    expect(testNode.getLeft()).toEqual(newNode);
    expect(newNode.getParent()).toEqual(testNode);
  });
  it('getRight gives the right result and pays attention to bidirectional relation', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    const newNode = new Node(value, count, ID + 1);
    testNode.setRight(newNode);
    expect(testNode.getRight()).toEqual(newNode);
    expect(newNode.getParent()).toEqual(testNode);
  });
});

describe('toString-method (working with left and right) - ', () => {
  it('gives the right string', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new Node(value, count, ID);
    const leftNode = new Node(value, count, ID + 1);
    const rightNode = new Node(value, count, ID + 1);
    expect(testNode.toString()).toEqual(
      `ID: ${testNode.getID()}, value:  ${testNode.getValue()}, count: ${testNode.getCount()}`,
    );
    testNode.setRight(leftNode);
    testNode.setLeft(rightNode);
    expect(testNode.toString()).toEqual(
      `ID: ${testNode.getID()}, value:  ${testNode.getValue()}, count: ${testNode.getCount()}, \n - left: \n- ID: ${leftNode.getID()}, value:  ${leftNode.getValue()}, count: ${leftNode.getCount()}, \n - right: \n- ID: ${rightNode.getID()}, value:  ${rightNode.getValue()}, count: ${rightNode.getCount()}`,
    );
  });
});

describe('equals-method for 2 nodes - ', () => {
  it('works correctly', () => {
    const value1 = 'testNode';
    const count1 = 1;
    const ID1 = 0;
    const node1 = new Node(value1, count1, ID1);
    const value2 = 'testNode';
    const count2 = 1;
    const ID2 = 0;
    const node2 = new Node(value2, count2, ID2);
    expect(node1.equals(node2)).toBe(true);
    node2.setID(2);
    expect(node1.equals(node2)).toBe(false);
  });
});
