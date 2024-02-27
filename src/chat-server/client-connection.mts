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
  ChannelActiveRequest,
  ChannelAliveRequest,
  ChannelAskToJoinRequest,
  ChannelJoinRequest,
  ChannelSwitchRequest,
} from '../protocol/proto.mjs';
import { hashPassword, verifyPassword } from '../password-hashing/hashing.mjs';
import { type Message, TextMessage, FileMessage } from './message.mjs';

import Debug from 'debug';
import assert from 'assert';
import { getChannelInformationOfUser } from './user-channel-information.mjs';

const debug = Debug('chatter:ClientConnection');

type Response<T> = { status: 'success'; response: T } | { status: 'failed'; pretty_error: string };

function success<T>(response: T): Response<T> {
  return { status: 'success', response };
}
function failure<T>(pretty_error: string): Response<T> {
  return { status: 'failed', pretty_error };
}
export class ClientConnection {
  ws: IWebSocket;
  server: ChatServer;
  currentEmail: string | null = null;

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
      const json: unknown = JSON.parse(data.toString('utf-8'));
      const { method, id, request } = ClientRequest.parse(json);
      // debug('Received request with method %s', req.method);
      // debug('JSON object: %o', json);
      if (!isValidMethod(method)) {
        return;
      }
      switch (method) {
        case 'login': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientLoginRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'logout': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientLogoutRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'sendMessage': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientSendMessageRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'createChannel': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientCreateChannelRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelJoin': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientChannelJoinRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelReject': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientChannelRejectRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelJoinRequest': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientChannelAskToJoinRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelLeave': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientChannelLeaveRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelSwitch': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientChannelSwitchRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelActive': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientActiveChannelRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'channelAlive': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientChannelAliveRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'sendFile': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientSentFileRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'askFile': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientAskFileRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'signup': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientSignUpRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'deleteUser': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientDeleteUserRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'lookupMessage': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientLookupRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'makeModerator': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientMakeModeratorRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'banUser': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientBanUserRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'unbanUser': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientUnBanUserRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'removeMessages': {
          const req = respMap[method][0].parse(request);
          const resp = await this.onClientRemoveMessagesRequest(ws, req);
          this.sendResponse(id, resp);
          break;
        }
        case 'showParticipants': {
          const req = respMap[method][0].parse(request);
          await this.onClientShowChannelParticipants(ws, req);
          break;
        }
      }
    } catch (e) {
      console.error('Client sent invalid message');
      console.error('Exception: %o', e);
    }
  }

  async onClientSendMessageRequest(_ws: IWebSocket, req: SendMessageRequest): Promise<Response<void>> {
    debug('Received message send request %o', req);
    if (this.currentEmail === null) {
      debug('Client not logged in');
      return failure('Client not logged in');
    }

    // if (req.channel_id < 0) {
    //   debug('Client has no active channel');
    //   this.sendResponse(req.id, 'invalid_channel_id', 'notInChannel');
    //   return;
    // }

    const ac = await this.server.db.getActiveChannel(this.currentEmail);
    if (ac === null) {
      return failure('Not in channel');
    }
    if (typeof ac === 'undefined') {
      return failure('Invalid channel id / not in channel');
    }
    assert(typeof ac === 'number');
    const channelParticipants = await this.server.db.getChannelParticipants(ac);

    if (typeof channelParticipants === 'undefined') {
      debug('Client sent invalid channel in message send request');
      return failure('Invalid channel id');
    }

    const msg_id = await this.server.db.sendTextMessage(this.currentEmail, ac, req.message);

    if (typeof msg_id === 'undefined') {
      debug('Client email or channel id is invalid somehow?');
      return failure('Unknown user');
    }

    for (const client of Array.from(this.server.connectedClients)) {
      if (
        client.currentEmail !== null &&
        client.currentEmail !== this.currentEmail &&
        channelParticipants.has(client.currentEmail)
      ) {
        debug('Notified %o of new message', client.currentEmail);
        const channelname = await this.server.db.getChannelDisplay(ac);
        assert(channelname !== undefined);
        const channels = await getChannelInformationOfUser(this.server, client.currentEmail);
        client.sendNotification('newMessage', {
          author: String(await this.server.db.getUsername(this.currentEmail)),
          channel_id: ac,
          channel_name: channelname,
          channel_index: channels[0].indexOf(channelname),
          contents: req.message,
        });
      }
    }
    return success(undefined);
  }

  /**
   * Verwerkt LoginRequest: kijkt paswoord na. Bij een juist wachtwoord-user combinatie wordt de verbinding toegevoegd aan    ConnectedClients
   * van de server en wordt currentEmail de email van de user dat heeft ingelogd.
   * @param _ws
   * @param req
   * @returns
   */
  async onClientLoginRequest(_ws: IWebSocket, req: LoginRequest): Promise<Response<LoginResponse>> {
    // debug('Received login request: %o', req);
    if (this.currentEmail !== null) {
      return failure('Already logged in.');
    }
    const hashedPassword = await this.server.db.getHashedPass(req.email);
    if (hashedPassword === undefined) {
      return failure('Unknown user');
    }
    if (hashedPassword === '') {
      return failure('No username');
    }

    if (!(await verifyPassword(hashedPassword, req.hashedPassword))) {
      return failure('Invalid password');
    }

    this.currentEmail = req.email; // op deze manier heeft inloggen een effect
    await this.server.db.setTerminationDate(req.email, 30); //terminationdate wotdt verlengd
    await this.server.db.setNotification(req.email, false); //resets the warning of the user
    this.server.connectedClients.add(this);
    // const username = await this.server.db.getUsername(req.email);

    // const UserChannelInformation: (string[] | number[])[] = await getChannelInformationOfUser(
    //   this.server,
    //   this.currentEmail,
    // );
    return success({});
    // this.sendResponse(req.id, 'login_success', UserChannelInformation.concat([username!]));

    //Send last Messages
    // const activeChannel = await this.server.db.getActiveChannel(req.email);
    // if (activeChannel !== null && activeChannel !== undefined) {
    //   await this.sendLastMessages(activeChannel, this.currentEmail);
    // }
  }

  async onClientLogoutRequest(_ws: IWebSocket, _req: LogoutRequest): Promise<Response<void>> {
    // debug('Received logout request: %o', req);
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    // Verwijderen user uit ingelogde users
    this.currentEmail = null;
    this.server.connectedClients.delete(this);
    // communiceren met database over laatst actieve tijdstip?

    return Promise.resolve(success(undefined));
  }

  async onClientShowChannelParticipants(_ws: IWebSocket, req: ShowParticipantsRequest): Promise<Response<string[][]>> {
    // debug('Received logout request: %o', req);
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    if (req.channel_id < 0) {
      return failure('Invalid channel id');
    } // The target channel must exist. The user is also not in the channel

    const participants = await this.server.db.getChannelParticipants(req.channel_id);
    if (participants === undefined) {
      return failure('Channel does not exist');
    }
    if (!participants.has(this.currentEmail)) {
      return failure('Did not join channel');
    }

    const emails = participants;
    const emailsarray = Array.from(emails);
    assert(emails !== undefined);
    const usernames = new Array<string>(emails.size);
    let i = 0;
    for (const email of emails) {
      usernames[i] = (await this.server.db.getUsername(email))!;
      i++;
    }
    const moderators = (await this.server.db.getChannelModerators(req.channel_id))!;
    const moderatorsarray = Array.from(moderators);
    const resp = [emailsarray, usernames, moderatorsarray];
    return success(resp);
  }

  /**
   * Make a new channel with a given ID and name. Also make it the user's new active channel
   */
  async onClientCreateChannelRequest(_ws: IWebSocket, req: CreateChannelRequest): Promise<Response<void>> {
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    if (await this.server.db.channelExists(req.channel_id)) {
      return failure('Channel already exists');
    } else if (req.displayname === 'undefined' || req.displayname === '') {
      return failure('Weird channel name');
    } else {
      await this.server.db.addChannel(req.channel_id, req.displayname);
      await this.server.db.addUserToChannel(this.currentEmail, req.channel_id);
      await this.server.db.addModeratorToChannel(this.currentEmail, req.channel_id); //the creator of a channel is always a moderator
      await this.server.db.setActiveChannel(this.currentEmail, req.channel_id);
      // const UserChannelInformation: (string[] | number[])[] = await getChannelInformationOfUser(
      //   this.server,
      //   this.currentEmail,
      // );
      return success(undefined);
      // this.sendResponse(req.id, 'create_success', UserChannelInformation.concat([req.channel_id]));
    }
  }

  /**
   * Make a request to join a channel
   */
  async onClientChannelAskToJoinRequest(_ws: IWebSocket, req: ChannelAskToJoinRequest): Promise<Response<void>> {
    debug('Received channeljoin request: %o', req);
    if (this.currentEmail === null) {
      return failure('Login required');
    } else if (req.channel_id < 0) {
      return failure('Invalid channel id');
    }
    // The target channel must exist. The user is also not in the channel
    else if (!(await this.server.db.channelExists(req.channel_id))) {
      return failure('invalid channel id');
    }
    // Email is already in channel
    else if ((await this.server.db.getChannelParticipants(req.channel_id))?.has(req.email)) {
      return failure('Already in channel');
    }
    // Email is already in join requests
    else if ((await this.server.db.getJoinRequests(req.channel_id))?.has(req.email)) {
      return failure('Already sent a join request');
    }
    // Email is banned
    else if ((await this.server.db.getChannelBannedUsers(req.channel_id))?.has(req.email)) {
      return failure('You are banned');
    } else {
      await this.server.db.addUserToJoinRequests(req.email, req.channel_id);
      // this.sendResponse(req.id, 'join_request_success', req.channel_id);

      const channelParticipants = await this.server.db.getChannelParticipants(req.channel_id);
      if (typeof channelParticipants === 'undefined') {
        return failure('Invalid channel id');
      }

      for (const client of Array.from(this.server.connectedClients)) {
        if (
          client.currentEmail !== null &&
          client.currentEmail !== this.currentEmail &&
          channelParticipants.has(client.currentEmail)
        ) {
          debug('Notified %o of new join request', client.currentEmail);
          const channelname = await this.server.db.getChannelDisplay(req.channel_id);
          assert(channelname !== undefined);
          const channels = await getChannelInformationOfUser(client.server, client.currentEmail);
          client.sendNotification('newJoinRequest', {
            channel_name: channelname,
            channel_id: req.channel_id,
            channel_index: channels[0].indexOf(channelname),
            joiningEmail: this.currentEmail,
          });
        }
      }
      return success(undefined);
    }
  }

  /**
   * if this is the client's first joinedChannel, make this the active channel
   */
  async onClientChannelJoinRequest(_ws: IWebSocket, req: ChannelJoinRequest): Promise<Response<void>> {
    debug('Received channeljoin request: %o', req);
    if (this.currentEmail === null) {
      return failure('Login required');
      //} else if (typeof req.email !== 'string') {
      //this.sendResponse(req.id, 'login required'); TODO: I have no idea why this code is even here, because this is always true
    } else if (req.channel_id < 0) {
      return failure('Invalid channel id');
    }
    // The target channel must exist. The user is also not in the channel
    else if (!(await this.server.db.channelExists(req.channel_id))) {
      return failure('Invalid channel id');
    } else if (
      req.joiningEmail === undefined ||
      !(await this.server.db.getJoinRequests(req.channel_id))?.has(req.joiningEmail)
    ) {
      return failure('Invalid email');
    } /*else if (!(await this.server.db.getChannelModerators(req.channel_id))?.has(this.currentEmail)) {
      this.sendResponse(req.id, 'moderator_required');
      return;
    } */ else if (!(await this.server.db.getChannelParticipants(req.channel_id))?.has(req.joiningEmail)) {
      await this.server.db.addUserToChannel(req.joiningEmail, req.channel_id);
      await this.server.db.setActiveChannel(req.joiningEmail, req.channel_id);
      // this.sendResponse(req.id, 'accept_success');
      const channelname = await this.server.db.getChannelDisplay(req.channel_id);
      assert(channelname !== undefined);
      const acceptingName = await this.server.db.getUsername(this.currentEmail);
      assert(acceptingName !== undefined);
      const channelParticipants = await this.server.db.getChannelParticipants(req.channel_id);
      if (typeof channelParticipants === 'undefined') {
        return failure('Invalid channel id');
      }
      // Send response to the joining client and all other clients
      for (const client of Array.from(this.server.connectedClients)) {
        if (client.currentEmail !== null && channelParticipants.has(client.currentEmail)) {
          const channels = await getChannelInformationOfUser(this.server, client.currentEmail);
          client.sendNotification('newJoinRequestAccepted', {
            channel_name: channelname,
            channel_id: req.channel_id,
            channel_index: channels[0].indexOf(channelname),
            joiningEmail: req.joiningEmail,
            acceptingName: acceptingName,
          });
          if (client.currentEmail !== null && client.currentEmail === req.joiningEmail) {
            // Show Last Channel Messages to the joining user
            // await client.sendLastMessages(req.channel_id, req.joiningEmail);
            // return;
          }
        }
      }
      return success(undefined);
    } else {
      return failure('Invalid channel id');
    }
  }

  async onClientChannelRejectRequest(ws: IWebSocket, req: ChannelRejectRequest): Promise<Response<void>> {
    if (this.currentEmail === null) {
      return failure('Login required');
    } else if (req.channel_id < 0) {
      return failure('Invalid channel id');
    } else if (!(await this.server.db.channelExists(req.channel_id))) {
      return failure('Invalid channel id');
    } else if (
      req.joiningEmail === undefined ||
      !(await this.server.db.getJoinRequests(req.channel_id))?.has(req.joiningEmail)
    ) {
      return failure('Invalid email');
    } /* else if (!(await this.server.db.getChannelModerators(req.channel_id))?.has(req.activeEmail)) {
      this.sendResponse(req.id, 'moderator_required');
      return;
      
    } */ else if ((await this.server.db.getChannelParticipants(req.channel_id))?.has(req.joiningEmail)) {
      return failure('Already in channel');
    }
    // remove Join Request van User en Channel
    const bool = this.server.db.removeBothJoinRequests(req.channel_id, req.joiningEmail);
    if (!bool) {
      return failure('Invalid email');
    }
    // Succesvolle remove
    // this.sendResponse(req.id, 'reject_success');
    const channelParticipants = await this.server.db.getChannelParticipants(req.channel_id);
    if (typeof channelParticipants === 'undefined') {
      return failure('Invalid channel id');
    }
    const channelname = await this.server.db.getChannelDisplay(req.channel_id);
    assert(channelname !== undefined);

    const rejectingName = await this.server.db.getUsername(this.currentEmail);
    assert(rejectingName !== undefined);
    for (const client of Array.from(this.server.connectedClients)) {
      if (client.currentEmail !== null && channelParticipants.has(client.currentEmail)) {
        const channels = await getChannelInformationOfUser(this.server, client.currentEmail);
        client.sendNotification('newJoinRequestRejected', {
          channel_name: channelname,
          channel_id: req.channel_id,
          channel_index: channels[0].indexOf(channelname),
          joiningEmail: req.joiningEmail,
          rejectingName: rejectingName,
        });
      } else if (client.currentEmail === req.joiningEmail) {
        client.sendNotification('newPersonalJoinRequestRejected', {
          channel_name: channelname,
          channel_id: req.channel_id,
          joiningEmail: req.joiningEmail,
          rejectingName: rejectingName,
        });
      }
    }
    return success(undefined);
  }
  /**
   * Helperfunction that sends the last messages
   */
  private async sendLastMessages(channelID: number, email: string): Promise<void> {
    const messages: Message[] | undefined = await this.server.db.getChannelMessages(channelID, 10);
    if (messages === undefined) {
      debug('Failed to get messages from channel with ID %d', channelID);
      return;
    }

    for (const i of messages.reverse()) {
      if (i instanceof TextMessage) {
        // Text Message
        const channelname = await this.server.db.getChannelDisplay(channelID);
        assert(channelname !== undefined);
        const channels = await getChannelInformationOfUser(this.server, email);
        this.sendNotification('newMessage', {
          author: (await this.server.db.getUsername(i.senderID)) || 'deleted',
          // deleted should not be selected, as the getUsername now returns Deleted User
          channel_name: channelname,
          channel_id: channelID,
          channel_index: channels[0].indexOf(channelname),
          contents: i.text,
        });
      } else if (i instanceof FileMessage) {
        // File Message
        const channelname = await this.server.db.getChannelDisplay(channelID);
        const channels = await getChannelInformationOfUser(this.server, email);
        assert(channelname !== undefined);
        this.sendNotification('newFileMessage', {
          author: (await this.server.db.getUsername(i.senderID)) || 'deleted',
          // deleted should not be selected, as the getUsername now returns Deleted User
          channel_id: channelID,
          channel_name: channelname,
          channel_index: channels[0].indexOf(channelname),
          file_id: i._id,
        });
      } else debug('Invalid message type!');
    }
  }

  /**
   * Unsubscribe user from a channel
   * If
   */
  async onClientChannelLeaveRequest(_ws: IWebSocket, req: ChannelLeaveRequest): Promise<Response<void>> {
    // debug('Received channelleave request: %o', req);
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    const ac = (await this.server.db.getUser(req.email))?.activeChannel;
    if (ac !== null && ac !== undefined) {
      await this.verifyLeaveAdminTransfer(ac);

      await this.server.db.removeUserFromChannel(req.email, ac);
      // (await this.server.db.getUser(req.email))?.setActiveChannel(null);
      // PAST NIETS AAN IN DE DATABASE GEZIEN GETUSER EEN KOPIE GEEFT! -. Tom
      await this.server.db.removeModeratorFromChannel(req.email, ac);
      await this.server.db.setActiveChannel(req.email, null);
      // const UserChannelInformation: (string[] | number[])[] = await getChannelInformationOfUser(
      // this.server,
      // this.currentEmail,
      // );
      return success(undefined);
    } else {
      return failure('Invalid channel id');
    }
  }

  /**
   * Change active channel of the user (ie the one where he is sending a message)
   */
  async onClientChannelSwitchRequest(_ws: IWebSocket, req: ChannelSwitchRequest): Promise<Response<void>> {
    // debug('Received channelswitch request: %o', req);
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    if (req.channel_id < 0) {
      return failure('Invalid channel id');
    } else if ((await this.server.db.getChannelBannedUsers(req.channel_id))?.has(req.email)) {
      return failure('You are banned from this channel');
    } else if (!(await this.server.db.getChannelParticipants(req.channel_id))?.has(req.email)) {
      return failure('You are not in this channel');
    } else if ((await this.server.db.getChannelParticipants(req.channel_id))?.has(req.email)) {
      await this.server.db.setActiveChannel(req.email, req.channel_id);
      // this.sendResponse(req.id, 'switch_success', req.channel_id);
      // Send last Messages
      // await this.sendLastMessages(req.channel_id, this.currentEmail);
      return success(undefined);
    } else {
      return failure('Failure');
    }
  }

  /**
   * Get client active channel (will replace later by list of Joinedchannels)
   * NOTE: rename this to onClientActiveChannelRequest(), name new function onClientListChannelsReqeust()
   */
  async onClientActiveChannelRequest(
    _ws: IWebSocket,
    _req: ChannelActiveRequest,
  ): Promise<Response<number | null | undefined>> {
    // debug('Received channelactive request: %o', req);
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    return success(await this.server.db.getActiveChannel(_req.email));
    // if (
    //   typeof (await this.server.db.getActiveChannel(req.email)) === 'number' &&
    //   (await this.server.db.userExists(req.email))
    // ) {
    //   this.sendResponse(req.id, 'active_success', await this.server.db.getActiveChannel(req.email));
    //   return await this.server.db.getActiveChannel(req.email);
    // } else {
    //   this.sendResponse(req.id, 'active_success', null);
    //   return null;
    // }
  }

  /**
   * Check if a certain channel still has users in it
   */
  async onClientChannelAliveRequest(_ws: IWebSocket, req: ChannelAliveRequest): Promise<Response<void>> {
    // debug('Received channelalive request: %o', req);
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    if (req.channel_id < 0) {
      return failure('Invalid channel id');
    }
    const result = await this.server.db.channelExists(req.channel_id);
    switch (result) {
      case true: {
        return success(undefined);
      }
      case false: {
        return failure('TODO write error messages');
      }
    }
  }

  onClientClose(code: number, reason: Buffer) {
    debug('Client closed connection: %d: %s', code, reason.toString());

    this.server.connectedClients.delete(this);
  }
  /**
   * Makes a user a moderator of the channel
   * @param _ws
   * @param req
   * @returns
   */
  async onClientMakeModeratorRequest(_ws: IWebSocket, req: MakeModeratorRequest): Promise<Response<void>> {
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    if (this.server.db.getChannelModerators(req.channel_id) === undefined) {
      return failure('TODO write error messages');
    }

    if (!(await this.server.db.getChannelModerators(req.channel_id))?.has(this.currentEmail)) {
      return failure('TODO write error messages');
    }
    if (!(await this.server.db.getChannelParticipants(req.channel_id))?.has(req.email)) {
      return failure('TODO write error messages');
    }
    if ((await this.server.db.getChannelModerators(req.channel_id))?.has(req.email)) {
      return failure('TODO write error messages');
    }

    const channelParticipants = await this.server.db.getChannelParticipants(req.channel_id);
    if (typeof channelParticipants === 'undefined') {
      return failure('TODO write error messages');
    }

    const username = await this.server.db.getUsername(this.currentEmail);
    assert(username !== undefined);
    for (const client of Array.from(this.server.connectedClients)) {
      if (
        client.currentEmail !== null &&
        client.currentEmail !== this.currentEmail &&
        channelParticipants.has(client.currentEmail)
      ) {
        const channelname = await this.server.db.getChannelDisplay(req.channel_id);
        const channels = await getChannelInformationOfUser(this.server, client.currentEmail);
        const newModeratorName = await this.server.db.getUsername(req.email);
        assert(channelname !== undefined);
        assert(newModeratorName !== undefined);
        client.sendNotification('newModerator', {
          author: username,
          channel_id: req.channel_id,
          channel_name: channelname,
          channel_index: channels[0].indexOf(channelname),
          new_moderator: newModeratorName,
        });
      }
    }

    await this.server.db.addModeratorToChannel(req.email, req.channel_id);

    return success(undefined);
  }

  async onClientBanUserRequest(_ws: IWebSocket, req: BanUserRequest): Promise<Response<void>> {
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    if (this.server.db.getChannelModerators(req.channel_id) === undefined) {
      return failure('Invalid channel id');
    }

    if (!(await this.server.db.getChannelModerators(req.channel_id))?.has(this.currentEmail)) {
      return failure('Insufficient permission');
    }
    if (!(await this.server.db.getChannelParticipants(req.channel_id))?.has(req.email)) {
      return failure('Unknown user');
    }
    if ((await this.server.db.getChannelModerators(req.channel_id))?.has(req.email)) {
      return failure('Cannot ban moderator');
    }
    await this.server.db.removeUserFromChannel(req.email, req.channel_id);
    await this.server.db.addBannedUserToChannel(req.email, req.channel_id);

    const channelParticipants = await this.server.db.getChannelParticipants(req.channel_id);
    if (typeof channelParticipants === 'undefined') {
      return failure('Invalid channel id');
    }

    const username = await this.server.db.getUsername(this.currentEmail);
    assert(username !== undefined);
    for (const client of Array.from(this.server.connectedClients)) {
      if (
        client.currentEmail !== null &&
        client.currentEmail !== this.currentEmail &&
        channelParticipants.has(client.currentEmail)
      ) {
        const channelname = await this.server.db.getChannelDisplay(req.channel_id);
        const channels = await getChannelInformationOfUser(this.server, client.currentEmail);
        const newBan = await this.server.db.getUsername(req.email);
        assert(channelname !== undefined);
        assert(newBan !== undefined);
        client.sendNotification('newBan', {
          author: username,
          channel_id: req.channel_id,
          channel_name: channelname,
          channel_index: channels[0].indexOf(channelname),
          banned: newBan,
        });
      }
    }

    return success(undefined);
  }

  async onClientUnBanUserRequest(_ws: IWebSocket, req: UnbanUserRequest): Promise<Response<void>> {
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    if (this.server.db.getChannelModerators(req.channel_id) === undefined) {
      return failure('Invalid channel id');
    }
    if (!(await this.server.db.getChannelModerators(req.channel_id))?.has(this.currentEmail)) {
      return failure('Insufficient permission');
    }
    if (!(await this.server.db.getChannelBannedUsers(req.channel_id))?.has(req.email)) {
      return failure('User not banned');
    }
    await this.server.db.removeBannedUserFromChannel(req.email, req.channel_id);

    const channelParticipants = await this.server.db.getChannelParticipants(req.channel_id);
    if (typeof channelParticipants === 'undefined') {
      return failure('Invalid channel id');
    }

    const username = await this.server.db.getUsername(this.currentEmail);
    assert(username !== undefined);
    for (const client of Array.from(this.server.connectedClients)) {
      if (
        client.currentEmail !== null &&
        client.currentEmail !== this.currentEmail &&
        channelParticipants.has(client.currentEmail)
      ) {
        const channelname = await this.server.db.getChannelDisplay(req.channel_id);
        const channels = await getChannelInformationOfUser(this.server, client.currentEmail);
        const newUnban = await this.server.db.getUsername(req.email);
        assert(channelname !== undefined);
        assert(newUnban !== undefined);
        client.sendNotification('newUnban', {
          author: username,
          channel_id: req.channel_id,
          channel_name: channelname,
          channel_index: channels[0].indexOf(channelname),
          unbanned: newUnban,
        });
      }
    }

    return success(undefined);
  }

  async onClientRemoveMessagesRequest(_ws: IWebSocket, req: RemoveMessagesRequest): Promise<Response<void>> {
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    if (this.server.db.getChannelModerators(req.channel_id) === undefined) {
      return failure('Invalid channel id');
    }
    if (!(await this.server.db.getChannelModerators(req.channel_id))?.has(this.currentEmail)) {
      return failure('Insufficient permission');
    }
    if ((await this.server.db.getChannelModerators(req.channel_id))?.has(req.email)) {
      return failure('Cannot delete message from moderator');
    }
    if (!(await this.server.db.userExists(req.email))) {
      return failure('Unknown user');
    }
    await this.server.db.removeMessagesOfUserInChannel(req.email, req.channel_id);

    const channelParticipants = await this.server.db.getChannelParticipants(req.channel_id);
    if (typeof channelParticipants === 'undefined') {
      return failure('Invalid channel id');
    }

    const username = await this.server.db.getUsername(this.currentEmail);
    assert(username !== undefined);
    for (const client of Array.from(this.server.connectedClients)) {
      if (
        client.currentEmail !== null &&
        client.currentEmail !== this.currentEmail &&
        channelParticipants.has(client.currentEmail)
      ) {
        const channelname = await this.server.db.getChannelDisplay(req.channel_id);
        const channels = await getChannelInformationOfUser(this.server, client.currentEmail);
        const messagedRemoved = await this.server.db.getUsername(req.email);
        assert(channelname !== undefined);
        assert(messagedRemoved !== undefined);
        client.sendNotification('newRemoveMessages', {
          author: username,
          channel_id: req.channel_id,
          channel_name: channelname,
          channel_index: channels[0].indexOf(channelname),
          removed: messagedRemoved,
        });
      }
    }
    return success(undefined);
  }

  async onClientLookupRequest(_ws: IWebSocket, req: LookupRequest): Promise<Response<LookupMessageResult>> {
    // debug('Received lookup request %o', req);
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    const active_channel = await this.server.db.getActiveChannel(this.currentEmail);
    if (typeof active_channel !== 'number') {
      return failure('Not in channel');
    }
    const date = new Date(req.date);
    debug('Looking up message in channel %i around date %o', active_channel, date);
    // RANDOM K = 10 GEKOZEN, INTERFACE WERD VERANDERD -. Tom
    const messages: Message[] = await this.server.db.messageLookup(date, 10, active_channel);
    const looked_up_message: LookupMessageResult = [];
    for (const msg of messages) {
      const nick = await this.server.db.getUsername(msg.senderID);
      if (typeof nick === 'undefined') {
        throw 'this should not happen!';
      }
      if (msg instanceof TextMessage) {
        const pmsg: ProtoTextMessage = {
          channelID: msg.channelID,
          id: msg.id,
          message_type: 'TextMessage',
          sendAtUtcTimestamp: msg.timestamp.getTime(),
          senderID: msg.senderID,
          text: msg.text,
          senderNick: nick,
        };
        looked_up_message.push(pmsg);
      } else if (msg instanceof FileMessage) {
        const pmsg: ProtoFileMessage = {
          channelID: msg.channelID,
          id: msg.id,
          message_type: 'FileMessage',
          sendAtUtcTimestamp: msg.timestamp.getTime(),
          senderID: msg.senderID,
          path: msg.path,
          senderNick: nick,
        };
        looked_up_message.push(pmsg);
      } else {
        throw 'this should not happen!';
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
  async onClientSignUpRequest(_ws: IWebSocket, req: SignUpRequest): Promise<Response<void>> {
    // debug('Received sign up request %o', req);
    if (this.currentEmail !== null) {
      return failure('Already logged in');
    }
    const userExists = await this.server.db.userExists(req.email);
    if (userExists) {
      return failure('Email already registered');
    }
    const hashedPassword = await hashPassword(req.password);
    const nickname = req.nickname;
    await this.server.db.addUser(nickname, req.email, hashedPassword, 30);

    this.currentEmail = req.email; // Logt ook in
    this.server.connectedClients.add(this);

    return success(undefined);
  }

  /**
   * Verwerkt sentFileRequest:
   * -slaagt de file op in de database en stuurt een melding met de id om dit .txt file op te vragen naar de andere users van dit channel.
   * @param req a request containing an id, method, channel id, email of the sender, and the attributes of the compressed file
   */
  async onClientSentFileRequest(_ws: IWebSocket, req: SentFileRequest): Promise<Response<number>> {
    // debug('Received sent file request: %o', req);
    if (this.currentEmail === null) {
      return failure('Login required');
    }

    const currentChannel = await this.server.db.getActiveChannel(req.email);
    if (currentChannel === undefined) {
      return failure('Login required');
    }
    if (currentChannel === null) {
      return failure('No active channel');
    }

    const id = await this.server.db.sendFileMessage(
      req.email,
      currentChannel,
      Uint8Array.from(req.bitsToNumbers),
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

    const username = await this.server.db.getUsername(this.currentEmail);
    assert(username !== undefined);
    for (const client of Array.from(this.server.connectedClients)) {
      if (
        client.currentEmail !== null &&
        client.currentEmail !== this.currentEmail &&
        channelParticipants.has(client.currentEmail)
      ) {
        const channelname = await this.server.db.getChannelDisplay(currentChannel);
        const channels = await getChannelInformationOfUser(this.server, client.currentEmail);
        assert(channelname !== undefined);
        client.sendNotification('newFileMessage', {
          author: username,
          channel_id: currentChannel,
          channel_name: channelname,
          channel_index: channels[0].indexOf(channelname),
          file_id: id,
        });
      }
    }
    return success(id);
  }

  // returnt boolean om te testen
  async onClientAskFileRequest(_ws: IWebSocket, req: AskFileRequest): Promise<Response<unknown>> {
    if (this.currentEmail === null) {
      return failure('Login required');
    }
    // debug('Received ask file request: %o', req);
    const message = await this.server.db.getFileFromDatabase(req.message_id);
    if (message === undefined) {
      return failure('File does not exist');
    }
    const fileAsMessage = await this.server.db.getMessage(req.message_id);
    if (fileAsMessage === undefined) {
      return failure('File does not exist');
    }
    const fileChannelNr = fileAsMessage._channelID;
    const userChannelId = await this.server.db.getActiveChannel(req.email); // wat als active channel null is? kan dan niet vergeleken worden
    if (userChannelId !== fileChannelNr) {
      return failure('No permission');
    }

    return success(message);
  }
  /**
   * Verwerkt DeleteRequest:
   * -verwijderd de user en zijn berichten uit de database
   * @param req a request containing id, method, email of the sender, channel id and password TODO: add tag nickname
   */

  async onClientDeleteUserRequest(_ws: IWebSocket, req: DeleteUserRequest): Promise<Response<void>> {
    // debug('Received delete user request: %o', req);
    if (this.currentEmail === null) {
      return failure('Login required');
    }

    // When trying to delete twice in a row
    if (this.currentEmail !== req.email) {
      return failure('Users do not match');
    }

    // Verify admin deleting
    await this.verifyDeleteAdminTransfer();

    await this.server.db.removeUser(req.email);
    this.currentEmail = null;
    return success(undefined);
  }

  sendResponse<T>(id: number, r: Response<T>) {
    const response: ServerResponse | ServerError = { id, ...r };
    this.ws.send(JSON.stringify(response));
  }

  sendNotification<K extends keyof IServerNotifications>(
    notification_kind: K,
    obj: Omit<IServerNotifications[K], 'notification_kind'>,
  ) {
    const notification: ServerNotificationObject = { notification_kind, ...obj } as IServerNotifications[K];
    const notif: ServerNotification = {
      notification,
    };
    this.ws.send(JSON.stringify(notif));
  }

  /**
   *
   */

  async verifyLeaveAdminTransfer(channelID: number) {
    if (this.currentEmail === null) return;

    const channel = await this.server.db.getChannel(channelID);
    if (channel === undefined) return;

    if (!channel.moderators.has(this.currentEmail) && channel.moderators.size > 1) return;

    // Transfer Admin
    await this.transferAdmin(channelID);
  }

  /**
   *
   */

  async verifyDeleteAdminTransfer() {
    if (this.currentEmail === null) return;
    const user = await this.server.db.getUser(this.currentEmail);

    if (user === undefined) return;
    const channelIDs = user.channelIDs;

    for (const i of channelIDs) {
      const channel = await this.server.db.getChannel(i);
      if (channel === undefined) continue;

      if (channel.moderators.has(this.currentEmail) && channel.moderators.size === 1) await this.transferAdmin(i);
    }
  }

  async transferAdmin(channelID: number) {
    if (this.currentEmail === null) return;

    const channel = await this.server.db.getChannel(channelID);
    if (channel === undefined) return;

    const participants = await this.server.db.getChannelParticipants(channelID);
    if (participants === undefined || participants.size <= 1) return;

    // If No Messages Sent, Everyone Becomes Admin
    const messages = await this.server.db.getChannelMessages(channelID);
    if (messages === undefined) {
      for (const i of participants) await this.server.db.addModeratorToChannel(i, channelID);
    } else {
      for (const i of messages.reverse()) {
        if (
          i.senderID !== this.currentEmail &&
          this.server.db.getUser(i.senderID) !== undefined &&
          participants.has(i.senderID)
        ) {
          await this.server.db.addModeratorToChannel(i.senderID, channelID);
          return;
        }
      }

      // If No Messages From Active Participants, Make Everyone Moderator
      for (const i of participants) await this.server.db.addModeratorToChannel(i, channelID);
    }
  }
}
