// @author Thomas Borry, Florian De Smedt
// 2023-11-17

import util from 'util';

/*
 * This class is a helpfull tool to create all the nodes in the compression tree.
 * The class contains 8 fields. The constructor needs 3 parameters for to initialize a node.
 */
export class Node {
  private value: string;
  private count: number;
  private bitRepresentation: number[];
  private ID: number;
  private parent: Node;
  private left: Node;
  private right: Node;

  constructor(value: string, count: number, ID: number) {
    this.value = value;
    this.count = count;
    this.bitRepresentation = [];
    this.ID = ID;
    this.parent = this;
    this.left = this;
    this.right = this;
  }

  /*
   * Possible toString-method to view a node in the console. Make sure to not make visible parent and left-right at the same time (infinite loop otherwise)
   */
  toString() {
    let result: string = `ID: ${this.ID}, value:  ${this.value}, count: ${this.count}`;
    /*if (this.parent !== this) {
      result += `, parent: \n- ${this.parent.toString()}`;
    }
    */
    if (this.left !== this) {
      result += `, \n - left: \n- ${this.left.toString()}`;
    }

    if (this.right !== this) {
      result += `, \n - right: \n- ${this.right.toString()}`;
    }
    return result;
  }

  [util.inspect.custom]() {
    return this.toString();
  }

  equals(otherNode: Node): boolean {
    if (!(otherNode instanceof Node)) return false;
    if (!(this.value === otherNode.value)) return false;
    if (!(this.count === otherNode.count)) return false;
    if (!(this.ID === otherNode.ID)) return false;
    if (!(this.bitRepresentation.length === otherNode.bitRepresentation.length)) return false; // Deep equal
    for (let i = 0; i < this.bitRepresentation.length; i++) {
      if (!(this.bitRepresentation[i] === otherNode.bitRepresentation[i])) return false;
    }
    return true;
  }

  public getValue(): string {
    return this.value;
  }

  public getCount(): number {
    return this.count;
  }

  public getID(): number {
    return this.ID;
  }

  public setID(ID: number) {
    this.ID = ID;
  }

  public getBitRepresentation(): number[] {
    return this.bitRepresentation;
  }

  public setBitRepresentation(bitRepresentation: number[]) {
    this.bitRepresentation = bitRepresentation;
  }

  public getParent(): Node {
    return this.parent;
  }

  private setParent(parent: Node) {
    this.parent = parent;
  }

  public getLeft(): Node {
    return this.left;
  }

  public setLeft(left: Node) {
    this.left = left;
    left.setParent(this);
  }

  public getRight(): Node {
    return this.right;
  }

  public setRight(right: Node) {
    this.right = right;
    right.setParent(this);
  }
}
