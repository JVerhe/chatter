// @author Borry Thomas, Van Deuren Alec
// @date 2024-03-11
import { Database } from './database.mjs';
import { Entry } from './entry.mjs';
import type { UserField, ValueType } from './database-proto.mjs';
import { Snowflake } from '../protocol/common.mjs';

export class EntityUser {
  /**
   * Gives the number of existing users
   */
  static getUserCount(database: Database): number {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of user');
    }
    return table.getSize();
  }

  /**
   * Returns a set of all USER IDs
   */
  static getAllUserIDs(database: Database): Set<Snowflake> {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of user');
    }
    const keys = table.getAllKeys();
    const userIDs = new Set<Snowflake>();
    for (const key of keys) {
      const snowFlakeKey = key as Snowflake;
      userIDs.add(snowFlakeKey);
    }
    return userIDs;
  }

  /**
   * Checks wether a user exists or not
   */
  static existsUser(database: Database, userID: Snowflake): boolean {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      return false;
    }
    return true;
  }

  /**
   *  Returns the username of a user
   */
  static getUsername(database: Database, userID: Snowflake): string {
    if (userID === 0n) return 'deleted-user';
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('User is not unique');
    }
    for (const entry of entriesForKey) {
      const username = entry.get('username');
      if (typeof username !== 'string') {
        throw Error('Domain fault');
      }
      return username;
    }
    throw Error('No username');
  }

  /**
   * Returns the lastSeenUtcTimestamp of a user
   */
  static getLastSeenUtcTimestamp(database: Database, userID: Snowflake): Date {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('User is not unique');
    }
    for (const entry of entriesForKey) {
      const lastSeenUtcTimestamp = entry.get('lastSeenUtcTimestamp');
      if (!(lastSeenUtcTimestamp instanceof Date)) {
        throw Error('Domain fault');
      }
      return lastSeenUtcTimestamp;
    }
    throw Error('No lastSeenUtcTimestamp');
  }

  /**
   * Returns the password of a user
   */
  static getPassword(database: Database, userID: Snowflake): string {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('User is not unique');
    }
    for (const entry of entriesForKey) {
      const password = entry.get('password');
      if (typeof password !== 'string') {
        throw Error('Domain fault');
      }
      return password;
    }
    throw Error('No password');
  }

  /**
   * Returns the selfDestructAtUtcTimestamp of a user
   */
  static getSelfDestructAtUtcTimestamp(database: Database, userID: Snowflake): Date {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('User is not unique');
    }
    for (const entry of entriesForKey) {
      const selfDestructAtUtcTimestamp = entry.get('selfDestructAtUtcTimestamp');
      if (!(selfDestructAtUtcTimestamp instanceof Date)) {
        throw Error('Domain fault');
      }
      return new Date(selfDestructAtUtcTimestamp);
    }
    throw Error('No selfDestructAtUtcTimestamp');
  }

  /**
   * Returns wether the user is notified or not
   */
  static isNotified(database: Database, userID: Snowflake): boolean {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('User is not unique');
    }
    for (const entry of entriesForKey) {
      const notified = entry.get('notified');
      if (typeof notified !== 'boolean') {
        throw Error('Domain fault');
      }
      return notified;
    }
    throw Error('No notified  boolean');
  }

  /**
   * Adds a user
   */
  static addUser(
    database: Database,
    userID: Snowflake,
    email: string,
    username: string,
    lastSeenUtcTimestamp: Date,
    hashedPass: string,
    selfDestructAtUtcTimestamp: Date,
    notified: boolean,
  ): boolean {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const values = new Map<UserField, ValueType>();
    values.set('userID', userID);
    values.set('email', email);
    values.set('username', username);
    values.set('lastSeenUtcTimestamp', lastSeenUtcTimestamp);
    values.set('password', hashedPass);
    values.set('selfDestructAtUtcTimestamp', selfDestructAtUtcTimestamp);
    values.set('notified', notified);
    const entry = new Entry<UserField>(values);

    table.insert(userID, entry);
    return true;
  }

  /**
   * Deletes a user
   */
  static deleteUser(
    database: Database,
    userID: Snowflake,
    email: string,
    username: string,
    lastSeenUtcTimestamp: Date,
    hashedPass: string,
    selfDestructAtUtcTimestamp: Date,
    notified: boolean,
  ): boolean {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const values = new Map<UserField, ValueType>();
    values.set('userID', userID);
    values.set('email', email);
    values.set('username', username);
    values.set('lastSeenUtcTimestamp', lastSeenUtcTimestamp);
    values.set('password', hashedPass);
    values.set('selfDestructAtUtcTimestamp', selfDestructAtUtcTimestamp);
    values.set('notified', notified);
    const entry = new Entry<UserField>(values);

    table.delete(userID, entry);
    return true;
  }

  /**
   * Changes the username of the user
   */
  static setUsername(database: Database, userID: Snowflake, username: string): boolean {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('User is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('username', username);
    }
    return true;
  }

  /**
   * Changes the lastSeenUtcTimestamp of the user
   */
  static setLastSeenUtcTimestamp(database: Database, userID: Snowflake, lastSeenUtcTimestamp: Date): boolean {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('User is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('lastSeenUtcTimestamp', lastSeenUtcTimestamp);
    }
    return true;
  }

  /**
   * Changes the selfDestructAtUtcTimestamp of the user
   */
  static setSelfDestructAtUtcTimestamp(
    database: Database,
    userID: Snowflake,
    selfDestructAtUtcTimestamp: Date,
  ): boolean {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('User is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('selfDestructAtUtcTimestamp', selfDestructAtUtcTimestamp);
    }
    return true;
  }

  /**
   * Changes the password of the user
   */
  static setPassword(database: Database, userID: Snowflake, password: string): boolean {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('User is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('password', password);
    }
    return true;
  }

  /**
   * Changes the notified state of the user
   */
  static setNotified(database: Database, userID: Snowflake, notified: boolean): boolean {
    const table = database.getTable<UserField>('users');
    if (table === undefined) {
      throw Error('No table of users');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('User is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('notified', notified);
    }
    return true;
  }
}
