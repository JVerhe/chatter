// @author Borry Thomas, Titeca Robbe
// @date 2024-03-11

import { bigint } from 'zod';
import type { ValueType } from './database-proto.mjs';

export class Entry<EntryField> {
  #values: Map<EntryField, ValueType> = new Map<EntryField, ValueType>();

  constructor(values: Map<EntryField, ValueType>) {
    this.#values = values;
  }

  /**
   * Get the value of a field with name T
   */
  get(key: EntryField): ValueType | undefined {
    return this.#values.get(key);
  }

  /**
   * Update the value of a field with name T
   */
  update(key: EntryField, value: ValueType) {
    this.#values.set(key, value);
  }

  /**
   * Update the value of a field with name T
   */
  toJSON(): object {
    return Object.fromEntries(this.#values.entries()) as unknown as object;
  }

  /**
   * Checks if another entry has the same fields
   */
  equals(other: Entry<EntryField>): boolean {
    for (const valueName of this.#values.keys()) {
      const thisValue = this.#values.get(valueName);
      const otherValue = other.#values.get(valueName);
      if (thisValue instanceof Date && otherValue instanceof Date) {
        if (thisValue.getTime() !== otherValue.getTime()) {
          return false;
        }
      } else if (thisValue instanceof Uint8Array && otherValue instanceof Uint8Array) {
        if (thisValue.length !== otherValue.length) {
          return false;
        }
        for (let i = 0; i < thisValue.length; i++) {
          if (thisValue[i] !== otherValue[i]) {
            return false;
          }
        }
      } else if (thisValue !== otherValue) {
        return false;
      }
    }
    return true;
  }
}
