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

export const BaseServerResponse = z.object({
  id: z.number().int(),
  result: z.any(),
});

export type BaseServerResponse = z.infer<typeof BaseServerResponse>;
export const LoginResponse = BaseServerResponse.extend({
  email: z.string(),
});

export type LoginResponse = z.infer<typeof LoginResponse>;

export const LogoutResponse = BaseServerResponse.extend({
  email: z.string(),
});

export type LogoutResponse = z.infer<typeof LogoutResponse>;

export const ServerResponse = z.union([LogoutResponse, LoginResponse]);

export const ServerError = z.object({
  id: z.number().int().nullish(),
  error: z.any(),
});

export type ServerError = z.infer<typeof ServerError>;

export const ServerMessage = z.union([ServerResponse, ServerError]);
export type ServerMessage = z.infer<typeof ServerMessage>;
