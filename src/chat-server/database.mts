//author: Tom Schraepen, Robbe Titeca, Laurens Lempens, Borry Thomas

import { mkdir, mkdtemp, open, readFile, writeFile } from 'node:fs/promises';
import { z } from 'zod';

import { User } from './user.mjs';
import { Message, TextMessage, FileMessage } from './message.mjs';
import { Channel } from './channel.mjs';
import type { DatabaseInterface } from './database-interface.mjs';
import { CronJob } from 'cron';
import nodemailer from 'nodemailer';
import { generateSnowflake, Snowflake } from '../protocol/common.mjs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';

import Debug from 'debug';
import { decode, encode } from 'cborg';
const debug = Debug('chatter:Database');

export class Database implements DatabaseInterface {
  #users: Map<Snowflake, User> = new Map();
  #email_map: Map<string, Snowflake> = new Map();
  #messages: Map<Snowflake, Message> = new Map();
  #channels: Map<Snowflake, Channel> = new Map();
  #folderPath: string;
  // #nextMessageIndex: number;
  #cronjob: CronJob;
  #mailTransporter: nodemailer.Transporter;

  constructor() {
    this.#folderPath = '';
    // this.#nextMessageIndex = 0;

    // Cron
    this.#cronjob = new CronJob('0 0 * * * *', async () => await this.tick());
    this.#cronjob.start();

    this.#mailTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'chatter.team8@gmail.com',
        pass: 'tlgj bxfp mvmd rfns',
      },
    });
  }

  async sendTestMail(): Promise<boolean> {
    try {
      await this.#mailTransporter.sendMail({
        from: 'Chatter',
        to: 'chatter.team8@gmail.com',
        subject: 'Test',
        text: 'This is a test.',
      });
    } catch {
      return false;
    }

    return true;
  }

  async sendMail(email: string): Promise<boolean> {
    try {
      await this.#mailTransporter.sendMail({
        from: 'Chatter',
        to: email,
        subject: 'CodeConvo',
        text: 'Dear user,\n\nyour CodeConvo account wil be terminated soon if you do not log in.\n\n-The CodeConvo team',
      });
    } catch {
      return false;
    }

    return true;
  }

  getUsersArray(): Promise<User[]> {
    // Return a new Array with copies of each entry
    const result = new Array<User>(this.#users.size);
    let iterator = 0;
    for (const user of this.#users.values()) {
      result[iterator] = user.clone();
      iterator++;
    }
    return Promise.resolve(result);
  }

  getMessagesArray(): Promise<Message[]> {
    // Return a new Array with copies of each entry
    const result = new Array<Message>(this.#messages.size);
    let iterator = 0;
    for (const message of this.#messages.values()) {
      result[iterator] = message.clone();
      iterator++;
    }
    return Promise.resolve(result);
  }

  getTextMessagesArray(): Promise<TextMessage[]> {
    // Return a new Array with copies of each TextMessage
    const result = new Array<TextMessage>();
    for (const message of this.#messages.values()) {
      if (message instanceof TextMessage) {
        result.push(message.clone());
      }
    }
    return Promise.resolve(result);
  }

  getFileMessagesArray(): Promise<FileMessage[]> {
    // Return a new Array with copies of each FileMessage
    const result = new Array<FileMessage>();
    for (const message of this.#messages.values()) {
      if (message instanceof FileMessage) {
        result.push(message.clone());
      }
    }
    return Promise.resolve(result);
  }

  getChannelsArray(): Promise<Channel[]> {
    // Return a new Array with copies of each entry
    const result = new Array<Channel>(this.#channels.size);
    let iterator = 0;
    for (const channel of this.#channels.values()) {
      result[iterator] = channel.clone();
      iterator++;
    }
    return Promise.resolve(result);
  }

  getAllChannels(): Promise<Set<bigint>> {
    return Promise.resolve(new Set(this.#channels.keys()));
  }

  getUsersCount(): Promise<number> {
    return Promise.resolve(this.#users.size);
  }

  getMessagesCount(): Promise<number> {
    return Promise.resolve(this.#messages.size);
  }

  getTextMessagesCount(): Promise<number> {
    let count: number = 0;
    for (const message of this.#messages.values()) {
      if (message instanceof TextMessage) {
        count++;
      }
    }
    return Promise.resolve(count);
  }

  getFileMessagesCount(): Promise<number> {
    let count: number = 0;
    for (const message of this.#messages.values()) {
      if (message instanceof FileMessage) {
        count++;
      }
    }
    return Promise.resolve(count);
  }

  getChannelsCount(): Promise<number> {
    return Promise.resolve(this.#channels.size);
  }

  async tick(): Promise<void> {
    //console.log('tick');
    await this.verifyUsers();
    await this.removeEmptyChannels();
  }

  /**
   * Z-Objects of User, Message and Channel classes
   */
  userObj = z.object({
    id: Snowflake,
    username: z.string(),
    email: z.string(),
    lastSeenUtcTimestamp: z.number().pipe(z.coerce.date()),
    hashedPass: z.string(),
    channelIDs: Snowflake.array(),
    selfDestructAtUtcTimestamp: z.number().pipe(z.coerce.date()),
    notified: z.boolean(),
    joinRequests: Snowflake.array(),
  });

  textMessageObj = z.object({
    id: Snowflake,
    senderID: Snowflake,
    channelID: Snowflake,
    sendAtUtcTimestamp: z.number().pipe(z.coerce.date()),
    text: z.string(),
  });

  fileMessageObj = z.object({
    id: Snowflake,
    senderID: Snowflake,
    channelID: Snowflake,
    sendAtUtcTimestamp: z.number().pipe(z.coerce.date()),
    path: z.string(),
  });

  channelObj = z.object({
    id: Snowflake,
    userIDs: Snowflake.array(),
    messageIDs: Snowflake.array(),
    displayName: z.string(),
    moderators: Snowflake.array(),
    bannedUsers: Snowflake.array(),
    joinRequests: Snowflake.array(),
  });

  async loadDB(path: string): Promise<boolean> {
    // Save the folder path for internal saveDB()-calls
    this.#folderPath = path;
    try {
      return (
        (await this.loadUsers(path.concat('/users.cbor'))) &&
        (await this.loadMessages(path.concat('/messages.cbor'))) &&
        (await this.loadChannels(path.concat('/channels.cbor')))
      );
    } catch (_e) {
      return true;
    }
  }

  async loadUsers(path: string): Promise<boolean> {
    this.#users.clear();
    this.#email_map.clear();

    let file = null;
    try {
      file = await open(path);
      let contentsCBOR: unknown = {};

      let parsedCorrectly = false;
      while (!parsedCorrectly) {
        try {
          const contents = await readFile(file);
          contentsCBOR = decode(contents);
        } catch (error) {
          console.error('LOAD-ERROR: readFile or CBOR Parsing of Users failed!');
          continue;
        }
        parsedCorrectly = true;
      }

      // Convert the parsed document into valid Typescript-types with ZOD
      const parsed = z.object({ users: this.userObj.array() }).safeParse(contentsCBOR);
      if (!parsed.success) {
        console.error('LOAD-ERROR: ZOD SafeParsing of Users failed!');
        return false;
      }

      // Initiate each User-object and add to this.#users
      for (const i of parsed.data.users) {
        this.#users.set(
          i.id,
          new User(
            i.id,
            i.username,
            i.email,
            i.lastSeenUtcTimestamp,
            i.hashedPass,
            new Set(i.channelIDs),
            i.selfDestructAtUtcTimestamp,
            i.notified,
            new Set(i.joinRequests),
          ),
        );
        this.#email_map.set(i.email, i.id);
      }
    } catch (_e) {
      /* empty */
    } finally {
      await file?.close();
    }

    return true;
  }

  async loadMessages(path: string): Promise<boolean> {
    this.#messages.clear();
    let file = null;
    try {
      file = await open(path);
      let contentsCBOR: unknown = {};

      let parsedCorrectly = false;
      while (!parsedCorrectly) {
        try {
          const contents = await readFile(file);
          contentsCBOR = decode(contents);
        } catch (error) {
          console.error('LOAD-ERROR: readFile or CBOR Parsing of Messages failed!');
          continue;
        }
        parsedCorrectly = true;
      }

      // Convert the parsed document into valid Typescript-types with ZOD
      const parsed = z
        .object({ textMessages: this.textMessageObj.array(), fileMessages: this.fileMessageObj.array() })
        .safeParse(contentsCBOR);
      if (!parsed.success) {
        console.error('LOAD-ERROR: ZOD SafeParsing of Messages failed!');
        return false;
      }

      // Initiate each TextMessage-object and add to this.#messages
      for (const i of parsed.data.textMessages) {
        this.#messages.set(i.id, new TextMessage(i.text, i.id, i.senderID, i.channelID, i.sendAtUtcTimestamp));
        // if (i.id >= this.#nextMessageIndex) this.#nextMessageIndex = i.id + 1;
      }

      // Initiate each FileMessage-object and add to this.#messages
      for (const i of parsed.data.fileMessages) {
        this.#messages.set(i.id, new FileMessage(i.path, i.id, i.senderID, i.channelID, i.sendAtUtcTimestamp));
        // if (i.id >= this.#nextMessageIndex) this.#nextMessageIndex = i.id + 1;
      }
    } catch (_e) {
      /* empty */
    } finally {
      await file?.close();
    }

    return true;
  }

  async loadChannels(path: string): Promise<boolean> {
    this.#channels.clear();
    let file = null;
    try {
      file = await open(path);
      let contentsCBOR: unknown = {};

      let parsedCorrectly = false;
      while (!parsedCorrectly) {
        try {
          const contents = await readFile(file);
          contentsCBOR = decode(contents);
        } catch (error) {
          console.error('LOAD-ERROR: readFile or CBOR Parsing of Channels failed!');
          continue;
        }
        parsedCorrectly = true;
      }

      // Convert the parsed document into valid Typescript-types with ZOD
      const parsed = z.object({ channels: this.channelObj.array() }).safeParse(contentsCBOR);
      if (!parsed.success) {
        console.error('LOAD-ERROR: ZOD SafeParsing of Channels failed!');
        return false;
      }

      // Initiate each Channel-object and add to this.#channels
      for (const i of parsed.data.channels) {
        this.#channels.set(
          i.id,
          new Channel(
            i.id,
            new Set(i.userIDs),
            i.messageIDs,
            i.displayName,
            new Set(i.moderators),
            new Set(i.bannedUsers),
          ),
        );
      }
    } catch (_e) {
      /* empty */
    } finally {
      await file?.close();
    }

    return true;
  }

  async saveDB(path: string): Promise<void> {
    await this.saveUsers(join(path, 'users.cbor'));
    await this.saveMessages(join(path, 'messages.cbor'));
    await this.saveChannels(join(path, 'channels.cbor'));
  }

  async saveUsers(file: string): Promise<void> {
    await writeFile(file, encode({ users: Array.from(this.#users.values()).map((u) => u.toJSON()) }));
  }

  async saveMessages(file: string): Promise<void> {
    const messageArray = Array.from(this.#messages.values());
    await writeFile(
      file,
      encode({
        textMessages: messageArray.filter((m) => m instanceof TextMessage).map((m) => m.toJSON()),
        fileMessages: messageArray.filter((m) => m instanceof FileMessage).map((m) => m.toJSON()),
      }),
    );
  }

  async saveChannels(file: string): Promise<void> {
    await writeFile(file, encode({ channels: Array.from(this.#channels.values()).map((c) => c.toJSON()) }));
  }

  async addUser(
    username: string,
    email: string,
    hashedPass: string,
    expirationTime: number,
  ): Promise<Snowflake | undefined> {
    // Check if email is in use, and if expirationTime is negative. If yes, return FALSE
    if (this.#email_map.has(email)) return undefined;
    if (expirationTime < 0) return undefined;

    const id = generateSnowflake();

    // Create and add a new User to this.#users and this.#email_map
    this.#users.set(
      id,
      new User(
        id,
        username,
        email,
        new Date(Date.now()),
        hashedPass,
        new Set(),
        new Date(Date.now() + expirationTime * 24 * 60 * 60 * 1000),
        false,
      ),
    );
    this.#email_map.set(email, id);

    // Save the changes made in this.#users
    await this.saveUsers(join(this.#folderPath, 'users.cbor'));
    return id;
  }

  async removeMessagesOfUserInChannel(user_id: Snowflake, channel_id: Snowflake): Promise<boolean> {
    if (!this.#users.has(user_id)) return false;
    if (!this.#channels.has(channel_id)) return false;
    const removedMessageIDs = new Set<Snowflake>();
    const channel = this.#channels.get(channel_id);
    for (const id of channel!.messagesIDs) {
      if (this.#messages.get(id)?._senderID === user_id) {
        removedMessageIDs.add(id);
        this.#messages.delete(id);
        channel?.removeMessage(id);
      }
    }
    await this.saveDB(this.#folderPath);
    return true;
  }

  async removeUser(user_id: Snowflake, save: boolean = true, purge: boolean = false): Promise<boolean> {
    // We need to ensure CONSISTENCY
    // Users should be removed from the Channel userIDs and Channel joinrequests as well

    // Does the User exist? Else FALSE
    if (!this.#users.has(user_id)) return false;

    // Remove the User from the Database
    this.#email_map.delete(this.#users.get(user_id)!.email);
    this.#users.delete(user_id);

    if (purge) {
      // Purge Option: The Messages of the User shall be deleted!
      // Remove all the Messages sent by the User
      const removedMessageIDs = new Set();
      for (const message of this.#messages.values()) {
        if (message._senderID === user_id) {
          // The Message was sent by the User, so remove it
          removedMessageIDs.add(message._id);
          this.#messages.delete(message._id);
        }
      }

      // Remove the User from all Channels
      // Remove the Removed Messages from the corresponding Channel
      // Remove the Channel if it is empty
      for (const channel of this.#channels.values()) {
        channel.removeUser(user_id);

        for (const messageID of channel.messagesIDs) {
          if (removedMessageIDs.has(messageID)) {
            channel.removeMessage(messageID);
          }
        }

        if (channel.userIDs.size === 0) {
          await this.removeChannel(channel.id, false);
        }
      }
    } else {
      // Non-Purge Option: Replace sender with 'deleted-user'

      for (const message of this.#messages.values()) {
        if (message._senderID === user_id) {
          // The Message was sent by the User, anonymize it
          message.anonymizeSender();
        }
      }

      // Remove the User from all Channels
      // Remove the Channel if it is empty
      for (const channel of this.#channels.values()) {
        channel.removeUser(user_id);
        if (channel.userIDs.size === 0) {
          await this.removeChannel(channel.id, false);
        }
      }
      // Remove all the join requests of the user
      for (const channel of this.#channels.values()) {
        channel.removeJoinRequest(user_id);
      }
    }

    // Save the modified Database if requested, TRUE by default
    if (save) {
      await this.saveDB(this.#folderPath);
    }

    return true;
  }

  userExists(user_id: Snowflake): Promise<boolean> {
    return Promise.resolve(this.#users.has(user_id));
  }

  getUser(user_id: Snowflake): Promise<User | undefined> {
    if (this.#users.has(user_id)) return Promise.resolve(this.#users.get(user_id)!.clone());
    return Promise.resolve(undefined);
  }

  getUserByEmail(email: string): Promise<Snowflake> {
    if (this.#email_map.has(email)) {
      return Promise.resolve(this.#email_map.get(email)!);
    }
    return Promise.resolve(0n);
  }

  getUsername(user_id: Snowflake): Promise<string | undefined> {
    if (this.#users.has(user_id)) return Promise.resolve(this.#users.get(user_id)!.username);
    if (user_id === 0n) return Promise.resolve('Deleted User');
    return Promise.resolve(undefined);
  }

  getHashedPass(user_id: Snowflake): Promise<string | undefined> {
    if (this.#users.has(user_id)) return Promise.resolve(this.#users.get(user_id)!.hashedPass);
    return Promise.resolve(undefined);
  }

  getPermissions(user_id: Snowflake): Promise<Set<Snowflake> | undefined> {
    if (this.#users.has(user_id)) return Promise.resolve(this.#users.get(user_id)!.channelIDs);
    return Promise.resolve(undefined);
  }

  hasPermission(user_id: Snowflake, id: Snowflake): Promise<boolean> {
    // If the User or the Channel does not exist, return FALSE
    if (!this.#users.has(user_id)) return Promise.resolve(false);
    if (!this.#channels.has(id)) return Promise.resolve(false);
    if (this.#users.get(user_id)!.channelIDs.has(id) !== this.#channels.get(id)!.userIDs.has(user_id)) {
      // The Permissions from the User and from the Channel do not match
      // This is an INCONSISTENCY in out Database, and should not happen!
      console.error('CON-ERROR: Database Inconsistency with User ' + user_id + ' and Channel ' + String(id));
    }
    return Promise.resolve(this.#users.get(user_id)!.channelIDs.has(id));
  }

  async isModerator(user_id: Snowflake, id: Snowflake): Promise<boolean> {
    return (await this.hasPermission(user_id, id)) && (await this.getChannelModerators(id))?.has(user_id) === true;
  }

  getLastSeenDate(user_id: Snowflake): Promise<Date | undefined> {
    if (this.#users.has(user_id)) return Promise.resolve(new Date(this.#users.get(user_id)!.lastSeenUtcTimestamp));
    return Promise.resolve(undefined);
  }

  async updateLastSeenDate(user_id: Snowflake, date?: Date | undefined): Promise<boolean> {
    // If the date is set, use the given date, else Date.now()
    const new_date = date ?? new Date();
    if (this.#users.has(user_id)) {
      // If the User exists, change the timestamp and save the changes of this.#users, return TRUE
      this.#users.get(user_id)!.setLastSeenUtcTimestamp(new_date);
      await this.saveUsers(join(this.#folderPath, 'users.cbor'));
      return Promise.resolve(true);
    }
    return Promise.resolve(false);
  }

  getTerminationDate(user_id: Snowflake): Promise<Date | undefined> {
    if (this.#users.has(user_id)) return Promise.resolve(this.#users.get(user_id)!.selfDestructAtUtcTimestamp);
    return Promise.resolve(undefined);
  }

  async setTerminationDate(user_id: Snowflake, extra_days: number): Promise<boolean> {
    // If the User does not exist, or extra_days is negative, return FALSE
    if (!this.#users.has(user_id)) return false;
    if (extra_days < 0) return false;

    // Change the timestamp and save the changes of this.#users, return TRUE
    this.#users.get(user_id)!.setSelfDestructAtUtcTimestamp(new Date(Date.now() + extra_days * 24 * 60 * 60 * 1000));
    await this.saveUsers(join(this.#folderPath, 'users.cbor'));
    return true;
  }

  async setNotification(user_id: Snowflake, notificationStatus: boolean): Promise<boolean> {
    // If the User does not exist, return FALSE
    if (!this.#users.has(user_id)) return false;

    // Change the Notification status and Save the changes of this.#users, return TRUE
    this.#users.get(user_id)!.setNotified(notificationStatus);
    await this.saveUsers(join(this.#folderPath, 'users.cbor'));
    return true;
  }

  // getActiveChannel(email: string): Promise<number | null | undefined> {
  //   if (this.#users.has(email)) return Promise.resolve(this.#users.get(email)!.activeChannel);
  //   return Promise.resolve(undefined);
  // }

  // async setActiveChannel(email: string, channel: number | null): Promise<boolean> {
  //   // If the User or Channel does not exist, or the User does not have the permission, return FALSE
  //   if (!this.#users.has(email)) return false;
  //   if (channel !== null && !this.#channels.has(channel)) return false;
  //   const user: User = this.#users.get(email)!;
  //   if (channel !== null && !user.channelIDs.has(channel)) return false;

  //   // Change the Active Channel and save the changes of this.#users, return TRUE
  //   const success = user.setActiveChannel(channel);
  //   if (!success) return false;
  //   await this.saveUsers(join(this.#folderPath, 'users.cbor'));
  //   return true;
  // }

  async verifyUsers(): Promise<Set<string>> {
    //console.log('verifying users');
    const result = new Set<string>();
    const userWarningms = 1000 * 60 * 60 * 24 * 5; // Currenly 5 days

    for (const user of this.#users.values()) {
      if (user.selfDestructAtUtcTimestamp.valueOf() < Date.now()) {
        // The Users SelfDestructTime has passed. It should be removed
        const success = await this.removeUser(user.id, false);
        if (!success) {
          // Case INCONSISTENCY: The User is in the database, but could not be deleted?
          console.error('CON-ERROR: RemoveUser ' + user.email + ' returned FALSE in verifyUsers');
        }
        result.add(user.email);
      } else if (user.selfDestructAtUtcTimestamp.valueOf() - userWarningms < Date.now() && user.notified === false) {
        // The User is nearing its SelfDestructTime, send a Notification
        await this.sendMail(user.email);
        await this.setNotification(user.id, true);
      }
    }

    // Save all Changes to the Database if a User got deleted
    if (result.size !== 0) await this.saveDB(this.#folderPath);
    // Return the Set of all the deleted User emails
    return result;
  }

  async addChannel(displayname: string): Promise<Snowflake> {
    const id = generateSnowflake();
    // Create a new Channel-object and add it to this.#channels, and save the changes
    this.#channels.set(id, new Channel(id, new Set(), [], displayname, new Set(), new Set()));
    await this.saveChannels(join(this.#folderPath, 'channels.cbor'));
    return id;
  }

  async removeChannel(id: Snowflake, save: boolean = true): Promise<boolean> {
    // Does the Channel exist? If not, return FALSE
    if (!this.#channels.has(id)) return false;
    const channel: Channel = this.#channels.get(id)!;

    // Every Message from the Channel needs to be removed
    for (const messageID of channel.messagesIDs) {
      const success = this.#messages.delete(messageID);
      channel.removeMessage(messageID);

      if (!success) {
        // Case INCONSISTENCY: Message in Channel did not exist
        console.error('CON-ERROR: Expected Message ' + String(messageID) + ' when removing Channel ' + String(id));
      }
    }

    // The Channel needs to be removed from all Users Permissions
    // All Users in that Channel get their Active Channel set to NULL
    for (const userID of channel.userIDs) {
      if (this.#users.has(userID)) {
        this.#users.get(userID)!.removeChannelID(id);
        channel.removeUser(userID);
      } else {
        // Case INCONSISTENCY: User in Channel did not exist
        console.error('CON-ERROR: Expected User ' + userID + ' when removing Channel ' + String(id));
      }
    }

    for (const userID of channel.joinRequests) {
      if (this.#users.has(userID)) {
        this.#users.get(userID)!.removeJoinRequest(id);
        channel.removeJoinRequest(userID);
      } else {
        // Case INCONSISTENCY: User in Channel did not exist
        console.error('CON-ERROR: Expected User ' + userID + ' when removing Channel ' + String(id));
      }
    }

    // Delete the Channel after ensuring Consistency
    this.#channels.delete(id);
    // Save the modified Database if requested, TRUE by default
    if (save) {
      await this.saveDB(this.#folderPath);
    }
    return true;
  }

  channelExists(id: Snowflake): Promise<boolean> {
    return Promise.resolve(this.#channels.has(id));
  }

  getChannel(id: Snowflake): Promise<Channel | undefined> {
    if (this.#channels.has(id)) return Promise.resolve(this.#channels.get(id)!.clone());
    return Promise.resolve(undefined);
  }

  getChannelDisplay(id: Snowflake): Promise<string | undefined> {
    if (this.#channels.has(id)) return Promise.resolve(this.#channels.get(id)!.displayName);
    return Promise.resolve(undefined);
  }

  getChannelUserCount(id: Snowflake): Promise<number | undefined> {
    if (this.#channels.has(id)) return Promise.resolve(this.#channels.get(id)!.userIDs.size);
    return Promise.resolve(undefined);
  }
  getChannelMessageCount(id: Snowflake): Promise<number | undefined> {
    if (this.#channels.has(id)) return Promise.resolve(this.#channels.get(id)!.messagesIDs.length);
    return Promise.resolve(undefined);
  }

  getChannelModerators(id: Snowflake): Promise<Set<Snowflake> | undefined> {
    if (this.#channels.has(id)) return Promise.resolve(this.#channels.get(id)!.moderators);
    return Promise.resolve(undefined);
  }

  getChannelBannedUsers(id: Snowflake): Promise<Set<Snowflake> | undefined> {
    if (this.#channels.has(id)) return Promise.resolve(this.#channels.get(id)!.bannedUsers);
    return Promise.resolve(undefined);
  }

  async addModeratorToChannel(user_id: Snowflake, id: Snowflake): Promise<boolean> {
    // Return FALSE if the User or Channel do not exist
    if (!this.#users.has(user_id)) return false;
    if (!this.#channels.has(id)) return false;

    //ToDO: testen dat channel de user bevat
    if (!this.#channels.get(id)!.userIDs.has(user_id)) {
      return false;
    }

    // Add user to channel moderators
    this.#channels.get(id)!.addModerator(user_id); //ToDo consistent maken
    // Save changes of this.#channels
    await this.saveChannels(join(this.#folderPath, '/channels.cbor'));
    return true;
  }
  async addBannedUserToChannel(user_id: Snowflake, id: Snowflake): Promise<boolean> {
    // Return FALSE if the User or Channel do not exist
    if (!this.#users.has(user_id)) return false;
    if (!this.#channels.has(id)) return false;

    this.#channels.get(id)!.addBannedUser(user_id);
    await this.saveChannels(join(this.#folderPath, '/channels.cbor'));
    return true;
  }

  getJoinRequests(channelID: Snowflake): Promise<Set<Snowflake> | undefined> {
    if (this.#channels.has(channelID)) return Promise.resolve(this.#channels.get(channelID)!.joinRequests);
    return Promise.resolve(undefined);
  }

  hasJoinRequest(user_id: bigint, channel_id: bigint): Promise<boolean> {
    return Promise.resolve(this.#channels.get(channel_id)?.joinRequests.has(user_id) === true);
  }

  async addUserToJoinRequests(user_id: Snowflake, channelId: Snowflake): Promise<boolean> {
    // Return FALSE if the User or Channel do not exist
    if (!this.#users.has(user_id)) return false;
    if (!this.#channels.has(channelId)) return false;
    if ((await this.getChannelParticipants(channelId))!.has(user_id)) return false;
    // Add User to join request and vice versa
    const success_U = this.#users.get(user_id)!.addJoinRequest(channelId);
    const success_C = this.#channels.get(channelId)!.addJoinRequest(user_id);
    if (success_U !== success_C) {
      // Case INCONSISTENCY: User was already in join request, but not vice versa
      console.error(
        'CON-ERROR: Unexpected User ' + user_id + ' already in join requests ' + String(channelId) + ' or vice versa',
      );
    }
    // Save the changes of this.#users and this.#channels, return TRUE
    await this.saveUsers(join(this.#folderPath, 'users.cbor'));
    await this.saveChannels(join(this.#folderPath, 'channels.cbor'));
    return true;
  }

  async addUserToChannel(user_id: Snowflake, id: Snowflake): Promise<boolean> {
    // Return FALSE if the User or Channel do not exist or if user not in join requests (unless the first user)
    if (!this.#users.has(user_id)) return false;
    if (!this.#channels.has(id)) return false;
    // if (!(await this.getJoinRequests(id))!.has(user_id) && this.#channels.get(id)?.userIDs.size !== 0) return false;

    // Add User to Channel and Channel to User
    const success_U = this.#users.get(user_id)!.addChannelID(id);
    const success_C = this.#channels.get(id)!.addUser(user_id);

    if (success_U !== success_C) {
      // Case INCONSISTENCY: User was already in Channel, but not vice versa
      console.error('CON-ERROR: Unexpected User ' + user_id + ' already in Channel ' + String(id) + ' or vice versa');
    }

    if (!(this.getChannelParticipants.length === 0)) {
      // remove User and Channel from join request if not the first user in the channel
      this.#users.get(user_id)!.removeJoinRequest(id);
      this.#channels.get(id)!.removeJoinRequest(user_id);
      // if (success_U2 !== success_C2) {
      //   // Case INCONSISTENCY: User was already in Channel, but not vice versa
      //   console.error(
      //     'CON-ERROR: Unexpected User ' + user_id + ' already in join requests ' + String(id) + ' or vice versa',
      //   );
      // }
    }

    // Save the changes of this.#users and this.#channels, return TRUE
    await this.saveUsers(join(this.#folderPath, 'users.cbor'));
    await this.saveChannels(join(this.#folderPath, 'channels.cbor'));

    return true;
  }

  async removeUserFromChannel(user_id: Snowflake, id: Snowflake): Promise<boolean> {
    // Return FALSE if the User or Channel do not exist
    if (!this.#users.has(user_id)) return false;
    if (!this.#channels.has(id)) return false;
    if (!(await this.hasPermission(user_id, id))) return false;

    // Revoke the permission of the User, and remove the User from the Channel
    const success_U = this.#users.get(user_id)!.removeChannelID(id);
    const success_C = this.#channels.get(id)!.removeUser(user_id);
    if (success_U !== success_C) {
      // Case INCONSISTENCY: User was already in Channel, but not vice versa
      console.error('CON-ERROR: Expected User ' + user_id + ' in Channel ' + String(id) + ' or vice versa');
    }

    if (this.#channels.get(id)!.userIDs.size === 0) {
      await this.removeChannel(id, false);
    }

    // Save all the changes of this.#users, this.#channels and possibly this.#messages, return TRUE
    await this.saveDB(this.#folderPath);

    return true;
  }

  async removeModeratorFromChannel(user_id: Snowflake, channel_id: Snowflake): Promise<boolean> {
    if (!this.#users.has(user_id)) return false;
    if (!this.#channels.has(channel_id)) return false;
    if (!this.#channels.get(channel_id)?.moderators.has(user_id)) return false;
    this.#channels.get(channel_id)!.removeModerator(user_id);
    await this.saveDB(this.#folderPath);
    return true;
  }

  async removeBannedUserFromChannel(user_id: Snowflake, channel_id: Snowflake): Promise<boolean> {
    if (!this.#users.has(user_id)) return false;
    if (!this.#channels.has(channel_id)) return false;
    if (!this.#channels.get(channel_id)?.bannedUsers.has(user_id)) return false;

    this.#channels.get(channel_id)!.removeBannedUser(user_id);
    await this.saveDB(this.#folderPath);
    return true;
  }

  async changeChannelDisplay(id: Snowflake, name: string): Promise<boolean> {
    // Return FALSE if the Channel does not exist
    if (!this.#channels.has(id)) return false;

    // Change the display name and save the changes of this.#channels, return TRUE
    this.#channels.get(id)!.setDisplayName(name);
    await this.saveChannels(join(this.#folderPath, 'channels.cbor'));
    return true;
  }

  getChannelParticipants(id: Snowflake): Promise<Set<Snowflake> | undefined> {
    if (!this.#channels.has(id)) return Promise.resolve(undefined);
    return Promise.resolve(this.#channels.get(id)!.userIDs);
  }

  getChannelJoinRequests(id: Snowflake): Promise<Set<Snowflake> | undefined> {
    if (!this.#channels.has(id)) return Promise.resolve(undefined);
    return Promise.resolve(this.#channels.get(id)!.joinRequests);
  }

  getChannelMessages(id: Snowflake, k?: number | undefined): Promise<Message[] | undefined> {
    // If Channel does not exist or K is negative, return UNDEFINED
    if (!this.#channels.has(id)) return Promise.resolve(undefined);
    if (k !== undefined && k <= 0) return Promise.resolve(undefined);

    // Return at most min(k, #messages) messages
    const messageIDs: Snowflake[] = this.#channels.get(id)!.messagesIDs;
    let max_iteration: number = messageIDs.length;
    if (k !== undefined && k < max_iteration) max_iteration = k;

    // Iterate over messageIDs, and push the message to result-array
    const result = new Array<Message>();
    for (let iterator: number = 0; iterator < max_iteration; iterator++) {
      // If iterator = 0, select the last message (length - 1 - iterator = length - 1)
      // If iterator = length - 1, select the first message (length - 1 - length + 1 = 0)
      const messageID: Snowflake = messageIDs[messageIDs.length - 1 - iterator]!;
      if (this.#messages.has(messageID)) {
        result.push(this.#messages.get(messageID)!);
      } else {
        // Case INCONSISTENCY: Message in Channel did not exist
        console.error('CON-ERROR: Expected Message ' + String(messageID) + ' in Channel ' + String(id));
      }
    }

    return Promise.resolve(result);
  }

  async removeEmptyChannels(): Promise<Set<Snowflake>> {
    const result = new Set<Snowflake>();
    for (const channel of this.#channels.values()) {
      if (channel.userIDs.size === 0) {
        // Remove the join requests for this channel
        for (const email of channel.joinRequests) {
          this.#users.get(email)!.removeJoinRequest(channel.id);
        }
        // The Channel has no Users, thus remove it (without saving)
        const success = await this.removeChannel(channel.id, false);
        if (!success) {
          // Case INCONSISTENCY: The Channel is in the database, but could not be deleted?
          console.error('CON-ERROR: RemoveChannel ' + String(channel.id) + ' returned FALSE in removeEmptyChannels');
        }
        result.add(channel.id);
      }
    }

    // Save all Changes to the Database if a Channel got deleted
    if (result.size !== 0) await this.saveDB(this.#folderPath);
    // Return the Set of all the deleted Channel IDs
    return result;
  }

  async sendTextMessage(senderID: Snowflake, channelID: Snowflake, text: string): Promise<Snowflake | undefined> {
    // If the User or Channel do not exist, return UNDEFINED
    if (!this.#users.has(senderID)) return undefined;
    if (!this.#channels.has(channelID)) return undefined;

    // Calculate and increment the nextMessageIndex
    const messageID: Snowflake = generateSnowflake();

    // Create the TextMessage object, and add it to this.#messages, and to messageIDs in the Channel
    const message: Message = new TextMessage(text, messageID, senderID, channelID, new Date());
    const success_C = this.#channels.get(channelID)!.addMessage(messageID);
    if (!success_C) {
      // Case INCONSISTENCY: messageID was already in Channel MessageIDs
      console.error('CON-ERROR: Unexptected Message ' + String(messageID) + ' in Channel ' + String(channelID));
    }
    this.#messages.set(messageID, message);

    // Save the changes of this.#channels and this.#messages
    await this.saveMessages(join(this.#folderPath, 'messages.cbor'));
    await this.saveChannels(join(this.#folderPath, 'channels.cbor'));

    return messageID;
  }

  // TODO: Use Frequency Table in Implementation
  async sendFileMessage(
    senderID: Snowflake,
    channelID: Snowflake,
    content: Uint8Array,
    arrayLength: number,
    freqtable: [string, number][],
    fileName: string,
    path?: string,
  ): Promise<Snowflake | undefined> {
    // If the User or Channel do not exist, return UNDEFINED
    if (!this.#users.has(senderID)) return undefined;
    if (!this.#channels.has(channelID)) return undefined;

    // Calculate and increment the nextMessageIndex
    const messageID = generateSnowflake();

    let savePath = join(this.#folderPath, 'attachments', `${messageID}.cbor`);
    if (path !== undefined) savePath = path;

    // Create the FileMessage object, and add it to this.#messages, and to messageIDs in the Channel
    const message: Message = new FileMessage(savePath, messageID, senderID, channelID, new Date());
    const success_C = this.#channels.get(channelID)!.addMessage(messageID);
    if (!success_C) {
      // Case INCONSISTENCY: messageID was already in Channel MessageIDs
      console.error('CON-ERROR: Unexptected Message ' + String(messageID) + ' in Channel ' + String(channelID));
    }
    this.#messages.set(messageID, message);

    await mkdir(dirname(savePath), { recursive: true });

    // Save the changes of this.#channels and this.#messages, and write the file to savePath
    await writeFile(
      savePath,
      encode({
        file_name: fileName,
        data_length: arrayLength,
        frequency_table: freqtable,
        data: content,
      }),
    );
    await this.saveMessages(join(this.#folderPath, 'messages.cbor'));
    await this.saveChannels(join(this.#folderPath, 'channels.cbor'));

    return messageID;
  }

  getMessage(id: Snowflake): Promise<Message | undefined> {
    if (this.#messages.has(id)) return Promise.resolve(this.#messages.get(id)!);
    return Promise.resolve(undefined);
  }

  messageLookup(
    channel_id: Snowflake,
    amount: number,
    search_type?: 'before' | 'after' | 'around',
    search_id?: Snowflake,
  ): Promise<Message[]> {
    if (!this.#channels.has(channel_id)) return Promise.resolve(new Array<Message>());
    if (amount <= 0) return Promise.resolve(new Array<Message>());

    const searchArray: Snowflake[] = this.#channels.get(channel_id)!.messagesIDs;

    if (amount > searchArray.length) {
      amount = searchArray.length;
    }

    if (search_type === undefined || search_id === undefined) {
      return Promise.resolve(searchArray.slice(searchArray.length - amount - 1).map((id) => this.#messages.get(id)!));
    }

    const queryValue = search_id;

    let MIN: number = 0;
    let MAX: number = searchArray.length - 1;
    let MID: number | undefined = undefined;
    while (MIN <= MAX) {
      MID = Math.round((MIN + MAX) / 2);
      const messageValue = searchArray[MID]!;
      if (queryValue === messageValue) break;
      else if (queryValue < messageValue) {
        MAX = MID - 1;
      } else {
        MIN = MID + 1;
      }
    }

    if (MID === undefined) return Promise.resolve(new Array<Message>());
    debug('messageLookup: slicing with search_type %s', search_type);
    let messageSlice;
    switch (search_type) {
      case 'before':
        messageSlice = searchArray.slice(Math.min(0, MID - amount), MID);
        break;
      case 'after':
        messageSlice = searchArray.slice(MID, Math.max(MID + amount, searchArray.length));
        break;
      case 'around': {
        let start = MID - Math.ceil(amount / 2);
        let end = MID + Math.floor(amount / 2);
        if (start < 0) {
          end += Math.abs(start);
          start = 0;
        } else if (end > searchArray.length) {
          start -= end - searchArray.length;
          end = searchArray.length;
        }
        messageSlice = searchArray.slice(Math.max(0, start), Math.min(end, searchArray.length));
      }
    }
    return Promise.resolve(messageSlice.map((id) => this.#messages.get(id)!));
  }

  async getFileFromDatabase(
    messageID: Snowflake,
  ): Promise<[Uint8Array, number, [string, number][], string] | undefined> {
    if (!this.#messages.has(messageID)) return undefined;
    const message: Message = this.#messages.get(messageID)!;
    if (!(message instanceof FileMessage)) return undefined;
    const filePath: string = message.path;

    let contents;
    try {
      contents = await readFile(filePath);
    } catch {
      console.error('LOAD-ERROR: readFile of getFileFromDatabase failed for Message ' + String(messageID));
      // Het bestand kan niet gelezen worden, return LEGE ARRAY
      return [new Uint8Array(), 0, [], ''];
    }
    let contentsCBOR: unknown;
    try {
      contentsCBOR = decode(contents);
    } catch {
      console.error('LOAD-ERROR: CBOR Parsing of getFileFromDatabase failed for Message ' + String(messageID));
      return [new Uint8Array(), 0, [], ''];
    }

    // Convert the parsed document into the valid Frequency Table and UInt8Array
    const parsed = z
      .object({
        file_name: z.string(),
        data_length: z.number(),
        frequency_table: z.array(z.tuple([z.string(), z.number()])),
        data: z
          .custom<ArrayBufferView>((data) => ArrayBuffer.isView(data))
          .transform((val: ArrayBufferView) => new Uint8Array(val.buffer)),
      })
      .safeParse(contentsCBOR);
    if (!parsed.success) {
      console.error('LOAD-ERROR: ZOD SafeParsing of getFileFromDatabase failed for Message ' + String(messageID));
      return [new Uint8Array(), 0, [], ''];
    }

    const file_name = parsed.data.file_name;
    const data_length = parsed.data.data_length;
    const data = new Uint8Array(parsed.data.data);
    const frequency_table = parsed.data.frequency_table;

    return [data, data_length, frequency_table, file_name];
  }

  removeBothJoinRequests(channelID: Snowflake, user_id: Snowflake): Promise<boolean> {
    const a = this.#users.get(user_id)!.removeJoinRequest(channelID);
    const b = this.#channels.get(channelID)!.removeJoinRequest(user_id);
    return Promise.resolve(a && b);
  }

  /**
   * Changes the Folder-path for Internal SaveDB()-calls (DEBUG and TEST-only)
   * @param path The new Folder-path
   */
  setFolderPath(path: string): void {
    this.#folderPath = path;
  }

  /**
   * Returns the Folder-path for Internal SaveDB()-calls (DEBUG and TEST-only)
   */
  get folderPath(): string {
    return this.#folderPath;
  }

  /**
   * Creates the test-files for the Database.spec-test-cases
   */
  static async createTestDatabase(): Promise<string> {
    const path = await mkdtemp(join(tmpdir(), 'chatter-db-'));
    const DB = new Database();
    DB.setFolderPath(path);

    const C1_ID = await DB.addChannel('main');
    const C2_ID = await DB.addChannel('database');

    const UA_ID = (await DB.addUser('userA', 'userA', 'hashedPassA', 5000))!;
    const UB_ID = (await DB.addUser('userB', 'userB', 'hashedPassB', 0))!;

    await DB.addUserToChannel(UA_ID, C1_ID);
    await DB.addUserToChannel(UA_ID, C2_ID);
    await DB.addUserToJoinRequests(UB_ID, C1_ID);
    await DB.addUserToChannel(UB_ID, C1_ID);

    // await DB.setActiveChannel('userA', 1);
    // await DB.setActiveChannel('userB', 1);

    await DB.sendTextMessage(UA_ID, C1_ID, 'Hallo!');
    await DB.sendTextMessage(UB_ID, C1_ID, 'Hoi Hoi');
    await DB.sendTextMessage(UA_ID, C2_ID, 'Zo leeg...');

    return path;
  }
}
