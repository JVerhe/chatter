// @author Briek Morel
// @date 2024-02-17

import { z } from 'zod';

export const ClientRequest = z.object({
  id: z.number(),
  method: z.string(),
  request: z.unknown(),
});
export type ClientRequest = z.infer<typeof ClientRequest>;

export const ServerResponse = z.object({
  id: z.number(),
  status: z.literal('success'),
  response: z.unknown(),
});
export type ServerResponse = z.infer<typeof ServerResponse>;

export const ServerError = z.object({
  id: z.number(),
  status: z.literal('failed'),
  pretty_error: z.string(),
});
export type ServerError = z.infer<typeof ServerError>;

export const ServerNotification = z.object({
  notification: z.unknown(),
});
export type ServerNotification = z.infer<typeof ServerNotification>;

export const ServerMessage = z.union([ServerResponse, ServerError, ServerNotification]);
