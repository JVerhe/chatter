//author: Tom Schraepen, Robbe Titeca, Laurens Lempens, Borry Thomas

import { readFile, writeFile } from 'node:fs/promises';
import { z } from 'zod';

import { User } from './user.mjs';
import { Message, TextMessage, FileMessage } from './message.mjs';
import { Channel } from './channel.mjs';
import type { DatabaseInterface } from './database-interface.mjs';
import { CronJob } from 'cron';
import nodemailer from 'nodemailer';

export class Database implements DatabaseInterface {
  #users: Map<string, User>;
  #messages: Map<number, Message>;
  #channels: Map<number, Channel>;
  #folderPath: string;
  #nextMessageIndex: number;
  #cronjob: CronJob;
  #mailTransporter: nodemailer.Transporter;

  constructor() {
    this.#users = new Map();
    this.#messages = new Map();
    this.#channels = new Map();
    this.#folderPath = '';
    this.#nextMessageIndex = 0;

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
    username: z.string(),
    email: z.string(),
    lastSeenUtcTimestamp: z.string().pipe(z.coerce.date()),
    hashedPass: z.string(),
    channelIDs: z.number().array(),
    selfDestructAtUtcTimestamp: z.string().pipe(z.coerce.date()),
    notified: z.boolean(),
    joinRequests: z.number().array(),
    activeChannel: z.number().or(z.null()),
  });

  textMessageObj = z.object({
    id: z.number(),
    senderID: z.string(),
    channelID: z.number(),
    sendAtUtcTimestamp: z.string().pipe(z.coerce.date()),
    text: z.string(),
  });

  fileMessageObj = z.object({
    id: z.number(),
    senderID: z.string(),
    channelID: z.number(),
    sendAtUtcTimestamp: z.string().pipe(z.coerce.date()),
    path: z.string(),
  });

  channelObj = z.object({
    id: z.number(),
    userIDs: z.string().array(),
    messageIDs: z.number().array(),
    displayName: z.string(),
    moderators: z.string().array(),
    bannedUsers: z.string().array(),
    joinRequests: z.string().array(),
  });

  async loadDB(path: string): Promise<boolean> {
    // Save the folder path for internal saveDB()-calls
    this.#folderPath = path;
    // Load each part of the Database
    return (
      (await this.loadUsers(path.concat('/users.json'))) &&
      (await this.loadMessages(path.concat('/messages.json'))) &&
      (await this.loadChannels(path.concat('/channels.json')))
    );
  }

  async loadUsers(file: string): Promise<boolean> {
    this.#users = new Map<string, User>();

    // Read the User-JSON-file and JSON.parse
    let contentsJSON: unknown = {};

    let parsedCorrectly = false;
    while (!parsedCorrectly) {
      try {
        const contents = await readFile(file, 'utf-8');
        contentsJSON = JSON.parse(contents);
      } catch (error) {
        console.error('LOAD-ERROR: readFile or JSON Parsing of Users failed!');
        continue;
      }
      parsedCorrectly = true;
    }

    // Convert the parsed document into valid Typescript-types with ZOD
    const parsed = z.object({ users: this.userObj.array() }).safeParse(contentsJSON);
    if (!parsed.success) {
      console.error('LOAD-ERROR: ZOD SafeParsing of Users failed!');
      return false;
    }

    // Initiate each User-object and add to this.#users
    for (const i of parsed.data.users) {
      this.#users.set(
        i.email,
        new User(
          i.username,
          i.email,
          i.lastSeenUtcTimestamp,
          i.hashedPass,
          new Set(i.channelIDs),
          i.selfDestructAtUtcTimestamp,
          i.notified,
          i.activeChannel,
        ),
      );
    }

    return true;
  }

  async loadMessages(file: string): Promise<boolean> {
    this.#messages = new Map<number, Message>();
    // Calculate the nextMessageIndex as the MAX + 1
    this.#nextMessageIndex = 0;

    // Read the Message-JSON-file and JSON.parse
    let contentsJSON: unknown = {};

    let parsedCorrectly = false;
    while (!parsedCorrectly) {
      try {
        const contents = await readFile(file, 'utf-8');
        contentsJSON = JSON.parse(contents);
      } catch (error) {
        console.error('LOAD-ERROR: readFile or JSON Parsing of Messages failed!');
        continue;
      }
      parsedCorrectly = true;
    }

    // Convert the parsed document into valid Typescript-types with ZOD
    const parsed = z
      .object({ textMessages: this.textMessageObj.array(), fileMessages: this.fileMessageObj.array() })
      .safeParse(contentsJSON);
    if (!parsed.success) {
      console.error('LOAD-ERROR: ZOD SafeParsing of Messages failed!');
      return false;
    }

    // Initiate each TextMessage-object and add to this.#messages
    for (const i of parsed.data.textMessages) {
      this.#messages.set(i.id, new TextMessage(i.text, i.id, i.senderID, i.channelID, i.sendAtUtcTimestamp));
      if (i.id >= this.#nextMessageIndex) this.#nextMessageIndex = i.id + 1;
    }

    // Initiate each FileMessage-object and add to this.#messages
    for (const i of parsed.data.fileMessages) {
      this.#messages.set(i.id, new FileMessage(i.path, i.id, i.senderID, i.channelID, i.sendAtUtcTimestamp));
      if (i.id >= this.#nextMessageIndex) this.#nextMessageIndex = i.id + 1;
    }

    return true;
  }

  async loadChannels(file: string): Promise<boolean> {
    this.#channels = new Map<number, Channel>();

    // Read the Channel-JSON-file and JSON.parse
    let contentsJSON: unknown = {};

    let parsedCorrectly = false;
    while (!parsedCorrectly) {
      try {
        const contents = await readFile(file, 'utf-8');
        contentsJSON = JSON.parse(contents);
      } catch (error) {
        console.error('LOAD-ERROR: readFile or JSON Parsing of Channels failed!');
        continue;
      }
      parsedCorrectly = true;
    }

    // Convert the parsed document into valid Typescript-types with ZOD
    const parsed = z.object({ channels: this.channelObj.array() }).safeParse(contentsJSON);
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

    return true;
  }

  async saveDB(path: string): Promise<void> {
    await this.saveUsers(path.concat('/users.json'));
    await this.saveMessages(path.concat('/messages.json'));
    await this.saveChannels(path.concat('/channels.json'));
  }

  async saveUsers(file: string): Promise<void> {
    // JSON.stringify and write to the save-file
    await writeFile(file, JSON.stringify({ users: Array.from(this.#users.values()) }));
  }

  async saveMessages(file: string): Promise<void> {
    // JSON.stringify and write to the save-file
    const messageArray = Array.from(this.#messages.values());
    await writeFile(
      file,
      JSON.stringify({
        textMessages: messageArray.filter((m) => m instanceof TextMessage),
        fileMessages: messageArray.filter((m) => m instanceof FileMessage),
      }),
    );
  }

  async saveChannels(file: string): Promise<void> {
    // JSON.stringify and write to the save-file
    await writeFile(file, JSON.stringify({ channels: Array.from(this.#channels.values()) }));
  }

  async addUser(username: string, email: string, hashedPass: string, expirationTime: number): Promise<boolean> {
    // Check if email is in use, and if expirationTime is negative. If yes, return FALSE
    if (this.#users.has(email)) return false;
    if (expirationTime < 0) return false;

    // Create and add a new User to this.#users
    this.#users.set(
      email,
      new User(
        username,
        email,
        new Date(Date.now()),
        hashedPass,
        new Set(),
        new Date(Date.now() + expirationTime * 24 * 60 * 60 * 1000),
        false,
        null,
      ),
    );

    // Save the changes made in this.#users
    await this.saveUsers(this.#folderPath.concat('/users.json'));
    return true;
  }

  async removeMessagesOfUserInChannel(email: string, channel_id: number): Promise<boolean> {
    if (!this.#users.has(email)) return false;
    if (!this.#channels.has(channel_id)) return false;
    const removedMessageIDs = new Set<number>();
    const channel = this.#channels.get(channel_id);
    for (const id of channel!.messagesIDs) {
      if (this.#messages.get(id)?._senderID === email) {
        removedMessageIDs.add(id);
        this.#messages.delete(id);
        channel?.removeMessage(id);
      }
    }
    await this.saveDB(this.#folderPath);
    return true;
  }

  async removeUser(email: string, save: boolean = true, purge: boolean = false): Promise<boolean> {
    // We need to ensure CONSISTENCY
    // Users should be removed from the Channel userIDs and Channel joinrequests as well

    // Does the User exist? Else FALSE
    if (!this.#users.has(email)) return false;

    // Remove the User from the Database
    this.#users.delete(email);

    if (purge) {
      // Purge Option: The Messages of the User shall be deleted!
      // Remove all the Messages sent by the User
      const removedMessageIDs = new Set<number>();
      for (const message of this.#messages.values()) {
        if (message._senderID === email) {
          // The Message was sent by the User, so remove it
          removedMessageIDs.add(message._id);
          this.#messages.delete(message._id);
        }
      }

      // Remove the User from all Channels
      // Remove the Removed Messages from the corresponding Channel
      // Remove the Channel if it is empty
      for (const channel of this.#channels.values()) {
        channel.removeUser(email);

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
        if (message._senderID === email) {
          // The Message was sent by the User, anonymize it
          message.anonymizeSender();
        }
      }

      // Remove the User from all Channels
      // Remove the Channel if it is empty
      for (const channel of this.#channels.values()) {
        channel.removeUser(email);
        if (channel.userIDs.size === 0) {
          await this.removeChannel(channel.id, false);
        }
      }
      // Remove all the join requests of the user
      for (const channel of this.#channels.values()) {
        channel.removeJoinRequest(email);
      }
    }

    // Save the modified Database if requested, TRUE by default
    if (save) {
      await this.saveDB(this.#folderPath);
    }

    return true;
  }

  userExists(email: string): Promise<boolean> {
    return Promise.resolve(this.#users.has(email));
  }

  getUser(email: string): Promise<User | undefined> {
    if (this.#users.has(email)) return Promise.resolve(this.#users.get(email)!.clone());
    return Promise.resolve(undefined);
  }

  getUsername(email: string): Promise<string | undefined> {
    if (this.#users.has(email)) return Promise.resolve(this.#users.get(email)!.username);
    if (email === 'deleted-user') return Promise.resolve('Deleted User');
    return Promise.resolve(undefined);
  }

  getHashedPass(email: string): Promise<string | undefined> {
    if (this.#users.has(email)) return Promise.resolve(this.#users.get(email)!.hashedPass);
    return Promise.resolve(undefined);
  }

  getPermissions(email: string): Promise<Set<number> | undefined> {
    if (this.#users.has(email)) return Promise.resolve(this.#users.get(email)!.channelIDs);
    return Promise.resolve(undefined);
  }

  hasPermission(email: string, id: number): Promise<boolean> {
    // If the User or the Channel does not exist, return FALSE
    if (!this.#users.has(email)) return Promise.resolve(false);
    if (!this.#channels.has(id)) return Promise.resolve(false);
    if (this.#users.get(email)!.channelIDs.has(id) !== this.#channels.get(id)!.userIDs.has(email)) {
      // The Permissions from the User and from the Channel do not match
      // This is an INCONSISTENCY in out Database, and should not happen!
      console.error('CON-ERROR: Database Inconsistency with User ' + email + ' and Channel ' + String(id));
    }
    return Promise.resolve(this.#users.get(email)!.channelIDs.has(id));
  }

  getLastSeenDate(email: string): Promise<Date | undefined> {
    if (this.#users.has(email)) return Promise.resolve(this.#users.get(email)!.lastSeenUtcTimestamp);
    return Promise.resolve(undefined);
  }

  async updateLastSeenDate(email: string, date?: Date | undefined): Promise<boolean> {
    // If the date is set, use the given date, else Date.now()
    let new_date = new Date(Date.now());
    if (date !== undefined) new_date = date;

    if (this.#users.has(email)) {
      // If the User exists, change the timestamp and save the changes of this.#users, return TRUE
      this.#users.get(email)!.setLastSeenUtcTimestamp(new_date);
      await this.saveUsers(this.#folderPath.concat('/users.json'));
      return Promise.resolve(true);
    }
    return Promise.resolve(false);
  }

  getTerminationDate(email: string): Promise<Date | undefined> {
    if (this.#users.has(email)) return Promise.resolve(this.#users.get(email)!.selfDestructAtUtcTimestamp);
    return Promise.resolve(undefined);
  }

  async setTerminationDate(email: string, extra_days: number): Promise<boolean> {
    // If the User does not exist, or extra_days is negative, return FALSE
    if (!this.#users.has(email)) return false;
    if (extra_days < 0) return false;

    // Change the timestamp and save the changes of this.#users, return TRUE
    this.#users.get(email)!.setSelfDestructAtUtcTimestamp(new Date(Date.now() + extra_days * 24 * 60 * 60 * 1000));
    await this.saveUsers(this.#folderPath.concat('/users.json'));
    return true;
  }

  async setNotification(email: string, notificationStatus: boolean): Promise<boolean> {
    // If the User does not exist, return FALSE
    if (!this.#users.has(email)) return false;

    // Change the Notification status and Save the changes of this.#users, return TRUE
    this.#users.get(email)!.setNotified(notificationStatus);
    await this.saveUsers(this.#folderPath.concat('/users.json'));
    return true;
  }

  getActiveChannel(email: string): Promise<number | null | undefined> {
    if (this.#users.has(email)) return Promise.resolve(this.#users.get(email)!.activeChannel);
    return Promise.resolve(undefined);
  }

  async setActiveChannel(email: string, channel: number | null): Promise<boolean> {
    // If the User or Channel does not exist, or the User does not have the permission, return FALSE
    if (!this.#users.has(email)) return false;
    if (channel !== null && !this.#channels.has(channel)) return false;
    const user: User = this.#users.get(email)!;
    if (channel !== null && !user.channelIDs.has(channel)) return false;

    // Change the Active Channel and save the changes of this.#users, return TRUE
    const success = user.setActiveChannel(channel);
    if (!success) return false;
    await this.saveUsers(this.#folderPath.concat('/users.json'));
    return true;
  }

  async verifyUsers(): Promise<Set<string>> {
    //console.log('verifying users');
    const result = new Set<string>();
    const userWarningms = 1000 * 60 * 60 * 24 * 5; // Currenly 5 days

    for (const user of this.#users.values()) {
      if (user.selfDestructAtUtcTimestamp.valueOf() < Date.now()) {
        // The Users SelfDestructTime has passed. It should be removed
        const success = await this.removeUser(user.email, false);
        if (!success) {
          // Case INCONSISTENCY: The User is in the database, but could not be deleted?
          console.error('CON-ERROR: RemoveUser ' + user.email + ' returned FALSE in verifyUsers');
        }
        result.add(user.email);
      } else if (user.selfDestructAtUtcTimestamp.valueOf() - userWarningms < Date.now() && user.notified === false) {
        // The User is nearing its SelfDestructTime, send a Notification
        await this.sendMail(user.email);
        await this.setNotification(user.email, true);
      }
    }

    // Save all Changes to the Database if a User got deleted
    if (result.size !== 0) await this.saveDB(this.#folderPath);
    // Return the Set of all the deleted User emails
    return result;
  }

  async addChannel(id: number, displayname: string): Promise<boolean> {
    // Return FALSE is the ID is already in use
    if (this.#channels.has(id)) return false;

    // Create a new Channel-object and add it to this.#channels, and save the changes
    this.#channels.set(
      id,
      new Channel(id, new Set<string>(), new Array<number>(), displayname, new Set<string>(), new Set<string>()),
    );
    await this.saveChannels(this.#folderPath.concat('/channels.json'));
    return true;
  }

  async removeChannel(id: number, save: boolean = true): Promise<boolean> {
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

  channelExists(id: number): Promise<boolean> {
    return Promise.resolve(this.#channels.has(id));
  }

  getChannel(id: number): Promise<Channel | undefined> {
    if (this.#channels.has(id)) return Promise.resolve(this.#channels.get(id)!.clone());
    return Promise.resolve(undefined);
  }

  getChannelDisplay(id: number): Promise<string | undefined> {
    if (this.#channels.has(id)) return Promise.resolve(this.#channels.get(id)!.displayName);
    return Promise.resolve(undefined);
  }

  getChannelModerators(id: number): Promise<Set<string> | undefined> {
    if (this.#channels.has(id)) return Promise.resolve(this.#channels.get(id)!.moderators);
    return Promise.resolve(undefined);
  }

  getChannelBannedUsers(id: number): Promise<Set<string> | undefined> {
    if (this.#channels.has(id)) return Promise.resolve(this.#channels.get(id)!.bannedUsers);
    return Promise.resolve(undefined);
  }

  async addModeratorToChannel(email: string, id: number): Promise<boolean> {
    // Return FALSE if the User or Channel do not exist
    if (!this.#users.has(email)) return false;
    if (!this.#channels.has(id)) return false;

    //ToDO: testen dat channel de user bevat
    if (!this.#channels.get(id)!.userIDs.has(email)) {
      return false;
    }

    // Add user to channel moderators
    const success_C = this.#channels.get(id)!.addModerator(email); //ToDo consistent maken
    // Save changes of this.#channels
    await this.saveChannels(this.#folderPath.concat('/channels.json'));
    return true;
  }
  async addBannedUserToChannel(email: string, id: number): Promise<boolean> {
    // Return FALSE if the User or Channel do not exist
    if (!this.#users.has(email)) return false;
    if (!this.#channels.has(id)) return false;

    const succesC = this.#channels.get(id)!.addBannedUser(email);
    await this.saveChannels(this.#folderPath.concat('/channels.json'));
    return true;
  }

  getJoinRequests(channelID: number): Promise<Set<string> | undefined> {
    if (this.#channels.has(channelID)) return Promise.resolve(this.#channels.get(channelID)!.joinRequests);
    return Promise.resolve(undefined);
  }

  async addUserToJoinRequests(email: string, channelId: number): Promise<boolean> {
    // Return FALSE if the User or Channel do not exist
    if (!this.#users.has(email)) return false;
    if (!this.#channels.has(channelId)) return false;
    if ((await this.getChannelParticipants(channelId))!.has(email)) return false;
    // Add User to join request and vice versa
    const success_U = this.#users.get(email)!.addJoinRequest(channelId);
    const success_C = this.#channels.get(channelId)!.addJoinRequest(email);
    if (success_U !== success_C) {
      // Case INCONSISTENCY: User was already in join request, but not vice versa
      console.error(
        'CON-ERROR: Unexpected User ' + email + ' already in join requests ' + String(channelId) + ' or vice versa',
      );
    }
    // Save the changes of this.#users and this.#channels, return TRUE
    await this.saveUsers(this.#folderPath.concat('/users.json'));
    await this.saveChannels(this.#folderPath.concat('/channels.json'));
    return true;
  }

  async addUserToChannel(email: string, id: number): Promise<boolean> {
    // Return FALSE if the User or Channel do not exist or if user not in join requests (unless the first user)
    if (!this.#users.has(email)) return false;
    if (!this.#channels.has(id)) return false;
    if (!(await this.getJoinRequests(id))!.has(email) && this.#channels.get(id)?.userIDs.size !== 0) return false;

    // Add User to Channel and Channel to User
    const success_U = this.#users.get(email)!.addChannelID(id);
    const success_C = this.#channels.get(id)!.addUser(email);

    if (success_U !== success_C) {
      // Case INCONSISTENCY: User was already in Channel, but not vice versa
      console.error('CON-ERROR: Unexpected User ' + email + ' already in Channel ' + String(id) + ' or vice versa');
    }

    if (!(this.getChannelParticipants.length === 0)) {
      // remove User and Channel from join request if not the first user in the channel
      const success_U2 = this.#users.get(email)!.removeJoinRequest(id);
      const success_C2 = this.#channels.get(id)!.removeJoinRequest(email);
      if (success_U2 !== success_C2) {
        // Case INCONSISTENCY: User was already in Channel, but not vice versa
        console.error(
          'CON-ERROR: Unexpected User ' + email + ' already in join requests ' + String(id) + ' or vice versa',
        );
      }
    }

    // Save the changes of this.#users and this.#channels, return TRUE
    await this.saveUsers(this.#folderPath.concat('/users.json'));
    await this.saveChannels(this.#folderPath.concat('/channels.json'));

    return true;
  }

  async removeUserFromChannel(email: string, id: number): Promise<boolean> {
    // Return FALSE if the User or Channel do not exist
    if (!this.#users.has(email)) return false;
    if (!this.#channels.has(id)) return false;
    if (!(await this.hasPermission(email, id))) return false;

    // Revoke the permission of the User, and remove the User from the Channel
    const success_U = this.#users.get(email)!.removeChannelID(id);
    const success_C = this.#channels.get(id)!.removeUser(email);
    if (success_U !== success_C) {
      // Case INCONSISTENCY: User was already in Channel, but not vice versa
      console.error('CON-ERROR: Expected User ' + email + ' in Channel ' + String(id) + ' or vice versa');
    }

    if (this.#channels.get(id)!.userIDs.size === 0) {
      await this.removeChannel(id, false);
    }

    // Save all the changes of this.#users, this.#channels and possibly this.#messages, return TRUE
    await this.saveDB(this.#folderPath);

    return true;
  }

  async removeModeratorFromChannel(email: string, channel_id: number): Promise<boolean> {
    if (!this.#users.has(email)) return false;
    if (!this.#channels.has(channel_id)) return false;
    if (!this.#channels.get(channel_id)?.moderators.has(email)) return false;
    const succes_C = this.#channels.get(channel_id)!.removeModerator(email);
    await this.saveDB(this.#folderPath);
    return true;
  }

  async removeBannedUserFromChannel(email: string, channel_id: number): Promise<boolean> {
    if (!this.#users.has(email)) return false;
    if (!this.#channels.has(channel_id)) return false;
    if (!this.#channels.get(channel_id)?.bannedUsers.has(email)) return false;

    const success_C = this.#channels.get(channel_id)!.removeBannedUser(email);
    await this.saveDB(this.#folderPath);
    return true;
  }

  async changeChannelDisplay(id: number, name: string): Promise<boolean> {
    // Return FALSE if the Channel does not exist
    if (!this.#channels.has(id)) return false;

    // Change the display name and save the changes of this.#channels, return TRUE
    this.#channels.get(id)!.setDisplayName(name);
    await this.saveChannels(this.#folderPath.concat('/channels.json'));
    return true;
  }

  getChannelParticipants(id: number): Promise<Set<string> | undefined> {
    if (!this.#channels.has(id)) return Promise.resolve(undefined);
    return Promise.resolve(this.#channels.get(id)!.userIDs);
  }

  getChannelMessages(id: number, k?: number | undefined): Promise<Message[] | undefined> {
    // If Channel does not exist or K is negative, return UNDEFINED
    if (!this.#channels.has(id)) return Promise.resolve(undefined);
    if (k !== undefined && k <= 0) return Promise.resolve(undefined);

    // Return at most min(k, #messages) messages
    const messageIDs: number[] = this.#channels.get(id)!.messagesIDs;
    let max_iteration: number = messageIDs.length;
    if (k !== undefined && k < max_iteration) max_iteration = k;

    // Iterate over messageIDs, and push the message to result-array
    const result = new Array<Message>();
    for (let iterator: number = 0; iterator < max_iteration; iterator++) {
      // If iterator = 0, select the last message (length - 1 - iterator = length - 1)
      // If iterator = length - 1, select the first message (length - 1 - length + 1 = 0)
      const messageID: number = messageIDs[messageIDs.length - 1 - iterator]!;
      if (this.#messages.has(messageID)) {
        result.push(this.#messages.get(messageID)!);
      } else {
        // Case INCONSISTENCY: Message in Channel did not exist
        console.error('CON-ERROR: Expected Message ' + String(messageID) + ' in Channel ' + String(id));
      }
    }

    return Promise.resolve(result);
  }

  async removeEmptyChannels(): Promise<Set<number>> {
    const result = new Set<number>();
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

  async sendTextMessage(senderID: string, channelID: number, text: string): Promise<number | undefined> {
    // If the User or Channel do not exist, return UNDEFINED
    if (!this.#users.has(senderID)) return undefined;
    if (!this.#channels.has(channelID)) return undefined;

    // Calculate and increment the nextMessageIndex
    const messageID: number = this.#nextMessageIndex;
    if (this.#messages.has(messageID)) {
      // Case INCONSISTENCY: nextMessageIndex did already exist in the Database?
      console.error(
        'CON-ERROR: nextMessageIndex ' +
          String(this.#nextMessageIndex) +
          ' did already exist! Overwriting old Message...',
      );
    }
    this.#nextMessageIndex = this.#nextMessageIndex + 1;

    // Create the TextMessage object, and add it to this.#messages, and to messageIDs in the Channel
    const message: Message = new TextMessage(text, messageID, senderID, channelID, new Date(Date.now()));
    const success_C = this.#channels.get(channelID)!.addMessage(messageID);
    if (!success_C) {
      // Case INCONSISTENCY: messageID was already in Channel MessageIDs
      console.error('CON-ERROR: Unexptected Message ' + String(messageID) + ' in Channel ' + String(channelID));
    }
    this.#messages.set(messageID, message);

    // Save the changes of this.#channels and this.#messages
    await this.saveMessages(this.#folderPath.concat('/messages.json'));
    await this.saveChannels(this.#folderPath.concat('/channels.json'));

    return messageID;
  }

  // TODO: Use Frequency Table in Implementation
  async sendFileMessage(
    senderID: string,
    channelID: number,
    content: Uint8Array,
    arrayLength: number,
    freqtable: [string, number][],
    fileName: string,
    path?: string,
  ): Promise<number | undefined> {
    // If the User or Channel do not exist, return UNDEFINED
    if (!this.#users.has(senderID)) return undefined;
    if (!this.#channels.has(channelID)) return undefined;

    // Calculate and increment the nextMessageIndex
    const messageID: number = this.#nextMessageIndex;
    if (this.#messages.has(messageID)) {
      // Case INCONSISTENCY: nextMessageIndex did already exist in the Database?
      console.error(
        'CON-ERROR: nextMessageIndex ' +
          String(this.#nextMessageIndex) +
          ' did already exist! Overwriting old Message...',
      );
    }
    this.#nextMessageIndex = this.#nextMessageIndex + 1;

    let savePath = this.#folderPath.concat('/attachments/' + String(messageID) + '.json');
    if (path !== undefined) savePath = path;

    // Create the FileMessage object, and add it to this.#messages, and to messageIDs in the Channel
    const message: Message = new FileMessage(savePath, messageID, senderID, channelID, new Date(Date.now()));
    const success_C = this.#channels.get(channelID)!.addMessage(messageID);
    if (!success_C) {
      // Case INCONSISTENCY: messageID was already in Channel MessageIDs
      console.error('CON-ERROR: Unexptected Message ' + String(messageID) + ' in Channel ' + String(channelID));
    }
    this.#messages.set(messageID, message);

    // Save the changes of this.#channels and this.#messages, and write the file to savePath
    await writeFile(
      savePath,
      JSON.stringify({
        file_name: fileName,
        data_length: arrayLength,
        frequency_table: freqtable,
        data: Array.from(content.values()),
      }),
    );
    await this.saveMessages(this.#folderPath.concat('/messages.json'));
    await this.saveChannels(this.#folderPath.concat('/channels.json'));

    return messageID;
  }

  getMessage(id: number): Promise<Message | undefined> {
    if (this.#messages.has(id)) return Promise.resolve(this.#messages.get(id)!);
    return Promise.resolve(undefined);
  }

  messageLookup(date: Date, k: number, channel: number): Promise<Message[]> {
    if (!this.#channels.has(channel)) return Promise.resolve(new Array<Message>());
    if (k <= 0) return Promise.resolve(new Array<Message>());

    const queryValue = date.valueOf();
    const searchArray: number[] = this.#channels.get(channel)!.messagesIDs;

    let MIN: number = 0;
    let MAX: number = searchArray.length - 1;
    let MID: number | undefined = undefined;
    while (MIN <= MAX) {
      MID = Math.round((MIN + MAX) / 2);
      const messageValue: number = this.#messages.get(searchArray[MID]!)!._timestamp.valueOf();
      if (queryValue === messageValue) break;
      else if (queryValue < messageValue) {
        MAX = MID - 1;
      } else {
        MIN = MID + 1;
      }
    }

    if (MID === undefined) return Promise.resolve(new Array<Message>());
    if (MID < Math.round(k / 2)) return Promise.resolve(searchArray.slice(0, k).map((id) => this.#messages.get(id)!));
    if (MID > searchArray.length - 1 - Math.round(k / 2))
      return Promise.resolve(searchArray.slice(-1 * k, searchArray.length).map((id) => this.#messages.get(id)!));
    return Promise.resolve(
      searchArray.slice(MID - Math.ceil(k / 2), MID + Math.floor(k / 2)).map((id) => this.#messages.get(id)!),
    );
  }

  async getFileFromDatabase(messageID: number): Promise<[Uint8Array, number, [string, number][], string] | undefined> {
    if (!this.#messages.has(messageID)) return undefined;
    const message: Message = this.#messages.get(messageID)!;
    if (!(message instanceof FileMessage)) return undefined;
    const filePath: string = message.path;

    let contents = '';
    try {
      contents = await readFile(filePath, 'utf-8');
    } catch {
      console.error('LOAD-ERROR: readFile of getFileFromDatabase failed for Message ' + String(messageID));
      // Het bestand kan niet gelezen worden, return LEGE ARRAY
      return [new Uint8Array(), 0, [], ''];
    }
    let contentsJSON: unknown = {};
    try {
      contentsJSON = JSON.parse(contents);
    } catch {
      console.error('LOAD-ERROR: JSON Parsing of getFileFromDatabase failed for Message ' + String(messageID));
      return [new Uint8Array(), 0, [], ''];
    }

    // Convert the parsed document into the valid Frequency Table and UInt8Array
    const parsed = z
      .object({
        file_name: z.string(),
        data_length: z.number(),
        frequency_table: z.array(z.tuple([z.string(), z.number()])),
        data: z.number().array(),
      })
      .safeParse(contentsJSON);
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

  removeBothJoinRequests(channelID: number, email: string): boolean {
    const a = this.#users.get(email)!.removeJoinRequest(channelID);
    const b = this.#channels.get(channelID)!.removeJoinRequest(email);
    return a && b;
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
  static async createTestDatabase() {
    const DB = new Database();
    DB.setFolderPath('assets/test');

    await DB.addChannel(1, 'main');
    await DB.addChannel(2, 'database');

    await DB.addUser('userA', 'userA', 'hashedPassA', 5000);
    await DB.addUser('userB', 'userB', 'hashedPassB', 0);

    await DB.addUserToChannel('userA', 1);
    await DB.addUserToChannel('userA', 2);
    await DB.addUserToJoinRequests('userB', 1);
    await DB.addUserToChannel('userB', 1);

    await DB.setActiveChannel('userA', 1);
    await DB.setActiveChannel('userB', 1);

    await DB.sendTextMessage('userA', 1, 'Hallo!');
    await DB.sendTextMessage('userB', 1, 'Hoi Hoi');
    await DB.sendTextMessage('userA', 2, 'Zo leeg...');
  }
}
