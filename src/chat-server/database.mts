import { readFile, writeFile } from 'node:fs/promises';
import { z } from 'zod';

import { User } from './user.mjs';
import { Message } from './message.mjs';
import { Channel } from './channel.mjs';

export class Database {
  #users: User[] = [];
  #messages: Message[] = [];
  #channels: Channel[] = [];

  get users(): User[] {
    return this.#users.slice();
  }

  get messages(): Message[] {
    return this.#messages.slice();
  }

  get channels(): Channel[] {
    return this.#channels.slice();
  }

  constructor(users: User[], messages: Message[], channels: Channel[]) {
    this.#users = users;
    this.#messages = messages;
    this.#channels = channels;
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

  messageObj = z.object({
    id: z.number(),
    senderID: z.string(),
    channelID: z.number(),
    sendAtUtcTimestamp: z.date(),
  });

  channelObj = z.object({
    id: z.number(),
    userIDs: z.string().array(),
    messageIDs: z.number().array(),
  });

  /** LOAD **/
  async loadDB(userFile: string, messageFile: string, channelFile: string): Promise<boolean> {
    return (
      (await this.loadUsers(userFile)) &&
      (await this.loadMessages(messageFile)) &&
      (await this.loadChannels(channelFile))
    );
  }

  // Users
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

  // Messages
  async loadMessages(file: string): Promise<boolean> {
    // Clear Messages
    this.#messages = [];

    // Read File
    let contents: string = '';
    try {
      contents = await readFile(file, 'utf-8');
    } catch {
      return false;
    }

    // Parse Contents
    const parsed = z.object({ messages: this.messageObj.array() }).safeParse(contents);
    if (!parsed.success) return false;

    // Add Messages
    for (const i of parsed.data.messages) {
      this.#messages.push(new Message(i.id, i.senderID, i.channelID, i.sendAtUtcTimestamp));
    }

    return true;
  }

  // Channels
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
      this.#channels.push(new Channel(i.id, i.userIDs, i.messageIDs));
    }

    return true;
  }

  /** SAVE **/
  async saveDB(userFile: string, messageFile: string, channelFile: string) {
    await this.saveUsers(userFile);
    await this.saveMessages(messageFile);
    await this.saveChannels(channelFile);
  }

  // Users
  async saveUsers(file: string) {
    await writeFile(file, JSON.stringify(this.#users));
  }

  // Messages
  async saveMessages(file: string) {
    await writeFile(file, JSON.stringify(this.#messages));
  }

  // Channels
  async saveChannels(file: string) {
    await writeFile(file, JSON.stringify(this.#channels));
  }

  /** Methods **/
  // User
  addUser(username: string, email: string, hashedPass: string, expirationTime: number): boolean {
    // Verify Email is Available
    for (const i of this.#users) {
      if (i.email === email) return false;
    }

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

  removeUser(email: string): boolean {
    for (let i = 0; i < this.#users.length; i++) {
      if (this.#users[i]!.email === email) {
        // Remove User
        this.#users.splice(i, i);
        return true;
      }
    }

    return false;
  }

  getHashedPass(email: string): string | undefined {
    for (const i of this.#users) {
      if (i.email === email) return i.hashedPass;
    }

    // User Not Found
    return undefined;
  }

  // Channel
  addChannel(): boolean {
    this.#channels.push(new Channel(this.#channels[this.#channels.length - 1]!.id + 1, [], []));
    return true;
  }

  removeChannel(id: number): boolean {
    for (let i = 0; i < this.#channels.length; i++) {
      if (this.#channels[i]!.id === id) {
        this.#channels.splice(i, i);
        return true;
      }
    }

    return false;
  }

  channelExists(id: number): Channel | undefined {
    for (const i of this.#channels) {
      if (i.id === id) return i;
    }

    // Channel Not Found
    return undefined;
  }
}
