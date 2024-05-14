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
import { EntityFileMessage } from './entity-filemessage.mjs';
import { EntityTextMessage } from './entity-textmessage.mjs';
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
    if (entriesForKey.length !== 1) {
      throw Error('Message is not unique in relation');
    }
    return true;
  }

  /**
   * Returns an array of all message ID's sent in a channel. If k is given, it returns the k most recent messages.
   */
  static getMessagesIn(database: Database, channelID: Snowflake, k?: number): Array<Snowflake> {
    const table = database.getTable<MessageSentInField>('messagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    const messageIDs = new Array<Snowflake>();
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return messageIDs;
    }

    if (k === undefined) {
      for (const entry of entriesForKey) {
        const messageID = entry.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
      return messageIDs;
    } else if (k === 0) {
      return messageIDs;
    } else if (k !== undefined && k < entriesForKey.length) {
      for (let i = entriesForKey.length - k; i < entriesForKey.length; i++) {
        const messageID = entriesForKey[i]!.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
    } else {
      for (const entry of entriesForKey) {
        const messageID = entry.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
    }
    return messageIDs;
  }

  /**
   * Returns an array of all message ID's sent in a channel before a certain snowflakeID. If k is given, it returns the k most recent messages.
   */
  static getMessagesIn_Before(
    database: Database,
    channelID: Snowflake,
    messageID: Snowflake,
    k?: number,
  ): Array<Snowflake> {
    const table = database.getTable<MessageSentInField>('messagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    const messageIDs = new Array<Snowflake>();
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return messageIDs;
    }

    const indices = this.binarySearchForID(entriesForKey, messageID);
    let index;
    if (indices[0] === indices[1]) {
      index = indices[0];
    } else {
      index = indices[0];
    }

    if (k === undefined) {
      // Give all messages
      for (let i = 0; i < index; i++) {
        const messageID = entriesForKey[i]!.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
      return messageIDs;
    } else if (k === 0) {
      // No messages
      return messageIDs;
    } else if (k !== undefined && k < index) {
      // Give k messages
      for (let i = index - k; i < index; i++) {
        const messageID = entriesForKey[i]!.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
    } else {
      // Give all messages
      for (let i = 0; i < index; i++) {
        const messageID = entriesForKey[i]!.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
    }
    return messageIDs;
  }

  /**
   * Returns an array of all message ID's sent in a channel after a certain snowflakeID. If k is given, it returns the k most recent messages.
   */
  static getMessagesIn_After(
    database: Database,
    channelID: Snowflake,
    messageID: Snowflake,
    k?: number,
  ): Array<Snowflake> {
    const table = database.getTable<MessageSentInField>('messagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    const messageIDs = new Array<Snowflake>();
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return messageIDs;
    }

    const indices = this.binarySearchForID(entriesForKey, messageID);
    let index;
    if (indices[0] === indices[1]) {
      index = indices[0];
    } else {
      index = indices[1];
    }

    if (k === undefined) {
      // Give all messages
      for (let i = index + 1; i < entriesForKey.length; i++) {
        const messageID = entriesForKey[i]!.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
      return messageIDs;
    } else if (k === 0) {
      // Give 0 messages
      return messageIDs;
    } else if (k !== undefined && k < entriesForKey.length - index) {
      // Give k messages
      for (let i = index + 1; i < index + k + 1; i++) {
        const messageID = entriesForKey[i]!.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
    } else {
      // Give all messages
      for (let i = index + 1; i < entriesForKey.length; i++) {
        const messageID = entriesForKey[i]!.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
    }
    return messageIDs;
  }

  /**
   * Returns an array of all message ID's sent in a channel around a certain snowflakeID. If k is given, it returns the k most recent messages.
   */
  static getMessagesIn_Around(
    database: Database,
    channelID: Snowflake,
    messageID: Snowflake,
    k?: number,
  ): Array<Snowflake> {
    const table = database.getTable<MessageSentInField>('messagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    const messageIDs = new Array<Snowflake>();
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return messageIDs;
    }

    const indices = this.binarySearchForID(entriesForKey, messageID);
    let index;
    if (indices[0] === indices[1]) {
      index = indices[0];
    } else {
      index = indices[1];
    }

    if (k === undefined) {
      // Give all
      for (const entry of entriesForKey) {
        const messageID = entry.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
      return messageIDs;
    } else if (k === 0) {
      // Give 0 messages
      return messageIDs;
    } else if (k !== undefined && k < entriesForKey.length) {
      // Give k messages
      let start = index - Math.floor(k / 2);
      let end = index + Math.ceil(k / 2);
      if (start < 0) {
        end += Math.abs(start);
        start = 0;
      } else if (end > entriesForKey.length) {
        start -= end - entriesForKey.length;
        end = entriesForKey.length;
      }
      for (let i = start; i < end; i++) {
        const messageID = entriesForKey[i]!.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
    } else {
      // Give all messages
      for (const entry of entriesForKey) {
        const messageID = entry.get('messageID') as Snowflake;
        messageIDs.push(messageID);
      }
    }
    return messageIDs;
  }

  /**
   * Search for a message ID with binary search. This function returns the 2 times the same index of the message exists, or the 2 messages in between the query value.
   */
  private static binarySearchForID(messageIDs: Entry<MessageSentInField>[], messageID: Snowflake): [number, number] {
    let lowest = 0;
    let highest = messageIDs.length - 1;

    while (lowest <= highest) {
      const middle_index = Math.floor((lowest + highest) / 2);
      const entry_middle = messageIDs[middle_index]!;
      const messageID_middle = entry_middle.get('messageID') as Snowflake;

      if (messageID_middle === messageID) {
        return [middle_index, middle_index];
      } else if (messageID_middle < messageID) {
        lowest = middle_index + 1;
      } else {
        highest = middle_index - 1;
      }
    }

    return [lowest, highest];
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
    if (entriesForKey.length !== 1) {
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
    let table = database.getTable<MessageSentInField>('messagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    let values = new Map<MessageSentInField, ValueType>();
    values.set('channelID', channelID);
    values.set('messageID', messageID);
    let entry = new Entry<MessageSentInField>(values);

    table.insert(channelID, entry);
    table = database.getReversedTable<MessageSentInField>('reversedMessagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    values = new Map<MessageSentInField, ValueType>();
    values.set('channelID', channelID);
    values.set('messageID', messageID);
    entry = new Entry<MessageSentInField>(values);

    table.insert(messageID, entry);
    return true;
  }

  /**
   * Deletes a message in a channel
   */
  static deleteMessageInChannel(database: Database, channelID: Snowflake, messageID: Snowflake): boolean {
    let table = database.getTable<MessageSentInField>('messagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    let values = new Map<MessageSentInField, ValueType>();
    values.set('channelID', channelID);
    values.set('messageID', messageID);
    let entry = new Entry<MessageSentInField>(values);

    table.delete(channelID, entry);
    table = database.getReversedTable<MessageSentInField>('reversedMessagesSentIn');
    if (table === undefined) {
      throw Error('No table of messages sent in');
    }
    values = new Map<MessageSentInField, ValueType>();
    values.set('channelID', channelID);
    values.set('messageID', messageID);
    entry = new Entry<MessageSentInField>(values);

    table.delete(messageID, entry);
    return true;
  }
}
