export class Node {
  private value: string;
  private count: number;
  private ID: number;
  private parent: number;
  private left: number;
  private right: number;

  constructor(value: string, count: number, ID: number) {
    this.value = value;
    this.count = count;
    this.ID = ID;
    this.parent = -1;
    this.left = -1;
    this.right = -1;
  }

  public getID(): number {
    return this.ID;
  }

  public getCount(): number {
    return this.count;
  }

  public getParent(): number {
    return this.parent;
  }

  public getLeft(): number {
    return this.left;
  }
  public getRight(): number {
    return this.right;
  }
  public getValue(): string {
    return this.value;
  }

  public setParent(parent: Node) {
    this.parent = parent.getID();
  }

  public setLeft(left: Node) {
    this.left = left.getID();
    left.setParent(this);
  }

  public setRight(right: Node) {
    this.right = right.getID();
    right.setParent(this);
  }
}
