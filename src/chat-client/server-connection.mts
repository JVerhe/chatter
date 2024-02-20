// @author Briek Morel, Kobus Michielsen, Laurens Lempens
// @date 2023-11-01

import { type Message, FileMessage, TextMessage } from '../chat-server/message.mjs';
import {
  ServerResponse,
  type BaseClientRequest,
  type IClientRequests,
  ServerMessage,
  ServerResultCode,
  LookupMessageResult,
  ChannelActiveRequest,
  ServerNotificationObject,
  encodedFile,
} from '../protocol/proto.mjs';
import WebSocket, { type RawData } from 'ws';
import assert from 'assert';
import { writeToNewFile } from '../file-tools/write-file.mjs';
import { doDecompression } from '../compression/Huffcompression-use.mjs';
import type { IWebSocket } from '../protocol/ws-interface.mjs';

import Debug from 'debug';
const debug = Debug('ServerConnection');

export type NotificationHandler = (notification: ServerNotificationObject) => void;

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
  pendingResponses = new Map<number, (result: ServerResponse) => void>();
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
    obj: Omit<IClientRequests[T], 'method' | 'id'>,
  ): Promise<ServerResponse> {
    const request: BaseClientRequest = { method: req, id: this.messageId++, ...obj };
    const msg = JSON.stringify(request);
    this.ws.send(Buffer.from(msg, 'utf-8'));
    return new Promise((resolve, reject) => {
      const timeoutHandle = setTimeout(() => {
        if (this.pendingResponses.has(request.id)) {
          this.pendingResponses.delete(request.id);
          reject('request timed out');
        }
      }, 2000);
      this.pendingResponses.set(request.id, (obj) => {
        clearTimeout(timeoutHandle);
        resolve(obj);
      });
    });
  }

  async login(email: string, password: string): Promise<ServerResponse> {
    const req = {
      email,
      password,
    };
    const resp = await this.sendRequest('login', req);
    if (resp.result_code === 'login_success') {
      this.currentEmail = req.email;
    }
    return resp;
  }

  async signUp(email: string, nickname: string, password: string): Promise<ServerResponse> {
    const req = {
      email,
      password,
      nickname,
    };
    const resp = await this.sendRequest('signUp', req);
    if (resp.result_code === 'signup_success') {
      this.currentEmail = req.email;
    }
    return resp;
  }

  async deleteUser(): Promise<ServerResponse> {
    const req = {
      email: String(this.currentEmail),
    };
    const rc = await this.sendRequest('deleteUser', req);
    if (rc.result_code === 'delete_success') {
      this.currentEmail = null;
      this.activeChannel = null;
    }
    return rc;
  }

  async logout(): Promise<ServerResponse> {
    const req = {
      email: String(this.currentEmail),
    };
    const resp = await this.sendRequest('logout', req);
    if (resp.result_code === 'logout_success') {
      this.currentEmail = null;
    }
    return resp;
  }

  async lookupMessages(date: Date): Promise<{ result_code: ServerResultCode; messages: LookupMessageResult }> {
    const req = { date: date.getTime() };
    const result = await this.sendRequest('lookupMessage', req);
    const messages = LookupMessageResult.parse(result.result);
    //text: string, id: number, senderID: string, channelID: number, timestamp: Date
    return {
      result_code: result.result_code,
      messages,
    };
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
      const req = {
        email: '@@@@',
        message,
      };
      return await this.sendRequest('sendMessage', req);
    }
  }

  async createChannel(channel_id: number, displayname: string): Promise<ServerResponse> {
    const req = {
      channel_id,
      displayname,
      email: String(this.currentEmail),
    };
    const resp = await this.sendRequest('createChannel', req);
    if (resp.result_code === 'create_success') {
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
    if (resp.result_code === 'accept_success') {
      this.activeChannel = channel_id;
    }
    return resp;
  }

  async channelLeave(): Promise<ServerResponse> {
    const req = {
      email: String(this.currentEmail),
    };
    const resp = await this.sendRequest('channelLeave', req);
    if (resp.result_code === 'leave_success') {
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
    if (resp.result_code === 'switch_success') {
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
    return await this.sendRequest('sentFile', req);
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
    return await this.sendRequest('unBanUser', req);
  }

  async removeMessages(channel_id: number, email: string): Promise<ServerResponse> {
    const req = {
      channel_id,
      email,
    };
    return await this.sendRequest('removeMessages', req);
  }

  async showParticipants(channel_id: number): Promise<ServerResponse> {
    const req = {
      channel_id,
      email: String(this.currentEmail),
    };
    return await this.sendRequest('showParticipants', req);
  }

  handleServerMessage(data: RawData) {
    try {
      if (!(data instanceof Buffer)) throw 'Expected nodejs buffer';
      const json: unknown = JSON.parse(data.toString('utf-8'));
      const resp = ServerMessage.parse(json);
      switch (resp.message_type) {
        case 'response':
          if (resp.id !== null) {
            const resolve = this.pendingResponses.get(resp.id);
            if (typeof resolve !== 'undefined') {
              resolve(resp);
            }
          }
          break;
        case 'notification':
          this.notificationHandler(resp.notification);
          break;
      }
    } catch (e) {
      console.error('Error while handling server message');
      console.error('Exception: %o', e);
    }
  }
}
