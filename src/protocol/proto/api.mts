// @author Briek Morel, Thomas Borry, Jens Verherstraeten
// @date 2023-12-02

import { z } from 'zod';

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

export const PreLoginRequest = z.object({
  email: z.string(),
});
export const PreLoginResponse = z.object({});

export type PreLoginResponse = z.infer<typeof PreLoginResponse>;

export const LoginRequest = z.object({
  email: z.string(),
  hashedPassword: z.string(),
});

export const LoginResponse = z.object({});

export const LogoutRequest = z.object({});
export const SendMessageRequest = z.object({
  message: z.string(),
  email: z.string(),
  // channel_id: z.number(),
});
export const ChannelAskToJoinRequest = z.object({
  // method: z.literal('channelJoinRequest'),
  channel_id: z.number(),
  email: z.string(),
});
export const ChannelJoinRequest = z.object({
  // method: z.literal('channelJoin'),
  channel_id: z.number(),
  joiningEmail: z.string(),
  activeEmail: z.string(),
});
export const ChannelRejectRequest = z.object({
  // method: z.literal('channelReject'),
  channel_id: z.number(),
  joiningEmail: z.string(),
  activeEmail: z.string(),
});
export const ChannelLeaveRequest = z.object({
  // channel_id: z.number(),
  email: z.string(),
});
export const ChannelSwitchRequest = z.object({
  // method: z.literal('channelSwitch'),
  channel_id: z.number(),
  email: z.string(),
});
export const ChannelActiveRequest = z.object({
  // method: z.literal('channelActive'),
  email: z.string(),
});
export const ChannelAliveRequest = z.object({
  // method: z.literal('channelAlive'),
  channel_id: z.number(),
});

export const LookupRequest = z.object({
  date: z.number(),
  // around: Snowflake.optional(),
  // before: Snowflake.optional(),
  // after: Snowflake.optional(),
});
export const SignUpRequest = z.object({
  nickname: z.string(),
  email: z.string(),
  password: z.string(),
});
export const SentFileRequest = z.object({
  filename: z.string(),
  bitsToNumbers: z.array(z.number()),
  bitLength: z.number(),
  frequencyTable: z.array(z.tuple([z.string(), z.number()])),
  email: z.string(),
});
export const CreateChannelRequest = z.object({
  channel_id: z.number(),
  displayname: z.string(),
  email: z.string(),
});
export const AskFileRequest = z.object({
  message_id: z.number(),
  email: z.string(),
});
export const DeleteUserRequest = z.object({
  email: z.string(),
});

export const MakeModeratorRequest = z.object({
  channel_id: z.number(),
  email: z.string(),
});

export const BanUserRequest = z.object({
  email: z.string(),
  channel_id: z.number(),
});

export const UnbanUserRequest = z.object({
  email: z.string(),
  channel_id: z.number(),
});

export const RemoveMessagesRequest = z.object({
  email: z.string(),
  channel_id: z.number(),
});

export const ShowParticipantsRequest = z.object({
  channel_id: z.number(),
});
export const ShowParticipantsResponse = z.object({
  members: z.array(
    z.object({
      username: z.string(),
      is_moderator: z.boolean(),
    }),
  ),
});

export type LoginRequest = z.infer<typeof LoginRequest>;
export type PreLoginRequest = z.infer<typeof PreLoginRequest>;
export type LogoutRequest = z.infer<typeof LogoutRequest>;
export type SendMessageRequest = z.infer<typeof SendMessageRequest>;
export type ChannelAskToJoinRequest = z.infer<typeof ChannelAskToJoinRequest>;
export type ChannelJoinRequest = z.infer<typeof ChannelJoinRequest>;
export type ChannelRejectRequest = z.infer<typeof ChannelRejectRequest>;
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

export type LoginResponse = z.infer<typeof LoginResponse>;
export type ShowParticipantsResponse = z.infer<typeof ShowParticipantsResponse>;

export type IClientRequests = {
  [Prop in keyof Api]: Parameters<Api[Prop]>[0];
};

export type IServerResponses = {
  [Prop in keyof Api]: ReturnType<Api[Prop]>;
};

export interface Api {
  signup(req: SignUpRequest): void;
  prelogin(req: PreLoginRequest): PreLoginResponse;
  login(req: LoginRequest): LoginResponse;
  logout(req: LogoutRequest): void;
  deleteUser(req: DeleteUserRequest): void;

  channelJoinRequest(req: ChannelAskToJoinRequest): void;
  channelJoin(req: ChannelJoinRequest): void;
  channelReject(req: ChannelRejectRequest): void;
  channelSwitch(req: ChannelSwitchRequest): void;
  channelActive(req: ChannelActiveRequest): void;
  channelAlive(req: ChannelAliveRequest): void;

  sendMessage(req: SendMessageRequest): void;
  channelLeave(req: ChannelLeaveRequest): void;
  lookupMessage(req: LookupRequest): LookupMessageResult;
  sendFile(req: SentFileRequest): void;
  askFile(req: AskFileRequest): void;
  createChannel(req: CreateChannelRequest): void;
  makeModerator(req: MakeModeratorRequest): void;
  banUser(req: BanUserRequest): void;
  unbanUser(req: UnbanUserRequest): void;
  removeMessages(req: RemoveMessagesRequest): void;
  showParticipants(req: ShowParticipantsRequest): ShowParticipantsResponse;
}

export type RespMap = {
  [Prop in keyof Api]: [z.ZodType<IClientRequests[Prop]>, z.ZodType<IServerResponses[Prop]>];
};

export const respMap: RespMap = {
  prelogin: [PreLoginRequest, PreLoginResponse],
  login: [LoginRequest, LoginResponse],
  logout: [LogoutRequest, z.void()],
  signup: [SignUpRequest, z.void()],
  deleteUser: [DeleteUserRequest, z.void()],
  sendMessage: [SendMessageRequest, z.void()],
  channelLeave: [ChannelLeaveRequest, z.void()],
  lookupMessage: [LookupRequest, LookupMessageResult],
  sendFile: [SentFileRequest, z.void()],
  askFile: [AskFileRequest, z.void()],
  createChannel: [CreateChannelRequest, z.void()],
  makeModerator: [MakeModeratorRequest, z.void()],
  banUser: [BanUserRequest, z.void()],
  unbanUser: [BanUserRequest, z.void()],
  removeMessages: [RemoveMessagesRequest, z.void()],
  showParticipants: [ShowParticipantsRequest, ShowParticipantsResponse],
  channelJoinRequest: [ChannelAskToJoinRequest, z.void()],
  channelActive: [ChannelActiveRequest, z.void()],
  channelAlive: [ChannelAliveRequest, z.void()],
  channelJoin: [ChannelJoinRequest, z.void()],
  channelReject: [ChannelRejectRequest, z.void()],
  channelSwitch: [ChannelSwitchRequest, z.void()],
};

export function isValidMethod(m: string): m is keyof Api {
  return m in respMap;
}
