// @author Borry Thomas
// @date 2024-03-11

import type { KeyType } from 'crypto';
import type { Snowflake } from '../protocol/common.mjs';
import type { ValueType, MessageSentByField } from './database-proto.mjs';
import { Database } from './database.mjs';
import { Entry } from './entry.mjs';

export class RelationMessageSentBy {
  /**
   *Checks wether a message is sent by a user
   */
  static existsMessageSentBy(database: Database, messageID: Snowflake, userID: Snowflake): boolean {
    const table = database.getTable<MessageSentByField>('messagesSentBy');
    if (table === undefined) {
      throw Error('No table of messages sent by');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      return false;
    }
    for (const entry of entriesForKey) {
      if (entry.get('userID') === userID) {
        return true;
      }
    }
    return false;
  }

  /**
   * Returns a the email of the sender of the message
   */
  static getSender(database: Database, messageID: Snowflake): Snowflake {
    const table = database.getTable<MessageSentByField>('messagesSentBy');
    if (table === undefined) {
      throw Error('No table of messages sent by');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Messsage doesn't exist in relation");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Message is not unique in relation');
    }
    for (const entry of entriesForKey) {
      const senderEmail = entry.get('userID') as Snowflake;
      return senderEmail;
    }
    throw Error('No sender');
  }

  /**
   * Make the sender anonymous (SNOWFLAKE ID becomes 0n)
   */
  static anonymizeSender(database: Database, messageID: Snowflake): boolean {
    let table = database.getTable<MessageSentByField>('messagesSentBy');
    if (table === undefined) {
      throw Error('No table of messages sent by');
    }
    let entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Messsage doesn't exist in relation");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Message is not unique in relation');
    }
    const entry = Array.from(entriesForKey)[0]!;
    const userID = entry.get('userID') as KeyType;
    entry.update('userID', 0n);
    table = database.getReversedTable<MessageSentByField>('reversedMessagesSentBy');
    if (table === undefined) {
      throw Error('No table of messages sent by');
    }
    entriesForKey = table.get(userID);
    if (entriesForKey === undefined) {
      throw Error("Messsage doesn't exist in relation");
    }
    for (const entry of entriesForKey) {
      if (entry.get('messageID') === messageID) {
        entry.update('userID', 0n);
      }
    }
    return true;
  }

  /**
   * REVERSE LOOKUP! Returns the messages of a sender
   */
  static getMessagesOf(database: Database, userID: Snowflake): Set<Snowflake> {
    const table = database.getReversedTable<MessageSentByField>('reversedMessagesSentBy');
    if (table === undefined) {
      throw Error('No table of messages sent by');
    }
    const messageIDs = new Set<Snowflake>();
    const entriesForKey = table.get(userID);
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
   * Adds a a message and its sender
   */
  static addMessageSentBy(database: Database, messageID: Snowflake, userID: Snowflake): boolean {
    let table = database.getTable<MessageSentByField>('messagesSentBy');
    if (table === undefined) {
      throw Error('No table of messages sent by');
    }
    let values = new Map<MessageSentByField, ValueType>();
    values.set('messageID', messageID);
    values.set('userID', userID);
    let entry = new Entry<MessageSentByField>(values);

    table.insert(messageID, entry);
    table = database.getReversedTable<MessageSentByField>('reversedMessagesSentBy');
    if (table === undefined) {
      throw Error('No table of messages sent by');
    }
    values = new Map<MessageSentByField, ValueType>();
    values.set('messageID', messageID);
    values.set('userID', userID);
    entry = new Entry<MessageSentByField>(values);

    table.insert(userID, entry);
    return true;
  }

  /**
   * Deletes a message and it sender
   */
  static deleteMessageSentBy(database: Database, messageID: Snowflake, userID: Snowflake): boolean {
    let table = database.getTable<MessageSentByField>('messagesSentBy');
    if (table === undefined) {
      throw Error('No table of messages sent by');
    }
    let values = new Map<MessageSentByField, ValueType>();
    values.set('messageID', messageID);
    values.set('userID', userID);
    let entry = new Entry<MessageSentByField>(values);

    table.delete(messageID, entry);
    table = database.getReversedTable<MessageSentByField>('reversedMessagesSentBy');
    if (table === undefined) {
      throw Error('No table of messages sent by');
    }
    values = new Map<MessageSentByField, ValueType>();
    values.set('messageID', messageID);
    values.set('userID', userID);
    entry = new Entry<MessageSentByField>(values);

    table.delete(userID, entry);
    return true;
  }
}
