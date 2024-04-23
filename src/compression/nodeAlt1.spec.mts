// @author Thomas Borry, Florian De Smedt, Kobus Michielsen
// 2023-11-17

import { expect, describe, it } from 'vitest';
import { NodeAlt1 } from './nodeAlt1.mjs';
import util from 'util';

describe('Constructor of node', () => {
  it("doesn't give an error", () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    expect(() => new NodeAlt1(value, count, ID)).not.toThrow();
  });
});

describe('Getters of node - ', () => {
  it('getValue gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new NodeAlt1(value, count, ID);
    expect(testNode.getValue()).toEqual(value);
  });
  it('getCount gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new NodeAlt1(value, count, ID);
    expect(testNode.getCount()).toEqual(count);
  });
  it('getID gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new NodeAlt1(value, count, ID);
    expect(testNode.getID()).toEqual(ID);
  });
  it('getBitRepresentation gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new NodeAlt1(value, count, ID);
    expect(testNode.getBitRepresentation()).toEqual('');
  });
  it('getParent gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new NodeAlt1(value, count, ID);
    expect(testNode.getParent()).toEqual(testNode);
  });
  it('getLeft gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new NodeAlt1(value, count, ID);
    expect(testNode.getLeft()).toEqual(testNode);
  });
  it('getRight gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new NodeAlt1(value, count, ID);
    expect(testNode.getRight()).toEqual(testNode);
  });
});

describe('Setters of node - ', () => {
  it('setID gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new NodeAlt1(value, count, ID);
    expect(testNode.getID()).toEqual(ID);
    testNode.setID(1);
    expect(testNode.getID()).toEqual(1);
  });
  it('setBitRepresentation gives the right result', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new NodeAlt1(value, count, ID);
    testNode.setBitRepresentation('110');
    expect(testNode.getBitRepresentation()).toEqual('110');
  });
  it('setLeft gives the right result and pays attention to bidirectional relation', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new NodeAlt1(value, count, ID);
    const newNode = new NodeAlt1(value, count, ID + 1);
    testNode.setLeft(newNode);
    expect(testNode.getLeft()).toEqual(newNode);
    expect(newNode.getParent()).toEqual(testNode);
  });
  it('getRight gives the right result and pays attention to bidirectional relation', () => {
    const value = 'testNode';
    const count = 1;
    const ID = 0;
    const testNode = new NodeAlt1(value, count, ID);
    const newNode = new NodeAlt1(value, count, ID + 1);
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
    const testNode = new NodeAlt1(value, count, ID);
    const leftNode = new NodeAlt1(value, count, ID + 1);
    const rightNode = new NodeAlt1(value, count, ID + 1);
    expect(testNode.toString()).toEqual(
      `ID: ${testNode.getID()}, value:  ${testNode.getValue()}, count: ${testNode.getCount()}`,
    );
    expect(util.inspect(testNode)).toEqual(
      `ID: ${testNode.getID()}, value:  ${testNode.getValue()}, count: ${testNode.getCount()}`,
    );
    testNode.setRight(leftNode);
    testNode.setLeft(rightNode);
    expect(testNode.toString()).toEqual(
      `ID: ${testNode.getID()}, value:  ${testNode.getValue()}, count: ${testNode.getCount()}, \n - left: \n- ID: ${leftNode.getID()}, value:  ${leftNode.getValue()}, count: ${leftNode.getCount()}, \n - right: \n- ID: ${rightNode.getID()}, value:  ${rightNode.getValue()}, count: ${rightNode.getCount()}`,
    );
    expect(util.inspect(testNode)).toEqual(
      `ID: ${testNode.getID()}, value:  ${testNode.getValue()}, count: ${testNode.getCount()}, \n - left: \n- ID: ${leftNode.getID()}, value:  ${leftNode.getValue()}, count: ${leftNode.getCount()}, \n - right: \n- ID: ${rightNode.getID()}, value:  ${rightNode.getValue()}, count: ${rightNode.getCount()}`,
    );
  });
});

describe('equals-method for 2 nodes - ', () => {
  it('works correctly', () => {
    const value1 = 'testNode';
    const count1 = 1;
    const ID1 = 0;
    const node1 = new NodeAlt1(value1, count1, ID1);
    const value2 = 'testNode';
    const count2 = 1;
    const ID2 = 0;
    let node2 = new NodeAlt1(value2, count2, ID2);

    const valueWrong = 'testNd';
    const count3 = 1;
    const ID3 = 0;
    const node3 = new NodeAlt1(valueWrong, count3, ID3);

    const value4 = 'testNode';
    const countWrong = 5;
    const ID4 = 0;
    const node4 = new NodeAlt1(value4, countWrong, ID4);

    const value5 = 'testNode';
    const count5 = 1;
    const IDWrong = -1;
    const node5 = new NodeAlt1(value5, count5, IDWrong);

    expect(node1.equals(undefined!)).toBe(false);
    expect(node1.equals(node3)).toBe(false);
    expect(node1.equals(node4)).toBe(false);
    expect(node1.equals(node5)).toBe(false);

    expect(node1.equals(node2)).toBe(true);
    node2.setID(2);
    expect(node1.equals(node2)).toBe(false);
    node2 = new NodeAlt1(value2, count2, ID2);

    node1.setBitRepresentation('1111');
    node2.setBitRepresentation('11110');
    expect(node1.equals(node2)).toBe(false);

    node1.setBitRepresentation('11111');
    node2.setBitRepresentation('11110');
    expect(node1.equals(node2)).toBe(false);
  });
});
