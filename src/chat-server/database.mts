import { readFile, writeFile } from 'node:fs/promises';
import { z } from 'zod';

import { User } from './user.mjs';
import { Message } from './message.mjs';
import { Channel } from './channel.mjs';

export class Database {
  #users: User[] = [];
  #messages: Message[] = [];
  #channels: Channel[] = [];

  async loadDB(userFile: string, messageFile: string, channelFile: string): Promise<boolean> {
    // Initialize File Contents
    let userContents: string = '';
    let messageContents: string = '';
    let channelContents: string = '';

    // Verify File Existance
    try {
      userContents = await readFile(userFile, 'utf-8');
      messageContents = await readFile(messageFile, 'utf-8');
      channelContents = await readFile(channelFile, 'utf-8');
    } catch {
      return false;
    }

    // Z Objects
    const userObj = z.object({
      username: z.string(),
      email: z.string(),
      lastSeenUtcTimestamp: z.date(),
      hashedPass: z.string(),
      channelIDs: z.number().array(),
      selfDestructAtUtcTimestamp: z.date(),
    });

    const messageObj = z.object({
      id: z.number(),
      senderID: z.number(),
      channelID: z.number(),
      sendAtUtcTimestamp: z.date(),
    });

    const channelObj = z.object({
      id: z.number(),
      userIDs: z.string().array(),
      messageIDs: z.number().array(),
    });

    /** Initialize Instances **/
    // Users
    for (const i of z.object({ users: userObj.array() }).parse(userContents).users) {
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

    // Messages
    for (const i of z.object({ messages: messageObj.array() }).parse(messageContents).messages) {
      this.#messages.push(new Message(i.id, i.senderID, i.channelID, i.sendAtUtcTimestamp));
    }

    // Channels
    for (const i of z.object({ channels: channelObj.array() }).parse(channelContents).channels) {
      this.#channels.push(new Channel(i.id, i.userIDs, i.messageIDs));
    }

    return true;
  }

  /** SAVE METHODS **/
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
}
