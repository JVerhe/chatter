// @author Borry Thomas
// @date 2024-03-11

import assert from 'assert';

class Node<T> {
  #data: T;
  #next: Node<T> | null;
  constructor(data: T) {
    this.#data = data;
    this.#next = null;
  }
  setNext(node: Node<T> | null) {
    this.#next = node;
  }
  getData() {
    return this.#data;
  }
  getNext() {
    return this.#next;
  }
}

export class LinkedList<T> {
  #head: Node<T> | null;
  constructor() {
    this.#head = null;
  }

  // Append node to linked list
  append(data: T) {
    const newNode = new Node<T>(data);
    if (this.#head === null) {
      this.#head = newNode;
      return;
    }
    let current: Node<T> | null = this.#head;
    assert(current !== null);
    while (current.getNext()) {
      assert(current !== null);
      current = current.getNext();
      assert(current !== null);
    }
    current.setNext(newNode);
  }

  // Remove node out of linked list
  remove(data: T) {
    if (this.#head === null) {
      return;
    }
    if (this.#head.getData() === data) {
      this.#head = this.#head.getNext();
      return;
    }
    let current: Node<T> | null = this.#head;
    assert(current !== null);
    while (current.getNext() !== null) {
      assert(current !== null);
      if (current.getNext()!.getData() === data) {
        current.setNext(current.getNext()!.getNext());
        return;
      }
      current = current.getNext();
      assert(current !== null);
    }
  }

  // Checks if the linked list contains certain data
  contains(data: T): boolean {
    if (this.#head === null) {
      return false;
    }
    if (this.#head.getData() === data) {
      return true;
    }
    let current: Node<T> | null = this.#head;
    assert(current !== null);
    while (current.getNext() !== null) {
      assert(current !== null);
      if (current.getNext()!.getData() === data) {
        return true;
      }
      current = current.getNext();
      assert(current !== null);
    }
    return false;
  }
  // Returns a set of all the data
  giveAllData(): Set<T> {
    if (this.#head === null) {
      return new Set<T>();
    }
    let current: Node<T> | null = this.#head;
    const set = new Set<T>();
    assert(current !== null);
    while (current.getNext()) {
      assert(current !== null);
      set.add(current.getData());
      current = current.getNext();
      assert(current !== null);
    }
    set.add(current.getData());
    return set;
  }
}
