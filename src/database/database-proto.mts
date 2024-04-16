// @author Borry Thomas, Titeca Robbe
// @date 2024-03-11

import { z } from 'zod';
import type { Snowflake } from '../protocol/common.mjs';
import { RelationUserIDToEmail } from './relation-userIDToEmail.mjs';

export type KeyType = Snowflake | string;
export type ValueType = Snowflake | string | number | Date | boolean;
export type TableField =
  | 'users'
  | 'textMessages'
  | 'fileMessages'
  | 'userInChannels'
  | 'bans'
  | 'joinRequests'
  | 'messagesSentIn'
  | 'messagesSentBy'
  | 'userIDToEmail'
  | 'channels';

export type ReversableTableField =
  | 'reversedUserInChannels'
  | 'reversedBans'
  | 'reversedJoinRequests'
  | 'reversedMessagesSentIn'
  | 'reversedMessagesSentBy'
  | 'reversedUserIDToEmail';

export type UserField =
  | 'userID'
  | 'email'
  | 'username'
  | 'selfDestructAtUtcTimestamp'
  | 'lastSeenUtcTimestamp'
  | 'password'
  | 'notified';
export type TextMessageField = 'messageID' | 'content' | 'timestamp';
export type FileMessageField = 'messageID' | 'path' | 'timestamp';
export type UserInChannelField = 'userID' | 'channelID' | 'moderator';
export type BannedField = 'userID' | 'channelID';
export type JoinRequestField = 'userID' | 'channelID';
export type MessageSentInField = 'channelID' | 'messageID';
export type MessageSentByField = 'messageID' | 'userID';
export type UserIDToEmailField = 'userID' | 'email';
export type ChannelField = 'channelID' | 'displayName';
export type EntryFields =
  | UserField
  | TextMessageField
  | FileMessageField
  | UserInChannelField
  | BannedField
  | JoinRequestField
  | MessageSentInField
  | MessageSentByField
  | ChannelField
  | UserIDToEmailField;

export const userObject = z.object({
  userID: z.coerce.bigint(),
  email: z.string(),
  username: z.string(),
  lastSeenUtcTimestamp: z.string().pipe(z.coerce.date()),
  password: z.string(),
  selfDestructAtUtcTimestamp: z.string().pipe(z.coerce.date()),
  notified: z.boolean(),
});

export const textMessageObject = z.object({
  messageID: z.coerce.bigint(),
  content: z.string(),
  timestamp: z.string().pipe(z.coerce.date()),
});

export const fileMessageObject = z.object({
  messageID: z.coerce.bigint(),
  path: z.string(),
  timestamp: z.string().pipe(z.coerce.date()),
});

export const userInChannelObject = z.object({
  userID: z.coerce.bigint(),
  channelID: z.coerce.bigint(),
  moderator: z.boolean(),
});

export const bannedObject = z.object({
  userID: z.coerce.bigint(),
  channelID: z.coerce.bigint(),
});

export const joinRequestObject = z.object({
  userID: z.coerce.bigint(),
  channelID: z.coerce.bigint(),
});

export const messageSentInObject = z.object({
  channelID: z.coerce.bigint(),
  messageID: z.coerce.bigint(),
});

export const messageSentByObject = z.object({
  messageID: z.coerce.bigint(),
  userID: z.coerce.bigint(),
});

export const channelObject = z.object({
  channelID: z.coerce.bigint(),
  displayName: z.string(),
});

export const userIDToEmailObject = z.object({
  userID: z.coerce.bigint(),
  email: z.string(),
});

export const databaseObject = z.object({
  users: userObject.array(),
  textMessages: textMessageObject.array(),
  fileMessages: fileMessageObject.array(),
  userInChannels: userInChannelObject.array(),
  bans: bannedObject.array(),
  joinRequests: joinRequestObject.array(),
  messagesSentIn: messageSentInObject.array(),
  messagesSentBy: messageSentByObject.array(),
  channels: channelObject.array(),
  userIDToEmail: userIDToEmailObject.array(),
});
