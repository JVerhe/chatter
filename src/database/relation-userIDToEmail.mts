// @author Borry Thomas
// @date 2024-03-11

import { Database } from './database.mjs';
import { Entry } from './entry.mjs';
import type { UserIDToEmailField, ValueType } from './database-proto.mjs';
import { Snowflake } from '../protocol/common.mjs';
import { bigint, string } from 'zod';

export class RelationUserIDToEmail {
  /**
   * Checks wether a userID to email exists or not
   */
  static existEmail(database: Database, email: string): boolean {
    const table = database.getReversedTable<UserIDToEmailField>('reversedUserIDToEmail');
    if (table === undefined) {
      throw Error('No table of userID to email');
    }
    const entriesForKey = table.get(email);
    if (entriesForKey === undefined) {
      return false;
    }
    if (entriesForKey.length !== 1) {
      throw Error('UserID is not unique in relation');
    }
    return true;
  }

  /**
   * Checks wether a email to userID exists or not
   */
  static existUserID(database: Database, userID: Snowflake): boolean {
    const table = database.getTable<UserIDToEmailField>('userIDToEmail');
    if (table === undefined) {
      throw Error('No table of userID to email');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      return false;
    }
    if (entriesForKey.length !== 1) {
      throw Error('UserID is not unique in relation');
    }
    return true;
  }

  /**
   * Returns a set of all channel ID's in which a user is banned
   */
  static getEmail(database: Database, userID: Snowflake): string {
    const table = database.getTable<UserIDToEmailField>('userIDToEmail');
    if (table === undefined) {
      throw Error('No table of userID to email');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User ID to email doesn't exist in relation");
    }
    if (entriesForKey.length !== 1) {
      throw Error('UserID is not unique in relation');
    }
    for (const entry of entriesForKey) {
      const email = entry.get('email');
      if (typeof email !== 'string') {
        throw Error('Domain fault');
      }
      return email;
    }
    throw Error('No email');
  }

  /**
   * REVERSE LOOKUP! Returns a user ID, based on an email
   */
  static getUserID(database: Database, email: string): Snowflake {
    const table = database.getReversedTable<UserIDToEmailField>('reversedUserIDToEmail');
    if (table === undefined) {
      throw Error('No table of userID to email');
    }
    const entriesForKey = table.get(email);
    if (entriesForKey === undefined) {
      throw Error("User ID to email doesn't exist in relation");
    }
    if (entriesForKey.length !== 1) {
      throw Error('UserID is not unique in relation');
    }
    for (const entry of entriesForKey) {
      const userID = entry.get('userID') as Snowflake;
      return userID;
    }
    throw Error('No userID');
  }

  /**
   * Adds a user ID to email
   */
  static addUserIDToEmail(database: Database, userID: Snowflake, email: string): boolean {
    let table = database.getTable<UserIDToEmailField>('userIDToEmail');
    if (table === undefined) {
      throw Error('No table of userID to email');
    }
    let values = new Map<UserIDToEmailField, ValueType>();
    values.set('userID', userID);
    values.set('email', email);
    let entry = new Entry<UserIDToEmailField>(values);

    table.insert(userID, entry);
    table = database.getReversedTable<UserIDToEmailField>('reversedUserIDToEmail');
    if (table === undefined) {
      throw Error('No table of userID to email');
    }
    values = new Map<UserIDToEmailField, ValueType>();
    values.set('userID', userID);
    values.set('email', email);
    entry = new Entry<UserIDToEmailField>(values);

    table.insert(email, entry);
    return true;
  }

  /**
   * Deletes a user ID to email
   */
  static deleteUserIDToEmail(database: Database, userID: Snowflake, email: string): boolean {
    let table = database.getTable<UserIDToEmailField>('userIDToEmail');
    if (table === undefined) {
      throw Error('No table of userID to email');
    }
    let values = new Map<UserIDToEmailField, ValueType>();
    values.set('userID', userID);
    values.set('email', email);
    let entry = new Entry<UserIDToEmailField>(values);

    table.delete(userID, entry);
    table = database.getReversedTable<UserIDToEmailField>('reversedUserIDToEmail');
    if (table === undefined) {
      throw Error('No table of userID to email');
    }
    values = new Map<UserIDToEmailField, ValueType>();
    values.set('userID', userID);
    values.set('email', email);
    entry = new Entry<UserIDToEmailField>(values);

    table.delete(email, entry);
    return true;
  }
}
