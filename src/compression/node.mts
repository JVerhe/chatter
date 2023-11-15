/*
 * This class is a helpfull tool to create all the nodes in the compression tree.
 * The class contains 7 fields. The constructor needs 3 parameters for to initialize a node.
 */
export class Node {
  private value: string;
  private count: number;
  private bitRepresentation: string;
  private parent: Node;
  private left: Node;
  private right: Node;
  private ID: number;

  constructor(value: string, count: number, ID: number) {
    this.value = value;
    this.count = count;
    this.bitRepresentation = '';
    this.parent = this;
    this.left = this;
    this.right = this;
    this.ID = ID;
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
