//author: Tom Schraepen, Robbe Titeca, Laurens Lempens, Borry Thomas

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { z } from 'zod';
import type { ServerStateInterface } from './serverState-interface.mjs';
import { CronJob } from 'cron';
import nodemailer from 'nodemailer';
import { generateSnowflake, Snowflake } from '../protocol/common.mjs';
import { EntityUser } from '../database/entity-user.mjs';
import { RelationUserInChannel } from '../database/relation-user-in-channel.mjs';
import { RelationJoinRequest } from '../database/relation-join-request.mjs';
import { RelationMessageSentBy } from '../database/relation-message-sent-by.mjs';
import { EntityChannel } from '../database/entity-channel.mjs';
import { RelationBanned } from '../database/relation-banned.mjs';
import { EntityFileMessage } from '../database/entity-filemessage.mjs';
import { EntityTextMessage } from '../database/entity-textmessage.mjs';
import { RelationMessageSentIn } from '../database/relation-message-sent-in.mjs';
import { Database } from '../database/database.mjs';
import { RelationUserIDToEmail } from '../database/relation-userIDToEmail.mjs';
import { join } from 'node:path';
import { USER_WARNING } from './constants.mjs';

export class ServerState implements ServerStateInterface {
  #cronjob: CronJob;
  #mailTransporter: nodemailer.Transporter;
  #folderPath: string;
  #database: Database;

  constructor(folderpath: string) {
    this.#folderPath = folderpath;
    this.#database = new Database(join(folderpath, 'database.json'));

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

  /**
   * Changes the Folder-path for Internal SaveDB()-calls (DEBUG and TEST-only)
   * @param path The new Folder-path
   */
  setFolderPath(path: string): void {
    const split = path.split('/');
    this.#folderPath = split.slice(0, -1).join('/');
    this.#database = new Database(path);
  }

  /**
   * Returns the Folder-path for Internal SaveDB()-calls (DEBUG and TEST-only)
   */
  get folderPath(): string {
    return this.#folderPath;
  }

  async getUsersCount(commitAndLoad = true): Promise<number> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityUser.getUserCount(this.#database);
  }

  async getMessagesCount(commitAndLoad = true): Promise<number> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return (
      EntityTextMessage.getTextMessageCount(this.#database) + EntityFileMessage.getFileMessageCount(this.#database)
    );
  }

  async getTextMessagesCount(commitAndLoad = true): Promise<number> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityTextMessage.getTextMessageCount(this.#database);
  }

  async getFileMessagesCount(commitAndLoad = true): Promise<number> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityFileMessage.getFileMessageCount(this.#database);
  }

  async getChannelsCount(commitAndLoad = true): Promise<number> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityChannel.getChannelCount(this.#database);
  }

  async getChannelUserCount(channelID: Snowflake, commitAndLoad = true): Promise<number> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityChannel.existsChannel(this.#database, channelID)) throw Error("Channel doesn't exist");
    if (!RelationUserInChannel.existsChannel(this.#database, channelID))
      throw Error("Channel doesn't exist in relation");
    return RelationUserInChannel.getUsersOfChannel(this.#database, channelID).size;
  }

  async getChannelMessageCount(channelID: bigint, commitAndLoad = true): Promise<number> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityChannel.existsChannel(this.#database, channelID)) throw Error("Channel doesn't exist");
    if (!RelationMessageSentIn.existsChannel(this.#database, channelID))
      throw Error("Channel doesn't exist in relation");
    return RelationMessageSentIn.getMessagesIn(this.#database, channelID).size;
  }

  async tick(): Promise<void> {
    await this.verifyUsers();
  }

  async getUserByEmail(email: string, commitAndLoad = true): Promise<Snowflake> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!RelationUserIDToEmail.existEmail(this.#database, email)) return 0n;
    return RelationUserIDToEmail.getUserID(this.#database, email);
  }

  async addUser(
    username: string,
    email: string,
    hashedPass: string,
    expirationTime: number,
    commitAndLoad = true,
  ): Promise<Snowflake> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (RelationUserIDToEmail.existEmail(this.#database, email)) {
      throw Error('Email already exists');
    }
    const lastSeenUtcTimestamp = new Date(Date.now());
    const selfDestructAtUtcTimestamp = new Date(Date.now() + expirationTime * 24 * 60 * 60 * 1000);

    const userID = generateSnowflake();
    EntityUser.addUser(
      this.#database,
      userID,
      email,
      username,
      lastSeenUtcTimestamp,
      hashedPass,
      selfDestructAtUtcTimestamp,
      false,
    );
    RelationUserIDToEmail.addUserIDToEmail(this.#database, userID, email);

    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      //return false;
    }
    return userID;
  }

  async removeMessagesOfUserInChannel(
    userID: Snowflake,
    channel_id: Snowflake,
    commitAndLoad = true,
  ): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) return false;
    if (!EntityChannel.existsChannel(this.#database, channel_id)) return false;
    const messages = RelationMessageSentIn.getMessagesIn(this.#database, channel_id);
    for (const message of messages) {
      await this.removeMessage(message, false);
    }

    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async removeUser(userID: Snowflake, purge: boolean = false, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad === true) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) return false;

    // Remove user out of channels and remove channel when it's empty
    const userChannels = RelationUserInChannel.getChannelsOfUser(this.#database, userID);
    for (const channel_id of userChannels) {
      await this.removeUserFromChannel(userID, channel_id, false);
    }

    // Remove join requests of user
    const joinrequests = RelationJoinRequest.getJoinRequestsOfUser(this.#database, userID);
    for (const channel_id of joinrequests) {
      RelationJoinRequest.deleteJoinRequest(this.#database, userID, channel_id);
    }

    // Remove bans of user
    const bans = RelationJoinRequest.getJoinRequestsOfUser(this.#database, userID);
    for (const channel_id of bans) {
      RelationBanned.deleteBan(this.#database, userID, channel_id);
    }

    // Purge Option: The Messages of the User shall be deleted!
    // Remove all the Messages sent by the User
    const messages = RelationMessageSentBy.getMessagesOf(this.#database, userID);
    if (purge) {
      for (const message of messages) {
        if (RelationMessageSentBy.existsMessageSentBy(this.#database, message, userID))
          await this.removeMessage(message, false);
      }
    } else {
      // Non-Purge Option: Replace sender with 'deleted-user'
      for (const message of messages) {
        if (RelationMessageSentBy.existsMessageSentBy(this.#database, message, userID)) {
          RelationMessageSentBy.anonymizeSender(this.#database, message);
        }
      }
    }

    const email = RelationUserIDToEmail.getEmail(this.#database, userID);

    // Remove entity of the user
    EntityUser.deleteUser(
      this.#database,
      userID,
      email,
      EntityUser.getUsername(this.#database, userID),
      EntityUser.getLastSeenUtcTimestamp(this.#database, userID),
      EntityUser.getPassword(this.#database, userID),
      EntityUser.getSelfDestructAtUtcTimestamp(this.#database, userID),
      EntityUser.isNotified(this.#database, userID),
    );

    RelationUserIDToEmail.deleteUserIDToEmail(this.#database, userID, email);

    try {
      if (commitAndLoad === true) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async userExists(userID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityUser.existsUser(this.#database, userID);
  }

  async getUsername(userID: Snowflake, commitAndLoad = true): Promise<string> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityUser.getUsername(this.#database, userID);
  }

  async getHashedPass(userID: Snowflake, commitAndLoad = true): Promise<string> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityUser.getPassword(this.#database, userID);
  }

  async getPermissions(userID: Snowflake, commitAndLoad = true): Promise<Set<Snowflake>> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) {
      throw Error("User doesn't exist");
    }
    return RelationUserInChannel.getChannelsOfUser(this.#database, userID);
  }

  async hasPermission(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) {
      return false;
    }
    if (!EntityChannel.existsChannel(this.#database, channelID)) {
      return false;
    }
    const channelsOfUser = RelationUserInChannel.getChannelsOfUser(this.#database, userID);
    return channelsOfUser.has(channelID);
  }

  async getLastSeenDate(userID: Snowflake, commitAndLoad = true): Promise<Date> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityUser.getLastSeenUtcTimestamp(this.#database, userID);
  }

  async updateLastSeenDate(userID: Snowflake, date?: Date, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    // If the date is set, use the given date, else Date.now()
    let new_date = new Date(Date.now());
    if (date !== undefined) new_date = date;

    if (EntityUser.existsUser(this.#database, userID)) {
      EntityUser.setLastSeenUtcTimestamp(this.#database, userID, new_date);
    }
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async getTerminationDate(userID: Snowflake, commitAndLoad = true): Promise<Date> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityUser.getSelfDestructAtUtcTimestamp(this.#database, userID);
  }

  async setTerminationDate(userID: Snowflake, extra_days: number, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    // If the User does not exist, or extra_days is negative, return FALSE
    if (!EntityUser.existsUser(this.#database, userID)) return false;
    if (extra_days < 0) return false;

    // Change the timestamp, return TRUE
    EntityUser.setSelfDestructAtUtcTimestamp(
      this.#database,
      userID,
      new Date(Date.now() + extra_days * 24 * 60 * 60 * 1000),
    );
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async setNotification(userID: Snowflake, notificationStatus: boolean, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    // If the User does not exist, return FALSE
    if (!EntityUser.existsUser(this.#database, userID)) return false;

    // Change the Notification status, return TRUE
    EntityUser.setNotified(this.#database, userID, notificationStatus);
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async isNotified(userID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityUser.isNotified(this.#database, userID);
  }

  async verifyUsers(commitAndLoad = true): Promise<Set<string>> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    const userIDs = EntityUser.getAllUserIDs(this.#database);
    const deletedEmails = new Set<string>();
    const userWarning = USER_WARNING;
    for (const userID of userIDs) {
      const email = RelationUserIDToEmail.getEmail(this.#database, userID);
      if (EntityUser.getSelfDestructAtUtcTimestamp(this.#database, userID).valueOf() < Date.now()) {
        // Don't delete the messages of the user (purge = false)
        if (!(await this.removeUser(userID, false, false))) throw Error('User could not be deleted');
        else deletedEmails.add(email);
      } else if (
        EntityUser.getSelfDestructAtUtcTimestamp(this.#database, userID).valueOf() - userWarning < Date.now() &&
        EntityUser.isNotified(this.#database, userID) === false
      ) {
        await this.sendMail(email);
        await this.setNotification(userID, true, false);
      }
    }
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return new Set<string>();
    }
    return deletedEmails;
  }

  async addChannel(channelName: string, commitAndLoad = true): Promise<Snowflake> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    const channelID = generateSnowflake();

    if (EntityChannel.existsChannel(this.#database, channelID)) throw Error('Channel already exists');
    EntityChannel.addChannel(this.#database, channelID, channelName);
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      //return false;
    }
    return channelID;
  }

  async removeChannel(channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }

    // Does the Channel exist? If not, return FALSE
    if (!EntityChannel.existsChannel(this.#database, channelID)) return false;

    // Every Message from the Channel needs to be removed
    const messages = RelationMessageSentIn.getMessagesIn(this.#database, channelID);
    for (const messageID of messages) {
      await this.removeMessage(messageID, false);
    }

    for (const userID of RelationUserInChannel.getUsersOfChannel(this.#database, channelID)) {
      RelationUserInChannel.deleteUserFromChannel(
        this.#database,
        userID,
        channelID,
        RelationUserInChannel.isModerator(this.#database, userID, channelID),
      );
    }

    for (const userID of RelationJoinRequest.getJoinRequestsOfChannel(this.#database, channelID)) {
      RelationJoinRequest.deleteJoinRequest(this.#database, userID, channelID);
    }
    for (const userID of RelationBanned.getBansOfChannel(this.#database, channelID)) {
      RelationBanned.deleteBan(this.#database, userID, channelID);
    }

    // Delete the Channel
    EntityChannel.deleteChannel(this.#database, channelID, EntityChannel.getChannelName(this.#database, channelID));

    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async channelExists(id: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityChannel.existsChannel(this.#database, id);
  }

  async getChannelDisplay(id: Snowflake, commitAndLoad = true): Promise<string> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityChannel.getChannelName(this.#database, id);
  }

  async getChannelsOf(userID: Snowflake, commitAndLoad = true): Promise<Set<Snowflake>> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) throw Error("User doesn't exist");
    return RelationUserInChannel.getChannelsOfUser(this.#database, userID);
  }

  async getChannelModerators(id: Snowflake, commitAndLoad = true): Promise<Set<Snowflake>> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityChannel.existsChannel(this.#database, id)) throw Error("Channel doesn't exist");
    const result = new Set<Snowflake>();
    for (const userID of RelationUserInChannel.getUsersOfChannel(this.#database, id)) {
      if (RelationUserInChannel.isModerator(this.#database, userID, id)) result.add(userID);
    }
    return Promise.resolve(result);
  }

  async getChannelBannedUsers(id: Snowflake, commitAndLoad = true): Promise<Set<Snowflake>> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!(await this.channelExists(id))) throw Error("Channel doesn't exist");
    return Promise.resolve(RelationBanned.getBansOfChannel(this.#database, id));
  }

  async addModeratorToChannel(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) return false;
    if (!EntityChannel.existsChannel(this.#database, channelID)) return false;
    RelationUserInChannel.setModerator(this.#database, userID, channelID, true);
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async addBannedUserToChannel(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) return false;
    if (!EntityChannel.existsChannel(this.#database, channelID)) return false;
    RelationBanned.addBan(this.#database, userID, channelID);
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async getJoinRequests(channelID: Snowflake, commitAndLoad = true): Promise<Set<Snowflake>> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityChannel.existsChannel(this.#database, channelID)) throw Error("Channel doesn't exist");
    return Promise.resolve(RelationJoinRequest.getJoinRequestsOfChannel(this.#database, channelID));
  }

  async getJoinRequestsOfUser(userID: Snowflake, commitAndLoad = true): Promise<Set<Snowflake>> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) throw Error("User doesn't exist");
    return Promise.resolve(RelationJoinRequest.getJoinRequestsOfUser(this.#database, userID));
  }

  async addUserToJoinRequests(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) return false;
    if (!EntityChannel.existsChannel(this.#database, channelID)) return false;
    if (RelationUserInChannel.existsUserInChannel(this.#database, userID, channelID)) return false;
    RelationJoinRequest.addJoinRequest(this.#database, userID, channelID);
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async addUserToChannel(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) return false;
    if (!EntityChannel.existsChannel(this.#database, channelID)) return false;
    // Delete user out of join request if he has sent one
    if (RelationJoinRequest.existsJoinRequest(this.#database, userID, channelID)) {
      RelationJoinRequest.deleteJoinRequest(this.#database, userID, channelID);
    }
    RelationUserInChannel.addUserToChannel(this.#database, userID, channelID, false);
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async removeUserFromChannel(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }

    // Return FALSE if the User or Channel do not exist
    if (!EntityUser.existsUser(this.#database, userID)) return false;
    if (!EntityChannel.existsChannel(this.#database, channelID)) return false;
    if (!RelationUserInChannel.existsUserInChannel(this.#database, userID, channelID)) return false;

    // Delete channel if it's empty when the user leaves
    if (RelationUserInChannel.getUsersOfChannel(this.#database, channelID).size === 1) {
      await this.removeChannel(channelID, false);
    }
    // Remove from relation user in channel
    else {
      RelationUserInChannel.deleteUserFromChannel(
        this.#database,
        userID,
        channelID,
        RelationUserInChannel.isModerator(this.#database, userID, channelID),
      );
    }

    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async removeModeratorFromChannel(userID: Snowflake, channel_id: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) return false;
    if (!EntityChannel.existsChannel(this.#database, channel_id)) return false;
    if (!RelationUserInChannel.existsUserInChannel(this.#database, userID, channel_id)) return false;
    if (!RelationUserInChannel.isModerator(this.#database, userID, channel_id)) return false;

    RelationUserInChannel.setModerator(this.#database, userID, channel_id, true);
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async removeBannedUserFromChannel(userID: Snowflake, channel_id: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) return false;
    if (!EntityChannel.existsChannel(this.#database, channel_id)) return false;
    if (!RelationBanned.existsBan(this.#database, userID, channel_id)) return false;

    RelationBanned.deleteBan(this.#database, userID, channel_id);
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async changeChannelDisplay(id: Snowflake, name: string, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    // Return FALSE if the Channel does not exist
    if (!EntityChannel.existsChannel(this.#database, id)) return false;

    // Change the display name and save the changes, return TRUE
    EntityChannel.setChannelName(this.#database, id, name);
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async getChannelParticipants(id: Snowflake, commitAndLoad = true): Promise<Set<Snowflake>> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!this.channelExists) throw Error("Channel doesn't exist");
    return RelationUserInChannel.getUsersOfChannel(this.#database, id);
  }

  async getChannelMessages(id: Snowflake, k?: number | undefined, commitAndLoad = true): Promise<Snowflake[]> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    // If Channel does not exist or K is negative, throw error
    if (!(await this.channelExists(id))) throw Error("Channel doesn't exist");
    if (k !== undefined && k <= 0) throw Error('Parameter k must be positive');

    // Return at most min(k, #messages) messages
    const messageIDs = Array.from(RelationMessageSentIn.getMessagesIn(this.#database, id));
    const messageDates = Array<number>(messageIDs.length);
    for (let i = 0; i < messageDates.length; i++) {
      if (EntityTextMessage.existsTextMessage(this.#database, messageIDs[i]!)) {
        messageDates[i] = EntityTextMessage.getTimestamp(this.#database, messageIDs[i]!).valueOf();
      } else if (EntityFileMessage.existsFileMessage(this.#database, messageIDs[i]!)) {
        messageDates[i] = EntityFileMessage.getTimestamp(this.#database, messageIDs[i]!).valueOf();
      } else throw Error("Message doesn't exist");
    }
    this.quickSortInPlaceOnDate(messageIDs, messageDates); // [0] is most recent message
    let max_iteration: number = messageIDs.length;
    if (k !== undefined && k < max_iteration) max_iteration = k;

    // Iterate over messageIDs, and push the message to result-array
    const result = messageIDs.slice(0, max_iteration);

    return result;
  }

  // Help function to sort a message array on dates efficiently
  private quickSortInPlaceOnDate(
    messageArray: Snowflake[],
    dateArray: number[],
    start = 0,
    end = messageArray.length - 1,
  ) {
    if (start >= end) {
      return;
    }

    const pivotIndex = this.partition(messageArray, dateArray, start, end);
    this.quickSortInPlaceOnDate(messageArray, dateArray, start, pivotIndex - 1);
    this.quickSortInPlaceOnDate(messageArray, dateArray, pivotIndex + 1, end);
  }

  // Help function for quick sort in place
  private partition(messageArray: Snowflake[], dateArray: number[], start: number, end: number): number {
    const pivot = dateArray[end];
    let pivotIndex = start;

    for (let i = start; i < end; i++) {
      if (dateArray[i]! > pivot!) {
        this.swap(messageArray, dateArray, i, pivotIndex);
        pivotIndex++;
      }
    }

    this.swap(messageArray, dateArray, pivotIndex, end);
    return pivotIndex;
  }

  // Help function for quick sort in place
  private swap(messageArray: Snowflake[], dateArray: number[], i: number, j: number) {
    const temp = messageArray[i];
    messageArray[i] = messageArray[j]!;
    messageArray[j] = temp!;
    const temp2 = dateArray[i];
    dateArray[i] = dateArray[j]!;
    dateArray[j] = temp2!;
  }

  async getSender(messageID: Snowflake, commitAndLoad = true): Promise<Snowflake> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (
      !EntityTextMessage.existsTextMessage(this.#database, messageID) &&
      !EntityFileMessage.existsFileMessage(this.#database, messageID)
    )
      throw Error("Message doesn't exist");
    return RelationMessageSentBy.getSender(this.#database, messageID);
  }

  async getContent(messageID: Snowflake, commitAndLoad = true): Promise<string> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (
      !EntityTextMessage.existsTextMessage(this.#database, messageID) &&
      !EntityFileMessage.existsFileMessage(this.#database, messageID)
    )
      throw Error("Message doesn't exist");
    return EntityTextMessage.getContent(this.#database, messageID);
  }

  async isTextMessage(messageID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityTextMessage.existsTextMessage(this.#database, messageID);
  }

  async isFileMessage(messageID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityFileMessage.existsFileMessage(this.#database, messageID);
  }

  async messageExists(messageID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad === true) {
      await this.#database.load();
    }
    return (
      EntityTextMessage.existsTextMessage(this.#database, messageID) ||
      EntityFileMessage.existsFileMessage(this.#database, messageID)
    );
  }

  async getChannelOfMessage(messageID: Snowflake, commitAndLoad = true): Promise<Snowflake> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (
      !EntityTextMessage.existsTextMessage(this.#database, messageID) &&
      !EntityFileMessage.existsFileMessage(this.#database, messageID)
    )
      throw Error("Message doesn't exist");
    return RelationMessageSentIn.getChannelOf(this.#database, messageID);
  }

  async getFilepath(messageID: Snowflake, commitAndLoad = true): Promise<string> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityFileMessage.existsFileMessage(this.#database, messageID)) throw Error("File message doesn't exist");
    return EntityFileMessage.getFilepath(this.#database, messageID);
  }

  async getTimestamp(messageID: Snowflake, commitAndLoad = true): Promise<Date> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (EntityTextMessage.existsTextMessage(this.#database, messageID)) {
      return EntityTextMessage.getTimestamp(this.#database, messageID);
    }
    if (EntityFileMessage.existsFileMessage(this.#database, messageID)) {
      return EntityFileMessage.getTimestamp(this.#database, messageID);
    }
    throw Error("Message doesn't exist");
  }

  async removeMessage(messageID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad === true) {
      await this.#database.load();
    }

    if (!(await this.messageExists(messageID, false))) return false;

    RelationMessageSentBy.deleteMessageSentBy(
      this.#database,
      messageID,
      RelationMessageSentBy.getSender(this.#database, messageID),
    );
    RelationMessageSentIn.deleteMessageInChannel(
      this.#database,
      RelationMessageSentIn.getChannelOf(this.#database, messageID),
      messageID,
    );
    if (EntityTextMessage.existsTextMessage(this.#database, messageID)) {
      EntityTextMessage.deleteMessage(
        this.#database,
        messageID,
        EntityTextMessage.getContent(this.#database, messageID),
        EntityTextMessage.getTimestamp(this.#database, messageID),
      );
    } else if (EntityFileMessage.existsFileMessage(this.#database, messageID)) {
      EntityFileMessage.deleteMessage(
        this.#database,
        messageID,
        EntityFileMessage.getFilepath(this.#database, messageID),
        EntityFileMessage.getTimestamp(this.#database, messageID),
      );
    }
    try {
      if (commitAndLoad === true) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
    return true;
  }

  async sendTextMessage(
    senderID: Snowflake,
    channelID: Snowflake,
    text: string,
    commitAndLoad = true,
  ): Promise<Snowflake> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, senderID)) throw Error("User doesn't exist");
    if (!EntityChannel.existsChannel(this.#database, channelID)) throw Error("Channel doesn't exist");
    const messageID = generateSnowflake();
    if (!EntityTextMessage.addMessage(this.#database, messageID, text, new Date()))
      throw Error('Message could not be added');
    if (!RelationMessageSentBy.addMessageSentBy(this.#database, messageID, senderID))
      throw Error('Message could not be added');
    if (!RelationMessageSentIn.addMessageIn(this.#database, channelID, messageID))
      throw Error('Message could not be added');
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
    }
    return messageID;
  }

  async sendFileMessage(
    senderID: Snowflake,
    channelID: Snowflake,
    content: Uint8Array,
    arrayLength: number,
    freqtable: [string, number][],
    fileName: string,
    path?: string,
    commitAndLoad = true,
  ): Promise<Snowflake> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    //throw Error('Shared commit needed');
    if (!EntityUser.existsUser(this.#database, senderID)) throw Error("User doesn't exist");
    if (!EntityChannel.existsChannel(this.#database, channelID)) throw Error("Channel doesn't exist");

    const messageID = generateSnowflake();
    const attachment_path = join(this.#folderPath, 'attachments');
    await mkdir(attachment_path, { recursive: true });
    const savePath = join(attachment_path, `${messageID}.json`);
    if (!EntityFileMessage.addMessage(this.#database, messageID, savePath, new Date()))
      throw Error('Message could not be added');
    if (!RelationMessageSentBy.addMessageSentBy(this.#database, messageID, senderID))
      throw Error('Message could not be added');
    if (!RelationMessageSentIn.addMessageIn(this.#database, channelID, messageID))
      throw Error('Message could not be added');

    await writeFile(
      savePath,
      JSON.stringify({
        file_name: fileName,
        data_length: arrayLength,
        frequency_table: freqtable,
        data: Array.from(content.values()),
      }),
    );
    try {
      if (commitAndLoad) {
        await this.#database.commit();
      }
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
    }
    return messageID;
  }

  async messageLookup(
    channel_id: Snowflake,
    amount: number,
    search_type?: 'before' | 'after' | 'around',
    search_id?: Snowflake,
    commitAndLoad = true,
  ): Promise<Snowflake[]> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityChannel.existsChannel(this.#database, channel_id)) return Promise.resolve(new Array<Snowflake>());
    if (amount <= 0) return Promise.resolve(new Array<Snowflake>());

    const channelMessagesNewToOld = await this.getChannelMessages(channel_id);
    const channelMessagesOldToNew = channelMessagesNewToOld.reverse();

    if (amount > channelMessagesOldToNew.length) {
      amount = channelMessagesOldToNew.length;
    }

    if (search_type === undefined || search_id === undefined) {
      return channelMessagesOldToNew.slice(channelMessagesOldToNew.length - amount - 1);
    }

    const queryValue = search_id;

    let MIN: number = 0;
    let MAX: number = channelMessagesOldToNew.length - 1;
    let MID: number | undefined = undefined;
    while (MIN <= MAX) {
      MID = Math.round((MIN + MAX) / 2);
      const messageValue = channelMessagesOldToNew[MID]!;
      if (queryValue === messageValue) break;
      else if (queryValue < messageValue) {
        MAX = MID - 1;
      } else {
        MIN = MID + 1;
      }
    }

    if (MID === undefined) return Promise.resolve(new Array<Snowflake>());
    let messageSlice;
    switch (search_type) {
      case 'before':
        messageSlice = channelMessagesOldToNew.slice(Math.min(0, MID - amount), MID);
        break;
      case 'after':
        messageSlice = channelMessagesOldToNew.slice(MID, Math.max(MID + amount, channelMessagesOldToNew.length));
        break;
      case 'around': {
        let start = MID - Math.ceil(amount / 2);
        let end = MID + Math.floor(amount / 2);
        if (start < 0) {
          end += Math.abs(start);
          start = 0;
        } else if (end > channelMessagesOldToNew.length) {
          start -= end - channelMessagesOldToNew.length;
          end = channelMessagesOldToNew.length;
        }
        messageSlice = channelMessagesOldToNew.slice(Math.max(0, start), Math.min(end, channelMessagesOldToNew.length));
      }
    }
    return messageSlice;
  }

  async getFileFromDatabase(
    messageID: Snowflake,
    commitAndLoad = true,
  ): Promise<[Uint8Array, number, [string, number][], string]> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityFileMessage.existsFileMessage(this.#database, messageID)) throw Error("File message doesn't exist");
    const filePath: string = EntityFileMessage.getFilepath(this.#database, messageID);

    let contents = '';
    try {
      contents = await readFile(filePath, 'utf-8');
    } catch {
      throw Error("LOAD-ERROR: can't read file for message " + String(messageID));
    }
    let contentsJSON: unknown = {};
    try {
      contentsJSON = JSON.parse(contents);
    } catch {
      throw Error("LOAD-ERROR: can't parse file for message " + String(messageID));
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
      throw Error('LOAD-ERROR:  ZOD SafeParsing failed for message ' + String(messageID));
    }

    const file_name = parsed.data.file_name;
    const data_length = parsed.data.data_length;
    const data = new Uint8Array(parsed.data.data);
    const frequency_table = parsed.data.frequency_table;

    return [data, data_length, frequency_table, file_name];
  }

  async isModerator(userID: Snowflake, channel_id: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) throw Error("User doesn't exist");
    if (!EntityChannel.existsChannel(this.#database, channel_id)) throw Error("Channel doesn't exist");
    if (!RelationUserInChannel.existsUserInChannel(this.#database, userID, channel_id))
      throw Error("User doesn't exist in relation");
    return RelationUserInChannel.isModerator(this.#database, userID, channel_id);
  }

  async getChannelJoinRequests(channelID: Snowflake, commitAndLoad = true): Promise<Set<Snowflake> | undefined> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityChannel.existsChannel(this.#database, channelID)) return undefined;
    if (!RelationJoinRequest.existsChannel(this.#database, channelID)) return undefined;
    return RelationJoinRequest.getJoinRequestsOfChannel(this.#database, channelID);
  }

  async hasJoinRequest(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityChannel.existsChannel(this.#database, channelID)) return false;
    if (!EntityUser.existsUser(this.#database, userID)) return false;
    return RelationJoinRequest.existsJoinRequest(this.#database, userID, channelID);
  }

  async removeBothJoinRequests(channelID: Snowflake, userID: Snowflake, commitAndLoad = true): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityChannel.existsChannel(this.#database, channelID)) throw Error("Channel doesn't exist");
    if (!EntityUser.existsUser(this.#database, userID)) throw Error("User doesn't exist");
    if (!RelationJoinRequest.existsJoinRequest(this.#database, userID, channelID))
      throw Error("User doesn't exist in relation");
    RelationJoinRequest.deleteJoinRequest(this.#database, userID, channelID);
    if (commitAndLoad) {
      await this.#database.commit();
      return true;
    } else {
      return false;
    }
  }

  async getAllChannels(commitAndLoad = true): Promise<Set<Snowflake>> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    return EntityChannel.getAllChannels(this.#database);
  }

  async resetDatabase() {
    await this.#database.reset();
  }

  /**
   * Creates the test-files for the Database.spec-test-cases
   */
  async createTestDatabase(): Promise<[Snowflake[], Snowflake[], Snowflake[]]> {
    await this.resetDatabase();

    const userA = await this.addUser('userA', 'userA', 'hashedPassA', 5000);
    const userB = await this.addUser('userB', 'userB', 'hashedPassB', 0);
    const userArray = [userA, userB];

    const channel1 = await this.addChannel('main');
    const channel2 = await this.addChannel('database');
    const channelArray = [channel1, channel2];

    await this.addUserToChannel(userA, channel1);
    await this.addUserToChannel(userA, channel2);

    await this.addUserToJoinRequests(userB, channel1);
    await this.addUserToChannel(userB, channel1);

    //await DB.addBannedUserToChannel('userB', 1);

    const messageID1 = await this.sendTextMessage(userA, channel1, 'Hallo!');
    const messageID2 = await this.sendTextMessage(userB, channel1, 'Hoi Hoi');
    const messageID3 = await this.sendTextMessage(userA, channel2, 'Zo leeg...');
    const messageArray = [messageID1, messageID2, messageID3];

    return [userArray, channelArray, messageArray];

    /*const file_name = 'funny_text.txt';
    const length = 7;
    const int8_array = new Uint8Array([1, 2, 2, 1, 3, 1, 2]);
    const freq_table = new Array<[string, number]>(['a', 1], ['b', 2], ['c', 3]);

    await DB.sendFileMessage('userB', 1, int8_array, length, freq_table, file_name, 'assets/test/savedump/5.json');
  */
  }

  async createBenchDatabaseGetUser(n: number) {
    await this.resetDatabase();

    const userArray = new Array(n);

    for (let i = 0; i < n; i++) {
      let email = 'User@';
      let username = 'User';
      email += i;
      username += i;
      userArray[i] = await this.addUser(username, email, 'hashedPass', i * 10);
    }
  }

  async createBenchDatabaseGetChannel(n: number) {
    await this.resetDatabase();

    const channelArray = new Array(n);

    for (let i = 0; i < n; i++) {
      let channelname = 'User';
      channelname += i;
      channelArray[i] = await this.addChannel(channelname);
    }
  }
}
