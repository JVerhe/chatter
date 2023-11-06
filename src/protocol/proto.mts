// @author Briek Morel
// @date 2023-11-01

import { z } from 'zod';

export type UserId = string;
export type ChannelId = string;
export type UserNick = string;
export type ChannelName = string;

export const BaseClientRequest = z.object({
  id: z.number().int(),
});

export type BaseClientRequest = z.infer<typeof BaseClientRequest>;

export const LoginRequest = BaseClientRequest.extend({
  method: z.literal('login'),
  email: z.string(),
  password: z.string(),
});

export type LoginRequest = z.infer<typeof LoginRequest>;

export const LogoutRequest = BaseClientRequest.extend({
  method: z.literal('logout'),
  email: z.string(),
});

export type LogoutRequest = z.infer<typeof LogoutRequest>;

export const MessageSendRequest = BaseClientRequest.extend({
  method: z.literal('sendMessage'),
  channel_id: z.string(),
  message: z.string(),
});

export type MessageSendRequest = z.infer<typeof MessageSendRequest>;

export const ClientRequest = z.discriminatedUnion('method', [LoginRequest, LogoutRequest, MessageSendRequest]);
export type ClientRequest = z.infer<typeof ClientRequest>;

export interface IClientRequests {
  login: LoginRequest;
  logout: LogoutRequest;
  sendMessage: MessageSendRequest;
}

export const ServerResultCode = z.enum(['success', 'unknown_user', 'invalid_password', 'not_logged_in']);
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

export const NewMessageNotification = z.object({
  notification_kind: z.literal('newMessage'),
  channel_id: z.string(),
  author: z.string(),
  contents: z.string(),
});

export const ServerNotificationObject = z.discriminatedUnion('notification_kind', [NewMessageNotification]);

export const ServerNotification = z.object({
  message_type: z.literal('notification'),
  notification: ServerNotificationObject,
});

export const ServerMessage = z.discriminatedUnion('message_type', [ServerResponse, ServerNotification]);
export type ServerMessage = z.infer<typeof ServerMessage>;
