// @author Borry Thomas, Titeca Robbe, Alec Van Deuren
// @date 2024-03-11

import { Entry } from './entry.mjs';
import type { KeyType, TableField, EntryFields, ReversableTableField } from './database-proto.mjs';

export class Table<T extends EntryFields> {
  #entries = new Map<KeyType, Set<Entry<T>>>();

  #tableName: TableField | ReversableTableField;
  #path: string;

  constructor(tableName: TableField | ReversableTableField, path: string = 'assets/') {
    this.#tableName = tableName;
    this.#path = path;
  }

  /**
   * Returns the number of entries in a table
   */
  getSize(): number {
    return this.#entries.size;
  }

  /**
   * Returns all keys of the table
   */
  getAllKeys(): Set<KeyType> {
    const keys = this.#entries.keys();
    const keyset = new Set<KeyType>();
    for (const key of keys) {
      keyset.add(key);
    }
    return keyset;
  }

  /**
   * Get Entry Corresponding With Key From Table
   */
  get(key: KeyType): Set<Entry<T>> | undefined {
    return this.#entries.get(key);
  }

  /**
   * Delete Entry Corresponding With Key And Key From Table
   */
  delete(key: KeyType, entry: Entry<T>): void {
    const entries = this.get(key);
    if (entries === undefined) return;
    for (const presentEntry of entries) {
      if (entry.equals(presentEntry)) {
        entries.delete(presentEntry);
      }
    }
    if (entries.size === 0) this.#entries.delete(key);
    else this.#entries.set(key, entries);
  }

  /**
   * Insert Entry Corresponding With Key From Table
   */
  insert(key: KeyType, entry: Entry<T>): void {
    const entries = this.get(key);

    if (entries === undefined) {
      const entrySet = new Set<Entry<T>>();
      entrySet.add(entry);
      this.#entries.set(key, entrySet);
    } else {
      for (const presentEntry of entries) {
        if (entry.equals(presentEntry)) return;
      }
      entries.add(entry);
      this.#entries.set(key, entries);
    }
  }

  toJSON(): object {
    const arr = [];
    for (const val of this.#entries.values()) {
      for (const entry of val.values()) {
        arr.push(entry.toJSON());
      }
    }
    return arr;
  }
}
