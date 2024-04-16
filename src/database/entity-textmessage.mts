// @author Borry Thomas, Van Deuren Alec
// @date 2024-03-11

import type { Snowflake } from '../protocol/common.mjs';
import type { TextMessageField, ValueType } from './database-proto.mjs';
import { Database } from './database.mjs';
import { Entry } from './entry.mjs';
import { assert } from 'console';

export class EntityTextMessage {
  /**
   * Gives the number of existing text messages
   */
  static getTextMessageCount(database: Database): number {
    const table = database.getTable<TextMessageField>('textMessages');
    if (table === undefined) {
      throw Error('No table of text messages');
    }
    return table.getSize();
  }

  /**
   * Checks wether a text message exists or not
   */
  static existsTextMessage(database: Database, messageID: Snowflake): boolean {
    const table = database.getTable<TextMessageField>('textMessages');
    if (table === undefined) {
      throw Error('No table of text messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      return false;
    }
    return true;
  }

  /**
   * Returns the content of a text message
   */
  static getContent(database: Database, messageID: Snowflake): string {
    const table = database.getTable<TextMessageField>('textMessages');
    if (table === undefined) {
      throw Error('No table of text messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Text message doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('Text message is not unique');
    }
    for (const entry of entriesForKey) {
      const content = entry.get('content');
      if (typeof content !== 'string') {
        throw Error('Domain fault');
      }
      return content;
    }
    throw Error('No content');
  }

  /**
   * Returns the content of a text message
   */
  static getTimestamp(database: Database, messageID: Snowflake): Date {
    const table = database.getTable<TextMessageField>('textMessages');
    if (table === undefined) {
      throw Error('No table of text messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Text message doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('Text message is not unique');
    }
    for (const entry of entriesForKey) {
      const timestamp = entry.get('timestamp');
      if (!(timestamp instanceof Date)) {
        throw Error('Domain fault');
      }
      return new Date(timestamp);
    }
    throw Error('No timestamp');
  }

  /**
   * Set the content of a text message
   */
  static setContent(database: Database, messageID: Snowflake, content: string): boolean {
    const table = database.getTable<TextMessageField>('textMessages');
    if (table === undefined) {
      throw Error('No table of text messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Text message doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('Text message is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('content', content);
    }
    return true;
  }

  /**
   * Set the timestamp of a text message
   */
  static setTimestamp(database: Database, channelID: Snowflake, timestamp: Date): boolean {
    const table = database.getTable<TextMessageField>('textMessages');
    if (table === undefined) {
      throw Error('No table of text messages');
    }
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      throw Error("Text message doesn't exist");
    }
    if (entriesForKey.size !== 1) {
      throw Error('Text message is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('timestamp', timestamp);
    }
    return true;
  }

  /**
   * Adds a text messagetamp
   */
  static addMessage(database: Database, messageID: Snowflake, content: string, timestamp: Date): boolean {
    const table = database.getTable<TextMessageField>('textMessages');
    if (table === undefined) {
      throw Error('No table of text messages');
    }
    const values = new Map<TextMessageField, ValueType>();
    values.set('messageID', messageID);
    values.set('content', content);
    values.set('timestamp', timestamp);
    const entry = new Entry<TextMessageField>(values);

    table.insert(messageID, entry);
    return true;
  }

  /**
   * Deletes a text message
   */
  static deleteMessage(database: Database, messageID: Snowflake, content: string, timestamp: Date): boolean {
    const table = database.getTable<TextMessageField>('textMessages');
    if (table === undefined) {
      throw Error('No table of text messages');
    }
    const values = new Map<TextMessageField, ValueType>();
    values.set('messageID', messageID);
    values.set('content', content);
    values.set('timestamp', timestamp);
    const entry = new Entry<TextMessageField>(values);
    table.delete(messageID, entry);
    return true;
  }
}
