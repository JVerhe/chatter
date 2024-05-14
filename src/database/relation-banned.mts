// @author Borry Thomas
// @date 2024-03-11

import { Database } from './database.mjs';
import { Entry } from './entry.mjs';
import type { BannedField, ValueType } from './database-proto.mjs';
import { Snowflake } from '../protocol/common.mjs';
import { bigint } from 'zod';

export class RelationBanned {
  /**
   * Checks wether a ban exists or not
   */
  static existsBan(database: Database, userID: Snowflake, channelID: Snowflake): boolean {
    const table = database.getTable<BannedField>('bans');
    if (table === undefined) {
      throw Error('No table of bans');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      return false;
    }
    for (const entry of entriesForKey) {
      if (entry.get('channelID') === channelID) {
        return true;
      }
    }
    return false;
  }

  /**
   * Returns a set of all channel ID's in which a user is banned
   */
  static getBansOfUser(database: Database, userID: Snowflake): Set<Snowflake> {
    const table = database.getTable<BannedField>('bans');
    if (table === undefined) {
      throw Error('No table of bans');
    }
    const channelIDs = new Set<Snowflake>();
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      return channelIDs;
    }
    for (const entry of entriesForKey) {
      const channelID = entry.get('channelID') as Snowflake;
      channelIDs.add(channelID);
    }
    return channelIDs;
  }

  /**
   * REVERSE LOOKUP! Returns a set of banned users in a channel
   */
  static getBansOfChannel(database: Database, channelID: Snowflake): Set<Snowflake> {
    const table = database.getReversedTable<BannedField>('reversedBans');
    if (table === undefined) {
      throw Error('No table of bans');
    }
    const userIDs = new Set<Snowflake>();
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return userIDs;
    }
    for (const entry of entriesForKey) {
      const userID = entry.get('userID') as Snowflake;
      userIDs.add(userID);
    }
    return userIDs;
  }

  /**
   * Adds a ban given the email and channel ID
   */
  static addBan(database: Database, userID: Snowflake, channelID: Snowflake): boolean {
    let table = database.getTable<BannedField>('bans');
    if (table === undefined) {
      throw Error('No table of bans');
    }
    let values = new Map<BannedField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    let entry = new Entry<BannedField>(values);

    table.insert(userID, entry);
    table = database.getReversedTable<BannedField>('reversedBans');
    if (table === undefined) {
      throw Error('No table of bans');
    }
    values = new Map<BannedField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    entry = new Entry<BannedField>(values);

    table.insert(channelID, entry);
    return true;
  }

  /**
   * Deletes a ban given the email and channel ID
   */
  static deleteBan(database: Database, userID: Snowflake, channelID: Snowflake): boolean {
    let table = database.getTable<BannedField>('bans');
    if (table === undefined) {
      throw Error('No table of bans');
    }
    let values = new Map<BannedField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    let entry = new Entry<BannedField>(values);

    table.delete(userID, entry);
    table = database.getReversedTable<BannedField>('reversedBans');
    if (table === undefined) {
      throw Error('No table of bans');
    }
    values = new Map<BannedField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    entry = new Entry<BannedField>(values);

    table.delete(channelID, entry);
    return true;
  }
}
