// @author Borry Thomas, Titeca Robbe
// @date 2024-03-11

import { z } from 'zod';
import { type Snowflake, uint8array } from '../protocol/common.mjs';
import { RelationUserIDToEmail } from './relation-userIDToEmail.mjs';

export enum ChannelType {
  public,
  inviteOnly,
  requestOnly,
  inviteRequest,
}

export type KeyType = Snowflake | string;
export type ValueType = Snowflake | string | number | boolean | Uint8Array | ChannelType;
export type TableField = keyof z.infer<typeof databaseObject>;

export type ReversableTableField =
  | 'reversedUserInChannels'
  | 'reversedBans'
  | 'reversedJoinRequests'
  | 'reversedMessagesSentIn'
  | 'reversedMessagesSentBy'
  | 'reversedUserIDToEmail';

export type UserField = keyof z.infer<typeof userObject>;

export type TextMessageField = keyof z.infer<typeof textMessageObject>;
export type FileMessageField = keyof z.infer<typeof fileMessageObject>;
export type UserInChannelField = keyof z.infer<typeof userInChannelObject>;
export type BannedField = keyof z.infer<typeof bannedObject>;
export type JoinRequestField = keyof z.infer<typeof joinRequestObject>;
export type MessageSentInField = keyof z.infer<typeof messageSentInObject>;
export type MessageSentByField = keyof z.infer<typeof messageSentByObject>;
export type UserIDToEmailField = keyof z.infer<typeof userIDToEmailObject>;
export type ChannelField = keyof z.infer<typeof channelObject>;
export type EntryFields =
  | UserField
  | TextMessageField
  | FileMessageField
  | UserInChannelField
  | BannedField
  // | JoinRequestField
  | MessageSentInField
  | MessageSentByField
  | ChannelField
  | UserIDToEmailField;

export const userObject = z.object({
  userID: z.coerce.bigint(),
  email: z.string(),
  username: z.string(),
  lastSeenUtcTimestamp: z.number(),
  publicKey: uint8array,
  salt: uint8array,
  selfDestructAtUtcTimestamp: z.number(),
  notified: z.boolean(),
});

export const textMessageObject = z.object({
  messageID: z.coerce.bigint(),
  content: z.string(),
  timestamp: z.number(),
});

export const fileMessageObject = z.object({
  messageID: z.coerce.bigint(),
  filename: z.string(),
  path: z.string(),
  timestamp: z.number(),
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
  channelType: z.nativeEnum(ChannelType),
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
