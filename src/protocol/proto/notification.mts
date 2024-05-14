// @author Briek Morel
// @date 2024-02-17

import { z } from 'zod';
import { Snowflake, uint8array } from '../common.mjs';
//import { DMRequestStatus, EncryptedMessage } from './api.mjs';

const DMRequestStatus = z.enum(['accepted', 'pending', 'rejected']);
type DMRequestStatus = z.infer<typeof DMRequestStatus>;

const EncryptedMessage = z.object({
  nonce: uint8array,
  salt: uint8array,
  ciphertext: uint8array,
});

type EncryptedMessage = z.infer<typeof EncryptedMessage>;

export const NewMessageNotification = z.object({
  notification_kind: z.literal('newMessage'),
  channel_id: Snowflake,
  channel_name: z.string(),
  author: z.string(),
  author_id: z.number(),
  contents: z.string(),
});
export type NewMessageNotification = z.infer<typeof NewMessageNotification>;

export const NewFileMessageNotification = z.object({
  notification_kind: z.literal('newFileMessage'),
  channel_id: Snowflake,
  channel_name: z.string(),
  author: z.string(),
  author_id: z.number(),
  file_id: Snowflake,
});
export type NewFileMessageNotification = z.infer<typeof NewFileMessageNotification>;

export const NewJoinRequestNotification = z.object({
  notification_kind: z.literal('newJoinRequest'),
  channel_id: Snowflake,
  channel_name: z.string(),
  joining_id: Snowflake,
  joining_name: z.string(),
});
export type NewJoinRequestNotification = z.infer<typeof NewJoinRequestNotification>;

export const NewJoinNotification = z.object({
  notification_kind: z.literal('newJoin'),
  channel_id: Snowflake,
  channel_name: z.string(),
  joining_id: Snowflake,
  joining_name: z.string(),
});
export type NewJoinNotification = z.infer<typeof NewJoinNotification>;

export const NewLeaveNotification = z.object({
  notification_kind: z.literal('newLeave'),
  username: z.string(),
  channel_id: Snowflake,
  channel_name: z.string(),
});
export type NewLeaveNotification = z.infer<typeof NewLeaveNotification>;

export const newJoinRequestAcceptedNotification = z.object({
  notification_kind: z.literal('newJoinRequestAccepted'),
  channel_id: Snowflake,
  channel_name: z.string(),
  joiningName: z.string(),
  acceptingName: z.string(),
});
export type newJoinRequestAcceptedNotification = z.infer<typeof newJoinRequestAcceptedNotification>;

export const newJoinRequestRejectedNotification = z.object({
  notification_kind: z.literal('newJoinRequestRejected'),
  channel_id: Snowflake,
  channel_name: z.string(),
  joiningName: z.string(),
  rejectingName: z.string(),
});

export type newJoinRequestRejectedNotification = z.infer<typeof newJoinRequestRejectedNotification>;

export const newPersonalJoinRequestRejectedNotification = z.object({
  notification_kind: z.literal('newPersonalJoinRequestRejected'),
  channel_id: Snowflake,
  channel_name: z.string(),
});
export type newPersonalJoinRequestRejectedNotification = z.infer<typeof newPersonalJoinRequestRejectedNotification>;

export const newModeratorNotification = z.object({
  notification_kind: z.literal('newModerator'),
  channel_id: Snowflake,
  channel_name: z.string(),
  author: z.string(),
  new_moderator: z.string(),
});
export type newModeratorNotification = z.infer<typeof newModeratorNotification>;

export const newBanNotification = z.object({
  notification_kind: z.literal('newBan'),
  channel_id: Snowflake,
  channel_name: z.string(),
  moderatorName: z.string(),
  bannedName: z.string(),
});
export type newBanNotification = z.infer<typeof newBanNotification>;

export const newPersonalBanNotification = z.object({
  notification_kind: z.literal('newPersonalBan'),
  channel_id: Snowflake,
  channel_name: z.string(),
});
export type newPersonalBanNotification = z.infer<typeof newPersonalBanNotification>;

export const newUnBanNotification = z.object({
  notification_kind: z.literal('newUnban'),
  channel_id: Snowflake,
  channel_name: z.string(),
  moderatorName: z.string(),
  unbannedName: z.string(),
});
export type newUnBanNotification = z.infer<typeof newUnBanNotification>;

export const newPersonalUnBanNotification = z.object({
  notification_kind: z.literal('newPersonalUnban'),
  channel_id: Snowflake,
  channel_name: z.string(),
});
export type newPersonalUnBanNotification = z.infer<typeof newPersonalUnBanNotification>;

export const newRemoveMessagesNotification = z.object({
  notification_kind: z.literal('newRemoveMessages'),
  channel_id: Snowflake,
  channel_name: z.string(),
  moderatorName: z.string(),
  removedName: z.string(),
});
export type newRemoveMessagesNotification = z.infer<typeof newRemoveMessagesNotification>;

export const newDirectMessageNotification = z.object({
  notification_kind: z.literal('newDirectMessage'),
  channel_name: z.string(),
  channel_id: Snowflake,
  author: z.string(),
  public_key: uint8array,
  message: EncryptedMessage,
});
export type NewDirectMessageNotification = z.infer<typeof newDirectMessageNotification>;

export const newDMRequestNotification = z.object({
  notification_kind: z.literal('newDMRequest'),
  inviting_username: z.string(),
  channel_id: Snowflake,
  channel_display: z.string(),
  email: z.string(),
});
export type newDMRequestNotification = z.infer<typeof newDMRequestNotification>;

export const newDMRequestAcceptedNotification = z.object({
  notification_kind: z.literal('newDMRequestAccepted'),
  joining_username: z.string(),
  channel_id: Snowflake,
  channel_display: z.string(),
  email: z.string(),
});
export type newDMRequestAcceptedNotification = z.infer<typeof newDMRequestAcceptedNotification>;

export const newInviteNotification = z.object({
  notification_kind: z.literal('newInvite'),
  channel_id: Snowflake,
  channel_name: z.string(),
  senderName: z.string(),
});

export type newInviteNotification = z.infer<typeof newInviteNotification>;

export const DMRequestStatusChangeNotification = z.object({
  notification_kind: z.literal('DMRequestStatusChange'),
  other: Snowflake,
  status: DMRequestStatus,
});

export const ServerNotificationObject = z.discriminatedUnion('notification_kind', [
  NewMessageNotification,
  NewFileMessageNotification,
  NewJoinRequestNotification,
  NewJoinNotification,
  newJoinRequestAcceptedNotification,
  newModeratorNotification,
  newBanNotification,
  newUnBanNotification,
  newRemoveMessagesNotification,
  newJoinRequestRejectedNotification,
  newPersonalJoinRequestRejectedNotification,
  newPersonalBanNotification,
  newPersonalUnBanNotification,
  NewLeaveNotification,
  newDirectMessageNotification,
  newDMRequestNotification,
  newDMRequestAcceptedNotification,
  newInviteNotification,
  DMRequestStatusChangeNotification,
]);
export type ServerNotificationObject = z.infer<typeof ServerNotificationObject>;

// mapping of notification kinds to their types
// used in ClientConnection.sendNotification
export type IServerNotifications = {
  [Prop in ServerNotificationObject as Prop['notification_kind']]: Prop;
};
