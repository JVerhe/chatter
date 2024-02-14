// @author Briek Morel, Thomas Borry, Jens Verherstraeten
// @date 2023-12-02

import type { decode } from 'node:punycode';
import { z } from 'zod';

export type UserId = string;
export type ChannelId = string;
export type UserNick = string;
export type ChannelName = string;

export const BaseClientRequest = z.object({
  id: z.number().int(),
});
export const LoginRequest = BaseClientRequest.extend({
  method: z.literal('login'),
  email: z.string(),
  password: z.string(),
});
export const LogoutRequest = BaseClientRequest.extend({
  method: z.literal('logout'),
  email: z.string(),
});
export const MessageSendRequest = BaseClientRequest.extend({
  method: z.literal('sendMessage'),
  message: z.string(),
  email: z.string(),
});
export const ChannelAskToJoinRequest = BaseClientRequest.extend({
  method: z.literal('channelJoinRequest'),
  channel_id: z.number(),
  email: z.string(),
});
export const ChannelRejectRequest = BaseClientRequest.extend({
  method: z.literal('channelReject'),
  channel_id: z.number(),
  joiningEmail: z.string(),
  activeEmail: z.string(),
});
export const ChannelJoinRequest = BaseClientRequest.extend({
  method: z.literal('channelJoin'),
  channel_id: z.number(),
  joiningEmail: z.string(),
  activeEmail: z.string(),
});
export const ChannelLeaveRequest = BaseClientRequest.extend({
  method: z.literal('channelLeave'),
  email: z.string(),
});
export const ChannelSwitchRequest = BaseClientRequest.extend({
  method: z.literal('channelSwitch'),
  channel_id: z.number(),
  email: z.string(),
});
export const ChannelActiveRequest = BaseClientRequest.extend({
  method: z.literal('channelActive'),
  email: z.string(),
});
export const ChannelAliveRequest = BaseClientRequest.extend({
  method: z.literal('channelAlive'),
  channel_id: z.number(),
});
export const LookupRequest = BaseClientRequest.extend({
  method: z.literal('lookupMessage'),
  // Milliseconds since UTC
  date: z.number(),
});
export const SignUpRequest = BaseClientRequest.extend({
  method: z.literal('signUp'),
  nickname: z.string(),
  email: z.string(),
  password: z.string(),
});
export const SentFileRequest = BaseClientRequest.extend({
  method: z.literal('sentFile'),
  filename: z.string(),
  bitsToNumbers: z.array(z.number()),
  bitLength: z.number(),
  frequencyTable: z.array(z.tuple([z.string(), z.number()])),
  email: z.string(),
});
export const CreateChannelRequest = BaseClientRequest.extend({
  method: z.literal('createChannel'),
  channel_id: z.number(),
  displayname: z.string(),
  email: z.string(),
});
export const AskFileRequest = BaseClientRequest.extend({
  method: z.literal('askFile'),
  message_id: z.number(),
  email: z.string(),
});
export const DeleteUserRequest = BaseClientRequest.extend({
  method: z.literal('deleteUser'),
  email: z.string(),
});

export const MakeModeratorRequest = BaseClientRequest.extend({
  method: z.literal('makeModerator'),
  channel_id: z.number(),
  email: z.string(),
});

export const BanUserRequest = BaseClientRequest.extend({
  method: z.literal('banUser'),
  email: z.string(),
  channel_id: z.number(),
});

export const UnbanUserRequest = BaseClientRequest.extend({
  method: z.literal('unBanUser'),
  email: z.string(),
  channel_id: z.number(),
});

export const RemoveMessagesRequest = BaseClientRequest.extend({
  method: z.literal('removeMessages'),
  email: z.string(),
  channel_id: z.number(),
});

export const ShowParticipantsRequest = BaseClientRequest.extend({
  method: z.literal('showParticipants'),
  email: z.string(),
  channel_id: z.number(),
});

export type BaseClientRequest = z.infer<typeof BaseClientRequest>;
export type LoginRequest = z.infer<typeof LoginRequest>;
export type LogoutRequest = z.infer<typeof LogoutRequest>;
export type MessageSendRequest = z.infer<typeof MessageSendRequest>;
export type ChannelAskToJoinRequest = z.infer<typeof ChannelAskToJoinRequest>;
export type ChannelRejectRequest = z.infer<typeof ChannelRejectRequest>;
export type ChannelJoinRequest = z.infer<typeof ChannelJoinRequest>;
export type ChannelLeaveRequest = z.infer<typeof ChannelLeaveRequest>;
export type ChannelSwitchRequest = z.infer<typeof ChannelSwitchRequest>;
export type ChannelActiveRequest = z.infer<typeof ChannelActiveRequest>;
export type ChannelAliveRequest = z.infer<typeof ChannelAliveRequest>;
export type LookupRequest = z.infer<typeof LookupRequest>;
export type SignUpRequest = z.infer<typeof SignUpRequest>;
export type SentFileRequest = z.infer<typeof SentFileRequest>;
export type AskFileRequest = z.infer<typeof AskFileRequest>;
export type DeleteUserRequest = z.infer<typeof DeleteUserRequest>;
export type CreateChannelRequest = z.infer<typeof CreateChannelRequest>;
export type MakeModeratorRequest = z.infer<typeof MakeModeratorRequest>;
export type BanUserRequest = z.infer<typeof BanUserRequest>;
export type RemoveMessagesRequest = z.infer<typeof RemoveMessagesRequest>;
export type UnbanUserRequest = z.infer<typeof UnbanUserRequest>;
export type ShowParticipantsRequest = z.infer<typeof ShowParticipantsRequest>;

export const ClientRequest = z.discriminatedUnion('method', [
  LoginRequest,
  LogoutRequest,
  MessageSendRequest,
  ChannelJoinRequest,
  ChannelRejectRequest,
  ChannelAskToJoinRequest,
  ChannelLeaveRequest,
  ChannelSwitchRequest,
  ChannelActiveRequest,
  ChannelAliveRequest,
  LookupRequest,
  SignUpRequest,
  SentFileRequest,
  AskFileRequest,
  DeleteUserRequest,
  CreateChannelRequest,
  MakeModeratorRequest,
  BanUserRequest,
  RemoveMessagesRequest,
  UnbanUserRequest,
  ShowParticipantsRequest,
]);
export type ClientRequest = z.infer<typeof ClientRequest>;

export interface IClientRequests {
  login: LoginRequest;
  logout: LogoutRequest;
  sendMessage: MessageSendRequest;
  channelJoinRequest: ChannelAskToJoinRequest;
  channelJoin: ChannelJoinRequest;
  channelReject: ChannelRejectRequest;
  channelLeave: ChannelLeaveRequest;
  channelSwitch: ChannelSwitchRequest;
  channelActive: ChannelActiveRequest;
  channelAlive: ChannelAliveRequest;
  lookupMessage: LookupRequest;
  signUp: SignUpRequest;
  sentFile: SentFileRequest;
  askFile: AskFileRequest;
  deleteUser: DeleteUserRequest;
  createChannel: CreateChannelRequest;
  makeModerator: MakeModeratorRequest;
  banUser: BanUserRequest;
  removeMessages: RemoveMessagesRequest;
  unBanUser: UnbanUserRequest;
  showParticipants: ShowParticipantsRequest;
}

export const ServerResultCode = z.enum([
  // Default success is for messages
  'success',
  'accept_success',
  'reject_success',
  'invalid_joining_email',
  'already_in_channel',
  'already_in_joinRequests',
  'unknown_user',
  'invalid_password',
  'not_logged_in',
  'login required',
  'email already registered',
  'already logged in',
  'failure',
  'users do not match',
  'invalid_channel_id',
  'login_success',
  'logout_success',
  'create_success',
  'join_request_success',
  'join_success',
  'leave_success',
  'switch_success',
  'active_success',
  'alive_success',
  'lookup_success',
  'signup_success',
  'delete_success',
  'sendfile_succes',
  'sendfile_fail',
  'askfile_succes',
  'askfile_fail',
  'invalid_channel_name',
  'moderator_required',
  'made_moderator_success',
  'ban_success',
  'invalid action',
  'already moderator',
  'banned from this channel',
  'notInChannel',
  'unban_succes',
  'not_banned',
  'other_moderator',
  'join_failed_because_banned',
  'cannot_ban_other_moderator',
  'messages_from_other_moderator',
  'removed_messages_from_user_in_channel_succes',
  'showChannelMembers_success',
]);
export type ServerResultCode = z.infer<typeof ServerResultCode>;

export const ServerResponse = z.object({
  message_type: z.literal('response'),
  id: z.number().int(),
  result_code: ServerResultCode,
  // this field may contain an object
  // the type depends on the request this is an answer to
  result: z.unknown().optional(),
});
export type ServerResponse = z.infer<typeof ServerResponse>;

export type encodedFile = z.infer<typeof encodedFile>;
export const encodedFile = z.object({
  file_name: z.string(),
  data_length: z.number(),
  frequency_table: z.array(z.tuple([z.string(), z.number()])),
  data: z.number().array(),
});
export const FileMessage = z.object({
  id: z.number(),
  senderID: z.string(),
  channelID: z.number(),
  sendAtUtcTimestamp: z.number(),
  path: z.string(),
  message_type: z.literal('FileMessage'),
  senderNick: z.string(),
});
export type FileMessage = z.infer<typeof FileMessage>;
export const TextMessage = z.object({
  id: z.number(),
  senderID: z.string(),
  channelID: z.number(),
  sendAtUtcTimestamp: z.number(),
  text: z.string(),
  message_type: z.literal('TextMessage'),
  senderNick: z.string(),
});
export type TextMessage = z.infer<typeof TextMessage>;

export const Message = z.discriminatedUnion('message_type', [TextMessage, FileMessage]);

export const LookupMessageResult = z.array(Message);

export type LookupMessageResult = z.infer<typeof LookupMessageResult>;

export const NewMessageNotification = z.object({
  notification_kind: z.literal('newMessage'),
  channel_id: z.number(),
  channel_name: z.string(),
  channel_index: z.number(),
  author: z.string(),
  contents: z.string(),
});
export type NewMessageNotification = z.infer<typeof NewMessageNotification>;

export const NewFileMessageNotification = z.object({
  notification_kind: z.literal('newFileMessage'),
  channel_id: z.number(),
  channel_name: z.string(),
  channel_index: z.number(),
  author: z.string(),
  file_id: z.number(),
});
export type NewFileMessageNotification = z.infer<typeof NewFileMessageNotification>;

export const NewJoinRequestNotification = z.object({
  notification_kind: z.literal('newJoinRequest'),
  channel_id: z.number(),
  channel_name: z.string(),
  channel_index: z.number(),
  joiningEmail: z.string(),
});
export type NewJoinRequestNotification = z.infer<typeof NewJoinRequestNotification>;

export const newJoinRequestAcceptedNotification = z.object({
  notification_kind: z.literal('newJoinRequestAccepted'),
  channel_id: z.number(),
  channel_name: z.string(),
  channel_index: z.number(),
  joiningEmail: z.string(),
  acceptingName: z.string(),
});
export type newJoinRequestAcceptedNotification = z.infer<typeof newJoinRequestAcceptedNotification>;

export const newJoinRequestRejectedNotification = z.object({
  notification_kind: z.literal('newJoinRequestRejected'),
  channel_id: z.number(),
  channel_name: z.string(),
  channel_index: z.number(),
  joiningEmail: z.string(),
  rejectingName: z.string(),
});

export type newJoinRequestRejectedNotification = z.infer<typeof newJoinRequestRejectedNotification>;

export const newPersonalJoinRequestRejectedNotification = z.object({
  notification_kind: z.literal('newPersonalJoinRequestRejected'),
  channel_id: z.number(),
  channel_name: z.string(),
  joiningEmail: z.string(),
  rejectingName: z.string(),
});
export type newPersonalJoinRequestRejectedNotification = z.infer<typeof newPersonalJoinRequestRejectedNotification>;
export const newModeratorNotification = z.object({
  notification_kind: z.literal('newModerator'),
  channel_id: z.number(),
  channel_name: z.string(),
  channel_index: z.number(),
  author: z.string(),
  new_moderator: z.string(),
});
export type newModeratorNotification = z.infer<typeof newModeratorNotification>;

export const newBanNotification = z.object({
  notification_kind: z.literal('newBan'),
  channel_id: z.number(),
  channel_name: z.string(),
  channel_index: z.number(),
  author: z.string(),
  banned: z.string(),
});
export type newBanNotification = z.infer<typeof newBanNotification>;

export const newUnBanNotification = z.object({
  notification_kind: z.literal('newUnban'),
  channel_id: z.number(),
  channel_name: z.string(),
  channel_index: z.number(),
  author: z.string(),
  unbanned: z.string(),
});
export type newUnBanNotification = z.infer<typeof newUnBanNotification>;

export const newRemoveMessagesNotification = z.object({
  notification_kind: z.literal('newRemoveMessages'),
  channel_id: z.number(),
  channel_name: z.string(),
  channel_index: z.number(),
  author: z.string(),
  removed: z.string(),
});
export type newRemoveMessagesNotification = z.infer<typeof newRemoveMessagesNotification>;

export const ServerNotificationObject = z.discriminatedUnion('notification_kind', [
  NewMessageNotification,
  NewFileMessageNotification,
  NewJoinRequestNotification,
  newJoinRequestAcceptedNotification,
  newJoinRequestRejectedNotification,
  newPersonalJoinRequestRejectedNotification,
  newModeratorNotification,
  newBanNotification,
  newUnBanNotification,
  newRemoveMessagesNotification,
]);
export type ServerNotificationObject = z.infer<typeof ServerNotificationObject>;

export const ServerNotification = z.object({
  message_type: z.literal('notification'),
  notification: ServerNotificationObject,
});
export type ServerNotification = z.infer<typeof ServerNotification>;

// mapping of notification kinds to their types
// used in ClientConnection.sendNotification
export interface IServerNotifications {
  newMessage: NewMessageNotification;
  newFileMessage: NewFileMessageNotification;
  newJoinRequest: NewJoinRequestNotification;
  newJoinRequestAccepted: newJoinRequestAcceptedNotification;
  newJoinRequestRejected: newJoinRequestRejectedNotification;
  newPersonalJoinRequestRejected: newPersonalJoinRequestRejectedNotification;
  newModerator: newModeratorNotification;
  newBan: newBanNotification;
  newUnban: newUnBanNotification;
  newRemoveMessages: newRemoveMessagesNotification;
}

export const ServerMessage = z.discriminatedUnion('message_type', [ServerResponse, ServerNotification]);
export type ServerMessage = z.infer<typeof ServerMessage>;
