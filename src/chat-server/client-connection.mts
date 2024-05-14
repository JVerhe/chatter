// @author Briek Morel, Kobus Michielsen, Robbe Titeca, Thomas Borry, Laurens Lempens
// @date 2023-12-01

import type { RawData } from 'ws';
import type { IWebSocket } from '../protocol/ws-interface.mjs';
import { ChatServer } from './chat-server.mjs';
import {
  ClientRequest,
  LoginRequest,
  LogoutRequest,
  ServerResponse,
  ChannelRejectRequest,
  ChannelLeaveRequest,
  LookupRequest,
  SignUpRequest,
  DeleteUserRequest,
  SentFileRequest,
  AskFileRequest,
  CreateChannelRequest,
  type IServerNotifications,
  ServerNotification,
  ServerNotificationObject,
  type FileMessage as ProtoFileMessage,
  type TextMessage as ProtoTextMessage,
  type DirectMessage as ProtoDirectMessage,
  LookupMessageResult,
  MakeModeratorRequest,
  BanUserRequest,
  RemoveMessagesRequest,
  UnbanUserRequest,
  ShowParticipantsRequest,
  respMap,
  isValidMethod,
  ServerError,
  LoginResponse,
  SendMessageRequest,
  ChannelAliveRequest,
  ChannelAskToJoinRequest,
  ChannelAcceptRequest,
  ChannelSwitchRequest,
  ChannelSwitchResponse,
  CreateChannelResponse,
  ShowParticipantsResponse,
  SignUpResponse,
  type IServerResponses,
  encodedFile,
  ShowChannelsResponse,
  ShowChannelsRequest,
  ChannelIdentifier,
  UserIdentifier,
  PreLoginRequest,
  PreLoginResponse,
  ShowChannelFilesRequest,
  ShowChannelFilesResponse,
  ChannelAskToJoinResponse,
  SendDirectMessageRequest,
  SendDirectMessageResult,
  GetPublicKeyResult,
  GetPublicKeyRequest,
  CreateDirectChannelRequest,
  CreateDirectChannelResponse,
  JoinDirectChannelRequest,
  JoinDirectChannelResponse,
  type MessageData,
  InviteRequest,
  AcceptInviteRequest,
  AcceptInviteResponse,
  ShowInvitesRequest,
  ShowInvitesResponse,
  isDirectChannelRequest,
  isDirectChannelResponse,
} from '../protocol/proto.mjs';
import { ChannelType } from '../database/database-proto.mjs';

import Debug from 'debug';
//import { getChannelInformationOfUser } from './user-channel-information.mjs';
import { type Snowflake } from '../protocol/common.mjs';
import { decode, encode } from 'cborg';

import { ed25519 } from '@noble/curves/ed25519';
import { getRandomValues } from 'node:crypto';
import { fail } from 'node:assert';
import { Channel } from 'node:diagnostics_channel';
import { join } from 'node:path';
const debug = Debug('chatter:ClientConnection');

export type Response<T> = { status: 'success'; response: T } | { status: 'failed'; pretty_error: string };

function success<T>(response: T): Response<T> {
  return { status: 'success', response };
}
function failure<T>(pretty_error: string): Response<T> {
  return { status: 'failed', pretty_error };
}
export class ClientConnection {
  ws: IWebSocket;
  server: ChatServer;
  currentUserID: Snowflake | null = null;

  constructor(server: ChatServer, ws: IWebSocket) {
    this.ws = ws;
    this.server = server;

    // Now install a listener for messages from this client:
    // eslint-disable-next-line @typescript-eslint/no-misused-promises
    ws.on('message', (data: RawData, isBinary: boolean) => this.onClientRawMessage(ws, data, isBinary));
    ws.on('close', (code: number, reason: Buffer) => this.onClientClose(code, reason));
  }

  async onClientRawMessage(ws: IWebSocket, data: RawData, _isBinary: boolean) {
    // debug('Received raw message %o', data);
    try {
      if (!(data instanceof Buffer)) throw 'Expected nodejs Buffer';
      const json: unknown = decode(data);
      const { method, id, request } = ClientRequest.parse(json);
      // debug('Received request with method %s', req.method);
      // debug('JSON object: %o', json);
      if (!isValidMethod(method)) {
        return;
      }
      switch (method) {
        case 'prelogin': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientPreLoginRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'login': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientLoginRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'logout': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientLogoutRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'sendMessage': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientSendMessageRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'createChannel': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientCreateChannelRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelAccept': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientChannelAcceptRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelReject': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientChannelRejectRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'invite': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientInviteRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'acceptInvite': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientAcceptInviteRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }

        case 'channelJoin': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientChannelAskToJoinRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelLeave': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientChannelLeaveRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelSwitch': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientChannelSwitchRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelAlive': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientChannelAliveRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'sendFile': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientSentFileRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'askFile': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientAskFileRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'signup': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientSignUpRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'deleteUser': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientDeleteUserRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'lookupMessage': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientLookupRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'makeModerator': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientMakeModeratorRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'banUser': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientBanUserRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'unbanUser': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientUnBanUserRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'removeMessages': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientRemoveMessagesRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'showParticipants': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientShowChannelParticipants(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'showChannels': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientShowChannels(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'showInvites': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onClientShowInvites(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'showChannelFiles': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onShowChannelFiles(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'createDirectChannel': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onCreateDirectChannelRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'joinDirectChannel': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onJoinDirectChannelRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }

        case 'sendDirectMessage': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onSendDirectMessageRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'getPublicKey': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onGetPublicKeyRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'isDirectChannel': {
          const req = respMap[method][0].parse(request);
          const resp: Response<IServerResponses[typeof method]> = await this.onIsDirectChannel(ws, req);
          this.sendResponse(id, resp);
          break;
        }
      }
    } catch (e) {
      console.error('Client sent invalid message');
      console.error('Exception: %o', e);
    }
  }

  async onClientSendMessageRequest(_ws: IWebSocket, req: SendMessageRequest): Promise<Response<void>> {
    debug('Received Message Send Request %o', req);
    if (this.currentUserID === null) {
      debug('Client not logged in');
      return failure('Client not logged in');
    }

    const channelParticipants = await this.server.db.getChannelParticipants(req.channel_id);

    if (channelParticipants === undefined) {
      debug('Client sent invalid channel in message send request');
      return failure('Invalid channel id');
    }

    if (!channelParticipants.has(this.currentUserID)) {
      return failure('Insufficient permission to Channel');
    }

    const channel_type = await this.server.db.getChannelType(req.channel_id);
    if (channel_type === ChannelType.DM) {
      return failure('This is a direct channel');
    }
    const msg_id = await this.server.db.sendTextMessage(this.currentUserID, req.channel_id, req.message);

    if (typeof msg_id === 'undefined') {
      debug('Client email or channel id is invalid somehow?');
      return failure('Unknown user');
    }

    const channelname = (await this.server.db.getChannelDisplay(req.channel_id)) || 'Unknown';
    for (const client of Array.from(this.server.connectedClients)) {
      if (
        client.currentUserID !== null &&
        client.currentUserID !== this.currentUserID &&
        channelParticipants.has(client.currentUserID)
      ) {
        debug('Notified %o of new message', client.currentUserID);
        client.sendNotification('newMessage', {
          author: String(await this.server.db.getUsername(this.currentUserID)),
          author_id: Number(this.currentUserID),
          channel_id: req.channel_id,
          channel_name: channelname,
          contents: req.message,
        });
      }
    }
    return success(undefined);
  }

  async onClientPreLoginRequest(_ws: IWebSocket, req: PreLoginRequest): Promise<Response<PreLoginResponse>> {
    debug('Received pre login request');
    if (this.currentUserID !== null) {
      return failure('Already logged in.');
    }

    const user_id = await this.server.db.getUserByEmail(req.email);

    if (user_id === undefined) {
      return success({
        salt: getRandomValues(new Uint8Array(16)),
        nonce: getRandomValues(new Uint8Array(16)),
      });
    } else {
      const salt = await this.server.db.getSalt(user_id);
      if (!salt) {
        throw 'this should not happen';
      }
      const nonce = (this.storedNonce = getRandomValues(new Uint8Array(16)));
      this.storedEmail = req.email;
      return success({
        salt,
        nonce,
      });
    }
  }

  storedNonce: Uint8Array | null = null;
  storedEmail: string | null = null;
  /**
   * Verwerkt LoginRequest: kijkt paswoord na. Bij een juist wachtwoord-user combinatie wordt de verbinding toegevoegd aan    ConnectedClients
   * van de server en wordt currentEmail de email van de user dat heeft ingelogd.
   * @param _ws
   * @param req
   * @returns
   */
  async onClientLoginRequest(_ws: IWebSocket, req: LoginRequest): Promise<Response<LoginResponse>> {
    debug('Received Login Request: %o', req);
    if (this.currentUserID !== null) {
      return failure('Already logged in.');
    }
    const user_id = await this.server.db.getUserByEmail(req.email);

    if (user_id === undefined) {
      return failure('Unknown user');
    }
    const publicKey = await this.server.db.getPublicKey(user_id);
    if (publicKey === undefined) {
      return failure('Unknown user');
    }

    if (this.storedNonce === null || this.storedEmail !== req.email) {
      return failure('Authentication failure');
    }

    if (!ed25519.verify(req.signature, this.storedNonce, publicKey)) {
      return failure('Authentication failure');
    }

    const privateKey = await this.server.db.getUserPrivateKey(user_id);
    if (!privateKey) {
      return failure('This really should not happen');
    }

    this.storedEmail = null;
    this.storedNonce = null;
    this.currentUserID = user_id; // op deze manier heeft inloggen een effect
    await this.server.db.setTerminationDate(user_id, 30); //terminationdate wotdt verlengd
    await this.server.db.setNotification(user_id, false); //resets the warning of the user
    this.server.connectedClients.add(this);
    return success({ id: user_id, privateKey });
  }

  async onClientLogoutRequest(_ws: IWebSocket, _req: LogoutRequest): Promise<Response<void>> {
    debug('Received Logout Request: %o', _req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    // Verwijderen user uit ingelogde users
    this.currentUserID = null;
    this.server.connectedClients.delete(this);
    // communiceren met database over laatst actieve tijdstip?

    return Promise.resolve(success(undefined));
  }

  /**
   * The client requests the Users in a certain Channel
   * @param req Request containing a ChannelIdentifier; ie a Possible Name or a Snowflake ID
   */
  async onClientShowChannelParticipants(
    _ws: IWebSocket,
    req: ShowParticipantsRequest,
  ): Promise<Response<ShowParticipantsResponse>> {
    debug('Received ShowParticipants Request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    // Translate the User Input to the corresponding Channel, or 0n if no Channel matches
    const channel_ids: Set<Snowflake> = await this.SnowflakeFromChannelIdentifier(req.channel_id);
    if (channel_ids.size === 0) {
      return failure('Invalid channel id');
    } else if (channel_ids.size >= 2) {
      return failure('Multiple channels selected');
    }
    const channel_id: Snowflake = Array.from(channel_ids.values())![0]!;
    // The target channel must exist. The user must also be in the channel
    const participants = await this.server.db.getChannelParticipants(channel_id);
    if (participants === undefined) {
      return failure('Invalid channel id');
    }
    if (!participants.has(this.currentUserID)) {
      return failure('Did not join channel');
    }
    const channel_name = (await this.server.db.getChannelDisplay(channel_id))!;
    const moderators = (await this.server.db.getChannelModerators(channel_id))!;
    const banned_users = (await this.server.db.getChannelBannedUsers(channel_id))!;
    const members = [];
    for (const id of participants) {
      members.push({
        user_id: id,
        username: (await this.server.db.getUsername(id))!,
        is_moderator: moderators.has(id),
        is_banned: false,
      });
    }
    for (const id of banned_users) {
      members.push({
        user_id: id,
        username: (await this.server.db.getUsername(id))!,
        is_moderator: false,
        is_banned: true,
      });
    }
    return success({ channel_name, members });
  }

  /**
   * Return an array of Channel Data of all the Channels the User is currently in
   * The data contains the displayname, the ID, and the amount of Users and Messages
   */
  async onClientShowChannels(_ws: IWebSocket, _req: ShowChannelsRequest): Promise<Response<ShowChannelsResponse>> {
    debug('Received ShowChannels Request: %o', _req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    const data_array = [];
    if (await this.server.db.userExists(this.currentUserID)) {
      const channel_ids = (await this.server.db.getPermissions(this.currentUserID))!;
      for (const c_id of channel_ids) {
        if (await this.server.db.channelExists(c_id)) {
          const c_data = {
            name: (await this.server.db.getChannelDisplay(c_id))!,
            id: c_id,
            user_count: (await this.server.db.getChannelUserCount(c_id))!,
            message_count: (await this.server.db.getChannelMessageCount(c_id))!,
          };
          data_array.push(c_data);
        }
      }
    }
    return success({ channels: data_array });
  }

  /**
   * Return an array of invite Data of all the sent invites to this user
   * The data contains the displayname, the channel ID, the user ID and the user email
   */
  async onClientShowInvites(_ws: IWebSocket, _req: ShowInvitesRequest): Promise<Response<ShowInvitesResponse>> {
    debug('Received ShowInvites Request: %o', _req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    const data_array = [];
    if (await this.server.db.userExists(this.currentUserID)) {
      const invites = (await this.server.db.getReceivedInvitesFrom(this.currentUserID))!;
      const channels = invites[1];
      const inviting_userIDs = invites[0];
      for (let i = 0; i < channels.length; i++) {
        const invite_data = {
          channel_name: (await this.server.db.getChannelDisplay(channels[i]!))!,
          channel_id: channels[i]!,
          inviting_username: (await this.server.db.getUsername(inviting_userIDs[i]!))!,
          inviting_email: (await this.server.db.getEmailOfUser(inviting_userIDs[i]!))!,
          inviting_userID: inviting_userIDs[i]!,
        };
        data_array.push(invite_data);
      }
    }
    return success({ invites: data_array });
  }

  /**
   * Make a new channel with a given ID and name. Also make it the user's new active channel
   */
  async onClientCreateChannelRequest(
    _ws: IWebSocket,
    req: CreateChannelRequest,
  ): Promise<Response<CreateChannelResponse>> {
    debug('Received CreateChannel Request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    // if (await this.server.db.channelExists(req.channel_id)) {
    //   return failure('Channel already exists');
    // } else if (req.displayname === 'undefined' || req.displayname === '') {
    //   return failure('Weird channel name');
    // } else {
    // const newID = generateSnowflake();
    const channel_id = await this.server.db.addChannel(req.displayname, req.channelType);

    if (channel_id === undefined) return failure('Adding of channel failed');
    await this.server.db.addUserToChannel(this.currentUserID, channel_id);
    await this.server.db.addModeratorToChannel(this.currentUserID, channel_id); //the creator of a channel is always a moderator
    // await this.server.db.setActiveChannel(this.currentUserID, newID);
    // const UserChannelInformation: (string[] | number[])[] = await getChannelInformationOfUser(
    //   this.server,
    //   this.currentEmail,
    // );
    return success({ channel_id: channel_id });
    // this.sendResponse(req.id, 'create_success', UserChannelInformation.concat([req.channel_id]));
    // }
  }

  /**
   * Make a request to join a channel
   * The request contains a ChannelIdentifier of the Channel they want to join
   */
  async onClientChannelAskToJoinRequest(
    _ws: IWebSocket,
    req: ChannelAskToJoinRequest,
  ): Promise<Response<ChannelAskToJoinResponse>> {
    debug('Received ChannelJoin request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    // Translate the User Input to the corresponding Channel, or {} if no Channel matches
    // WARNING: The channel is not necessarily in their joinedChannels!
    const channel_ids = await this.SnowflakeFromChannelIdentifier(req.channel_id, true);
    if (channel_ids.size === 0) {
      return failure('Invalid channel id');
    } else if (channel_ids.size >= 2) {
      return failure('Multiple channels selected');
    }
    const channel_id: Snowflake = Array.from(channel_ids.values())![0]!;
    const channelType: ChannelType = (await this.server.db.getChannelType(channel_id))!;

    // Email is already in channel
    if (await this.server.db.hasPermission(this.currentUserID, channel_id)) {
      return failure('Already in channel');
    }

    // Email is banned
    if ((await this.server.db.getChannelBannedUsers(channel_id))?.has(this.currentUserID)) {
      return failure('You are banned');
    }

    const channelName = (await this.server.db.getChannelDisplay(channel_id)) || 'Unknown';

    if (channelType === ChannelType.public) {
      await this.server.db.addUserToChannel(this.currentUserID, channel_id);

      const channelParticipants = await this.server.db.getChannelParticipants(channel_id);

      if (channelParticipants === undefined) return failure('UNEXPECTED');

      const joiningName = (await this.server.db.getUsername(this.currentUserID)) || 'Unknown';

      for (const client of Array.from(this.server.connectedClients)) {
        if (
          client.currentUserID !== null &&
          client.currentUserID !== this.currentUserID &&
          channelParticipants.has(client.currentUserID) &&
          (await this.server.db.getChannelModerators(channel_id))!.has(client.currentUserID)
        ) {
          debug('Notified %o of new join request', client.currentUserID);
          client.sendNotification('newJoin', {
            channel_name: channelName,
            channel_id: channel_id,
            joining_id: this.currentUserID,
            joining_name: joiningName,
          });
        }
      }
    } else if (channelType === ChannelType.requestOnly) {
      // Email is already in join requests
      if (await this.server.db.hasJoinRequest(this.currentUserID, channel_id)) {
        return failure('Already sent a join request');
      }
      await this.server.db.addUserToJoinRequests(this.currentUserID, channel_id);
      // this.sendResponse(req.id, 'join_request_success', req.channel_id);

      const channelParticipants = await this.server.db.getChannelParticipants(channel_id);

      if (channelParticipants === undefined) return failure('UNEXPECTED');

      const joiningName = (await this.server.db.getUsername(this.currentUserID)) || 'Unknown';

      for (const client of Array.from(this.server.connectedClients)) {
        if (
          client.currentUserID !== null &&
          client.currentUserID !== this.currentUserID &&
          channelParticipants.has(client.currentUserID) &&
          (await this.server.db.getChannelModerators(channel_id))!.has(client.currentUserID)
        ) {
          debug('Notified %o of new join request', client.currentUserID);
          client.sendNotification('newJoinRequest', {
            channel_name: channelName,
            channel_id: channel_id,
            joining_id: this.currentUserID,
            joining_name: joiningName,
          });
        }
      }
    } else {
      return failure('This server can only be joined by being invited');
    }

    return success({ channelType: channelType, channel_id: channel_id, display: channelName });
  }

  /**
   * Accept the JoinRequest of the UserID to the ChannelID
   * Add this User to the ChannelParticipants, remove them from JoinRequests, and Notify the Channel
   */
  async onClientChannelAcceptRequest(_ws: IWebSocket, req: ChannelAcceptRequest): Promise<Response<void>> {
    debug('Received ChannelAccept request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    // Translate the User Input to the corresponding Channel, or 0n if no Channel matches
    const channel_ids = await this.SnowflakeFromChannelIdentifier(req.channel_id);
    if (channel_ids.size === 0) {
      return failure('Invalid channel id');
    } else if (channel_ids.size >= 2) {
      return failure('Multiple channels selected');
    }
    const channel_id: Snowflake = Array.from(channel_ids.values())![0]!;

    // Translate the User Input to the corresponging User
    const user_ids = await this.SnowflakeFromUserIdentifier(
      req.joining_id,
      await this.server.db.getChannelJoinRequests(channel_id),
    );
    if (user_ids.size === 0) {
      return failure('No join requested');
    } else if (user_ids.size >= 2) {
      return failure('Multiple users selected');
    }
    const joining_id: Snowflake = Array.from(user_ids.values())![0]!;

    if (await this.server.db.hasPermission(joining_id, channel_id)) {
      return failure('user already in channel');
    } else if (!(await this.server.db.hasJoinRequest(joining_id, channel_id))) {
      return failure('Invalid email');
    } else if (!(await this.server.db.getChannelModerators(channel_id))!.has(this.currentUserID)) {
      return failure('Moderator required');
    } else {
      // Add the user to the channel
      await this.server.db.addUserToChannel(joining_id, channel_id);
      // await this.server.db.setActiveChannel(req.joiningEmail, req.channel_id);
      // this.sendResponse(req.id, 'accept_success');
      const channelname = (await this.server.db.getChannelDisplay(channel_id)) || 'Unknown';
      const acceptingName = (await this.server.db.getUsername(this.currentUserID)) || 'Unknown';
      const channelParticipants = await this.server.db.getChannelParticipants(channel_id);
      if (typeof channelParticipants === 'undefined') {
        return failure('Invalid channel id');
      }

      // Send response to the joining client and all other clients
      const joiningName = (await this.server.db.getUsername(joining_id)) || 'Unknown';
      for (const client of Array.from(this.server.connectedClients)) {
        if (client.currentUserID !== null && channelParticipants.has(client.currentUserID)) {
          client.sendNotification('newJoinRequestAccepted', {
            channel_name: channelname,
            channel_id: channel_id,
            joiningName: joiningName,
            acceptingName: acceptingName,
          });
          if (client.currentUserID !== null && client.currentUserID === req.joining_id) {
            // Show Last Channel Messages to the joining user
            // await client.sendLastMessages(req.channel_id, req.joiningEmail);
            // return;
          }
        }
      }
      return success(undefined);
    }
  }

  /**
   * Reject the JoinRequest of the UserID to the ChannelID
   * Remove them from JoinRequests, and Notify the Channel
   */
  async onClientChannelRejectRequest(ws: IWebSocket, req: ChannelRejectRequest): Promise<Response<void>> {
    debug('Received ChannelReject request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    // Translate the User Input to the corresponding Channel, or 0n if no Channel matches
    const channel_ids = await this.SnowflakeFromChannelIdentifier(req.channel_id);
    if (channel_ids.size === 0) {
      return failure('Invalid channel id');
    } else if (channel_ids.size >= 2) {
      return failure('Multiple channels selected');
    }
    const channel_id: Snowflake = Array.from(channel_ids.values())![0]!;

    // Translate the User Input to the corresponging User
    const user_ids = await this.SnowflakeFromUserIdentifier(
      req.joining_id,
      await this.server.db.getChannelJoinRequests(channel_id),
    );
    if (user_ids.size === 0) {
      return failure('No join requested');
    } else if (user_ids.size >= 2) {
      return failure('Multiple users selected');
    }
    const joining_id: Snowflake = Array.from(user_ids.values())![0]!;

    if (!(await this.server.db.hasJoinRequest(joining_id, channel_id))) {
      return failure('Invalid email');
    } else if (!(await this.server.db.getChannelModerators(channel_id))?.has(this.currentUserID)) {
      // You need Moderation-permissions to Accept and Reject joinRequests
      return failure('Moderator required');
    } else if ((await this.server.db.getChannelParticipants(channel_id))?.has(joining_id)) {
      return failure('Already in channel');
    }

    // remove Join Request van User en Channel
    const result = await this.server.db.removeBothJoinRequests(channel_id, joining_id);
    if (!result) return failure('Invalid email');

    // Succesvolle remove
    // this.sendResponse(req.id, 'reject_success');
    const channelParticipants = await this.server.db.getChannelParticipants(channel_id);
    if (typeof channelParticipants === 'undefined') {
      return failure('Invalid channel id');
    }

    const channelname = (await this.server.db.getChannelDisplay(channel_id)) || 'Unknown';
    const rejectingName = (await this.server.db.getUsername(this.currentUserID)) || 'Unknown';
    const joiningName = (await this.server.db.getUsername(joining_id)) || 'Unknown';
    for (const client of Array.from(this.server.connectedClients)) {
      if (client.currentUserID !== null && channelParticipants.has(client.currentUserID)) {
        client.sendNotification('newJoinRequestRejected', {
          channel_name: channelname,
          channel_id: channel_id,
          joiningName: joiningName,
          rejectingName: rejectingName,
        });
      } else if (client.currentUserID === joining_id) {
        client.sendNotification('newPersonalJoinRequestRejected', {
          channel_name: channelname,
          channel_id: channel_id,
        });
      }
    }
    return success(undefined);
  }

  async onClientInviteRequest(_ws: IWebSocket, req: InviteRequest): Promise<Response<void>> {
    debug('Received invite request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    // Translate the User Input to the corresponding Channel, or 0n if no Channel matches
    const channel_ids = await this.SnowflakeFromChannelIdentifier(req.channelID);
    if (channel_ids.size === 0) {
      return failure('Invalid channel id');
    } else if (channel_ids.size >= 2) {
      return failure('Multiple channels selected');
    }
    const channel_id: Snowflake = Array.from(channel_ids.values())![0]!;

    if (!(await this.server.db.channelExists(channel_id))) return failure('Channel does not exist.');

    // Get Receiver ID
    const userIDs = await this.SnowflakeFromUserIdentifier(req.joining_userID);

    if (userIDs.size !== 1) return failure('Unable to identify receiver');

    const joining_userID = Array.from(userIDs)[0]!;

    if (await this.server.db.existsInvite(this.currentUserID, joining_userID)) return failure('Invite already sent.');

    if ((await this.server.db.getChannelParticipants(channel_id))!.has(joining_userID))
      return failure('User already in channel!');

    if (!(await this.server.db.getChannelModerators(channel_id))?.has(this.currentUserID))
      return failure('Sender is not a moderator!');

    /*if ((await this.server.db.getChannelType(req.channelID))! === ChannelType.public)
      return failure('Public channels do not support invites!');

    if ((await this.server.db.getChannelType(req.channelID))! === ChannelType.requestOnly)
      return failure('Request-only channels do not support invites!');*/

    if ((await this.server.db.getChannelType(channel_id))! === ChannelType.DM)
      return failure('Direct channels do not support invites!');

    if (!(await this.server.db.addInvite(this.currentUserID, joining_userID, channel_id)))
      return failure('Failed to send invite!');

    for (const client of this.server.connectedClients) {
      if (client.currentUserID === joining_userID) {
        client.sendNotification('newInvite', {
          channel_id: channel_id,
          channel_name: (await this.server.db.getChannelDisplay(channel_id))!,
          senderName: (await this.server.db.getUsername(this.currentUserID))!,
        });
      }
    }
    return success(undefined);
  }

  async onClientAcceptInviteRequest(
    _ws: IWebSocket,
    req: AcceptInviteRequest,
  ): Promise<Response<AcceptInviteResponse>> {
    debug('Received accept invite request: %o', req);

    if (this.currentUserID === null) {
      return failure('Login required');
    }

    // Get Channel ID
    const channelIDs = await this.SnowflakeFromChannelIdentifier(req.channelID, true);

    if (channelIDs.size !== 1) return failure('Unable to identify channel');

    const channelID = Array.from(channelIDs)[0]!;

    if (!(await this.server.db.channelExists(channelID))) return failure('Channel does not exist.');

    const invites = (await this.server.db.getInvitesIn(channelID))!;
    let invite_in_channel = false;
    const inviting_IDs = new Set<Snowflake>();
    for (const invite of invites) {
      if (invite[1] === this.currentUserID) invite_in_channel = true;
      inviting_IDs.add(invite[0]);
    }

    if (!invite_in_channel) return failure('Invite does not exist');

    if (!(await this.server.db.addUserToChannel(this.currentUserID, channelID)))
      return failure('failed to join channel');

    for (const inviting_ID of inviting_IDs) {
      if (!(await this.server.db.deleteInvite(inviting_ID, this.currentUserID, channelID)))
        return failure('Unable to remove invite');
    }

    const channelParticipants = await this.server.db.getChannelParticipants(channelID);

    if (channelParticipants === undefined) return failure('UNEXPECTED');

    const joiningName = (await this.server.db.getUsername(this.currentUserID)) || 'Unknown';

    const channelName = (await this.server.db.getChannelDisplay(channelID)) || 'Unknown';
    const channelType = (await this.server.db.getChannelType(channelID))!;

    for (const client of Array.from(this.server.connectedClients)) {
      if (
        client.currentUserID !== null &&
        client.currentUserID !== this.currentUserID &&
        channelParticipants.has(client.currentUserID) &&
        (await this.server.db.getChannelModerators(channelID))!.has(client.currentUserID)
      ) {
        debug('Notified %o of new join request', client.currentUserID);
        client.sendNotification('newJoin', {
          channel_name: channelName,
          channel_id: channelID,
          joining_id: this.currentUserID,
          joining_name: joiningName,
        });
      }
    }

    return success({ channelType: channelType, channel_id: channelID, display: channelName });
  }

  /**
   * Helperfunction that returns the last messages
   * Returns an array of messageData for the switchCommand
   */
  private async returnLastMessages(channelID: Snowflake): Promise<Array<MessageData>> {
    const K = 10;
    const messages: Snowflake[] | undefined = await this.server.db.getChannelMessages(channelID, K);
    if (messages === undefined) {
      debug('Failed to get messages from channel with ID %d', channelID);
      return new Array<MessageData>();
    }

    const messageArray = new Array<MessageData>();
    for (const i of messages.reverse()) {
      // Text Message
      if (await this.server.db.isTextMessage(i)) {
        const sender = await this.server.db.getSender(i);
        if (sender === undefined) {
          debug('Fetching of sender failed');
          return new Array<MessageData>();
        }
        const content = await this.server.db.getContent(i);
        if (content === undefined) {
          debug('Fetching of content failed');
          return new Array<MessageData>();
        }
        const author: string = (await this.server.db.getUsername(sender)) || 'deleted';
        const messageData: MessageData = { id: i, type: 'text', author: author, authorID: sender, message: content };
        messageArray.push(messageData);
        // File Message
      } else if (await this.server.db.isFileMessage(i)) {
        const sender = await this.server.db.getSender(i);
        if (sender === undefined) {
          debug('Fetching of sender failed');
          return new Array<MessageData>();
        }
        const author: string = (await this.server.db.getUsername(sender)) || 'deleted';
        const messageData: MessageData = { id: i, type: 'file', author: author, authorID: sender };
        messageArray.push(messageData);
      } else debug('Invalid message type!');
    }
    return messageArray;
  }

  /**
   * Unsubscribe user from a channel
   * If
   */
  async onClientChannelLeaveRequest(_ws: IWebSocket, req: ChannelLeaveRequest): Promise<Response<void>> {
    debug('Received ChannelLeave Request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    if (!(await this.server.db.hasPermission(this.currentUserID, req.channel_id))) {
      return failure('Not in channel');
    }

    const channel_type = await this.server.db.getChannelType(req.channel_id);
    if (channel_type === undefined) {
      return failure("Channel doesn't exist");
    }

    const channelParticipants = await this.server.db.getChannelParticipants(req.channel_id);
    if (channelParticipants === undefined) {
      return failure('Channel has no users');
    }
    const username = await this.server.db.getUsername(this.currentUserID);
    if (username === undefined) {
      return failure('No username');
    }

    const channelname = await this.server.db.getChannelDisplay(req.channel_id);
    if (channelname === undefined) {
      return failure('No channelname');
    }

    for (const client of this.server.connectedClients) {
      if (client.currentUserID !== null && channelParticipants.has(client.currentUserID)) {
        client.sendNotification('newLeave', {
          username: username,
          channel_id: req.channel_id,
          channel_name: channelname,
        });
      }
    }

    if (channel_type !== ChannelType.DM) {
      await this.verifyLeaveAdminTransfer(req.channel_id);
      await this.server.db.removeUserFromChannel(this.currentUserID, req.channel_id);
      await this.server.db.removeModeratorFromChannel(this.currentUserID, req.channel_id);
    } else {
      for (const partcipant of channelParticipants) {
        await this.server.db.removeUserFromChannel(partcipant, req.channel_id);
        await this.server.db.removeModeratorFromChannel(partcipant, req.channel_id);
      }
    }

    // const UserChannelInformation: (string[] | number[])[] = await getChannelInformationOfUser(
    // this.server,
    // this.currentEmail,
    // );
    return success(undefined);
  }

  /**
   * Switch to another active Channel
   */
  async onClientChannelSwitchRequest(
    _ws: IWebSocket,
    req: ChannelSwitchRequest,
  ): Promise<Response<ChannelSwitchResponse>> {
    debug('Received ChannelSwitch request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    // Translate the User Input to the corresponding Channel, or 0n if no Channel matches
    const channel_ids: Set<Snowflake> = await this.SnowflakeFromChannelIdentifier(req.channel_id);
    if (channel_ids.size === 0) {
      return failure('Invalid channel id');
    } else if (channel_ids.size >= 2) {
      return failure('Multiple channels selected');
    }
    const channel_id: Snowflake = Array.from(channel_ids.values())![0]!;

    if ((await this.server.db.getChannelBannedUsers(channel_id))?.has(this.currentUserID))
      return failure('You are banned from this channel');
    if (!(await this.server.db.getChannelParticipants(channel_id))?.has(this.currentUserID))
      return failure('You are not in this channel');
    if (channel_id === req.current_channel) return failure('Already in channel');

    const channelName: string = (await this.server.db.getChannelDisplay(channel_id))!;

    const messageData = await this.returnLastMessages(channel_id);
    return success({ channel_id: channel_id, channel_name: channelName, last_messages: messageData });
  }

  /**
   * Check if a certain channel still has users in it
   */
  async onClientChannelAliveRequest(_ws: IWebSocket, req: ChannelAliveRequest): Promise<Response<void>> {
    debug('Received ChannelAlive Request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    const result = await this.server.db.channelExists(req.channel_id);
    switch (result) {
      case true: {
        return success(undefined);
      }
      case false: {
        return failure('Channel not alive');
      }
      case undefined: {
        return failure('Fetching of channel failed');
      }
    }
  }

  onClientClose(code: number, reason: Buffer) {
    debug('Client closed connection: %d: %s', code, reason.toString());

    this.server.connectedClients.delete(this);
  }
  /**
   * Makes a user a moderator of the channel
   * The server receives a request containing the Channel Identifier and User ID
   * @param _ws
   * @param req Request containing Channel Identifier and User ID
   * @returns
   */
  async onClientMakeModeratorRequest(_ws: IWebSocket, req: MakeModeratorRequest): Promise<Response<void>> {
    debug('Received MakeModerator request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    // Translate the User Input to the corresponding Channel, or 0n if no Channel matches
    const channel_ids = await this.SnowflakeFromChannelIdentifier(req.channel_id);
    if (channel_ids.size === 0) {
      return failure('Invalid channel id');
    } else if (channel_ids.size >= 2) {
      return failure('Multiple channels selected');
    }
    const channel_id: Snowflake = Array.from(channel_ids.values())![0]!;

    if (!(await this.server.db.isModerator(this.currentUserID, channel_id))) {
      return failure('Not a moderator');
    }
    const user_ids = await this.SnowflakeFromUserIdentifier(
      req.new_moderator_id,
      await this.server.db.getChannelParticipants(channel_id),
    );
    if (user_ids.size === 0) {
      return failure('New moderator not in channel');
    } else if (user_ids.size >= 2) {
      return failure('Multiple users selected');
    }
    const new_moderator_id: Snowflake = Array.from(user_ids.values())![0]!;

    if ((await this.server.db.getChannelModerators(channel_id))?.has(new_moderator_id)) {
      return failure('Already moderator');
    }

    const channelParticipants = await this.server.db.getChannelParticipants(channel_id);
    if (typeof channelParticipants === 'undefined') {
      return failure('Invalid channel id');
    }

    const username: string = (await this.server.db.getUsername(this.currentUserID)) || 'Unknown';
    if (username === 'Unknown') {
      console.error('ERROR - MakeModeratorRequest had ' + this.currentUserID.toString() + ' executor?!');
    }

    const channelname = (await this.server.db.getChannelDisplay(channel_id)) || 'Unknown';
    const newModeratorName = (await this.server.db.getUsername(new_moderator_id)) || 'Unknown';
    for (const client of Array.from(this.server.connectedClients)) {
      if (client.currentUserID !== null && channelParticipants.has(client.currentUserID)) {
        client.sendNotification('newModerator', {
          author: username,
          channel_id: channel_id,
          channel_name: channelname,
          new_moderator: newModeratorName,
        });
      }
    }

    await this.server.db.addModeratorToChannel(new_moderator_id, channel_id);

    return success(undefined);
  }

  /**
   * Requested to remove a member-User from a given Channel
   * @param _ws
   * @param req The request containing the UserIdentifier and the ChannelIdentifier
   * @returns ServerResponse containing success or failed
   */
  async onClientBanUserRequest(_ws: IWebSocket, req: BanUserRequest): Promise<Response<void>> {
    debug('Received Ban request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    // Translate the User Input to the corresponding Channel, or {} if no Channel matches
    const channel_ids = await this.SnowflakeFromChannelIdentifier(req.channel_id);
    if (channel_ids.size === 0) {
      return failure('Invalid channel id');
    } else if (channel_ids.size >= 2) {
      return failure('Multiple channels selected');
    }
    const channel_id: Snowflake = Array.from(channel_ids.values())![0]!;

    if (!(await this.server.db.getChannelModerators(channel_id))?.has(this.currentUserID)) {
      return failure('Insufficient permission');
    }

    const user_ids = await this.SnowflakeFromUserIdentifier(
      req.user_to_ban,
      await this.server.db.getChannelParticipants(channel_id),
    );
    if (user_ids.size === 0) {
      return failure('user_to_ban not in channel');
    } else if (user_ids.size >= 2) {
      return failure('Multiple users selected');
    }
    const user_to_ban: Snowflake = Array.from(user_ids.values())![0]!;

    if (!(await this.server.db.getChannelParticipants(channel_id))?.has(user_to_ban)) {
      return failure('user_to_ban not in channel');
    }
    if ((await this.server.db.getChannelModerators(channel_id))?.has(user_to_ban)) {
      return failure('Cannot ban moderator');
    }

    // Ban the User from the Channel
    await this.server.db.removeUserFromChannel(user_to_ban, channel_id);
    await this.server.db.addBannedUserToChannel(user_to_ban, channel_id);

    const channelParticipants = await this.server.db.getChannelParticipants(channel_id);
    if (typeof channelParticipants === 'undefined') return failure('UNEXPECTED');

    const moderatorName = (await this.server.db.getUsername(this.currentUserID)) || 'Unknown';
    const bannedName = (await this.server.db.getUsername(user_to_ban)) || 'Unknown';
    const channelName = (await this.server.db.getChannelDisplay(channel_id)) || 'Unknown';

    for (const client of Array.from(this.server.connectedClients)) {
      if (client.currentUserID !== null && channelParticipants.has(client.currentUserID)) {
        client.sendNotification('newBan', {
          moderatorName: moderatorName,
          channel_id: channel_id,
          channel_name: channelName,
          bannedName: bannedName,
        });
      } else if (client.currentUserID === user_to_ban) {
        client.sendNotification('newPersonalBan', {
          channel_name: channelName,
          channel_id: channel_id,
        });
      }
    }
    return success(undefined);
  }

  /**
   * Request to Unban a User from a Channel
   * @param req The request containing a UserIdentifier and a ChannelIdentifier
   */
  async onClientUnBanUserRequest(_ws: IWebSocket, req: UnbanUserRequest): Promise<Response<void>> {
    debug('Received Unban request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    // Translate the User Input to the corresponding Channel, or {} if no Channel matches
    const channel_ids = await this.SnowflakeFromChannelIdentifier(req.channel_id);
    if (channel_ids.size === 0) {
      return failure('Invalid channel id');
    } else if (channel_ids.size >= 2) {
      return failure('Multiple channels selected');
    }
    const channel_id: Snowflake = Array.from(channel_ids.values())![0]!;

    if (!(await this.server.db.getChannelModerators(channel_id))?.has(this.currentUserID)) {
      return failure('Insufficient permission');
    }

    const user_ids = await this.SnowflakeFromUserIdentifier(
      req.user_to_unban,
      await this.server.db.getChannelBannedUsers(channel_id),
    );
    if (user_ids.size === 0) {
      return failure('user_to_unban not in channel');
    } else if (user_ids.size >= 2) {
      return failure('Multiple users selected');
    }
    const user_to_unban: Snowflake = Array.from(user_ids.values())![0]!;

    if (!(await this.server.db.getChannelBannedUsers(channel_id))?.has(user_to_unban)) {
      return failure('User not banned');
    }

    await this.server.db.removeBannedUserFromChannel(user_to_unban, channel_id);

    const channelParticipants = await this.server.db.getChannelParticipants(channel_id);
    if (typeof channelParticipants === 'undefined') return failure('UNEXPECTED');

    const moderatorName = (await this.server.db.getUsername(this.currentUserID)) || 'Unknown';
    const channelName = (await this.server.db.getChannelDisplay(channel_id)) || 'Unkown';
    const unbannedName = (await this.server.db.getUsername(user_to_unban)) || 'Unkown';

    for (const client of Array.from(this.server.connectedClients)) {
      if (client.currentUserID !== null && channelParticipants.has(client.currentUserID)) {
        client.sendNotification('newUnban', {
          moderatorName: moderatorName,
          channel_id: channel_id,
          channel_name: channelName,
          unbannedName: unbannedName,
        });
      } else if (client.currentUserID === user_to_unban) {
        client.sendNotification('newPersonalUnban', {
          channel_name: channelName,
          channel_id: channel_id,
        });
      }
    }

    return success(undefined);
  }

  async onClientRemoveMessagesRequest(_ws: IWebSocket, req: RemoveMessagesRequest): Promise<Response<void>> {
    debug('Received RemoveMessages request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    // Translate the User Input to the corresponding Channel, or {} if no Channel matches
    const channel_ids = await this.SnowflakeFromChannelIdentifier(req.channel_id);
    if (channel_ids.size === 0) {
      return failure('Invalid channel id');
    } else if (channel_ids.size >= 2) {
      return failure('Multiple channels selected');
    }
    const channel_id: Snowflake = Array.from(channel_ids.values())![0]!;

    if (!(await this.server.db.getChannelModerators(channel_id))?.has(this.currentUserID)) {
      return failure('Insufficient permission');
    }

    const user_ids = await this.SnowflakeFromUserIdentifier(req.user_id);
    console.log('TODO: onClientRemoveMessagesRequest en SnowflakeFromUserIdentifier');
    // TODO: Een Set van UserIDs van alle gebruikers die ooit een bericht gestuurd hebben in dit kanaal

    if (user_ids.size === 0) {
      return failure('Unknown user');
    } else if (user_ids.size >= 2) {
      return failure('Multiple users selected');
    }
    const user_id: Snowflake = Array.from(user_ids.values())![0]!;

    if ((await this.server.db.getChannelModerators(channel_id))?.has(user_id)) {
      return failure('Cannot delete message from moderator');
    }
    if (!(await this.server.db.userExists(user_id))) {
      return failure('Unknown user');
    }

    await this.server.db.removeMessagesOfUserInChannel(user_id, channel_id);

    const channelParticipants = await this.server.db.getChannelParticipants(channel_id);
    if (typeof channelParticipants === 'undefined') return failure('UNEXPECTED');

    const moderatorName = (await this.server.db.getUsername(this.currentUserID)) || 'Unknown';
    const channelName = (await this.server.db.getChannelDisplay(channel_id)) || 'Unknown';
    const removedName = (await this.server.db.getUsername(user_id)) || 'Unknown';

    for (const client of Array.from(this.server.connectedClients)) {
      if (client.currentUserID !== null && channelParticipants.has(client.currentUserID)) {
        client.sendNotification('newRemoveMessages', {
          moderatorName: moderatorName,
          channel_id: channel_id,
          channel_name: channelName,
          removedName: removedName,
        });
      }
    }
    return success(undefined);
  }

  async onClientLookupRequest(_ws: IWebSocket, req: LookupRequest): Promise<Response<LookupMessageResult>> {
    debug('Received Lookup Request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    if (!(await this.server.db.hasPermission(this.currentUserID, req.channel_id))) {
      return failure('Not in channel');
    }

    let search_type: 'before' | 'after' | 'around' | undefined = undefined;
    let search_id = undefined;
    if (req.before) {
      search_type = 'before';
      search_id = req.before;
    } else if (req.after) {
      search_type = 'after';
      search_id = req.after;
    } else if (req.around) {
      search_type = 'around';
      search_id = req.around;
    }
    // Get the desired messages
    const messages = await this.server.db.messageLookup(req.channel_id, req.amount, search_type, search_id);

    if (messages === undefined) return failure('fetching of messages failed');
    const looked_up_message: LookupMessageResult = [];
    // Get information of each message
    for (const msg of messages) {
      const sender = await this.server.db.getSender(msg);
      if (sender === undefined) return failure('Fetching of sender failed');
      const nick = await this.server.db.getUsername(sender);
      if (typeof nick === 'undefined') {
        throw 'this should not happen!';
      }

      const channelID = await this.server.db.getChannelOfMessage(msg);
      if (channelID === undefined) return failure('Fetching of channel failed');

      const date = await this.server.db.getTimestamp(msg);
      if (date === undefined) return failure('Fetching of date failed');

      // For text messages
      if (await this.server.db.isTextMessage(msg)) {
        const text = await this.server.db.getContent(msg);
        if (text === undefined) return failure('Fetching of content failed');

        const pmsg: ProtoTextMessage = {
          channelID: channelID,
          id: msg,
          message_type: 'TextMessage',
          sendAtUtcTimestamp: date.getTime(),
          senderID: sender,
          text: text,
          senderNick: nick,
        };
        looked_up_message.push(pmsg);
      }
      // For file messages
      else if (await this.server.db.isFileMessage(msg)) {
        const path = await this.server.db.getFilepath(msg);
        if (path === undefined) return failure('Fetching of path failed');

        const pmsg: ProtoFileMessage = {
          channelID: channelID,
          id: msg,
          message_type: 'FileMessage',
          sendAtUtcTimestamp: date.getTime(),
          senderID: sender,
          path: path,
          senderNick: nick,
        };
        looked_up_message.push(pmsg);
      }
      // For direct messages
      else if (await this.server.db.isDirectMessage(msg)) {
        const salt = await this.server.db.getSaltOfDirectMessage(msg);
        if (salt === undefined) return failure('Fetching of salt failed');
        const ciphertext = await this.server.db.getCipherTextOfDirectMessage(msg);
        if (ciphertext === undefined) return failure('Fetching of cipher text failed');
        const nonce = await this.server.db.getNonceOfDirectMessage(msg);
        if (nonce === undefined) return failure('Fetching of nonce failed');
        const content = { salt, ciphertext, nonce };

        const channel_participants = await this.server.db.getChannelParticipants(channelID);
        if (channel_participants === undefined) {
          return failure('Fetching of channel participants failed');
        }
        let user_id = 0n;
        for (const channel_participant of channel_participants) {
          if (channel_participant !== this.currentUserID) {
            user_id = channel_participant;
          }
        }

        const public_key = await this.server.db.getEncryptionPublicKey(user_id);
        if (public_key === undefined) return failure('Fetching of public key failed');

        const pmsg: ProtoDirectMessage = {
          channelID: channelID,
          id: msg,
          message_type: 'DirectMessage',
          public_key: public_key,
          sendAtUtcTimestamp: date.getTime(),
          senderID: sender,
          message: content,
          senderNick: nick,
        };
        looked_up_message.push(pmsg);
      }
    }
    return success(looked_up_message);

    // aan database vragen om rond datum bericht terug te geven
  }

  /**
   * Verwerkt signuprequest:
   * -voegt de user toe aan de database, een user heeft een nickname, email, wachtwoord en termination date
   * @param req a request containing id, method, email of the sender, channel id and password
   */
  async onClientSignUpRequest(_ws: IWebSocket, req: SignUpRequest): Promise<Response<SignUpResponse>> {
    // debug('Received SignUp Request: %o', req); Hmm, this shows the Password?
    if (this.currentUserID !== null) {
      return failure('Already logged in');
    }
    try {
      const userExists = (await this.server.db.getUserByEmail(req.email)) !== undefined;
      if (userExists) {
        return failure('Email already registered');
      }
    } catch (_e) {
      // return failure('Email already registered');
    }
    const nickname = req.nickname;
    const newID = await this.server.db.addUser(
      nickname,
      req.email,
      req.publicKey,
      req.salt,
      req.privateKey,
      30,
      true,
      req.encryptionPublicKey,
    );
    if (newID === undefined) {
      return failure('Email already registered');
    }
    this.currentUserID = newID; // Logt ook in
    this.server.connectedClients.add(this);

    return success({ user_id: newID });
  }

  /**
   * Verwerkt sentFileRequest:
   * -slaagt de file op in de database en stuurt een melding met de id om dit .txt file op te vragen naar de andere users van dit channel.
   * @param req a request containing an id, method, channel id, email of the sender, and the attributes of the compressed file
   */
  async onClientSentFileRequest(_ws: IWebSocket, req: SentFileRequest): Promise<Response<Snowflake>> {
    debug('Received SendFile Request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    const currentChannel = req.channel_id; //await this.server.db.getActiveChannel(req.email);

    if (!(await this.server.db.hasPermission(this.currentUserID, req.channel_id))) {
      return failure('Not in channel');
    }

    const id = await this.server.db.sendFileMessage(
      this.currentUserID,
      currentChannel,
      Uint8Array.from(req.bits),
      req.bitLength,
      req.frequencyTable,
      req.filename,
    );
    if (id === undefined) {
      return failure('Channel does not exist');
    }

    const channelParticipants = await this.server.db.getChannelParticipants(currentChannel);
    if (typeof channelParticipants === 'undefined') {
      return failure('Channel does not exist');
    }

    const username = (await this.server.db.getUsername(this.currentUserID)) || 'Unknown';
    const channelname = (await this.server.db.getChannelDisplay(currentChannel)) || 'Unknown';
    for (const client of Array.from(this.server.connectedClients)) {
      if (
        client.currentUserID !== null &&
        client.currentUserID !== this.currentUserID &&
        channelParticipants.has(client.currentUserID)
      ) {
        client.sendNotification('newFileMessage', {
          author: username,
          author_id: Number(this.currentUserID),
          channel_id: currentChannel,
          channel_name: channelname,
          file_id: id,
        });
      }
    }
    return success(id);
  }

  // returnt boolean om te testen
  async onClientAskFileRequest(_ws: IWebSocket, req: AskFileRequest): Promise<Response<encodedFile>> {
    debug('Received AskFile Request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    // debug('Received ask file request: %o', req);
    const fileAsMessage = await this.server.db.isFileMessage(req.message_id);
    if (!fileAsMessage) {
      return failure('File does not exist');
    }
    // const fileChannelNr = fileAsMessage._channelID;
    // const userChannelId = req.channel_id; //await this.server.db.getActiveChannel(req.email); // wat als active channel null is? kan dan niet vergeleken worden
    const channel = await this.server.db.getChannelOfMessage(req.message_id);
    if (channel === undefined) return failure('Fetching of channel failed');
    if (!(await this.server.db.hasPermission(this.currentUserID, channel))) {
      return failure('No permission');
    }
    const message = await this.server.db.getFileFromDatabase(req.message_id);
    if (!message) {
      return failure('File does not exist');
    }
    const [data, data_length, frequency_table, file_name] = message;

    return success({
      data,
      data_length,
      file_name,
      frequency_table,
    });
  }
  /**
   * Verwerkt DeleteRequest:
   * -verwijderd de user en zijn berichten uit de database
   * @param req a request containing id, method, email of the sender, channel id and password TODO: add tag nickname
   */

  async onClientDeleteUserRequest(_ws: IWebSocket, req: DeleteUserRequest): Promise<Response<void>> {
    debug('Received DeleteUser Request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    // When trying to delete twice in a row
    if (this.currentUserID !== req.id) {
      return failure('Users do not match');
    }

    if (!(await this.server.db.userExists(req.id))) {
      return failure('Unknown user');
    }

    // Verify admin deleting
    await this.verifyDeleteAdminTransfer();

    await this.server.db.removeUser(req.id);
    this.currentUserID = null;
    return success(undefined);
  }

  async onShowChannelFiles(_ws: IWebSocket, req: ShowChannelFilesRequest): Promise<Response<ShowChannelFilesResponse>> {
    debug('Received showChannelFiles Request: %o', req);

    if (req.channel_id === null || undefined) {
      return failure('Not in a Channel');
    }
    const channelFiles = await this.server.db.getChannelFileMessages(req.channel_id);

    if (channelFiles === undefined) {
      return failure('no files');
    }

    const files = [];
    for (const f of channelFiles) {
      // const fileData = (await this.server.db.getFileFromDatabase(fileSnowflake))!;
      // const name = fileData[3];
      if (f !== undefined)
        files.push({
          fid: f[0], // file-id
          fname: f[1], // file-name
        });
    }
    return success({ files });
  }

  /**
   * Create a direct channel
   */
  async onCreateDirectChannelRequest(
    _ws: IWebSocket,
    req: CreateDirectChannelRequest,
  ): Promise<Response<CreateDirectChannelResponse>> {
    debug('Received CreateDirectChannel Request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    const joining_ids = await this.SnowflakeFromUserIdentifier(req.joining_id);
    if (joining_ids.size !== 1) {
      return failure('Invalid joining ID');
    }
    const joining_id = Array.from(joining_ids.values())![0]!;
    const joining_username = await this.server.db.getUsername(joining_id);

    const inviting_ids = await this.SnowflakeFromUserIdentifier(req.inviting_id);
    if (inviting_ids.size !== 1) {
      return failure('Invalid inviting ID');
    }
    const inviting_id = Array.from(inviting_ids.values())![0]!;
    const inviting_username = await this.server.db.getUsername(inviting_id);
    const inviting_email = (await this.server.db.getEmailOfUser(inviting_id))!;

    if (inviting_id === joining_id) {
      return failure('Cannot create a DM with yourself');
    }

    if (await this.server.db.existsDirectChannel(inviting_id, joining_id)) {
      return failure('Email already in DM');
    }

    if (await this.server.db.existsDMInvite(inviting_id, joining_id)) {
      return failure('Invite to DM already exists');
    }
    if (inviting_username === undefined || joining_username === undefined) {
      return failure('No username');
    }

    const displayname = 'DM: ' + inviting_username + ' - ' + joining_username;

    const channel_id = await this.server.db.addChannel(displayname, ChannelType.DM);

    if (channel_id === undefined) return failure('Adding of channel failed');
    await this.server.db.addUserToChannel(this.currentUserID, channel_id);
    await this.server.db.addModeratorToChannel(this.currentUserID, channel_id); //the creator of a channel is always a moderator
    await this.server.db.addInvite(inviting_id, joining_id, channel_id);

    for (const client of Array.from(this.server.connectedClients)) {
      if (client.currentUserID === joining_id) {
        debug('Notified %o of DM request', client.currentUserID);
        client.sendNotification('newDMRequest', {
          inviting_username: inviting_username,
          channel_id: channel_id,
          channel_display: displayname,
          email: inviting_email,
        });
      }
    }

    return success({ channel_id: channel_id, displayname: displayname });
  }

  /**
   * Join a direct channel
   */
  async onJoinDirectChannelRequest(
    _ws: IWebSocket,
    req: JoinDirectChannelRequest,
  ): Promise<Response<JoinDirectChannelResponse>> {
    debug('Received CreateChannel Request: %o', req);
    if (this.currentUserID === null) {
      return failure('Login required');
    }

    if (
      req.inviting_id === this.currentUserID ||
      req.inviting_id === (await this.server.db.getEmailOfUser(this.currentUserID))
    ) {
      return failure('Joining DM of yourself');
    }

    const inviting_userIDs = await this.SnowflakeFromUserIdentifier(
      req.inviting_id,
      new Set((await this.server.db.getReceivedInvitesFrom(this.currentUserID))![0]),
    );
    if (inviting_userIDs.size !== 1) {
      return failure('Invalid user identifier');
    }
    const inviting_userID = Array.from(inviting_userIDs)[0]!;

    if (inviting_userID === undefined) return failure('Fetching of user failed');

    if (!(await this.server.db.existsDMInvite(inviting_userID, this.currentUserID))) {
      return failure('No DM request to accept');
    }
    const channel_id = await this.server.db.getDirectChannelFromInvite(inviting_userID, this.currentUserID);
    if (channel_id === undefined) return failure('Fetching of channel failed');

    await this.server.db.deleteInvite(inviting_userID, this.currentUserID, channel_id);
    await this.server.db.addUserToChannel(this.currentUserID, channel_id);
    await this.server.db.addModeratorToChannel(this.currentUserID, channel_id); //Every member of a direct channel is a moderator
    const displayname = await this.server.db.getChannelDisplay(channel_id);
    if (displayname === undefined) {
      return failure('No channel name');
    }

    const joining_username = (await this.server.db.getUsername(this.currentUserID))!;
    const joining_email = (await this.server.db.getEmailOfUser(this.currentUserID))!;

    for (const client of Array.from(this.server.connectedClients)) {
      if (client.currentUserID === inviting_userID) {
        debug('Notified %o of DM request accepted', client.currentUserID);
        client.sendNotification('newDMRequestAccepted', {
          joining_username: joining_username,
          channel_id: channel_id,
          channel_display: displayname,
          email: joining_email,
        });
      }
    }

    return success({ channel_id: channel_id, displayname: displayname });
  }

  sendResponse<T>(id: number, r: Response<T>) {
    const response: ServerResponse | ServerError = { id, ...r };
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    this.ws.send(Buffer.from(encode(response)));
  }

  sendNotification<K extends keyof IServerNotifications>(
    notification_kind: K,
    obj: Omit<IServerNotifications[K], 'notification_kind'>,
  ) {
    const notification: ServerNotificationObject = { notification_kind, ...obj } as IServerNotifications[K];
    const notif: ServerNotification = {
      notification,
    };
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    this.ws.send(Buffer.from(encode(notif)));
  }

  /**
   *
   */

  async verifyLeaveAdminTransfer(channelID: Snowflake) {
    if (this.currentUserID === null) return;
    const moderators = await this.server.db.getChannelModerators(channelID);
    if (moderators === undefined) return;
    if (!moderators.has(this.currentUserID) && moderators.size > 1) return;

    // Transfer Admin
    await this.transferAdmin(channelID);
  }

  /**
   *
   */

  async verifyDeleteAdminTransfer() {
    if (this.currentUserID === null) return;

    const channelIDs = await this.server.db.getChannelsOf(this.currentUserID);
    if (channelIDs === undefined) return;

    for (const i of channelIDs) {
      const moderators = await this.server.db.getChannelModerators(i);
      if (moderators === undefined) return;
      if (moderators.has(this.currentUserID) && moderators.size === 1) await this.transferAdmin(i);
    }
  }

  async transferAdmin(channelID: Snowflake) {
    if (this.currentUserID === null) return;

    const participants = await this.server.db.getChannelParticipants(channelID);
    if (participants === undefined || participants.size <= 1) return;

    // If No Messages Sent, Everyone Becomes Admin
    const messages = await this.server.db.getChannelMessages(channelID);
    if (messages === undefined) {
      for (const i of participants) await this.server.db.addModeratorToChannel(i, channelID);
    } else {
      for (const i of messages.reverse()) {
        const sender = await this.server.db.getSender(i);
        if (sender === undefined) return;
        if ((await this.server.db.getSender(i)) !== this.currentUserID && participants.has(sender)) {
          await this.server.db.addModeratorToChannel(sender, channelID);
          return;
        }
      }

      // If No Messages From Active Participants, Make Everyone Moderator
      for (const i of participants) await this.server.db.addModeratorToChannel(i, channelID);
    }
  }

  /**
   * Given a ChannelIdentifier from a Client Request, find the Channel Snowflake it refers to
   * @param identifier ChannelIdentifier that can be a string or a Snowflake itself
   * @param global [OPTIONAL, Default = False] Should Channels from outside the Users joinedChannels be selected?
   * @returns A set of matching Channels
   * @author Tom
   */
  private async SnowflakeFromChannelIdentifier(
    identifier: ChannelIdentifier,
    global: boolean = false,
  ): Promise<Set<Snowflake>> {
    if (this.currentUserID === null) return new Set<Snowflake>();
    // Try to cast it as BigInt, and if it failed, assume a String was given
    let snowflakeID: Snowflake = 0n;
    try {
      snowflakeID = BigInt(identifier);
    } catch {
      snowflakeID = 0n;
    }
    if (
      // If the cast was SUCCESSfull, The channelID should exist,
      // and the User should have permission to this Channel (or GLOBAL)
      snowflakeID !== 0n &&
      (await this.server.db.channelExists(snowflakeID)) &&
      ((await this.server.db.hasPermission(this.currentUserID, snowflakeID)) || global)
    ) {
      return new Set([snowflakeID]);
    } else {
      // The cast to Snowflake FAILED. It can be a channelName?
      // Search for a matching ChannelDisplayname in the Joined Channels of the User
      // or if GLOBAL, check through every possible ChannelDisplayname
      const possibleChannelIDs = global
        ? await this.server.db.getAllChannels()
        : (await this.server.db.getPermissions(this.currentUserID))!;
      if (possibleChannelIDs === undefined) return new Set<Snowflake>();
      const matchingChannels: Set<Snowflake> = new Set();
      for (const channelID of possibleChannelIDs) {
        if (identifier === (await this.server.db.getChannelDisplay(channelID))) {
          matchingChannels.add(channelID);
        }
      }
      return matchingChannels;
    }
  }

  /**
   * Given a UserIdentifier from a Client Request, and find the User Snowflake it refers to
   * @param identifier UserIdentifier that can be a string (translates username and email) or a Snowflake itself
   * @param in_channel [OPTIONAL] If the User should be in this set of Snowflakes
   * @returns A set of matching Users
   * @author Tom
   */
  private async SnowflakeFromUserIdentifier(
    identifier: UserIdentifier,
    in_channel?: Set<Snowflake>,
  ): Promise<Set<Snowflake>> {
    let snowflakeID: Snowflake = 0n;
    // We first try to cast it as a Snowflake
    // If the cast succeeds, and the User with that ID exists, We got'm
    try {
      snowflakeID = BigInt(identifier);
    } catch {
      snowflakeID = 0n;
    }
    if (
      snowflakeID !== 0n &&
      (await this.server.db.userExists(snowflakeID)) &&
      (in_channel === undefined || in_channel.has(snowflakeID))
    ) {
      return new Set([snowflakeID]);
    }
    const mailorname: string = identifier.toString();
    // Welp; Maybe they typed the Email of a User in that Channel
    // A valid Email should contain an @
    // Emails are UNIQUE
    if (mailorname.includes('@')) {
      const user = await this.server.db.getUserByEmail(mailorname);
      if (user === undefined) return new Set<Snowflake>();
      snowflakeID = user;
      if (snowflakeID !== 0n && (in_channel === undefined || in_channel.has(snowflakeID))) {
        return new Set([snowflakeID]);
      }
    }
    // It should be a Username
    if (in_channel === undefined) {
      console.error('ERROR - Tried to search User on Username without Channel.');
      return new Set();
    } else {
      const matchingUsers = new Set<Snowflake>();
      for (const userID of in_channel) {
        if ((await this.server.db.getUsername(userID)) === mailorname) {
          matchingUsers.add(userID);
        }
      }
      return matchingUsers;
    }
  }

  /**
   * Send a direct message in the given channel
   */
  async onSendDirectMessageRequest(
    _ws: IWebSocket,
    req: SendDirectMessageRequest,
  ): Promise<Response<SendDirectMessageResult>> {
    debug('Received Direct Message Send Request %o', req);
    if (this.currentUserID === null) {
      debug('Client not logged in');
      return failure('Client not logged in');
    }

    const channelParticipants = await this.server.db.getChannelParticipants(req.channel_id);

    if (channelParticipants === undefined) {
      debug('Client sent invalid channel in message send request');
      return failure('Invalid channel id');
    }

    if (!channelParticipants.has(this.currentUserID)) {
      return failure('Insufficient permission to Channel');
    }

    const channel_type = await this.server.db.getChannelType(req.channel_id);
    if (channel_type !== ChannelType.DM) {
      return failure('This channel is not a direct channel');
    }

    if (channelParticipants.size !== 2) {
      return failure('Direct channel can only contain 2 users');
    }

    const msg_information = req.message;
    const msg_id = await this.server.db.sendDirectMessage(
      this.currentUserID,
      req.channel_id,
      msg_information.salt,
      msg_information.ciphertext,
      msg_information.nonce,
    );

    if (typeof msg_id === 'undefined') {
      debug('Client email or channel id is invalid somehow?');
      return failure('Unknown user');
    }

    const channel_name = await this.server.db.getChannelDisplay(req.channel_id);
    if (channel_name === undefined) {
      return failure('No channel name');
    }
    const user_name = await this.server.db.getUsername(this.currentUserID);
    if (user_name === undefined) {
      return failure('No user name');
    }

    let other_userID = 0n;
    for (const channel_participant of channelParticipants) {
      if (channel_participant !== this.currentUserID) other_userID = channel_participant;
    }

    const public_key = await this.server.db.getEncryptionPublicKey(this.currentUserID);
    if (public_key === undefined) {
      return failure('Unknown user');
    }

    for (const client of Array.from(this.server.connectedClients)) {
      if (
        client.currentUserID !== null &&
        client.currentUserID !== this.currentUserID &&
        channelParticipants.has(client.currentUserID)
      ) {
        debug('Notified %o of new message', client.currentUserID);
        client.sendNotification('newDirectMessage', {
          channel_name: channel_name,
          channel_id: req.channel_id,
          author: user_name,
          public_key: public_key,
          message: req.message,
        });
      }
    }

    return success({ message_id: msg_id });
  }

  async onGetPublicKeyRequest(_ws: IWebSocket, req: GetPublicKeyRequest): Promise<Response<GetPublicKeyResult>> {
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    const channel_participants = await this.server.db.getChannelParticipants(req.channel_id);
    if (channel_participants === undefined) {
      return failure("Channel doesn't exist");
    }
    if (channel_participants.size < 2) {
      return failure('The invite for DM was not yet accepted');
    }
    if (channel_participants.size > 2) {
      return failure('The channel contains more than 2 people');
    }
    let user_id = 0n;
    for (const channel_participant of channel_participants) {
      if (channel_participant !== this.currentUserID) {
        user_id = channel_participant;
      }
    }

    const key = await this.server.db.getEncryptionPublicKey(user_id);
    if (key) {
      return success({ key: key });
    } else {
      return failure('No such user');
    }
  }

  async onIsDirectChannel(_ws: IWebSocket, req: isDirectChannelRequest): Promise<Response<isDirectChannelResponse>> {
    if (this.currentUserID === null) {
      return failure('Login required');
    }
    if ((await this.server.db.getChannelType(req.channel_id)) !== ChannelType.DM) {
      const resp = { isDirectChannel: false };
      return success(resp);
    } else {
      const resp = { isDirectChannel: true };
      return success(resp);
    }
  }
}
