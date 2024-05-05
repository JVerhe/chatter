// @author Borry Thomas
// @date 2024-03-11

import { number } from 'zod';
import type { Snowflake } from '../protocol/common.mjs';
import { ChannelType, type ChannelField, type ValueType } from './database-proto.mjs';
import { Database } from './database.mjs';
import { Entry } from './entry.mjs';

export class EntityChannel {
  /**
   * Gives the number of existing channels
   */
  static getChannelCount(database: Database): number {
    const table = database.getTable<ChannelField>('channels');
    if (table === undefined) {
      throw Error('No table of channels');
    }
    return table.getSize();
  }

  /**
   * Checks wether a channel exists or not
   */
  static existsChannel(database: Database, channelID: Snowflake): boolean {
    const table = database.getTable<ChannelField>('channels');
    if (table === undefined) {
      throw Error('No table of channels');
    }
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return false;
    }
    return true;
  }

  /**
   * Returns a set of all channels
   */
  static getAllChannels(database: Database): Set<Snowflake> {
    const table = database.getTable<ChannelField>('channels');
    if (table === undefined) {
      throw Error('No table of channels');
    }
    const channels = table.getAllKeys() as Set<Snowflake>;
    return channels;
  }

  /**
   * Returns the channel name
   */
  static getChannelName(database: Database, channelID: Snowflake): string {
    const table = database.getTable<ChannelField>('channels');
    if (table === undefined) {
      throw Error('No table of channels');
    }
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      throw Error("Channel doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Channel is not unique');
    }
    for (const entry of entriesForKey) {
      const channelName = entry.get('displayName');
      if (typeof channelName !== 'string') {
        throw Error('Domain fault');
      }
      return channelName;
    }
    throw Error('No channel name');
  }

  /**
   * Get Channel Type
   */
  static getChannelType(database: Database, channelID: Snowflake): ChannelType {
    const table = database.getTable<ChannelField>('channels');

    if (table === undefined) {
      throw Error('No table of channels');
    }
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      throw Error("Channel doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Channel is not unique');
    }
    for (const entry of entriesForKey) {
      const channelType = entry.get('channelType');

      if (typeof channelType !== 'number') throw Error('Domain fault');

      if (!(channelType in ChannelType)) throw Error('Domain fault');

      return channelType;
    }

    throw Error('No channel name');
  }

  /**
   * Set the channel name
   */
  static setChannelName(database: Database, channelID: Snowflake, channelName: string): boolean {
    const table = database.getTable<ChannelField>('channels');
    if (table === undefined) {
      throw Error('No table of channels');
    }
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return false;
    }
    if (entriesForKey.length !== 1) {
      throw Error('Channel is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('displayName', channelName);
    }
    return true;
  }

  /**
   * Adds a channel
   */
  static addChannel(database: Database, channelID: Snowflake, channelName: string, channelType: ChannelType): boolean {
    const table = database.getTable<ChannelField>('channels');
    if (table === undefined) {
      throw Error('No table of channels');
    }
    const values = new Map<ChannelField, ValueType>();
    values.set('channelID', channelID);
    values.set('displayName', channelName);
    values.set('channelType', channelType);
    const entry = new Entry<ChannelField>(values);
    table.insert(channelID, entry);
    return true;
  }

  /**
   * Deletes a channel
   */
  static deleteChannel(
    database: Database,
    channelID: Snowflake,
    channelName: string,
    channelType: ChannelType,
  ): boolean {
    const table = database.getTable<ChannelField>('channels');
    if (table === undefined) {
      throw Error('No table of channels');
    }
    const values = new Map<ChannelField, ValueType>();
    values.set('channelID', channelID);
    values.set('displayName', channelName);
    values.set('channelType', channelType);
    const entry = new Entry<ChannelField>(values);

    table.delete(channelID, entry);
    return true;
  }
}
