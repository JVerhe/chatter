import { readFile, writeFile } from 'node:fs/promises';
import { z } from 'zod';

import { User } from './user.mjs';
import { Message } from './message.mjs';
import { Channel } from './channel.mjs';

export class Database {
  #users: User[] = [];
  #messages: Message[] = [];
  #channels: Channel[] = [];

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
    senderID: z.number(),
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
        new User(
          i.username,
          i.email,
          i.lastSeenUtcTimestamp,
          i.hashedPass,
          new Set(i.channelIDs),
          i.selfDestructAtUtcTimestamp,
        ),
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
  async channelExists(id: number) {
    for (const i of this.#channels) {
      if i
    }
  }
}
