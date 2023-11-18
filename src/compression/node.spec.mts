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
