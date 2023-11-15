import { readFile, writeFile } from 'node:fs/promises';
import { z } from 'zod';

import { User } from './user.mjs';
import { TextMessage, FileMessage } from './message.mjs';
import { Channel } from './channel.mjs';
import type { DatabaseInterface } from './database-interface.mjs';

export class Database implements DatabaseInterface {
  #users: User[] = [];
  #textMessages: TextMessage[] = [];
  #fileMessages: FileMessage[] = [];
  #channels: Channel[] = [];

  get users(): User[] {
    const result = new Array<User>();
    for (const user of this.#users) {
      const copy: User = new User(
        user.username,
        user.email,
        user.lastSeenUtcTimestamp,
        user.hashedPass,
        user.channelIDs.slice(),
        user.SelfDestructAtUtcTimestamp,
      );
      result.push(copy);
    }
    return result;
  }

  get messages(): Message[] {
    const result = new Array<Message>();
    for (const mess of this.#messages) {
      const copy: Message = new Message(mess.id, mess.senderID, mess.channelID, mess.timestamp);
      result.push(copy);
    }
    return result;
  }

  get channels(): Channel[] {
    const result = new Array<Channel>();
    for (const chan of this.#channels) {
      const copy: Channel = new Channel(chan.id, chan.userIDs.slice(), chan.messagesIDs.slice(), chan.displayName);
      result.push(copy);
    }
    return result;
  }

  constructor() {
    this.#users = [];
    this.#messages = [];
    this.#channels = [];
  }

  // Z Objects
  userObj = z.object({
    username: z.string(),
    email: z.string(),
    lastSeenUtcTimestamp: z.date(),
    hashedPass: z.string(),
    channelIDs: z.number().array(),
    selfDestructAtUtcTimestamp: z.date(),
  });

  textMessageObj = z.object({
    id: z.number(),
    senderID: z.string(),
    channelID: z.number(),
    sendAtUtcTimestamp: z.date(),
    text: z.string(),
  });

  fileMessageObj = z.object({
    id: z.number(),
    senderID: z.string(),
    channelID: z.number(),
    sendAtUtcTimestamp: z.date(),
    path: z.string(),
  });

  channelObj = z.object({
    id: z.number(),
    userIDs: z.string().array(),
    messageIDs: z.number().array(),
    displayName: z.string(),
  });

  get users(): User[] {
    // TODO: Rep Exp
    return this.#users.slice();
  }

  get textMessages(): TextMessage[] {
    // TODO: Rep Exp (Is deze functie nodig?)
    return this.#textMessages;
  }

  get FileMessages(): FileMessage[] {
    // TODO: Rep Exp (Is deze functie nodig?)
    return this.#fileMessages;
  }

  get channels(): Channel[] {
    // TODO: Rep Exp
    return this.#channels.slice();
  }

  /** LOAD **/
  /**
   * Loads the whole Database from the given formatted JSON-files. It returns TRUE if succeeded.
   * @param userFile The file path for the JSON-formatted USER-data
   * @param messageFile The file path for the JSON-formatted MESSAGE-data
   * @param channelFile The file path for the JSON-formatted CHANNEL-data
   * @returns TRUE if the Database succesfully loaded, else FALSE
   */
  async loadDB(path: string): Promise<boolean> {
    return (
      (await this.loadUsers(path.concat('/users.json'))) &&
      (await this.loadMessages(path.concat('/messages.json'))) &&
      (await this.loadChannels(path.concat('/channels.json')))
    );
  }

  /**
   * Loads the USERS from the given formatted JSON-files into the Database. It returns TRUE if succeeded.
   * @param file The file path for the JSON-formatted USER-data
   * @returns TRUE if the Database succesfully loaded, else FALSE
   */
  async loadUsers(file: string): Promise<boolean> {
    // Clear Users
    this.#users = [];

    // Read File
    let contents: string = '';
    try {
      contents = await readFile(file, 'utf-8');
    } catch {
      return false;
    }

    // Parse Contents
    const parsed = z.object({ users: this.userObj.array() }).safeParse(contents);
    if (!parsed.success) return false;

    // Add Users
    for (const i of parsed.data.users) {
      this.#users.push(
        new User(i.username, i.email, i.lastSeenUtcTimestamp, i.hashedPass, i.channelIDs, i.selfDestructAtUtcTimestamp),
      );
    }

    return true;
  }

  /**
   * Loads the MESSAGES from the given formatted JSON-files into the Database. It returns TRUE if succeeded.
   * @param file The file path for the JSON-formatted MESSAGE-data
   * @returns TRUE if the Database succesfully loaded, else FALSE
   */
  async loadMessages(file: string): Promise<boolean> {
    // Clear Messages
    this.#textMessages = [];
    this.#fileMessages = [];

    // Read File
    let contents: string = '';
    try {
      contents = await readFile(file, 'utf-8');
    } catch {
      return false;
    }

    // Parse Contents
    const parsed = z
      .object({ textMessages: this.textMessageObj.array(), fileMessages: this.fileMessageObj.array() })
      .safeParse(contents);
    if (!parsed.success) return false;

    // Add Text Messages
    for (const i of parsed.data.textMessages) {
      this.#textMessages.push(new TextMessage(i.text, i.id, i.senderID, i.channelID, i.sendAtUtcTimestamp));
    }

    // Add File Messages
    for (const i of parsed.data.fileMessages) {
      this.#fileMessages.push(new FileMessage(i.path, i.id, i.senderID, i.channelID, i.sendAtUtcTimestamp));
    }

    return true;
  }

  /**
   * Loads the CHANNELS from the given formatted JSON-files into the Database. It returns TRUE if succeeded.
   * @param file The file path for the JSON-formatted CHANNEL-data
   * @returns TRUE if the Database succesfully loaded, else FALSE
   */
  async loadChannels(file: string): Promise<boolean> {
    // Clear Channels
    this.#channels = [];

    // Read File
    let contents: string = '';
    try {
      contents = await readFile(file, 'utf-8');
    } catch {
      return false;
    }

    // Parse Contents
    const parsed = z.object({ channels: this.channelObj.array() }).safeParse(contents);
    if (!parsed.success) return false;

    // Add Messages
    for (const i of parsed.data.channels) {
      this.#channels.push(new Channel(i.id, i.userIDs, i.messageIDs, i.displayName));
    }

    return true;
  }

  /** SAVE **/

  /**
   * Saves the whole Database in the corresponding files in JSON-formatting
   * @param userFile The file path for the USER-data
   * @param messageFile The file path for the MESSAGE-data
   * @param channelFile The file path for the CHANNEL-data
   */
  async saveDB(userFile: string, messageFile: string, channelFile: string) {
    await this.saveUsers(userFile);
    await this.saveMessages(messageFile);
    await this.saveChannels(channelFile);
  }

  /**
   * Saves the USER-data into the file using JSON
   * @param file The file path for the USER-data
   */
  async saveUsers(file: string) {
    await writeFile(file, JSON.stringify({ users: this.#users }));
  }

  /**
   * Saves the MESSAGE-data in the file using JSON
   * @param file The file path for the MESSAGE-data
   */
  async saveMessages(file: string) {
    await writeFile(file, JSON.stringify({ textMessages: this.#textMessages, fileMessages: this.#fileMessages }));
  }

  /**
   * Saves the CHANNEL-data in the file using JSON
   * @param file The file path for the CHANNEL-data
   */
  async saveChannels(file: string) {
    await writeFile(file, JSON.stringify({ channels: this.#channels }));
  }

  /** METHODS **/

  /**
   * Adds a new User to the Database with certrain fields. The email [KEY] should be unique.
   * @param username The username of the User
   * @param email The email of the User [KEY]
   * @param hashedPass The hashed Password of the User
   * @param expirationTime The amount of DAYS before the User should be deleted (> 0)
   * @returns TRUE if the User was succesfully created, else FALSE
   */
  addUser(username: string, email: string, hashedPass: string, expirationTime: number): boolean {
    // Verify Email is Available
    for (const i of this.#users) {
      if (i.email === email) return false;
    }
    if (expirationTime <= 0) return false;

    // Add User
    this.#users.push(
      new User(
        username,
        email,
        new Date(),
        hashedPass,
        new Array<number>(),
        new Date(new Date().getTime() + expirationTime * 24 * 60 * 60 * 1000),
      ),
    );
    return true;
  }

  /**
   * Removes a User from the Database, and all traces of the User
   * @param email The email of the User [KEY]
   * @returns TRUE if the User got deleted succesfully, else FALSE
   */
  removeUser(email: string): boolean {
    // TODO: Remove all traces of the User
    for (let i = 0; i < this.#users.length; i++) {
      if (this.#users[i]!.email === email) {
        // Remove User
        this.#users.splice(i, i);
        return true;
      }
    }

    return false;
  }

  /**
   * Checks if a certain User is in the Database
   * @param email The email of the User [KEY]
   * @returns TRUE is the User exists in the Database, else FALSE
   */
  userExists(email: string): boolean {
    // TODO
    return true;
  }

  /**
   * Returns the Hashed Password of a certain User
   * @param email The email of the User [KEY]
   * @returns The hashed Password if the User exists, else UNDEFINED
   */
  getHashedPass(email: string): string | undefined {
    for (const i of this.#users) {
      if (i.email === email) return i.hashedPass;
    }

    // User Not Found
    return undefined;
  }

  /**
   * Returns a set of the Channel IDs where the User has access to.
   * @param email The email of the User [KEY]
   * @returns The Set of Channel IDs where the User has access to
   */
  getPermissions(email: string): Set<number> {
    return new Set();
  }

  /**
   * Returns the Termination Date of a User
   * @param email The email of the User [KEY]
   * @returns The Termination Date of a User, or UNDEFINED
   */
  getTerminationDate(email: string): Date | undefined {
    return undefined;
  }

  /**
   * Changes the Termination Date of a User. The User should exist
   * @param email The email of the User [KEY]
   * @param date The amount of days until the next Termination Date
   * @returns TRUE if succesfully changed, else FALSE
   */
  setTerminationDate(email: string, extra_days: number): boolean {
    return false;
  }

  /**
   * Creates a new Channel in the Database. The Channel does not contain any users or messages.
   * @param id The Channel ID [KEY]
   * @param displayname The Display-name of the Channel
   * @returns TRUE if succesfully created, else FALSE
   */
  addChannel(id: number, displayname: string): boolean {
    // TODO: Add Displayname
    return false;
  }

  /**
   * Removes a certain channel from the Database
   * @param id The Channel ID [KEY]
   * @returns TRUE if the Channel exists and got deleted, else FALSE
   */
  removeChannel(id: number): boolean {
    // TODO: Remove all signs of Channel ID
    for (let i = 0; i < this.#channels.length; i++) {
      if (this.#channels[i]!.id === id) {
        this.#channels.splice(i, i);
        return true;
      }
    }

    return false;
  }

  /**
   * Checks if a certain channel ID exists in the Database
   * @param id The Channel ID [KEY]
   * @returns TRUE if the Channel exists, else FALSE
   */
  channelExists(id: number): boolean {
    for (const i of this.#channels) {
      if (i.id === id) return true;
    }

    // Channel Not Found
    return false;
  }

  /**
   * Grants a certain User access to a Channel. The email and the ID should exist
   * @param email The email of the User [KEY]
   * @param id The Channel ID [KEY]
   * @returns TRUE if the User was succesfully granted access to the Channel, else FALSE
   */
  addUserToChannel(email: string, id: number): boolean {
    return false;
  }

  /**
   * Revokes access from a certain User to a Channel.
   * The email and the ID should exist, and the User should have access to the Channel
   * @param email The email of the User [KEY]
   * @param id The Channel ID [KEY]
   * @returns TRUE is the access was succesfully revoked from the User, else FALSE
   */
  removeUserFromChannel(email: string, id: number): boolean {
    return false;
  }

  /**
   * Changes the Display name of a certain Channel. The Channel should exist
   * @param id The Channel ID [KEY]
   * @param name The new channel display-name
   * @returns TRUE if succesfully changed, else FALSE
   */
  changeChannelDisplay(id: number, name: string): boolean {
    return false;
  }

  /**
   * Removes all Channels without Users in the Database
   * @returns The set of Channel IDs of all the removed Channels
   */
  removeEmptyChannels(): Set<number> {
    return new Set();
  }

  /**
   * Stores a Message in the Database
   * The ID should be Unique, the sender and channel should exist
   * @param senderID The ID of the User who sent the message [KEY]
   * @param channelID The ID of the channel wherein the message was sent [KEY]
   * @param text The content of the message
   * @returns TRUE if succesfully created, else FALSE
   */
  sendTextMessage(senderID: string, channelID: number, text: string): number | undefined {
    const id: number = this.#textMessages[this.#textMessages.length - 1]!.id;

    this.#textMessages.push(new TextMessage(text, id, senderID, channelID, new Date()));
    return id;
  }

  /**
   * Stores a File in the Database
   * The ID should be Unique, the sender and channel should exist
   * @param senderID The ID of the User who sent the message [KEY]
   * @param channelID The ID of the channel wherein the message was sent [KEY]
   * @param path The path or file-name of the file that was sent
   * @param freqtable The frequency table used for the Huffman encoding
   * @returns TRUE if succesfully created, else FALSE

   */
  sendFileMessage(
    senderID: string,
    channelID: number,
    path: string,
    freqtable: Map<string, number>,
  ): number | undefined {
    const id: number = this.#fileMessages[this.#fileMessages.length - 1]!.id;

    this.#fileMessages.push(new FileMessage(path, id, senderID, channelID, new Date()));
    return id;
  }

  /**
   * Deletes all Users whose Termination Date has passed.
   */
  removeExpiredUsers(): boolean {
    return false;
  }
}
