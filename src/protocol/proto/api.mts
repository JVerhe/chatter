// @author Briek Morel, Thomas Borry, Jens Verherstraeten
// @date 2023-12-02

import { z } from 'zod';
import { Snowflake, uint8array } from '../common.mjs';
import { ChannelType } from '../../database/database-proto.mjs';

/**
 * ZOD-schemas for ChannelIdentifiers
 * Used if the User issues a command that needs to take a Channel as Input,
 * but it can be a Snowflake, or the Channel Name of a Channel they joined
 */
export const ChannelIdentifier = z.string().or(Snowflake);
export type ChannelIdentifier = z.infer<typeof ChannelIdentifier>;
/**
 * ZOD-schemas for UserIdentifiers
 */
export const UserIdentifier = z.string().or(Snowflake);
export type UserIdentifier = z.infer<typeof UserIdentifier>;

export const encodedFile = z.object({
  file_name: z.string(),
  data_length: z.number(),
  frequency_table: z.array(z.tuple([z.string(), z.number()])),
  data: uint8array,
});
export type encodedFile = z.infer<typeof encodedFile>;
export const FileMessage = z.object({
  id: Snowflake,
  senderID: Snowflake,
  channelID: Snowflake,
  sendAtUtcTimestamp: z.number(),
  path: z.string(),
  message_type: z.literal('FileMessage'),
  senderNick: z.string(),
});
export type FileMessage = z.infer<typeof FileMessage>;
export const TextMessage = z.object({
  id: Snowflake,
  senderID: Snowflake,
  channelID: Snowflake,
  sendAtUtcTimestamp: z.number(),
  text: z.string(),
  message_type: z.literal('TextMessage'),
  senderNick: z.string(),
});
export type TextMessage = z.infer<typeof TextMessage>;
export const DirectMessage = z.object({
  id: Snowflake,
  senderID: Snowflake,
  channelID: Snowflake,
  sendAtUtcTimestamp: z.number(),
  message: z.object({
    salt: uint8array,
    nonce: uint8array,
    ciphertext: uint8array,
  }),
  public_key: uint8array,
  message_type: z.literal('DirectMessage'),
  senderNick: z.string(),
});
export type DirectMessage = z.infer<typeof DirectMessage>;
export const Message = z.discriminatedUnion('message_type', [TextMessage, FileMessage, DirectMessage]);

/**
 * ZOD-schemas for Data in REQUESTS to Server
 * ZOD-schemas for Data in RESPONSES from Server
 * Each have their corresponding ZOD-type
 */
export const PreLoginRequest = z.object({
  email: z.string(),
});
export const PreLoginResponse = z.object({
  nonce: uint8array,
  salt: uint8array,
});

export const LoginRequest = z.object({
  email: z.string(),
  signature: uint8array,
});
export const LoginResponse = z.object({
  id: Snowflake,
  privateKey: uint8array,
});

export const LogoutRequest = z.object({});

export const SendMessageRequest = z.object({
  message: z.string(),
  channel_id: Snowflake,
});

export const ChannelAskToJoinRequest = z.object({
  channel_id: ChannelIdentifier,
});
export const ChannelAskToJoinResponse = z.object({
  channelType: z.nativeEnum(ChannelType),
  channel_id: Snowflake,
  display: z.string(),
});

export const ChannelAcceptRequest = z.object({
  channel_id: ChannelIdentifier,
  joining_id: UserIdentifier,
});
export const ChannelRejectRequest = z.object({
  channel_id: ChannelIdentifier,
  joining_id: UserIdentifier,
});
export const ChannelLeaveRequest = z.object({
  channel_id: Snowflake,
});

const MessageData = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), id: Snowflake, author: z.string(), authorID: Snowflake, message: z.string() }),
  z.object({ type: z.literal('file'), id: Snowflake, author: z.string(), authorID: Snowflake }),
]);
export type MessageData = z.infer<typeof MessageData>;

export const ChannelSwitchRequest = z.object({
  channel_id: ChannelIdentifier,
  current_channel: Snowflake.nullable(),
});
export const ChannelSwitchResponse = z.object({
  channel_id: Snowflake,
  channel_name: z.string(),
  last_messages: z.array(MessageData),
});

export const ChannelAliveRequest = z.object({
  channel_id: Snowflake,
});

export const LookupRequest = z.object({
  channel_id: Snowflake,
  around: Snowflake.optional(),
  before: Snowflake.optional(),
  after: Snowflake.optional(),
  amount: z.number(),
});
export const LookupMessageResult = z.array(Message);

export const SignUpRequest = z.object({
  nickname: z.string(),
  email: z.string(),
  publicKey: uint8array,
  salt: uint8array,
  privateKey: uint8array,
  encryptionPublicKey: uint8array,
});
export const SignUpResponse = z.object({
  user_id: Snowflake,
});
export const SentFileRequest = z.object({
  channel_id: Snowflake,
  filename: z.string(),
  bits: uint8array,
  bitLength: z.number(),
  frequencyTable: z.array(z.tuple([z.string(), z.number()])),
});
export const CreateChannelRequest = z.object({
  displayname: z.string(),
  channelType: z.nativeEnum(ChannelType),
});
export const CreateChannelResponse = z.object({
  channel_id: Snowflake,
});
export const AskFileRequest = z.object({
  message_id: Snowflake,
});
export const DeleteUserRequest = z.object({
  id: Snowflake,
});

export const MakeModeratorRequest = z.object({
  channel_id: ChannelIdentifier,
  new_moderator_id: UserIdentifier,
});

export const BanUserRequest = z.object({
  user_to_ban: UserIdentifier,
  channel_id: ChannelIdentifier,
});

export const UnbanUserRequest = z.object({
  user_to_unban: UserIdentifier,
  channel_id: ChannelIdentifier,
});

export const RemoveMessagesRequest = z.object({
  user_id: UserIdentifier,
  channel_id: ChannelIdentifier,
});

export const ShowParticipantsRequest = z.object({
  channel_id: ChannelIdentifier,
});
export const ShowParticipantsResponse = z.object({
  channel_name: z.string(),
  members: z.array(
    z.object({
      user_id: Snowflake,
      username: z.string(),
      is_moderator: z.boolean(),
      is_banned: z.boolean(),
    }),
  ),
});

export const ShowChannelsRequest = z.object({});
export const ShowChannelsResponse = z.object({
  channels: z.array(
    z.object({
      name: z.string(),
      id: Snowflake,
      user_count: z.number(),
      message_count: z.number(),
    }),
  ),
});

export const ShowInvitesRequest = z.object({});
export const ShowInvitesResponse = z.object({
  invites: z.array(
    z.object({
      channel_name: z.string(),
      channel_id: Snowflake,
      inviting_username: z.string(),
      inviting_email: z.string(),
      inviting_userID: Snowflake,
    }),
  ),
});

export const ShowChannelFilesRequest = z.object({
  channel_id: Snowflake.nullable(),
});
export const ShowChannelFilesResponse = z.object({
  files: z.array(
    z.object({
      fid: Snowflake,
      fname: z.string(),
    }),
  ),
});

export const CreateDirectChannelRequest = z.object({
  inviting_id: UserIdentifier,
  joining_id: UserIdentifier,
});
export const CreateDirectChannelResponse = z.object({
  channel_id: Snowflake,
  displayname: z.string(),
});

export const JoinDirectChannelRequest = z.object({
  inviting_id: UserIdentifier,
});
export const JoinDirectChannelResponse = z.object({
  channel_id: Snowflake,
  displayname: z.string(),
});

export const InviteRequest = z.object({
  joining_userID: UserIdentifier,
  channelID: ChannelIdentifier,
});

export const AcceptInviteRequest = z.object({
  channelID: ChannelIdentifier,
});

export const AcceptInviteResponse = z.object({
  channelType: z.nativeEnum(ChannelType),
  channel_id: Snowflake,
  display: z.string(),
});

export const isDirectChannelRequest = z.object({
  channel_id: Snowflake,
});
export const isDirectChannelResponse = z.object({
  isDirectChannel: z.boolean(),
});

/**
 * ZOD-Types of these Requests and Responses
 */
export type LoginRequest = z.infer<typeof LoginRequest>;
export type PreLoginRequest = z.infer<typeof PreLoginRequest>;
export type LogoutRequest = z.infer<typeof LogoutRequest>;
export type SendMessageRequest = z.infer<typeof SendMessageRequest>;
export type ChannelAskToJoinRequest = z.infer<typeof ChannelAskToJoinRequest>;
export type ChannelAcceptRequest = z.infer<typeof ChannelAcceptRequest>;
export type ChannelRejectRequest = z.infer<typeof ChannelRejectRequest>;
export type ChannelLeaveRequest = z.infer<typeof ChannelLeaveRequest>;
export type ChannelSwitchRequest = z.infer<typeof ChannelSwitchRequest>;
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
export type LookupMessageResult = z.infer<typeof LookupMessageResult>;

export type PreLoginResponse = z.infer<typeof PreLoginResponse>;
export type LoginResponse = z.infer<typeof LoginResponse>;
export type SignUpResponse = z.infer<typeof SignUpResponse>;
export type ShowParticipantsResponse = z.infer<typeof ShowParticipantsResponse>;
export type ShowChannelsRequest = z.infer<typeof ShowChannelsRequest>;
export type ShowChannelsResponse = z.infer<typeof ShowChannelsResponse>;
export type ShowInvitesRequest = z.infer<typeof ShowInvitesRequest>;
export type ShowInvitesResponse = z.infer<typeof ShowInvitesResponse>;
export type CreateChannelResponse = z.infer<typeof CreateChannelResponse>;
export type ChannelSwitchResponse = z.infer<typeof ChannelSwitchResponse>;
export type ChannelAskToJoinResponse = z.infer<typeof ChannelAskToJoinResponse>;
export type ShowChannelFilesRequest = z.infer<typeof ShowChannelFilesRequest>;
export type ShowChannelFilesResponse = z.infer<typeof ShowChannelFilesResponse>;

export type CreateDirectChannelRequest = z.infer<typeof CreateDirectChannelRequest>;
export type CreateDirectChannelResponse = z.infer<typeof CreateDirectChannelResponse>;
export type JoinDirectChannelRequest = z.infer<typeof JoinDirectChannelRequest>;
export type JoinDirectChannelResponse = z.infer<typeof JoinDirectChannelResponse>;

export type InviteRequest = z.infer<typeof InviteRequest>;
export type AcceptInviteRequest = z.infer<typeof AcceptInviteRequest>;
export type AcceptInviteResponse = z.infer<typeof AcceptInviteResponse>;
export type isDirectChannelRequest = z.infer<typeof isDirectChannelRequest>;
export type isDirectChannelResponse = z.infer<typeof isDirectChannelResponse>;

export type IClientRequests = {
  [Prop in keyof Api]: Parameters<Api[Prop]>[0];
};

export type IServerResponses = {
  [Prop in keyof Api]: ReturnType<Api[Prop]>;
};

// ?
export interface Api {
  signup(req: SignUpRequest): SignUpResponse;
  prelogin(req: PreLoginRequest): PreLoginResponse;
  login(req: LoginRequest): LoginResponse;
  logout(req: LogoutRequest): void;
  deleteUser(req: DeleteUserRequest): void;

  channelJoin(req: ChannelAskToJoinRequest): ChannelAskToJoinResponse;
  channelAccept(req: ChannelAcceptRequest): void;
  channelReject(req: ChannelRejectRequest): void;
  channelSwitch(req: ChannelSwitchRequest): ChannelSwitchResponse;
  channelAlive(req: ChannelAliveRequest): void;

  sendMessage(req: SendMessageRequest): void;
  channelLeave(req: ChannelLeaveRequest): void;
  lookupMessage(req: LookupRequest): LookupMessageResult;
  sendFile(req: SentFileRequest): Snowflake;
  askFile(req: AskFileRequest): encodedFile;
  createChannel(req: CreateChannelRequest): CreateChannelResponse;
  makeModerator(req: MakeModeratorRequest): void;
  banUser(req: BanUserRequest): void;
  unbanUser(req: UnbanUserRequest): void;
  removeMessages(req: RemoveMessagesRequest): void;
  showParticipants(req: ShowParticipantsRequest): ShowParticipantsResponse;
  showChannels(req: ShowChannelsRequest): ShowChannelsResponse;
  showInvites(req: ShowInvitesRequest): ShowInvitesResponse;
  showChannelFiles(req: ShowChannelFilesRequest): ShowChannelFilesResponse;

  createDirectChannel(req: CreateDirectChannelRequest): CreateDirectChannelResponse;
  joinDirectChannel(req: JoinDirectChannelRequest): JoinDirectChannelResponse;

  invite(req: InviteRequest): void;
  acceptInvite(req: AcceptInviteRequest): AcceptInviteResponse;

  isDirectChannel(req: isDirectChannelRequest): isDirectChannelResponse;
}

export const EncryptedMessage = z.object({
  nonce: uint8array,
  salt: uint8array,
  ciphertext: uint8array,
});

export type EncryptedMessage = z.infer<typeof EncryptedMessage>;

export const DMRequestStatus = z.enum(['accepted', 'pending', 'rejected']);
export type DMRequestStatus = z.infer<typeof DMRequestStatus>;

export const SendDirectMessageRequest = z.object({
  channel_id: Snowflake,
  message: EncryptedMessage,
});

export type SendDirectMessageRequest = z.infer<typeof SendDirectMessageRequest>;

export const SendDirectMessageResult = z.object({
  message_id: Snowflake,
});

export type SendDirectMessageResult = z.infer<typeof SendDirectMessageResult>;

export const GetPublicKeyRequest = z.object({
  channel_id: Snowflake,
});

export type GetPublicKeyRequest = z.infer<typeof GetPublicKeyRequest>;

export const GetPublicKeyResult = z.object({
  key: uint8array,
});

export type GetPublicKeyResult = z.infer<typeof GetPublicKeyResult>;

export interface Api {
  sendDirectMessage(req: SendDirectMessageRequest): SendDirectMessageResult;

  getPublicKey(req: GetPublicKeyRequest): GetPublicKeyResult;
}

export type RespMap = {
  [Prop in keyof Api]: [z.ZodType<IClientRequests[Prop]>, z.ZodType<IServerResponses[Prop]>];
};

// ?
export const respMap: RespMap = {
  prelogin: [PreLoginRequest, PreLoginResponse],
  login: [LoginRequest, LoginResponse],
  logout: [LogoutRequest, z.void()],
  signup: [SignUpRequest, SignUpResponse],
  deleteUser: [DeleteUserRequest, z.void()],
  sendMessage: [SendMessageRequest, z.void()],
  channelLeave: [ChannelLeaveRequest, z.void()],
  lookupMessage: [LookupRequest, LookupMessageResult],
  sendFile: [SentFileRequest, Snowflake],
  askFile: [AskFileRequest, encodedFile],
  createChannel: [CreateChannelRequest, CreateChannelResponse],
  makeModerator: [MakeModeratorRequest, z.void()],
  banUser: [BanUserRequest, z.void()],
  unbanUser: [UnbanUserRequest, z.void()],
  removeMessages: [RemoveMessagesRequest, z.void()],
  showParticipants: [ShowParticipantsRequest, ShowParticipantsResponse],
  channelJoin: [ChannelAskToJoinRequest, ChannelAskToJoinResponse],
  channelAlive: [ChannelAliveRequest, z.void()],
  channelAccept: [ChannelAcceptRequest, z.void()],
  channelReject: [ChannelRejectRequest, z.void()],
  channelSwitch: [ChannelSwitchRequest, ChannelSwitchResponse],
  showChannels: [ShowChannelsRequest, ShowChannelsResponse],
  showInvites: [ShowInvitesRequest, ShowInvitesResponse],
  showChannelFiles: [ShowChannelFilesRequest, ShowChannelFilesResponse],

  createDirectChannel: [CreateDirectChannelRequest, CreateDirectChannelResponse],
  joinDirectChannel: [JoinDirectChannelRequest, JoinDirectChannelResponse],

  invite: [InviteRequest, z.void()],
  acceptInvite: [AcceptInviteRequest, AcceptInviteResponse],

  isDirectChannel: [isDirectChannelRequest, isDirectChannelResponse],

  sendDirectMessage: [SendDirectMessageRequest, SendDirectMessageResult],
  getPublicKey: [GetPublicKeyRequest, GetPublicKeyResult],
};

export function isValidMethod(m: string): m is keyof Api {
  return m in respMap;
}
