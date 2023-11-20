// @author Briek Morel, Kobus Michielsen
// @date 2023-11-01

import { type Message, FileMessage, TextMessage } from '../chat-server/message.mjs';
import {
  ServerResponse,
  type BaseClientRequest,
  type IClientRequests,
  ServerMessage,
  ServerResultCode,
  LookupMessageResult,
} from '../protocol/proto.mjs';
import WebSocket, { type RawData } from 'ws';

export class ServerConnection {
  static connect(addr: string): Promise<ServerConnection> {
    return new Promise((resolve, _reject) => {
      const ws = new WebSocket(addr);
      ws.on('open', () => {
        resolve(new ServerConnection(ws));
      });
    });
  }

  ws: WebSocket;
  currentEmail: string | null = null;
  messageId = 0;
  pendingResponses = new Map<number, (result: ServerResponse) => void>();

  constructor(ws: WebSocket) {
    this.ws = ws;

    ws.on('message', (data) => {
      console.log('received: %s', data);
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
        if (!this.pendingResponses.has(request.id)) {
          reject('request timed out');
        }
      }, 2000);
      this.pendingResponses.set(request.id, (obj) => {
        clearTimeout(timeoutHandle);
        resolve(obj);
      });
    });
  }

  async login(email: string, password: string): Promise<ServerResultCode> {
    const req = {
      email,
      password,
    };
    return (await this.sendRequest('login', req)).result_code;
  }

  async signUp(email: string, nickname: string, password: string): Promise<ServerResultCode> {
    const req = {
      email,
      password,
      nickname,
    };
    return (await this.sendRequest('signUp', req)).result_code;
  }

  async deleteUser(): Promise<ServerResultCode> {
    if (this.currentEmail !== null) {
      const req = {
        email: this.currentEmail,
      };
      return (await this.sendRequest('deleteUser', req)).result_code;
    } else {
      return 'not_logged_in';
    }
  }

  async logout(): Promise<ServerResultCode> {
    if (this.currentEmail !== null) {
      const req = {
        email: this.currentEmail,
      };
      return (await this.sendRequest('logout', req)).result_code;
    } else {
      return 'not_logged_in';
    }
  }

  async lookupMessages(
    channel_id: number,
    date: Date,
  ): Promise<{ result_code: ServerResultCode; messages: Message[] }> {
    const req = { channel_id, date };
    const result = await this.sendRequest('lookupMessage', req);
    const messages = LookupMessageResult.parse(result.result);
    //text: string, id: number, senderID: string, channelID: number, timestamp: Date
    return {
      result_code: result.result_code,
      messages: messages.map((message): Message => {
        switch (message.message_type) {
          case 'TextMessage':
            return new TextMessage(
              message.text,
              message.id,
              message.senderID,
              message.channelID,
              message.sendAtUtcTimestamp,
            );
          case 'FileMessage':
            return new FileMessage(
              message.path,
              message.id,
              message.senderID,
              message.channelID,
              message.sendAtUtcTimestamp,
            );
        }
      }),
    };
  }

  async sendMessage(channel_id: number, message: string): Promise<ServerResultCode> {
    const req = {
      channel_id,
      message,
    };
    return (await this.sendRequest('sendMessage', req)).result_code;
  }

  // TODO safety checks
  async channelJoin(channel_id: number, email: string) {
    const req = {
      channel_id,
      email,
    };
    await this.sendRequest('channelJoin', req);
  }

  // TODO safety checks
  async channelLeave(channel_id: number, email: string) {
    const req = {
      channel_id,
      email,
    };
    await this.sendRequest('channelLeave', req);
  }

  async channelSwitch(channel_id: number, email: string) {
    const req = {
      channel_id,
      email,
    };
    await this.sendRequest('channelSwitch', req);
  }

  async sendText(
    channel_id: number,
    bitsToNumbers: number[],
    bitLength: number,
    frequencyTable: [string, number][],
    email: string,
  ) {
    const req = {
      channel_id,
      bitsToNumbers,
      bitLength,
      frequencyTable,
      email,
    };
    await this.sendRequest('sentFile', req);
  }

  // TODO safety checks
  async channelCheck(channel_id: number, email: string) {
    const req = {
      channel_id,
      email,
    };
    await this.sendRequest('channelCheck', req);
  }

  // TODO safety checks
  async channelAlive(channel_id: number) {
    const req = {
      channel_id,
    };
    await this.sendRequest('channelAlive', req);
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
          break;
      }
    } catch (e) {
      console.error('Error while handling server message');
      console.error('Exception: %o', e);
    }
  }
}
