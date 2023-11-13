export class Node {
  private value: string;
  private count: number;
  private bitRepresentation: string;
  private parent: Node;
  private left: Node;
  private right: Node;

  constructor(value: string, count: number) {
    this.value = value;
    this.count = count;
    this.bitRepresentation = '';
    this.parent = this;
    this.left = this;
    this.right = this;
  }

  public getCount(): number {
    return this.count;
  }

  public getParent(): Node {
    return this.parent;
  }

  public getLeft(): Node {
    return this.left;
  }
  public getRight(): Node {
    return this.right;
  }
  public getValue(): string {
    return this.value;
  }

  public getBitRepresentation(): string {
    return this.bitRepresentation;
  }

  public setBitRepresentation(bitRepresentation: string) {
    this.bitRepresentation = bitRepresentation;
  }

  public setParent(parent: Node) {
    this.parent = parent;
  }

  public setLeft(left: Node) {
    this.left = left;
    left.setParent(this);
  }

  public setRight(right: Node) {
    this.right = right;
    right.setParent(this);
  }
}
