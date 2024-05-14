// @author Briek Morel, Kobus Michielsen, Laurens Lempens
// @date 2023-11-01

import {
  ClientRequest,
  ServerError,
  ServerMessage,
  ServerResponse as RealServerResponse,
} from '../protocol/proto/base.mjs';
import WebSocket, { type RawData } from 'ws';
import type { IWebSocket } from '../protocol/ws-interface.mjs';
import {
  type IClientRequests,
  type IServerResponses,
  respMap,
  LoginResponse,
  LookupMessageResult,
  ShowParticipantsResponse,
  SignUpResponse,
  CreateChannelResponse,
  encodedFile,
  ShowChannelsResponse,
  ChannelIdentifier,
  UserIdentifier,
  ChannelSwitchResponse,
  ChannelAskToJoinResponse,
  ShowChannelFilesResponse,
  JoinDirectChannelResponse,
  CreateDirectChannelResponse,
  AcceptInviteResponse,
  ShowInvitesResponse,
  SendDirectMessageResult,
  isDirectChannelResponse,
} from '../protocol/proto/api.mjs';

import { ServerNotificationObject } from '../protocol/proto/notification.mjs';

import Debug from 'debug';
import { z } from 'zod';
import { Snowflake, flakeFromDate } from '../protocol/common.mjs';
import { decode, encode } from 'cborg';
import { getRandomValues } from 'node:crypto';
import { hash } from 'argon2';
import { ChannelType } from '../database/database-proto.mjs';
import { uiManager } from './chat-client.mjs';
import { printLastMessagesOnSwitch } from '../ui-tools/visualization.mjs';
import { x25519, ed25519 } from '@noble/curves/ed25519';
import { encryptMessage } from '../lib/encryption.mjs';
import { randomBytes } from '@noble/hashes/utils';
import { expand, hkdf } from '@noble/hashes/hkdf';
import { sha256 } from '@noble/hashes/sha256';
import { xchacha20poly1305 } from '@noble/ciphers/chacha';
import { managedNonce } from '@noble/ciphers/webcrypto';
const debug = Debug('ServerConnection');

// Server returns 'success' or 'failure', 'timeout' is for timeouts detected by the client
export type Response<T> =
  | { status: 'success'; response: T }
  | { status: 'failed'; pretty_error: string }
  | { status: 'timeout' };

export type NotificationHandler = (notification: ServerNotificationObject) => void;

type ServerResponse = Response<void>;

const AUTH_INFO = 'CodeConvo Mon Apr 29 13:11:35 UTC 2024 user authentication key v1';
const ENC_INFO = 'CodeConvo Mon Apr 29 13:12:12 UTC 2024 user encryption key v1';

export class ServerConnection {
  static connect(addr: string, notificationHandler: NotificationHandler): Promise<ServerConnection> {
    return new Promise((resolve, _reject) => {
      const ws = new WebSocket(addr);
      ws.on('open', () => {
        const timeout = setInterval(() => {
          ws.ping();
        }, 500);
        ws.on('close', () => {
          timeout.unref();
        });
        resolve(new ServerConnection(ws, notificationHandler));
      });
    });
  }

  ws: IWebSocket;
  currentUserID: Snowflake | null = null;
  currentUserPrivateKey: Uint8Array | null = null;
  activeChannel: Snowflake | null = null;
  activeChannelDisplay: string | null = null;
  messageId = 0;
  pendingResponses = new Map<number, (result: RealServerResponse | ServerError) => void>();
  notificationHandler: NotificationHandler;

  constructor(ws: IWebSocket, notificationHandler: NotificationHandler) {
    this.ws = ws;
    // console.log('> Type \\help for a List of Commands');
    this.notificationHandler = notificationHandler;
    ws.on('message', (data) => {
      // console.log('received: %s', data);
      this.handleServerMessage(data);
    });
  }

  getPrivateKey(): Uint8Array | null {
    return this.currentUserPrivateKey;
  }

  getActiveChannel(): Snowflake | null {
    return this.activeChannel;
  }

  sendRequest<T extends keyof IClientRequests>(
    req: T,
    obj: IClientRequests[T],
  ): Promise<Response<IServerResponses[T]>> {
    const request: ClientRequest = { method: req, id: this.messageId++, request: obj };
    const msg = encode(request);
    this.ws.send(Buffer.from(msg));
    return new Promise((resolve, _reject) => {
      const timeoutHandle = setTimeout(() => {
        if (this.pendingResponses.has(request.id)) {
          this.pendingResponses.delete(request.id);
          resolve({ status: 'timeout' });
        }
      }, 2000);
      this.pendingResponses.set(request.id, (obj) => {
        debug('Response: %o', obj);
        clearTimeout(timeoutHandle);
        const schema: z.ZodType<IServerResponses[T]> = respMap[req][1];
        if (obj.status === 'success') {
          try {
            const response = schema.parse(obj.response);
            resolve({ response, status: obj.status });
          } catch (e) {
            resolve({ status: 'failed', pretty_error: 'Parsing with Zod failed' });
          }
        } else {
          resolve(obj);
        }
      });
    });
  }

  async login(email: string, password: string): Promise<Response<LoginResponse>> {
    const preloginReq = {
      email,
    };
    const preloginResp = await this.sendRequest('prelogin', preloginReq);

    if (preloginResp.status !== 'success') {
      return { status: 'failed', pretty_error: 'Prelogin failed' };
    }

    const { salt, nonce } = preloginResp.response;

    const parentKey = await hash(`${email}:${password}`, {
      salt: Buffer.from(salt),
      saltLength: salt.length,
      raw: true,
    });

    const authPrivateKey = expand(sha256, parentKey, AUTH_INFO, 32);

    const signature = ed25519.sign(nonce, authPrivateKey);

    const loginReq = {
      email,
      signature,
    };

    const resp = await this.sendRequest('login', loginReq);
    if (resp.status === 'success') {
      this.currentUserID = resp.response.id;
      const encryptionKey = expand(sha256, parentKey, ENC_INFO, 32);

      const xchacha = managedNonce(xchacha20poly1305)(encryptionKey);

      const realPrivateKey = xchacha.decrypt(resp.response.privateKey);

      this.currentUserPrivateKey = realPrivateKey;
    }
    return resp;
  }

  async signUp(email: string, nickname: string, password: string): Promise<Response<SignUpResponse>> {
    const salt = randomBytes(16);

    const parentKey = await hash(`${email}:${password}`, {
      salt: Buffer.from(salt),
      saltLength: salt.length,
      raw: true,
    });

    const authPrivateKey = expand(sha256, parentKey, AUTH_INFO, 32);
    const encryptionKey = expand(sha256, parentKey, ENC_INFO, 32);

    const realPrivateKey = randomBytes(32);

    const xchacha = managedNonce(xchacha20poly1305)(encryptionKey);

    const encryptedKey = xchacha.encrypt(realPrivateKey);

    const publicKey = ed25519.getPublicKey(authPrivateKey);
    const req = {
      email,
      publicKey,
      salt,
      nickname,
      privateKey: encryptedKey,
      encryptionPublicKey: x25519.getPublicKey(realPrivateKey),
    };

    const resp = await this.sendRequest('signup', req);
    if (resp.status === 'success') {
      this.currentUserID = resp.response.user_id;
      this.currentUserPrivateKey = realPrivateKey;
    }
    return resp;
  }

  async deleteUser(): Promise<Response<void>> {
    if (this.currentUserID === null) {
      return { status: 'failed', pretty_error: 'Not logged in' };
    }
    const req = {
      id: this.currentUserID,
      // id: this.current
      // email: String(this.currentEmail),
    };
    const rc = await this.sendRequest('deleteUser', req);
    if (rc.status === 'success') {
      this.currentUserID = null;
      this.currentUserPrivateKey = null;
      this.activeChannel = null;
      this.activeChannelDisplay = null;
      uiManager.returnToStart();
    }
    return rc;
  }

  async logout(): Promise<Response<void>> {
    const resp = await this.sendRequest('logout', {});
    if (resp.status === 'success') {
      this.currentUserID = null;
      this.activeChannel = null;
      this.activeChannelDisplay = null;
      this.currentUserPrivateKey = null;
      uiManager.returnToStart();
    }
    return resp;
  }

  async lookupMessages(date: Date): Promise<Response<LookupMessageResult>> {
    const req = { channel_id: this.activeChannel!, around: flakeFromDate(date.getTime()), amount: 10 };
    const result = await this.sendRequest('lookupMessage', req);
    // const messages = LookupMessageResult.parse(result.response);
    //text: string, id: number, senderID: string, channelID: number, timestamp: Date
    return result;
  }

  async sendMessage(message: string): Promise<ServerResponse> {
    if (this.currentUserID !== null && this.activeChannel !== null) {
      const req = {
        channel_id: this.activeChannel,
        message,
      };
      return await this.sendRequest('sendMessage', req);
    } else if (this.activeChannel === null) {
      return { status: 'failed', pretty_error: 'No active channel' };
    } else {
      return { status: 'failed', pretty_error: 'Login required' };
    }
  }

  async createChannel(displayname: string, channelType: ChannelType): Promise<Response<CreateChannelResponse>> {
    const req = {
      // channel_id,
      displayname,
      channelType,
    };
    const resp = await this.sendRequest('createChannel', req);
    if (resp.status === 'success') {
      this.activeChannel = resp.response.channel_id;
      this.activeChannelDisplay = displayname;
      await uiManager.update();
    }
    return resp;
  }

  async channelJoinRequest(channel_id: ChannelIdentifier): Promise<Response<ChannelAskToJoinResponse>> {
    const req = {
      channel_id,
    };
    const resp = await this.sendRequest('channelJoin', req);
    if (resp.status === 'success') {
      this.activeChannel = resp.response.channel_id;
      this.activeChannelDisplay = resp.response.display;
      await uiManager.update();
    }
    return resp;
  }

  async channelRejectRequest(user_id: UserIdentifier, channel_id?: ChannelIdentifier): Promise<ServerResponse> {
    if (this.currentUserID === null) {
      return Promise.resolve({ status: 'failed', pretty_error: 'Login required' });
    }
    // No ChannelIdentifier supplied? Maybe they mean the Active Channel?
    if (channel_id === undefined) {
      if (this.activeChannel === null) {
        return Promise.resolve({ status: 'failed', pretty_error: 'Channel argument needed' });
      } else {
        channel_id = this.activeChannel;
      }
    }
    const req = {
      channel_id: channel_id,
      joining_id: user_id,
    };
    return await this.sendRequest('channelReject', req);
  }

  async channelAcceptRequest(user_id: UserIdentifier, channel_id?: ChannelIdentifier): Promise<ServerResponse> {
    if (this.currentUserID === null) {
      return Promise.resolve({ status: 'failed', pretty_error: 'Login required' });
    }
    // No ChannelIdentifier supplied? Maybe they mean the Active Channel?
    if (channel_id === undefined) {
      if (this.activeChannel === null) {
        return Promise.resolve({ status: 'failed', pretty_error: 'Channel argument needed' });
      } else {
        channel_id = this.activeChannel;
      }
    }
    const req = {
      channel_id: channel_id,
      joining_id: user_id,
    };

    const resp = await this.sendRequest('channelAccept', req);
    return resp;
  }

  async channelLeave(channelID?: Snowflake): Promise<ServerResponse> {
    let req = { channel_id: 0n };
    if (channelID !== undefined) {
      req = { channel_id: channelID };
    } else if (this.activeChannel !== null) {
      req = { channel_id: this.activeChannel };
    } else {
      return { status: 'failed', pretty_error: 'No active channel' };
    }
    const resp = await this.sendRequest('channelLeave', req);
    if (resp.status === 'success') {
      this.activeChannel = null;
      this.activeChannelDisplay = null;
      uiManager.clearDialog();
      await uiManager.update();
    }
    return resp;
  }

  async channelSwitch(channel_id: ChannelIdentifier): Promise<Response<ChannelSwitchResponse>> {
    const req = {
      channel_id: channel_id,
      current_channel: this.activeChannel,
    };
    const resp = await this.sendRequest('channelSwitch', req);
    if (resp.status === 'success') {
      this.activeChannel = resp.response.channel_id;
      this.activeChannelDisplay = resp.response.channel_name;
      const messageData = resp.response.last_messages;
      uiManager.clearDialog();
      await uiManager.update();
      printLastMessagesOnSwitch(messageData, this.currentUserID);
    }
    return resp;
  }

  async sendText(
    filename: string,
    bits: Uint8Array,
    bitLength: number,
    frequencyTable: [string, number][],
  ): Promise<Response<Snowflake>> {
    if (this.activeChannel !== null) {
      const req = {
        filename,
        bits,
        bitLength,
        frequencyTable,
        channel_id: this.activeChannel,
      };
      const resp = await this.sendRequest('sendFile', req);
      await uiManager.update();
      return resp;
    } else {
      return { status: 'failed', pretty_error: 'No active channel' };
    }
  }
  async askText(message_id: Snowflake): Promise<Response<encodedFile>> {
    const req = {
      message_id,
    };
    return await this.sendRequest('askFile', req);
  }

  async channelActive(): Promise<Response<[Snowflake, string] | null>> {
    if (this.currentUserID === null) return Promise.resolve({ status: 'failed', pretty_error: 'Login required' });
    if (this.activeChannel)
      return Promise.resolve({ status: 'success', response: [this.activeChannel, this.activeChannelDisplay!] });
    return Promise.resolve({ status: 'success', response: null });
  }

  async channelAlive(channel_id: Snowflake): Promise<ServerResponse> {
    const req = {
      channel_id,
    };
    return await this.sendRequest('channelAlive', req);
  }

  /**
   * Sends a Request to make userID a moderator in the channelID
   * @param user_id
   * @param channel_id
   * @returns Server Response
   */
  async makeModerator(user_id: UserIdentifier, channel_id?: ChannelIdentifier): Promise<ServerResponse> {
    if (this.currentUserID === null) {
      return Promise.resolve({ status: 'failed', pretty_error: 'Login required' });
    }
    // No ChannelIdentifier supplied? Maybe they mean the Active Channel?
    if (channel_id === undefined) {
      if (this.activeChannel === null) {
        return Promise.resolve({ status: 'failed', pretty_error: 'Channel argument needed' });
      } else {
        channel_id = this.activeChannel;
      }
    }
    const req = {
      channel_id,
      new_moderator_id: user_id,
    };
    return await this.sendRequest('makeModerator', req);
  }

  async banUser(user_id: UserIdentifier, channel_id?: ChannelIdentifier): Promise<ServerResponse> {
    if (this.currentUserID === null) {
      return Promise.resolve({ status: 'failed', pretty_error: 'Login required' });
    }
    // No ChannelIdentifier supplied? Maybe they mean the Active Channel?
    if (channel_id === undefined) {
      if (this.activeChannel === null) {
        return Promise.resolve({ status: 'failed', pretty_error: 'Channel argument needed' });
      } else {
        channel_id = this.activeChannel;
      }
    }
    const req = {
      channel_id,
      user_to_ban: user_id,
    };
    return await this.sendRequest('banUser', req);
  }
  async unBanUser(user_id: UserIdentifier, channel_id?: ChannelIdentifier): Promise<ServerResponse> {
    if (this.currentUserID === null) {
      return Promise.resolve({ status: 'failed', pretty_error: 'Login required' });
    }
    // No ChannelIdentifier supplied? Maybe they mean the Active Channel?
    if (channel_id === undefined) {
      if (this.activeChannel === null) {
        return Promise.resolve({ status: 'failed', pretty_error: 'Channel argument needed' });
      } else {
        channel_id = this.activeChannel;
      }
    }
    const req = {
      channel_id,
      user_to_unban: user_id,
    };
    return await this.sendRequest('unbanUser', req);
  }

  async removeMessages(user_id: UserIdentifier, channel_id?: ChannelIdentifier): Promise<ServerResponse> {
    if (this.currentUserID === null) {
      return Promise.resolve({ status: 'failed', pretty_error: 'Login required' });
    }
    // No ChannelIdentifier supplied? Maybe they mean the Active Channel?
    if (channel_id === undefined) {
      if (this.activeChannel === null) {
        return Promise.resolve({ status: 'failed', pretty_error: 'Channel argument needed' });
      } else {
        channel_id = this.activeChannel;
      }
    }
    const req = {
      channel_id,
      user_id,
    };
    return await this.sendRequest('removeMessages', req);
  }

  /**
   * @param channel_id [OPTIONAL] The Snowflake ID or the Channel name of the Requested Channel, or nothing for the Active channel
   * @returns The Response from the Server requesting ShowParticipants
   */
  async showParticipants(channel_id?: ChannelIdentifier): Promise<Response<ShowParticipantsResponse>> {
    if (this.currentUserID === null) {
      return Promise.resolve({ status: 'failed', pretty_error: 'Login required' });
    }
    // No ChannelIdentifier supplied? Maybe they mean the Active Channel?
    if (channel_id === undefined) {
      if (this.activeChannel === null) {
        return Promise.resolve({ status: 'failed', pretty_error: 'Channel argument needed' });
      } else {
        channel_id = this.activeChannel;
      }
    }
    // Send the Request to the Server, and return the response
    const req = {
      channel_id,
    };
    return await this.sendRequest('showParticipants', req);
  }

  async showChannels(): Promise<Response<ShowChannelsResponse>> {
    const req = {};
    return await this.sendRequest('showChannels', req);
  }

  async showInvites(): Promise<Response<ShowInvitesResponse>> {
    const req = {};
    return await this.sendRequest('showInvites', req);
  }

  async showChannelFiles(channel_id = this.activeChannel): Promise<Response<ShowChannelFilesResponse>> {
    if (this.activeChannel === undefined || null) {
      return Promise.resolve({ status: 'failed', pretty_error: 'No active channel -> should not happen' });
    } else {
      channel_id = this.activeChannel;
    }
    const req = { channel_id };
    return await this.sendRequest('showChannelFiles', req);
  }

  async createDirectChannel(joining_id: UserIdentifier): Promise<Response<CreateDirectChannelResponse>> {
    const inviting_id = this.currentUserID;
    if (inviting_id === null) {
      return { status: 'failed', pretty_error: 'Login required' };
    }
    const req = {
      inviting_id,
      joining_id, // The person that will join if accepted
    };
    const resp = await this.sendRequest('createDirectChannel', req);
    if (resp.status === 'success') {
      this.activeChannel = resp.response.channel_id;
      this.activeChannelDisplay = resp.response.displayname;
      await uiManager.update();
    }
    return resp;
  }

  async joinDirectChannel(inviting_id: UserIdentifier): Promise<Response<JoinDirectChannelResponse>> {
    const joining_id = this.currentUserID;
    if (joining_id === null) {
      return { status: 'failed', pretty_error: 'Login required' };
    }
    const req = {
      inviting_id,
    };

    const resp = await this.sendRequest('joinDirectChannel', req);
    if (resp.status === 'success') {
      this.activeChannel = resp.response.channel_id;
      this.activeChannelDisplay = resp.response.displayname;
      await uiManager.update();
    }
    return resp;
  }

  async invite(receiverIdentifier: UserIdentifier): Promise<ServerResponse> {
    if (this.currentUserID === null) {
      return Promise.resolve({ status: 'failed', pretty_error: 'no current user' });
    }

    if (this.activeChannel === null) {
      return Promise.resolve({ status: 'failed', pretty_error: 'no channel' });
    }

    const req = {
      joining_userID: receiverIdentifier,
      channelID: this.activeChannel,
    };

    return await this.sendRequest('invite', req);
  }

  async acceptInvite(channelIdentifier: ChannelIdentifier): Promise<Response<AcceptInviteResponse>> {
    if (this.currentUserID === null) {
      return Promise.resolve({ status: 'failed', pretty_error: 'no current user' });
    }

    const req = {
      channelID: channelIdentifier,
    };

    const resp = await this.sendRequest('acceptInvite', req);

    if (resp.status === 'success') {
      this.activeChannel = resp.response.channel_id;
      this.activeChannelDisplay = resp.response.display;
      await uiManager.update();
    }
    return resp;
  }

  async sendDirectMessage(contents: string): Promise<Response<SendDirectMessageResult>> {
    if (this.currentUserID === null) {
      return { status: 'failed', pretty_error: 'Login required' };
    }

    if (this.currentUserPrivateKey === null) {
      return { status: 'failed', pretty_error: 'No private key' };
    }
    if (this.activeChannel === null) {
      return { status: 'failed', pretty_error: 'No active channel' };
    }
    const pk_resp = await this.sendRequest('getPublicKey', { channel_id: this.activeChannel }); // Faalt als nog 2e persoon nog niet in
    if (pk_resp.status !== 'success') {
      return { status: 'failed', pretty_error: 'No second user in DM' };
    }
    const publicKey = pk_resp.response.key;
    const privateKey = this.currentUserPrivateKey;

    const message = encryptMessage(privateKey, publicKey, contents);

    const req = {
      message,
      channel_id: this.activeChannel,
    };
    const resp = await this.sendRequest('sendDirectMessage', req);
    return resp;
  }

  async isDirectChannel(): Promise<Response<isDirectChannelResponse>> {
    if (this.currentUserID === null) {
      return { status: 'failed', pretty_error: 'Login required' };
    }
    if (this.activeChannel === null) {
      return { status: 'failed', pretty_error: 'No active channel' };
    }
    const req = {
      channel_id: this.activeChannel,
    };
    const resp = await this.sendRequest('isDirectChannel', req);
    return resp;
  }

  handleServerMessage(data: RawData) {
    try {
      if (!(data instanceof Buffer)) throw 'Expected nodejs buffer';
      const json: unknown = decode(data);

      const msg = ServerMessage.parse(json);
      if ('id' in msg) {
        const resolve = this.pendingResponses.get(msg.id);
        if (typeof resolve !== 'undefined') {
          resolve(msg);
        }
      } else if ('notification' in msg) {
        this.notificationHandler(ServerNotificationObject.parse(msg.notification));
      }
    } catch (e) {
      console.error('Error while handling server message');
      console.error('Exception: %o', e);
    }
  }
}
