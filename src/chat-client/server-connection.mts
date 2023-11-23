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

    console.log('> Type \\help for a List of Commands');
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

  async login(email: string, password: string) {
    if (this.currentEmail === null) {
      const req = {
        email,
        password,
      };
      const rc = (await this.sendRequest('login', req)).result_code;
      if (rc === 'success') {
        this.currentEmail = req.email;
      }
    } else {
      console.log('Already logged in.');
    }
  }

  async signUp(email: string, nickname: string, password: string) {
    if (this.currentEmail === null) {
      const req = {
        email,
        password,
        nickname,
      };
      await this.sendRequest('signUp', req);
    } else {
      console.log('Already logged in.');
    }
  }

  async deleteUser() {
    if (this.currentEmail !== null) {
      const req = {
        email: this.currentEmail,
      };
      const rc = (await this.sendRequest('deleteUser', req)).result_code;
      if (rc === 'success') {
        this.currentEmail = null;
      }
    } else {
      console.log('Not logged in!');
    }
  }

  async logout() {
    if (this.currentEmail !== null) {
      const req = {
        email: this.currentEmail,
      };
      const rc = (await this.sendRequest('logout', req)).result_code;
      if (rc === 'success') {
        this.currentEmail = null;
      }
    } else {
      console.log('Not logged in!');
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

  async sendMessage(channel_id: number, message: string) {
    if (this.currentEmail !== null) {
      const req = {
        channel_id,
        message,
      };
      await this.sendRequest('sendMessage', req);
    } else {
      console.log('Login Required!');
    }
  }

  async createChannel(channel_id: number, displayname: string) {
    if (this.currentEmail !== null) {
      const req = {
        channel_id,
        displayname,
        email: this.currentEmail,
      };
      await this.sendRequest('createChannel', req);
    } else {
      console.log('Login Required!');
    }
  }

  async channelJoin(channel_id: number) {
    if (this.currentEmail !== null) {
      const req = {
        channel_id,
        email: this.currentEmail,
      };
      await this.sendRequest('channelJoin', req);
    } else {
      console.log('Login Required!');
    }
  }

  async channelLeave() {
    if (this.currentEmail !== null) {
      const req = {
        email: this.currentEmail,
      };
      await this.sendRequest('channelLeave', req);
    } else {
      console.log('Login Required!');
    }
  }

  async channelSwitch(channel_id: number) {
    if (this.currentEmail !== null) {
      const req = {
        channel_id,
        email: this.currentEmail,
      };
      await this.sendRequest('channelSwitch', req);
    } else {
      console.log('Login Required!');
    }
  }

  async sendText(
    channel_id: number,
    filename: string,
    bitsToNumbers: number[],
    bitLength: number,
    frequencyTable: [string, number][],
    email: string,
  ) {
    const req = {
      channel_id,
      filename,
      bitsToNumbers,
      bitLength,
      frequencyTable,
      email,
    };
    await this.sendRequest('sentFile', req);
  }
  async askText(channel_id: number, message_id: number, email: string) {
    if (this.currentEmail !== null) {
      const req = {
        channel_id,
        message_id,
        email,
      };
      await this.sendRequest('askFile', req);
    } else {
      console.log('Login Required!');
    }
  }

  async channelActive() {
    if (this.currentEmail !== null) {
      const req = {
        email: this.currentEmail,
      };
      await this.sendRequest('channelActive', req);
    } else {
      console.log('Login Required!');
    }
  }

  async channelAlive(channel_id: number) {
    if (this.currentEmail !== null) {
      const req = {
        channel_id,
      };
      await this.sendRequest('channelAlive', req);
    } else {
      console.log('Login Required!');
    }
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
