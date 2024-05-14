// @author Borry Thomas, Titeca Robbe
// @date 2024-03-11
import { writeFile, readFile, access, rename } from 'node:fs/promises';

import { databaseObject } from './database-proto.mjs';
import type {
  TableField,
  UserField,
  TextMessageField,
  DirectMessageField,
  FileMessageField,
  UserInChannelField,
  BannedField,
  JoinRequestField,
  MessageSentInField,
  MessageSentByField,
  ChannelField,
  ValueType,
  ReversableTableField,
  EntryFields,
  UserIDToEmailField,
  InviteField,
} from './database-proto.mjs';

import { decode, encode } from 'cborg';

import { Table } from './table.mjs';
import { Entry } from './entry.mjs';
import type { Data } from 'ws';

export class Database {
  #tables = new Map<TableField, Table<EntryFields>>();
  #reversedTables = new Map<ReversableTableField, Table<EntryFields>>();
  #path: string;

  constructor(path: string) {
    this.#path = path;
    this.#tables.set('users', new Table<UserField>('users'));
    this.#tables.set('channels', new Table<ChannelField>('channels'));
    this.#tables.set('textMessages', new Table<TextMessageField>('textMessages'));
    this.#tables.set('directMessages', new Table<DirectMessageField>('directMessages'));
    this.#tables.set('fileMessages', new Table<FileMessageField>('fileMessages'));
    this.#tables.set('userInChannels', new Table<UserInChannelField>('userInChannels'));
    this.#tables.set('joinRequests', new Table<JoinRequestField>('joinRequests'));
    this.#tables.set('bans', new Table<BannedField>('bans'));
    this.#tables.set('messagesSentIn', new Table<MessageSentInField>('messagesSentIn'));
    this.#tables.set('messagesSentBy', new Table<MessageSentByField>('messagesSentBy'));
    this.#tables.set('userIDToEmail', new Table<UserIDToEmailField>('userIDToEmail'));
    this.#tables.set('invites', new Table<InviteField>('invites'));
    this.#reversedTables.set('reversedUserInChannels', new Table<UserInChannelField>('reversedUserInChannels'));
    this.#reversedTables.set('reversedJoinRequests', new Table<JoinRequestField>('reversedJoinRequests'));
    this.#reversedTables.set('reversedBans', new Table<BannedField>('reversedBans'));
    this.#reversedTables.set('reversedMessagesSentIn', new Table<MessageSentInField>('reversedMessagesSentIn'));
    this.#reversedTables.set('reversedMessagesSentBy', new Table<MessageSentByField>('reversedMessagesSentBy'));
    this.#reversedTables.set('reversedUserIDToEmail', new Table<UserIDToEmailField>('reversedUserIDToEmail'));
    this.#reversedTables.set('reversedInvitesOnJoining', new Table<InviteField>('reversedInvitesOnJoining'));
    this.#reversedTables.set('reversedInvitesOnChannel', new Table<InviteField>('reversedInvitesOnChannel'));
  }

  /**
   * Load Database From File
   */
  async load(): Promise<boolean> {
    try {
      await access(this.#path);
    } catch (error) {
      await this.commit();
    }
    const file = await readFile(this.#path);

    const contents: unknown = decode(file);
    const parsed = databaseObject.safeParse(contents);
    if (!parsed.success) {
      console.error(parsed.error);
      return false;
    }

    /** NORMAL TABLES **/
    // Users
    let table: Table<EntryFields> = this.getTable('users');

    for (const i of parsed.data.users) {
      const userValues = new Map<UserField, ValueType>();

      userValues.set('userID', i.userID);
      userValues.set('email', i.email);
      userValues.set('username', i.username);
      userValues.set('selfDestructAtUtcTimestamp', i.selfDestructAtUtcTimestamp);
      userValues.set('lastSeenUtcTimestamp', i.lastSeenUtcTimestamp);
      userValues.set('publicKey', i.publicKey);
      userValues.set('salt', i.salt);
      userValues.set('notified', i.notified);
      userValues.set('privateKey', i.privateKey);
      userValues.set('encryptionPublicKey', i.encryptionPublicKey);

      table.insert(i.userID, new Entry<UserField>(userValues));
    }
    // Text Messages
    table = this.getTable('textMessages');

    for (const i of parsed.data.textMessages) {
      const values = new Map<TextMessageField, ValueType>();

      values.set('messageID', i.messageID);
      values.set('content', i.content);
      values.set('timestamp', i.timestamp);

      table.insert(i.messageID, new Entry<TextMessageField>(values));
    }

    // Direct Messages
    table = this.getTable('directMessages');

    for (const i of parsed.data.directMessages) {
      const values = new Map<DirectMessageField, ValueType>();

      values.set('messageID', i.messageID);
      values.set('salt', i.salt);
      values.set('ciphertext', i.ciphertext);
      values.set('nonce', i.nonce);
      values.set('timestamp', i.timestamp);

      table.insert(i.messageID, new Entry<DirectMessageField>(values));
    }

    // File Messages
    table = this.getTable('fileMessages');

    for (const i of parsed.data.fileMessages) {
      const values = new Map<FileMessageField, ValueType>();

      values.set('messageID', i.messageID);
      values.set('filename', i.filename);
      values.set('path', i.path);
      values.set('timestamp', i.timestamp);

      table.insert(i.messageID, new Entry<FileMessageField>(values));
    }

    // User In Channel
    table = this.getTable('userInChannels');
    for (const i of parsed.data.userInChannels) {
      const values = new Map<UserInChannelField, ValueType>();

      values.set('userID', i.userID);
      values.set('channelID', i.channelID);
      values.set('moderator', i.moderator);

      table.insert(i.userID, new Entry<UserInChannelField>(values));
    }

    // Banned User
    table = this.getTable('bans');

    for (const i of parsed.data.bans) {
      const values = new Map<BannedField, ValueType>();

      values.set('userID', i.userID);
      values.set('channelID', i.channelID);

      table.insert(i.userID, new Entry<BannedField>(values));
    }

    // Join Request
    table = this.getTable('joinRequests');

    for (const i of parsed.data.joinRequests) {
      const values = new Map<JoinRequestField, ValueType>();

      values.set('userID', i.userID);
      values.set('channelID', i.channelID);

      table.insert(i.userID, new Entry<JoinRequestField>(values));
    }

    // Message Sent In
    table = this.getTable('messagesSentIn');

    for (const i of parsed.data.messagesSentIn) {
      const values = new Map<MessageSentInField, ValueType>();

      values.set('channelID', i.channelID);
      values.set('messageID', i.messageID);

      table.insert(i.channelID, new Entry<MessageSentInField>(values));
    }

    // Message Sent By
    table = this.getTable('messagesSentBy');

    for (const i of parsed.data.messagesSentBy) {
      const values = new Map<MessageSentByField, ValueType>();

      values.set('messageID', i.messageID);
      values.set('userID', i.userID);

      table.insert(i.messageID, new Entry<MessageSentByField>(values));
    }

    // User ID to email
    table = this.getTable('userIDToEmail');

    for (const i of parsed.data.userIDToEmail) {
      const values = new Map<UserIDToEmailField, ValueType>();

      values.set('userID', i.userID);
      values.set('email', i.email);

      table.insert(i.userID, new Entry<UserIDToEmailField>(values));
    }

    // Invites
    table = this.getTable('invites');

    for (const i of parsed.data.invites) {
      const values = new Map<InviteField, ValueType>();

      values.set('joining_userID', i.joining_userID);
      values.set('inviting_userID', i.inviting_userID);
      values.set('channelID', i.channelID);

      table.insert(i.inviting_userID, new Entry<InviteField>(values));
    }

    // Channels
    table = this.getTable('channels');

    for (const i of parsed.data.channels) {
      const values = new Map<ChannelField, ValueType>();

      values.set('channelID', i.channelID);
      values.set('displayName', i.displayName);
      values.set('channelType', i.channelType);

      table.insert(i.channelID, new Entry<ChannelField>(values));
    }

    /** REVERSED TABLES **/
    // User in channel
    table = new Table<UserInChannelField>('reversedUserInChannels', this.#path);
    this.#reversedTables.set('reversedUserInChannels', table);
    for (const i of parsed.data.userInChannels) {
      const values = new Map<UserInChannelField, ValueType>();

      values.set('channelID', i.channelID);
      values.set('userID', i.userID);
      values.set('moderator', i.moderator);

      table.insert(i.channelID, new Entry<UserInChannelField>(values));
    }

    // Ban
    table = new Table<BannedField>('reversedBans', this.#path);
    this.#reversedTables.set('reversedBans', table);

    for (const i of parsed.data.bans) {
      const values = new Map<BannedField, ValueType>();

      values.set('channelID', i.channelID);
      values.set('userID', i.userID);

      table.insert(i.channelID, new Entry<BannedField>(values));
    }

    // Join request
    table = new Table<JoinRequestField>('reversedJoinRequests', this.#path);
    this.#reversedTables.set('reversedJoinRequests', table);

    for (const i of parsed.data.joinRequests) {
      const values = new Map<JoinRequestField, ValueType>();

      values.set('channelID', i.channelID);
      values.set('userID', i.userID);

      table.insert(i.channelID, new Entry<JoinRequestField>(values));
    }

    // Message Sent In
    table = new Table<MessageSentInField>('reversedMessagesSentIn', this.#path);
    this.#reversedTables.set('reversedMessagesSentIn', table);

    for (const i of parsed.data.messagesSentIn) {
      const values = new Map<MessageSentInField, ValueType>();

      values.set('messageID', i.messageID);
      values.set('channelID', i.channelID);

      table.insert(i.messageID, new Entry<MessageSentInField>(values));
    }

    // Message Sent By
    table = new Table<MessageSentByField>('reversedMessagesSentBy', this.#path);
    this.#reversedTables.set('reversedMessagesSentBy', table);

    for (const i of parsed.data.messagesSentBy) {
      const values = new Map<MessageSentByField, ValueType>();

      values.set('userID', i.userID);
      values.set('messageID', i.messageID);

      table.insert(i.userID, new Entry<MessageSentByField>(values));
    }

    // User ID to email
    table = new Table<UserIDToEmailField>('reversedUserIDToEmail', this.#path);
    this.#reversedTables.set('reversedUserIDToEmail', table);

    for (const i of parsed.data.userIDToEmail) {
      const values = new Map<UserIDToEmailField, ValueType>();

      values.set('userID', i.userID);
      values.set('email', i.email);

      table.insert(i.email, new Entry<UserIDToEmailField>(values));
    }

    // Invites on joining
    table = new Table<InviteField>('reversedInvitesOnJoining', this.#path);
    this.#reversedTables.set('reversedInvitesOnJoining', table);

    for (const i of parsed.data.invites) {
      const values = new Map<InviteField, ValueType>();

      values.set('joining_userID', i.joining_userID);
      values.set('inviting_userID', i.inviting_userID);
      values.set('channelID', i.channelID);

      table.insert(i.joining_userID, new Entry<InviteField>(values));
    }

    // Invites on channel
    table = new Table<InviteField>('reversedInvitesOnChannel', this.#path);
    this.#reversedTables.set('reversedInvitesOnChannel', table);

    for (const i of parsed.data.invites) {
      const values = new Map<InviteField, ValueType>();

      values.set('joining_userID', i.joining_userID);
      values.set('inviting_userID', i.inviting_userID);
      values.set('channelID', i.channelID);

      table.insert(i.channelID, new Entry<InviteField>(values));
    }

    return true;
  }

  /**
   * Get Table With Name
   * @param tableName
   * @returns Table With Name
   */
  getTable<T extends EntryFields>(tableName: TableField): Table<T> {
    const table = this.#tables.get(tableName)!;
    return table as Table<Extract<EntryFields, T>>;
  }

  /**
   * Get Reversed Tabel With Name
   * @param tableName
   * @returns Reversed Table With Name
   */
  getReversedTable<T extends EntryFields>(tableName: ReversableTableField): Table<T> {
    const table = this.#reversedTables.get(tableName)!;
    return table as Table<Extract<EntryFields, T>>;
  }

  /**
   * Commit Changes For Database
   */
  async commit() {
    // Write Table To File
    await writeFile(this.#path + '.tmp', this.encodeCbor());
    await rename(this.#path + '.tmp', this.#path);
  }

  async reset() {
    this.#tables.set('users', new Table<UserField>('users'));
    this.#tables.set('channels', new Table<ChannelField>('channels'));
    this.#tables.set('textMessages', new Table<TextMessageField>('textMessages'));
    this.#tables.set('directMessages', new Table<DirectMessageField>('directMessages'));
    this.#tables.set('fileMessages', new Table<FileMessageField>('fileMessages'));
    this.#tables.set('userInChannels', new Table<UserInChannelField>('userInChannels'));
    this.#tables.set('joinRequests', new Table<JoinRequestField>('joinRequests'));
    this.#tables.set('bans', new Table<BannedField>('bans'));
    this.#tables.set('messagesSentIn', new Table<MessageSentInField>('messagesSentIn'));
    this.#tables.set('messagesSentBy', new Table<MessageSentByField>('messagesSentBy'));
    this.#tables.set('userIDToEmail', new Table<UserIDToEmailField>('userIDToEmail'));
    this.#tables.set('invites', new Table<InviteField>('invites'));
    this.#reversedTables.set('reversedUserInChannels', new Table<UserInChannelField>('reversedUserInChannels'));
    this.#reversedTables.set('reversedJoinRequests', new Table<JoinRequestField>('reversedJoinRequests'));
    this.#reversedTables.set('reversedBans', new Table<BannedField>('reversedBans'));
    this.#reversedTables.set('reversedMessagesSentIn', new Table<MessageSentInField>('reversedMessagesSentIn'));
    this.#reversedTables.set('reversedMessagesSentBy', new Table<MessageSentByField>('reversedMessagesSentBy'));
    this.#reversedTables.set('reversedUserIDToEmail', new Table<UserIDToEmailField>('reversedUserIDToEmail'));
    this.#reversedTables.set('reversedInvitesOnJoining', new Table<InviteField>('reversedInvitesOnJoining'));
    this.#reversedTables.set('reversedInvitesOnChannel', new Table<InviteField>('reversedInvitesOnChannel'));
    // Write Table To File
    await this.commit();
  }

  /**
   * Rollback Changes For Database
   */
  async rollback() {
    // Reload Database
    await this.load();
  }

  toString(): string {
    const object = Object.fromEntries(this.#tables.entries());
    return JSON.stringify(object, (key, value: unknown) => (typeof value === 'bigint' ? value.toString() : value));
  }

  /**
   * Convert to string
   */
  encodeCbor(): Uint8Array {
    const object = Object.fromEntries(
      map(this.#tables.entries(), ([name, value]) => {
        return [name, value.toJSON()];
      }),
    );
    return encode(object);
  }
}

function* map<A, B>(iter: Iterable<A>, fn: (val: A) => B): Generator<B> {
  for (const val of iter) {
    yield fn(val);
  }
}
