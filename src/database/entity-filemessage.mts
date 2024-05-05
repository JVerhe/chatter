// @author Borry Thomas, Van Deuren Alec
// @date 2024-03-11

import type { FileMessageField, ValueType } from './database-proto.mjs';
import { Database } from './database.mjs';
import { Entry } from './entry.mjs';
import type { Snowflake } from '../protocol/common.mjs';

export class EntityFileMessage {
  /**
   * Gives the number of existing file messages
   */
  static getFileMessageCount(database: Database): number {
    const table = database.getTable<FileMessageField>('fileMessages');
    if (table === undefined) {
      throw Error('No table of file messages');
    }
    return table.getSize();
  }

  /**
   * Checks wether a file message exists or not
   */
  static existsFileMessage(database: Database, messageID: Snowflake): boolean {
    const table = database.getTable<FileMessageField>('fileMessages');
    if (table === undefined) {
      throw Error('No table of file messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      return false;
    }
    return true;
  }

  /**
   * Returns the name of a file message
   */
  static getFileName(database: Database, messageID: Snowflake): string {
    const table = database.getTable<FileMessageField>('fileMessages');
    if (table === undefined) {
      throw Error('No table of file messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("File message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('File message is not unique');
    }
    for (const entry of entriesForKey) {
      const filename = entry.get('filename');
      if (typeof filename !== 'string') {
        throw Error('Domain fault');
      }
      return filename;
    }
    throw Error('No filename');
  }

  /**
   * Returns the path of a file message
   */
  static getFilepath(database: Database, messageID: Snowflake): string {
    const table = database.getTable<FileMessageField>('fileMessages');
    if (table === undefined) {
      throw Error('No table of file messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("File message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('File message is not unique');
    }
    for (const entry of entriesForKey) {
      const filepath = entry.get('path');
      if (typeof filepath !== 'string') {
        throw Error('Domain fault');
      }
      return filepath;
    }
    throw Error('No filepath');
  }

  /**
   *  Returns the content of a file message
   */
  static getTimestamp(database: Database, messageID: Snowflake): Date {
    const table = database.getTable<FileMessageField>('fileMessages');
    if (table === undefined) {
      throw Error('No table of file messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("File message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('File message is not unique');
    }
    for (const entry of entriesForKey) {
      const timestamp = entry.get('timestamp');
      return new Date(timestamp as number);
    }
    throw Error('No timestamp');
  }

  /**
   *Set the filepath of a file message
   */
  static setTimestamp(database: Database, messageID: Snowflake, timestamp: Date): boolean {
    const table = database.getTable<FileMessageField>('fileMessages');
    if (table === undefined) {
      throw Error('No table of file messages');
    }
    const entriesForKey = table.get(messageID);
    if (entriesForKey === undefined) {
      throw Error("File message doesn't exist");
    }
    if (entriesForKey.length !== 1) {
      throw Error('File message is not unique');
    }
    for (const entry of entriesForKey) {
      entry.update('timestamp', timestamp.getTime());
    }
    return true;
  }

  /**
   *Adds a file message
   */
  static addMessage(
    database: Database,
    messageID: Snowflake,
    filename: string,
    filepath: string,
    timestamp: Date,
  ): boolean {
    const table = database.getTable<FileMessageField>('fileMessages');
    if (table === undefined) {
      throw Error('No table of file messages');
    }
    const values = new Map<FileMessageField, ValueType>();
    values.set('messageID', messageID);
    values.set('filename', filename);
    values.set('path', filepath);
    values.set('timestamp', timestamp.getTime());
    const entry = new Entry<FileMessageField>(values);

    table.insert(messageID, entry);

    return true;
  }

  /**
   * Deletes a file message
   */
  static deleteMessage(
    database: Database,
    messageID: Snowflake,
    filename: string,
    filepath: string,
    timestamp: Date,
  ): boolean {
    const table = database.getTable<FileMessageField>('fileMessages');
    if (table === undefined) {
      throw Error('No table of file messages');
    }
    const values = new Map<FileMessageField, ValueType>();
    values.set('messageID', messageID);
    values.set('filename', filename);
    values.set('path', filepath);
    values.set('timestamp', timestamp.getTime());
    const entry = new Entry<FileMessageField>(values);

    table.delete(messageID, entry);

    return true;
  }
}
