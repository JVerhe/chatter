// @author Borry Thomas, Van Deuren Alec
// @date 2024-03-11

import type { Snowflake } from '../protocol/common.mjs';
import {
  messageSentByObject,
  type MessageSentByField,
  type MessageSentInField,
  type ValueType,
} from './database-proto.mjs';
import { Database } from './database.mjs';
import { Entry } from './entry.mjs';

export class RelationMessageSentIn {
  /**
   *  Checks wether a message in a channel exists or not
   */
  static existsMessageIn(database: Database, channelID: Snowflake, messageID: Snowflake): boolean {
    const table = database.getTable<MessageSentInField>('messagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return false;
    }
    for (const entry of entriesForKey) {
      if (entry.get('messageID') === messageID) {
        return true;
      }
    }
    return false;
  }

  /**
   * Checks if a channel exists in the message relation
   */
  static existsChannel(database: Database, channelID: Snowflake): boolean {
    const table = database.getTable<MessageSentInField>('messagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return false;
    }
    if (entriesForKey.size !== 1) {
      throw Error('Message is not unique in relation');
    }
    return true;
  }

  /**
   * Checks if a message exists in the message relation
   */
  static existsMessage(database: Database, messageID: Snowflake): boolean {
    const table = database.getReversedTable<MessageSentInField>('reversedMessagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      return false;
    }
    return true;
  }

  /**
   * Returns a set of all message ID's sent in a channel
   */
  static getMessagesIn(database: Database, channelID: Snowflake): Set<Snowflake> {
    const table = database.getTable<MessageSentInField>('messagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    const messageIDs = new Set<Snowflake>();
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return messageIDs;
    }
    for (const entry of entriesForKey) {
      const messageID = entry.get('messageID') as Snowflake;
      messageIDs.add(messageID);
    }
    return messageIDs;
  }

  /**
   * REVERSE LOOKUP! Returns the channel ID of a message
   */
  static getChannelOf(database: Database, messageID: Snowflake): Snowflake {
    const table = database.getReversedTable<MessageSentInField>('reversedMessagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Message doesn't exist in relation");
    }
    if (entriesForKey.size !== 1) {
      throw Error('Message is not unique in relation');
    }
    for (const entry of entriesForKey) {
      const channelID = entry.get('channelID') as Snowflake;
      return channelID;
    }
    throw Error('No message');
  }

  /**
   * Adds a message in a channel
   */
  static addMessageIn(database: Database, channelID: Snowflake, messageID: Snowflake): boolean {
    const table = database.getTable<MessageSentInField>('messagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    const values = new Map<MessageSentInField, ValueType>();
    values.set('channelID', channelID);
    values.set('messageID', messageID);
    const entry = new Entry<MessageSentInField>(values);

    table.insert(channelID, entry);
    return true;
  }

  /**
   * Deletes a message in a channel
   */
  static deleteMessageInChannel(database: Database, channelID: Snowflake, messageID: Snowflake): boolean {
    const table = database.getTable<MessageSentInField>('messagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    const values = new Map<MessageSentInField, ValueType>();
    values.set('channelID', channelID);
    values.set('messageID', messageID);
    const entry = new Entry<MessageSentInField>(values);

    table.delete(channelID, entry);
    return true;
  }
}
