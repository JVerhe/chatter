//author: Tom Schraepen, Robbe Titeca, Laurens Lempens, Borry Thomas

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { z } from 'zod';
import { CronJob } from 'cron';
import nodemailer from 'nodemailer';
import { flakeFromDate, generateSnowflake, Snowflake } from '../protocol/common.mjs';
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
import { ChannelType } from '../database/database-proto.mjs';
import { RelationUserIDToEmail } from '../database/relation-userIDToEmail.mjs';
import { join } from 'node:path';
import { USER_WARNING } from './constants.mjs';
import assert from 'node:assert';

export class ServerState {
  #cronjob: CronJob;
  #mailTransporter: nodemailer.Transporter;
  #folderPath: string;
  #database: Database;

  constructor(folderpath: string) {
    this.#folderPath = folderpath;
    this.#database = new Database(join(folderpath, 'database.cbor'));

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

  /*
   * Testing only
   */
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

  /*
   * This function is used in the function that verifies users
   */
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

  async getUsersCount(commitAndLoad = true): Promise<number | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityUser.getUserCount(this.#database);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getMessagesCount(commitAndLoad = true): Promise<number | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return (
        EntityTextMessage.getTextMessageCount(this.#database) + EntityFileMessage.getFileMessageCount(this.#database)
      );
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getTextMessagesCount(commitAndLoad = true): Promise<number | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityTextMessage.getTextMessageCount(this.#database);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getFileMessagesCount(commitAndLoad = true): Promise<number | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityFileMessage.getFileMessageCount(this.#database);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelsCount(commitAndLoad = true): Promise<number | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityChannel.getChannelCount(this.#database);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelUserCount(channelID: Snowflake, commitAndLoad = true): Promise<number | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityChannel.existsChannel(this.#database, channelID)) return undefined;
      if (!RelationUserInChannel.existsChannel(this.#database, channelID)) return 0;
      return RelationUserInChannel.getUsersOfChannel(this.#database, channelID).size;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelMessageCount(channelID: Snowflake, commitAndLoad = true): Promise<number | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityChannel.existsChannel(this.#database, channelID)) return undefined;
      if (!RelationMessageSentIn.existsChannel(this.#database, channelID)) return 0;
      return RelationMessageSentIn.getMessagesIn(this.#database, channelID).size;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async tick(): Promise<void> {
    await this.verifyUsers();
  }

  async getUserByEmail(email: string, commitAndLoad = true): Promise<Snowflake | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!RelationUserIDToEmail.existEmail(this.#database, email)) return undefined;
      return RelationUserIDToEmail.getUserID(this.#database, email);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async addUser(
    username: string,
    email: string,
    publicKey: Uint8Array,
    salt: Uint8Array,
    expirationTime: number,
    commitAndLoad = true,
  ): Promise<Snowflake | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (RelationUserIDToEmail.existEmail(this.#database, email)) {
        return undefined;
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
        publicKey,
        salt,
        selfDestructAtUtcTimestamp,
        false,
      );
      RelationUserIDToEmail.addUserIDToEmail(this.#database, userID, email);

      if (commitAndLoad) {
        await this.#database.commit();
      }
      return userID;
    } catch (error) {
      await this.#database.rollback();
      console.error(error);
      return undefined;
    }
  }

  async removeMessagesOfUserInChannel(
    userID: Snowflake,
    channel_id: Snowflake,
    commitAndLoad = true,
  ): Promise<boolean> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    try {
      if (!EntityUser.existsUser(this.#database, userID)) return false;
      if (!EntityChannel.existsChannel(this.#database, channel_id)) return false;
      const messages = RelationMessageSentIn.getMessagesIn(this.#database, channel_id);
      for (const message of messages) {
        await this.removeMessage(message, false);
      }
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      await this.#database.rollback();
      console.error(error);
      return false;
    }
  }

  async removeUser(userID: Snowflake, purge: boolean = false, commitAndLoad = true): Promise<boolean> {
    try {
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
        EntityUser.getPublicKey(this.#database, userID),
        EntityUser.getSalt(this.#database, userID),
        EntityUser.getSelfDestructAtUtcTimestamp(this.#database, userID),
        EntityUser.isNotified(this.#database, userID),
      );

      RelationUserIDToEmail.deleteUserIDToEmail(this.#database, userID, email);

      if (commitAndLoad === true) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      await this.#database.rollback();
      console.error(error);
      return false;
    }
  }

  async userExists(userID: Snowflake, commitAndLoad = true): Promise<boolean | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityUser.existsUser(this.#database, userID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getUsername(userID: Snowflake, commitAndLoad = true): Promise<string | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityUser.getUsername(this.#database, userID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getPermissions(userID: Snowflake, commitAndLoad = true): Promise<Set<Snowflake> | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, userID)) {
        return undefined;
      }
      return RelationUserInChannel.getChannelsOfUser(this.#database, userID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }
  async getPublicKey(userID: Snowflake, commitAndLoad = true): Promise<Uint8Array | undefined> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) {
      return undefined;
    }
    return EntityUser.getPublicKey(this.#database, userID);
  }

  async getSalt(userID: Snowflake, commitAndLoad = true): Promise<Uint8Array | undefined> {
    if (commitAndLoad) {
      await this.#database.load();
    }
    if (!EntityUser.existsUser(this.#database, userID)) {
      return undefined;
    }
    return EntityUser.getSalt(this.#database, userID);
  }

  async hasPermission(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean | undefined> {
    try {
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
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getLastSeenDate(userID: Snowflake, commitAndLoad = true): Promise<Date | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityUser.getLastSeenUtcTimestamp(this.#database, userID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async updateLastSeenDate(userID: Snowflake, date?: Date, commitAndLoad = true): Promise<boolean> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      // If the date is set, use the given date, else Date.now()
      let new_date = new Date(Date.now());
      if (date !== undefined) new_date = date;

      if (!EntityUser.existsUser(this.#database, userID)) return false;

      EntityUser.setLastSeenUtcTimestamp(this.#database, userID, new_date);

      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async getTerminationDate(userID: Snowflake, commitAndLoad = true): Promise<Date | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityUser.getSelfDestructAtUtcTimestamp(this.#database, userID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async setTerminationDate(userID: Snowflake, extra_days: number, commitAndLoad = true): Promise<boolean> {
    try {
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
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async setNotification(userID: Snowflake, notificationStatus: boolean, commitAndLoad = true): Promise<boolean> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      // If the User does not exist, return FALSE
      if (!EntityUser.existsUser(this.#database, userID)) return false;

      // Change the Notification status, return TRUE
      EntityUser.setNotified(this.#database, userID, notificationStatus);
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async isNotified(userID: Snowflake, commitAndLoad = true): Promise<boolean | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityUser.isNotified(this.#database, userID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async verifyUsers(commitAndLoad = true): Promise<Set<string> | undefined> {
    try {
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
          if (!(await this.removeUser(userID, false, false))) return undefined;
          else deletedEmails.add(email);
        } else if (
          EntityUser.getSelfDestructAtUtcTimestamp(this.#database, userID).valueOf() - userWarning < Date.now() &&
          EntityUser.isNotified(this.#database, userID) === false
        ) {
          await this.sendMail(email);
          await this.setNotification(userID, true, false);
        }
      }
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return deletedEmails;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return undefined;
    }
  }

  async addChannel(
    channelName: string,
    channelType: ChannelType,
    commitAndLoad = true,
  ): Promise<Snowflake | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      const channelID = generateSnowflake();

      if (EntityChannel.existsChannel(this.#database, channelID)) return undefined;
      EntityChannel.addChannel(this.#database, channelID, channelName, channelType);
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return channelID;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return undefined;
    }
  }

  async removeChannel(channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    try {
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
      EntityChannel.deleteChannel(
        this.#database,
        channelID,
        EntityChannel.getChannelName(this.#database, channelID),
        EntityChannel.getChannelType(this.#database, channelID),
      );
      if (commitAndLoad) {
        await this.#database.commit();
      }

      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async channelExists(id: Snowflake, commitAndLoad = true): Promise<boolean | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityChannel.existsChannel(this.#database, id);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelDisplay(id: Snowflake, commitAndLoad = true): Promise<string | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityChannel.getChannelName(this.#database, id);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelsOf(userID: Snowflake, commitAndLoad = true): Promise<Set<Snowflake> | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, userID)) return undefined;
      return RelationUserInChannel.getChannelsOfUser(this.#database, userID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelModerators(id: Snowflake, commitAndLoad = true): Promise<Set<Snowflake> | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityChannel.existsChannel(this.#database, id)) return undefined;
      const result = new Set<Snowflake>();
      for (const userID of RelationUserInChannel.getUsersOfChannel(this.#database, id)) {
        if (RelationUserInChannel.isModerator(this.#database, userID, id)) result.add(userID);
      }
      return result;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelBannedUsers(id: Snowflake, commitAndLoad = true): Promise<Set<Snowflake> | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!(await this.channelExists(id))) return undefined;
      return Promise.resolve(RelationBanned.getBansOfChannel(this.#database, id));
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelType(id: Snowflake, commitAndLoad = true): Promise<ChannelType | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!(await this.channelExists(id))) return undefined;
      return Promise.resolve(EntityChannel.getChannelType(this.#database, id));
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async addModeratorToChannel(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, userID)) return false;
      if (!EntityChannel.existsChannel(this.#database, channelID)) return false;
      RelationUserInChannel.setModerator(this.#database, userID, channelID, true);
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async addBannedUserToChannel(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, userID)) return false;
      if (!EntityChannel.existsChannel(this.#database, channelID)) return false;
      RelationBanned.addBan(this.#database, userID, channelID);
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async getJoinRequestsOfUser(userID: Snowflake, commitAndLoad = true): Promise<Set<Snowflake> | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, userID)) return undefined;
      return Promise.resolve(RelationJoinRequest.getJoinRequestsOfUser(this.#database, userID));
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async addUserToJoinRequests(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, userID)) return false;
      if (!EntityChannel.existsChannel(this.#database, channelID)) return false;
      if (RelationUserInChannel.existsUserInChannel(this.#database, userID, channelID)) return false;
      RelationJoinRequest.addJoinRequest(this.#database, userID, channelID);
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async addUserToChannel(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    try {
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
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async removeUserFromChannel(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean> {
    try {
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
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async removeModeratorFromChannel(userID: Snowflake, channel_id: Snowflake, commitAndLoad = true): Promise<boolean> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, userID)) return false;
      if (!EntityChannel.existsChannel(this.#database, channel_id)) return false;
      if (!RelationUserInChannel.existsUserInChannel(this.#database, userID, channel_id)) return false;
      if (!RelationUserInChannel.isModerator(this.#database, userID, channel_id)) return false;

      RelationUserInChannel.setModerator(this.#database, userID, channel_id, true);
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async removeBannedUserFromChannel(userID: Snowflake, channel_id: Snowflake, commitAndLoad = true): Promise<boolean> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, userID)) return false;
      if (!EntityChannel.existsChannel(this.#database, channel_id)) return false;
      if (!RelationBanned.existsBan(this.#database, userID, channel_id)) return false;

      RelationBanned.deleteBan(this.#database, userID, channel_id);
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async changeChannelDisplay(id: Snowflake, name: string, commitAndLoad = true): Promise<boolean> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      // Return FALSE if the Channel does not exist
      if (!EntityChannel.existsChannel(this.#database, id)) return false;

      // Change the display name and save the changes, return TRUE
      EntityChannel.setChannelName(this.#database, id, name);
      if (commitAndLoad) {
        await this.#database.commit();
      }

      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async getChannelParticipants(id: Snowflake, commitAndLoad = true): Promise<Set<Snowflake> | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!this.channelExists) return undefined;
      return RelationUserInChannel.getUsersOfChannel(this.#database, id);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelMessages(
    id: Snowflake,
    k?: number | undefined,
    commitAndLoad = true,
  ): Promise<Snowflake[] | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      // If Channel does not exist or K is negative
      if (!(await this.channelExists(id))) return undefined;
      if (k !== undefined && k <= 0) return undefined;

      // Return at most min(k, #messages) messages
      const messageIDs = Array.from(RelationMessageSentIn.getMessagesIn(this.#database, id));
      const messageDates = Array<number>(messageIDs.length);
      for (let i = 0; i < messageDates.length; i++) {
        if (EntityTextMessage.existsTextMessage(this.#database, messageIDs[i]!)) {
          messageDates[i] = EntityTextMessage.getTimestamp(this.#database, messageIDs[i]!).valueOf();
        } else if (EntityFileMessage.existsFileMessage(this.#database, messageIDs[i]!)) {
          messageDates[i] = EntityFileMessage.getTimestamp(this.#database, messageIDs[i]!).valueOf();
        } else {
          return undefined;
        }
      }
      this.quickSortInPlaceOnDate(messageIDs, messageDates); // [0] is most recent message
      let max_iteration: number = messageIDs.length;
      if (k !== undefined && k < max_iteration) max_iteration = k;

      // Iterate over messageIDs, and push the message to result-array
      const result = messageIDs.slice(0, max_iteration);

      return result;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  /**
   * This function returns the file messages of a channel and its corresponding file name
   */
  async getChannelFileMessages(id: Snowflake, commitAndLoad = true): Promise<[Snowflake, string][] | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      // If Channel does not exist or K is negative
      if (!(await this.channelExists(id))) return undefined;

      // Give only the file messages
      const messageIDs = RelationMessageSentIn.getMessagesIn(this.#database, id);
      const filemessageIDsSet = new Set<Snowflake>();
      for (const messageID of messageIDs) {
        if (EntityFileMessage.existsFileMessage(this.#database, messageID)) filemessageIDsSet.add(messageID);
      }
      const filemessageIDs = Array.from(filemessageIDsSet);

      const messageDates = Array<number>(filemessageIDs.length);
      for (let i = 0; i < messageDates.length; i++) {
        if (EntityFileMessage.existsFileMessage(this.#database, filemessageIDs[i]!)) {
          messageDates[i] = EntityFileMessage.getTimestamp(this.#database, filemessageIDs[i]!).valueOf();
        } else {
          return undefined;
        }
      }
      this.quickSortInPlaceOnDate(filemessageIDs, messageDates); // [0] is most recent message

      // const fileNames = new Array<string>(filemessageIDs.length);
      const fileNameIDArray = new Array<[Snowflake, string]>(filemessageIDs.length);

      // Get names for every filemessage
      for (let i = 0; i < filemessageIDs.length; i++) {
        const fileName: string = EntityFileMessage.getFileName(this.#database, filemessageIDs[i]!);
        fileNameIDArray[i] = [filemessageIDs[i]!, fileName];
      }

      // return [filemessageIDs, fileNames];
      return fileNameIDArray;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelTextMessages(id: Snowflake, commitAndLoad = true): Promise<Snowflake[] | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      // If Channel does not exist or K is negative
      if (!(await this.channelExists(id))) return undefined;

      // Give only the file messages
      const messageIDs = RelationMessageSentIn.getMessagesIn(this.#database, id);
      const textmessageIDsSet = new Set<Snowflake>();
      for (const messageID of messageIDs) {
        if (EntityTextMessage.existsTextMessage(this.#database, messageID)) textmessageIDsSet.add(messageID);
      }
      const textmessageIDs = Array.from(textmessageIDsSet);

      const messageDates = Array<number>(textmessageIDs.length);
      for (let i = 0; i < messageDates.length; i++) {
        if (EntityTextMessage.existsTextMessage(this.#database, textmessageIDs[i]!)) {
          messageDates[i] = EntityTextMessage.getTimestamp(this.#database, textmessageIDs[i]!).valueOf();
        } else {
          return undefined;
        }
      }
      this.quickSortInPlaceOnDate(textmessageIDs, messageDates); // [0] is most recent message

      return textmessageIDs;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  /*
   * Help function to sort a message array on dates efficiently
   */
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

  /**
   * Help function for quick sort in place
   */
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

  /**
   * Help function for quick sort in place
   */
  private swap(messageArray: Snowflake[], dateArray: number[], i: number, j: number) {
    const temp = messageArray[i];
    messageArray[i] = messageArray[j]!;
    messageArray[j] = temp!;
    const temp2 = dateArray[i];
    dateArray[i] = dateArray[j]!;
    dateArray[j] = temp2!;
  }

  async getSender(messageID: Snowflake, commitAndLoad = true): Promise<Snowflake | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (
        !EntityTextMessage.existsTextMessage(this.#database, messageID) &&
        !EntityFileMessage.existsFileMessage(this.#database, messageID)
      )
        return undefined;
      return RelationMessageSentBy.getSender(this.#database, messageID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getContent(messageID: Snowflake, commitAndLoad = true): Promise<string | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (
        !EntityTextMessage.existsTextMessage(this.#database, messageID) &&
        !EntityFileMessage.existsFileMessage(this.#database, messageID)
      )
        return undefined;
      return EntityTextMessage.getContent(this.#database, messageID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async isTextMessage(messageID: Snowflake, commitAndLoad = true): Promise<boolean | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityTextMessage.existsTextMessage(this.#database, messageID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async isFileMessage(messageID: Snowflake, commitAndLoad = true): Promise<boolean | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityFileMessage.existsFileMessage(this.#database, messageID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async messageExists(messageID: Snowflake, commitAndLoad = true): Promise<boolean | undefined> {
    try {
      if (commitAndLoad === true) {
        await this.#database.load();
      }
      return (
        EntityTextMessage.existsTextMessage(this.#database, messageID) ||
        EntityFileMessage.existsFileMessage(this.#database, messageID)
      );
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelOfMessage(messageID: Snowflake, commitAndLoad = true): Promise<Snowflake | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (
        !EntityTextMessage.existsTextMessage(this.#database, messageID) &&
        !EntityFileMessage.existsFileMessage(this.#database, messageID)
      )
        return undefined;
      return RelationMessageSentIn.getChannelOf(this.#database, messageID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getFilepath(messageID: Snowflake, commitAndLoad = true): Promise<string | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityFileMessage.existsFileMessage(this.#database, messageID)) return undefined;
      return EntityFileMessage.getFilepath(this.#database, messageID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getTimestamp(messageID: Snowflake, commitAndLoad = true): Promise<Date | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (EntityTextMessage.existsTextMessage(this.#database, messageID)) {
        return EntityTextMessage.getTimestamp(this.#database, messageID);
      }
      if (EntityFileMessage.existsFileMessage(this.#database, messageID)) {
        return EntityFileMessage.getTimestamp(this.#database, messageID);
      }
      return undefined;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async removeMessage(messageID: Snowflake, commitAndLoad = true): Promise<boolean> {
    try {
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
          EntityFileMessage.getFileName(this.#database, messageID),
          EntityFileMessage.getFilepath(this.#database, messageID),
          EntityFileMessage.getTimestamp(this.#database, messageID),
        );
      }
      if (commitAndLoad === true) {
        await this.#database.commit();
      }

      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async sendTextMessage(
    senderID: Snowflake,
    channelID: Snowflake,
    text: string,
    commitAndLoad = true,
  ): Promise<Snowflake | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, senderID)) return undefined;
      if (!EntityChannel.existsChannel(this.#database, channelID)) return undefined;
      const messageID = generateSnowflake();
      if (!EntityTextMessage.addMessage(this.#database, messageID, text, new Date())) return undefined;
      if (!RelationMessageSentBy.addMessageSentBy(this.#database, messageID, senderID)) return undefined;
      if (!RelationMessageSentIn.addMessageIn(this.#database, channelID, messageID)) return undefined;
      if (commitAndLoad) {
        await this.#database.commit();
      }

      return messageID;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return undefined;
    }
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
  ): Promise<Snowflake | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, senderID)) return undefined;
      if (!EntityChannel.existsChannel(this.#database, channelID)) return undefined;

      const messageID = generateSnowflake();
      const attachment_path = join(this.#folderPath, 'attachments');
      await mkdir(attachment_path, { recursive: true });
      const savePath = join(attachment_path, `${messageID}.json`);
      if (!EntityFileMessage.addMessage(this.#database, messageID, fileName, savePath, new Date())) return undefined;
      if (!RelationMessageSentBy.addMessageSentBy(this.#database, messageID, senderID)) return undefined;
      if (!RelationMessageSentIn.addMessageIn(this.#database, channelID, messageID)) return undefined;
      await writeFile(
        savePath,
        JSON.stringify({
          file_name: fileName,
          data_length: arrayLength,
          frequency_table: freqtable,
          data: Array.from(content.values()),
        }),
      );
      if (commitAndLoad) {
        await this.#database.commit();
      }

      return messageID;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return undefined;
    }
  }

  async messageLookup(
    channel_id: Snowflake,
    amount: number,
    search_type?: 'before' | 'after' | 'around',
    search_id?: Snowflake,
    commitAndLoad = true,
  ): Promise<Snowflake[] | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityChannel.existsChannel(this.#database, channel_id)) return Promise.resolve(new Array<Snowflake>());
      if (amount <= 0) return Promise.resolve(new Array<Snowflake>());

      const channelMessagesNewToOld = await this.getChannelMessages(channel_id, undefined, false); // Database is al opnieuw geload, moest dit nodig zijn
      if (channelMessagesNewToOld === undefined) return undefined;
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
          messageSlice = channelMessagesOldToNew.slice(
            Math.max(0, start),
            Math.min(end, channelMessagesOldToNew.length),
          );
        }
      }
      return messageSlice;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getFileFromDatabase(
    messageID: Snowflake,
    commitAndLoad = true,
  ): Promise<[Uint8Array, number, [string, number][], string] | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityFileMessage.existsFileMessage(this.#database, messageID)) return undefined;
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
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async isModerator(userID: Snowflake, channel_id: Snowflake, commitAndLoad = true): Promise<boolean | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, userID)) return undefined;
      if (!EntityChannel.existsChannel(this.#database, channel_id)) return undefined;
      if (!RelationUserInChannel.existsUserInChannel(this.#database, userID, channel_id)) return undefined;
      return RelationUserInChannel.isModerator(this.#database, userID, channel_id);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async getChannelJoinRequests(channelID: Snowflake, commitAndLoad = true): Promise<Set<Snowflake> | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityChannel.existsChannel(this.#database, channelID)) return undefined;
      if (!RelationJoinRequest.existsChannel(this.#database, channelID)) return new Set<Snowflake>();
      return RelationJoinRequest.getJoinRequestsOfChannel(this.#database, channelID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async hasJoinRequest(userID: Snowflake, channelID: Snowflake, commitAndLoad = true): Promise<boolean | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityChannel.existsChannel(this.#database, channelID)) return false;
      if (!EntityUser.existsUser(this.#database, userID)) return false;
      return RelationJoinRequest.existsJoinRequest(this.#database, userID, channelID);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async removeBothJoinRequests(channelID: Snowflake, userID: Snowflake, commitAndLoad = true): Promise<boolean> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityChannel.existsChannel(this.#database, channelID)) return false;
      if (!EntityUser.existsUser(this.#database, userID)) return false;
      if (!RelationJoinRequest.existsJoinRequest(this.#database, userID, channelID)) return false;
      RelationJoinRequest.deleteJoinRequest(this.#database, userID, channelID);
      if (commitAndLoad) {
        await this.#database.commit();
      }
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return false;
    }
  }

  async getAllChannels(commitAndLoad = true): Promise<Set<Snowflake> | undefined> {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      return EntityChannel.getAllChannels(this.#database);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  }

  async resetDatabase() {
    await this.#database.reset();
  }

  /**
   * Creates the test-files for the Database.spec-test-cases
   */
  async createTestDatabase(): Promise<[Snowflake[], Snowflake[], Snowflake[]]> {
    await this.resetDatabase();

    const userA = await this.addUser('userA', 'userA', new Uint8Array(1), new Uint8Array(1), 5000);
    const userB = await this.addUser('userB', 'userB', new Uint8Array(1), new Uint8Array(1), 0);
    assert(userA);
    assert(userB);
    const userArray = [userA, userB];

    const channel1 = (await this.addChannel('main', ChannelType.public)) as Snowflake;
    const channel2 = (await this.addChannel('database', ChannelType.public)) as Snowflake;
    const channelArray = [channel1, channel2];

    await this.addUserToChannel(userA, channel1);
    await this.addUserToChannel(userA, channel2);

    await this.addUserToJoinRequests(userB, channel1);
    await this.addUserToChannel(userB, channel1);

    //await DB.addBannedUserToChannel('userB', 1);

    const messageID1 = (await this.sendTextMessage(userA, channel1, 'Hallo!')) as Snowflake;
    const messageID2 = (await this.sendTextMessage(userB, channel1, 'Hoi Hoi')) as Snowflake;
    const messageID3 = (await this.sendTextMessage(userA, channel2, 'Zo leeg...')) as Snowflake;
    const messageArray = [messageID1, messageID2, messageID3];

    return [userArray, channelArray, messageArray];

    /*const file_name = 'funny_text.txt';
    const length = 7;
    const int8_array = new Uint8Array([1, 2, 2, 1, 3, 1, 2]);
    const freq_table = new Array<[string, number]>(['a', 1], ['b', 2], ['c', 3]);

    await DB.sendFileMessage('userB', 1, int8_array, length, freq_table, file_name, 'assets/test/savedump/5.json');
  */
  }

  async createTestDatabase2(): Promise<[Snowflake[], Snowflake[], Snowflake[]]> {
    await this.resetDatabase();

    const userA = await this.addUser('userA', 'userA', new Uint8Array(1), new Uint8Array(1), 5000);
    const userB = await this.addUser('userB', 'userB', new Uint8Array(1), new Uint8Array(1), 0);
    assert(userA);
    assert(userB);
    const userArray = [userA, userB];

    const channel1 = (await this.addChannel('main', ChannelType.requestOnly)) as Snowflake;
    const channelArray = [channel1];

    await this.addUserToChannel(userA, channel1);
    await this.addUserToChannel(userB, channel1);

    const messageID1 = (await this.sendTextMessage(userA, channel1, 'Message1')) as Snowflake;
    const messageID2 = (await this.sendTextMessage(userB, channel1, 'Message2')) as Snowflake;
    const messageID3 = (await this.sendTextMessage(userB, channel1, 'Message3')) as Snowflake;

    const file_name4 = 'funny_text4.txt';
    const file_name5 = 'funny_text5.txt';
    const file_name6 = 'funny_text6.txt';
    const length = 7;
    const int8_array = new Uint8Array([1, 2, 2, 1, 3, 1, 2]);
    const freq_table = new Array<[string, number]>(['a', 1], ['b', 2], ['c', 3]);

    const messageID4 = (await this.sendFileMessage(
      userB,
      channel1,
      int8_array,
      length,
      freq_table,
      file_name4,
      'assets/test/savedump/4.json',
    )) as Snowflake;
    const messageID5 = (await this.sendFileMessage(
      userB,
      channel1,
      int8_array,
      length,
      freq_table,
      file_name5,
      'assets/test/savedump/5.json',
    )) as Snowflake;
    const messageID6 = (await this.sendFileMessage(
      userB,
      channel1,
      int8_array,
      length,
      freq_table,
      file_name6,
      'assets/test/savedump/6.json',
    )) as Snowflake;
    const messageArray = [messageID1, messageID2, messageID3, messageID4, messageID5, messageID6];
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
      userArray[i] = await this.addUser('userA', 'userA', new Uint8Array(1), new Uint8Array(1), 0);
    }
  }

  async createBenchDatabaseGetChannel(n: number) {
    await this.resetDatabase();

    const channelArray = new Array(n);

    for (let i = 0; i < n; i++) {
      let channelname = 'User';
      channelname += i;
      channelArray[i] = await this.addChannel(channelname, ChannelType.public);
    }
  }

  async createBenchDatabaseMessageLookup(n: number): Promise<[bigint, bigint, bigint]> {
    await this.resetDatabase();

    const senderId = await this.addUser('JensDeTank', 'jensdegrave@gmail.com', new Uint8Array(1), new Uint8Array(1), 0);
    const channelID = await this.addChannel('FanClubVanJens', ChannelType.public);
    let queryValue = 0n;

    for (let i = 1; i <= n; i += 1) {
      if (i === Math.floor(n / 2)) {
        const time = new Date();
        queryValue = flakeFromDate(time.getTime());
      }
      await this.sendTextMessage(senderId!, channelID!, 'Ik hou ' + i + '% van Jens');
      //await ss.sendFileMessage(senderId, channelID, new Uint8Array(), 1, new Array<[string, number]>(), 'file' + i); // FileMessages write additionally to save file so we ingore it for now
    }
    return [senderId!, channelID!, queryValue];
  }

  async sendManyRandomMessagesAtOnce(senderID: Snowflake, channelID: Snowflake, n: number, commitAndLoad = true) {
    try {
      if (commitAndLoad) {
        await this.#database.load();
      }
      if (!EntityUser.existsUser(this.#database, senderID)) return undefined;
      if (!EntityChannel.existsChannel(this.#database, channelID)) return undefined;
      for (let i = 0; i < n; i++) {
        const messageID = generateSnowflake();
        if (!EntityTextMessage.addMessage(this.#database, messageID, i.toString(), new Date())) return undefined;
        if (!RelationMessageSentBy.addMessageSentBy(this.#database, messageID, senderID)) return undefined;
        if (!RelationMessageSentIn.addMessageIn(this.#database, channelID, messageID)) return undefined;
      }
      if (commitAndLoad) {
        await this.#database.commit();
      }
      console.log(RelationMessageSentIn.getMessagesIn(this.#database, channelID).size);
    } catch (error) {
      console.error(error);
      await this.#database.rollback();
      return undefined;
    }
  }
}
