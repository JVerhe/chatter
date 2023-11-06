// @author Briek Morel
// @date 2023-11-01

import type { S } from 'vitest/dist/reporters-5f784f42.js';
import { BaseServerResponse, type BaseClientRequest, type IClientRequests } from '../protocol/proto.mjs';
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
  pendingResponses = new Map<number, [(result: BaseServerResponse) => void, (error?: unknown) => void]>();

  constructor(ws: WebSocket) {
    this.ws = ws;

    ws.on('message', (data) => {
      console.log('received: %s', data);
      this.handleServerMessage(data);
    });
  }

  sendRequest<T extends keyof IClientRequests>(req: T, obj: Omit<IClientRequests[T], 'method' | 'id'>) {
    const request: BaseClientRequest = { method: req, id: this.messageId++, ...obj };
    const msg = JSON.stringify(request);
    this.ws.send(Buffer.from(msg, 'utf-8'));
    return new Promise((resolve, reject) => {
      const timeoutHandle = setTimeout(() => {
        if (!this.pendingResponses.has(request.id)) {
          reject('request timed out');
        }
      }, 2000);
      this.pendingResponses.set(request.id, [
        (obj) => {
          clearTimeout(timeoutHandle);
          resolve(obj);
        },
        reject,
      ]);
    });
  }

  async login(email: string, password: string) {
    const req = {
      email,
      password,
    };
    await this.sendRequest('login', req);
  }

  async logout() {
    if (this.currentEmail !== null) {
      const req = {
        email: this.currentEmail,
      };
      await this.sendRequest('logout', req);
    }
  }

  async sendMessage(channel_id: string, message: string) {
    const req = {
      channel_id,
      message,
    };
    await this.sendRequest('sendMessage', req);
  }

  // missing certain checks
  // check if channel_id exists
  // check if email is valid?
  // check if user not yet in channel
  async channelJoin(channel_id: string, email: string) {
    const req = {
      channel_id,
      email,
    };
    await this.sendRequest('channelJoin', req);
  }

  // TODO safety checks
  async channelLeave(channel_id: string, email: string) {
    const req = {
      channel_id,
      email,
    };
    await this.sendRequest('channelLeave', req);
  }

  // TODO
  async channelCheck(channel_id: string, email: string) {
    const req = {
      channel_id,
      email,
    };
    await this.sendRequest('channelCheck', req);
  }

  // TODO
  async channelAlive(channel_id: string) {
    const req = {
      channel_id,
    };
    await this.sendRequest('channelAlive', req);
  }

  handleServerMessage(data: RawData) {
    try {
      if (!(data instanceof Buffer)) throw 'Expected nodejs buffer';
      const json: unknown = JSON.parse(data.toString('utf-8'));
      const resp = BaseServerResponse.parse(json);
      if (resp.id !== null) {
        const tup = this.pendingResponses.get(resp.id);
        if (typeof tup !== 'undefined' && tup !== null) {
          const [resolve, _reject] = tup;
          resolve(resp);
        }
      }
    } catch (e) {
      console.error('Error while handling server message');
      console.error('Exception: %o', e);
    }
  }
}
