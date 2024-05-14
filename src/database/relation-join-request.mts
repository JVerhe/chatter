// @author Borry Thomas, Van Deuren Alec
// @date 2024-03-11

import type { Snowflake } from '../protocol/common.mjs';
import type { ValueType, JoinRequestField } from './database-proto.mjs';
import { Database } from './database.mjs';
import { Entry } from './entry.mjs';

export class RelationJoinRequest {
  /**
   * Checks wether a join request exists or not
   */
  static existsJoinRequest(database: Database, userID: Snowflake, channelID: Snowflake): boolean {
    const table = database.getTable<JoinRequestField>('joinRequests');
    if (table === undefined) {
      throw Error('No table of join requests');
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
   * Checks wether a channel exists in the join request relation
   */
  static existsChannel(database: Database, channelID: Snowflake): boolean {
    const table = database.getReversedTable<JoinRequestField>('reversedJoinRequests');
    if (table === undefined) {
      throw Error('No table of join requests');
    }
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return false;
    }
    return true;
  }
  /**
   * Returns a set of all channel ID's in which a user sent a join request
   */
  static getJoinRequestsOfUser(database: Database, userID: Snowflake): Set<Snowflake> {
    const table = database.getTable<JoinRequestField>('joinRequests');
    if (table === undefined) {
      throw Error('No table of join requests');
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
   * REVERSE LOOKUP! Returns a set of users who sent a join request to a channel
   */
  static getJoinRequestsOfChannel(database: Database, channelID: Snowflake): Set<Snowflake> {
    const table = database.getReversedTable<JoinRequestField>('reversedJoinRequests');
    if (table === undefined) {
      throw Error('No table of join requests');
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
   * Adds a join request given the email and channel ID
   */
  static addJoinRequest(database: Database, userID: Snowflake, channelID: Snowflake): boolean {
    let table = database.getTable<JoinRequestField>('joinRequests');
    if (table === undefined) {
      throw Error('No table of join requests');
    }
    let values = new Map<JoinRequestField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    let entry = new Entry<JoinRequestField>(values);

    table.insert(userID, entry);
    table = database.getReversedTable<JoinRequestField>('reversedJoinRequests');
    if (table === undefined) {
      throw Error('No table of join requests');
    }
    values = new Map<JoinRequestField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    entry = new Entry<JoinRequestField>(values);

    table.insert(channelID, entry);

    return true;
  }
  /**
   * Deletes a join request given the email and channel ID
   */
  static deleteJoinRequest(database: Database, userID: Snowflake, channelID: Snowflake): boolean {
    let table = database.getTable<JoinRequestField>('joinRequests');
    if (table === undefined) {
      throw Error('No table of join requests');
    }
    let values = new Map<JoinRequestField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    let entry = new Entry<JoinRequestField>(values);

    table.delete(userID, entry);
    table = database.getReversedTable<JoinRequestField>('reversedJoinRequests');
    if (table === undefined) {
      throw Error('No table of join requests');
    }
    values = new Map<JoinRequestField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    entry = new Entry<JoinRequestField>(values);

    table.delete(channelID, entry);
    return true;
  }
}
