// @author Borry Thomas
// @date 2024-03-11

import type { Snowflake } from '../protocol/common.mjs';
import type { ValueType, UserInChannelField } from './database-proto.mjs';
import { Database } from './database.mjs';
import { Entry } from './entry.mjs';

export class RelationUserInChannel {
  /**
   * Checks wether a user is in a channel
   */
  static existsUserInChannel(database: Database, userID: Snowflake, channelID: Snowflake): boolean {
    const table = database.getTable<UserInChannelField>('userInChannels');
    if (table === undefined) {
      throw Error('No table of users in channels');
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
   * Checks if a channel exists in the user-channel relation
   */
  static existsChannel(database: Database, channelID: Snowflake): boolean {
    const table = database.getReversedTable<UserInChannelField>('reversedUserInChannels');
    if (table === undefined) {
      throw Error('No table of users in channels');
    }
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return false;
    }
    return true;
  }

  /**
   * Returns a set of all channel ID's in which user participates
   */
  static getChannelsOfUser(database: Database, userID: Snowflake): Set<Snowflake> {
    const table = database.getTable<UserInChannelField>('userInChannels');
    if (table === undefined) {
      throw Error('No table of users in channels');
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
   * REVERSE LOOKUP! Returns a set of all user ID's in which a user participates
   */
  static getUsersOfChannel(database: Database, channelID: Snowflake): Set<Snowflake> {
    const table = database.getReversedTable<UserInChannelField>('reversedUserInChannels');
    if (table === undefined) {
      throw Error('No table of users in channels');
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
   *  Returns the role of a user in a channel (if moderator -> true)
   */
  static isModerator(database: Database, userID: Snowflake, channelID: Snowflake): boolean {
    const table = database.getTable<UserInChannelField>('userInChannels');
    if (table === undefined) {
      throw Error('No table of users in channels');
    }
    const entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("Email doesn't exist in relation");
    }
    for (const entry of entriesForKey) {
      if (entry.get('channelID') === channelID) {
        const isModerator = entry.get('moderator');
        if (typeof isModerator !== 'boolean') {
          throw Error('Domain fault');
        }
        return isModerator;
      }
    }
    throw Error('No isModerator boolean');
  }

  /**
   *  Set the role of a user in a channel
   */
  static setModerator(database: Database, userID: Snowflake, channelID: Snowflake, moderator: boolean): boolean {
    let table = database.getTable<UserInChannelField>('userInChannels');
    if (table === undefined) {
      throw Error('No table of users in channels');
    }
    let entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("User ID doesn't exist in relation");
    }
    for (const entry of entriesForKey) {
      if (entry.get('channelID') === channelID) {
        entry.update('moderator', moderator);
      }
    }
    table = database.getReversedTable<UserInChannelField>('reversedUserInChannels');
    if (table === undefined) {
      throw Error('No table of users in channels');
    }
    entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      throw Error("Channel ID doesn't exist in relation");
    }
    for (const entry of entriesForKey) {
      if (entry.get('userID') === userID) {
        entry.update('moderator', moderator);
        return true;
      }
    }
    throw Error('No isModerator boolean');
  }

  /**
   * Adds a user in a channel, given his role in the channel
   */
  static addUserToChannel(database: Database, userID: Snowflake, channelID: Snowflake, isModerator: boolean): boolean {
    let table = database.getTable<UserInChannelField>('userInChannels');
    if (table === undefined) {
      throw Error('No table of users in channels');
    }
    let values = new Map<UserInChannelField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    values.set('moderator', isModerator);
    let entry = new Entry<UserInChannelField>(values);

    table.insert(userID, entry);
    table = database.getReversedTable<UserInChannelField>('reversedUserInChannels');
    if (table === undefined) {
      throw Error('No table of users in channels');
    }
    values = new Map<UserInChannelField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    values.set('moderator', isModerator);
    entry = new Entry<UserInChannelField>(values);

    table.insert(channelID, entry);
    return true;
  }

  /**
   * Deletes a user from the channel
   */
  static deleteUserFromChannel(
    database: Database,
    userID: Snowflake,
    channelID: Snowflake,
    isModerator: boolean,
  ): boolean {
    let table = database.getTable<UserInChannelField>('userInChannels');
    if (table === undefined) {
      throw Error('No table of users in channels');
    }
    let values = new Map<UserInChannelField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    values.set('moderator', isModerator);
    let entry = new Entry<UserInChannelField>(values);

    table.delete(userID, entry);
    table = database.getReversedTable<UserInChannelField>('reversedUserInChannels');
    if (table === undefined) {
      throw Error('No table of users in channels');
    }
    values = new Map<UserInChannelField, ValueType>();
    values.set('userID', userID);
    values.set('channelID', channelID);
    values.set('moderator', isModerator);
    entry = new Entry<UserInChannelField>(values);

    table.delete(channelID, entry);
    return true;
  }
}
