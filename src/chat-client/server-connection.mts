// @author Briek Morel, Kobus Michielsen, Laurens Lempens
// @date 2023-11-01

import {
  ClientRequest,
  ServerError,
  ServerMessage,
  ServerResponse as RealServerResponse,
} from '../protocol/proto/base.mjs';
import WebSocket, { type RawData } from 'ws';
import assert from 'assert';
import { writeToNewFile } from '../file-tools/write-file.mjs';
import { doDecompression } from '../compression/Huffcompression-use.mjs';
import type { IWebSocket } from '../protocol/ws-interface.mjs';
import {
  type IClientRequests,
  type IServerResponses,
  respMap,
  LoginResponse,
  LookupMessageResult,
  ShowParticipantsResponse,
} from '../protocol/proto/api.mjs';

import { ServerNotificationObject } from '../protocol/proto/notification.mjs';

import Debug from 'debug';
import { z } from 'zod';
const debug = Debug('ServerConnection');

// Server returns 'success' or 'failure', 'timeout' is for timeouts detected by the client
export type Response<T> =
  | { status: 'success'; response: T }
  | { status: 'failed'; pretty_error: string }
  | { status: 'timeout' };

export type NotificationHandler = (notification: ServerNotificationObject) => void;

type ServerResponse = Response<void>;

export class ServerConnection {
  static connect(addr: string, notificationHandler: NotificationHandler): Promise<ServerConnection> {
    return new Promise((resolve, _reject) => {
      const options = {
        ssl: true,
        rejectUnauthorized: false,
      };
      const ws = new WebSocket(addr, options);
      ws.on('open', () => {
        resolve(new ServerConnection(ws, notificationHandler));
      });
    });
  }

  ws: IWebSocket;
  currentEmail: string | null = null;
  activeChannel: number | null = null;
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

  sendRequest<T extends keyof IClientRequests>(
    req: T,
    obj: IClientRequests[T],
  ): Promise<Response<IServerResponses[T]>> {
    const request: ClientRequest = { method: req, id: this.messageId++, request: obj };
    const msg = JSON.stringify(request);
    this.ws.send(Buffer.from(msg, 'utf-8'));
    return new Promise((resolve, _reject) => {
      const timeoutHandle = setTimeout(() => {
        if (this.pendingResponses.has(request.id)) {
          this.pendingResponses.delete(request.id);
          resolve({ status: 'timeout' });
        }
      }, 2000);
      this.pendingResponses.set(request.id, (obj) => {
        clearTimeout(timeoutHandle);
        const schema: z.ZodType<IServerResponses[T]> = respMap[req][1];
        if (obj.status === 'success') {
          const response = schema.parse(obj.response);
          resolve({ response, status: obj.status });
        } else {
          resolve(obj);
        }
      });
    });
  }

  async login(email: string, password: string): Promise<Response<LoginResponse>> {
    const req = {
      email,
      hashedPassword: password,
    };
    const resp = await this.sendRequest('login', req);
    if (resp.status === 'success') {
      this.currentEmail = req.email;
    }
    return resp;
  }

  async signUp(email: string, nickname: string, password: string): Promise<Response<void>> {
    const req = {
      email,
      password,
      nickname,
    };
    const resp = await this.sendRequest('signup', req);
    if (resp.status === 'success') {
      this.currentEmail = req.email;
    }
    return resp;
  }

  async deleteUser(): Promise<Response<void>> {
    const req = {
      email: String(this.currentEmail),
    };
    const rc = await this.sendRequest('deleteUser', req);
    if (rc.status === 'success') {
      this.currentEmail = null;
      this.activeChannel = null;
    }
    return rc;
  }

  async logout(): Promise<Response<void>> {
    const req = {
      email: String(this.currentEmail),
    };
    const resp = await this.sendRequest('logout', req);
    if (resp.status === 'success') {
      this.currentEmail = null;
    }
    return resp;
  }

  async lookupMessages(date: Date): Promise<Response<LookupMessageResult>> {
    const req = { date: date.getTime() };
    const result = await this.sendRequest('lookupMessage', req);
    // const messages = LookupMessageResult.parse(result.response);
    //text: string, id: number, senderID: string, channelID: number, timestamp: Date
    return result;
  }

  async sendMessage(message: string): Promise<ServerResponse> {
    if (this.currentEmail !== null) {
      const req = {
        email: this.currentEmail,
        message,
      };
      return await this.sendRequest('sendMessage', req);
    } else {
      // Only way I could make this work, since sendRequest doenst allow null;
      return { status: 'failed', pretty_error: 'You are not logged in' };
    }
  }

  async createChannel(channel_id: number, displayname: string): Promise<ServerResponse> {
    const req = {
      channel_id,
      displayname,
      email: String(this.currentEmail),
    };
    const resp = await this.sendRequest('createChannel', req);
    if (resp.status === 'success') {
      this.activeChannel = req.channel_id;
    }
    return resp;
  }

  async channelJoinRequest(channel_id: number): Promise<ServerResponse> {
    const req = {
      channel_id,
      email: String(this.currentEmail),
    };
    return await this.sendRequest('channelJoinRequest', req);
  }
  async channelRejectRequest(channel_id: number, joiningEmail: string): Promise<ServerResponse> {
    const req = {
      channel_id: channel_id,
      joiningEmail: joiningEmail,
      activeEmail: String(this.currentEmail),
    };
    return await this.sendRequest('channelReject', req);
  }

  async channelJoin(channel_id: number, joiningEmail: string): Promise<ServerResponse> {
    const req = {
      channel_id: channel_id,
      joiningEmail: joiningEmail,
      activeEmail: String(this.currentEmail),
    };

    const resp = await this.sendRequest('channelJoin', req);
    if (resp.status === 'success') {
      this.activeChannel = channel_id;
    }
    return resp;
  }

  async channelLeave(): Promise<ServerResponse> {
    const req = {
      email: String(this.currentEmail),
    };
    const resp = await this.sendRequest('channelLeave', req);
    if (resp.status === 'success') {
      this.activeChannel = null;
    }
    return resp;
  }

  async channelSwitch(channel_id: number): Promise<ServerResponse> {
    const req = {
      channel_id,
      email: String(this.currentEmail),
    };
    const resp = await this.sendRequest('channelSwitch', req);
    if (resp.status === 'success') {
      this.activeChannel = req.channel_id;
    }
    return resp;
  }

  async sendText(filename: string, bitsToNumbers: number[], bitLength: number, frequencyTable: [string, number][]) {
    const req = {
      filename,
      bitsToNumbers,
      bitLength,
      frequencyTable,
      email: String(this.currentEmail),
    };
    return await this.sendRequest('sendFile', req);
  }
  async askText(message_id: number): Promise<ServerResponse> {
    const req = {
      message_id,
      email: String(this.currentEmail),
    };
    return await this.sendRequest('askFile', req);
  }

  async channelActive(): Promise<ServerResponse> {
    const req = {
      email: String(this.currentEmail),
    };
    return await this.sendRequest('channelActive', req);
  }

  async channelAlive(channel_id: number): Promise<ServerResponse> {
    const req = {
      channel_id,
    };
    return await this.sendRequest('channelAlive', req);
  }

  async makeModerator(channel_id: number, email: string): Promise<ServerResponse> {
    const req = {
      channel_id,
      email,
    };
    return await this.sendRequest('makeModerator', req);
  }

  async banUser(channel_id: number, email: string): Promise<ServerResponse> {
    const req = {
      channel_id,
      email,
    };
    return await this.sendRequest('banUser', req);
  }
  async unBanUser(channel_id: number, email: string): Promise<ServerResponse> {
    const req = {
      channel_id,
      email,
    };
    return await this.sendRequest('unbanUser', req);
  }

  async removeMessages(channel_id: number, email: string): Promise<ServerResponse> {
    const req = {
      channel_id,
      email,
    };
    return await this.sendRequest('removeMessages', req);
  }

  async showParticipants(channel_id: number): Promise<Response<ShowParticipantsResponse>> {
    const req = {
      channel_id,
    };
    return await this.sendRequest('showParticipants', req);
  }

  handleServerMessage(data: RawData) {
    try {
      if (!(data instanceof Buffer)) throw 'Expected nodejs buffer';
      const json: unknown = JSON.parse(data.toString('utf-8'));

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
