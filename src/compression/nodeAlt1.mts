// @author Thomas Borry, Florian De Smedt
// 2023-11-17

import util from 'util';
import { binaryToDecimal } from './conversion-operations.mjs';

/*
 * This class is a helpfull tool to create all the nodes in the compression tree.
 * The class contains 7 fields. The constructor needs 3 parameters for to initialize a node.
 */
export class NodeAlt1 {
  private value: string;
  private count: number;
  private bitRepresentation: string;
  private numberRepresentation: number;
  private ID: number;
  private parent: NodeAlt1;
  private left: NodeAlt1;
  private right: NodeAlt1;

  constructor(value: string, count: number, ID: number) {
    this.value = value;
    this.count = count;
    this.bitRepresentation = '';
    this.numberRepresentation = 0;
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

  equals(otherNode: NodeAlt1): boolean {
    if (!(otherNode instanceof NodeAlt1)) return false;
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

  public getBitRepresentation(): string {
    return this.bitRepresentation;
  }

  public setBitRepresentation(bitRepresentation: string) {
    this.bitRepresentation = bitRepresentation;
  }

  public configureNumberRepresentation() {
    this.numberRepresentation = binaryToDecimal(this.bitRepresentation);
  }

  public getNumberRepresentation(): number {
    return this.numberRepresentation;
  }

  public getParent(): NodeAlt1 {
    return this.parent;
  }

  private setParent(parent: NodeAlt1) {
    this.parent = parent;
  }

  public getLeft(): NodeAlt1 {
    return this.left;
  }

  public setLeft(left: NodeAlt1) {
    this.left = left;
    left.setParent(this);
  }

  public getRight(): NodeAlt1 {
    return this.right;
  }

  public setRight(right: NodeAlt1) {
    this.right = right;
    right.setParent(this);
  }
}
