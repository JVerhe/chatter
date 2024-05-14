// @author Borry Thomas
// @date 2024-05-07

import type { Snowflake } from '../protocol/common.mjs';
import type { DirectMessageField, ValueType } from './database-proto.mjs';
import { Database } from './database.mjs';
import { Entry } from './entry.mjs';

export class EntityDirectMessage {
  /**
   * Gives the number of existing direct messages
   */
  static getDirectMessageCount(database: Database): number {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of direct messages');
    }
    return table.getSize();
  }

  /**
   * Checks wether a direct message exists or not
   */
  static existsDirectMessage(database: Database, messageID: Snowflake): boolean {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of direct messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      return false;
    }
    return true;
  }

  /**
   * Returns the salt of a direct message
   */
  static getSalt(database: Database, messageID: Snowflake): Uint8Array {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of direct messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Direct message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Direct message is not unique');
    }
    for (const entry of entriesForKey) {
      const content = entry.get('salt') as Uint8Array;
      return content;
    }
    throw Error('No salt');
  }

  /**
   * Returns the ciphertext of a direct message
   */
  static getCipherText(database: Database, messageID: Snowflake): Uint8Array {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of direct messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Direct message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Direct message is not unique');
    }
    for (const entry of entriesForKey) {
      const content = entry.get('ciphertext') as Uint8Array;
      return content;
    }
    throw Error('No ciphertext');
  }

  /**
   * Returns the nonce of a direct message
   */
  static getNonce(database: Database, messageID: Snowflake): Uint8Array {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of direct messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Direct message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Direct message is not unique');
    }
    for (const entry of entriesForKey) {
      const content = entry.get('nonce') as Uint8Array;
      return content;
    }
    throw Error('No nonce');
  }

  /**
   * Returns the timestamp of a direct message
   */
  static getTimestamp(database: Database, messageID: Snowflake): Date {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of direct messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Direct message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Direct message is not unique');
    }
    for (const entry of entriesForKey) {
      const timestamp = entry.get('timestamp');
      return new Date(timestamp as number);
    }
    throw Error('No timestamp');
  }

  /**
   * Set the salt of a direct message
   */
  static setSalt(database: Database, messageID: Snowflake, salt: string): boolean {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of direct messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Direct message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Direct message is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('salt', salt);
    }
    return true;
  }

  /**
   * Set the ciphertext of a direct message
   */
  static setCiphertext(database: Database, messageID: Snowflake, ciphertext: string): boolean {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of direct messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Direct message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Direct message is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('ciphertext', ciphertext);
    }
    return true;
  }

  /**
   * Set the nonce of a direct message
   */
  static setNonce(database: Database, messageID: Snowflake, nonce: string): boolean {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of direct messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("Direct message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Direct message is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('nonce', nonce);
    }
    return true;
  }

  /**
   * Set the timestamp of a direct message
   */
  static setTimestamp(database: Database, channelID: Snowflake, timestamp: Date): boolean {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of text messages');
    }
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      throw Error("Direct message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('Direct message is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('timestamp', timestamp.getTime());
    }
    return true;
  }

  /**
   * Adds a direct message
   */
  static addMessage(
    database: Database,
    messageID: Snowflake,
    salt: Uint8Array,
    ciphertext: Uint8Array,
    nonce: Uint8Array,
    timestamp: Date,
  ): boolean {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of direct messages');
    }
    const values = new Map<DirectMessageField, ValueType>();
    values.set('messageID', messageID);
    values.set('salt', salt);
    values.set('ciphertext', ciphertext);
    values.set('nonce', nonce);
    values.set('timestamp', timestamp.getTime());
    const entry = new Entry<DirectMessageField>(values);

    table.insert(messageID, entry);
    return true;
  }

  /**
   * Deletes a direct message
   */
  static deleteMessage(
    database: Database,
    messageID: Snowflake,
    salt: Uint8Array,
    ciphertext: Uint8Array,
    nonce: Uint8Array,
    timestamp: Date,
  ): boolean {
    const table = database.getTable<DirectMessageField>('directMessages');
    if (table === undefined) {
      throw Error('No table of direct messages');
    }
    const values = new Map<DirectMessageField, ValueType>();
    values.set('messageID', messageID);
    values.set('salt', salt);
    values.set('ciphertext', ciphertext);
    values.set('nonce', nonce);
    values.set('timestamp', timestamp.getTime());
    const entry = new Entry<DirectMessageField>(values);
    table.delete(messageID, entry);
    return true;
  }
}
