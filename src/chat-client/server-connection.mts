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
  ChannelActiveRequest,
  ServerNotificationObject,
  encodedFile,
} from '../protocol/proto.mjs';
import WebSocket, { type RawData } from 'ws';
import { debug } from './chat-client.mjs';
import assert from 'assert';
import { writeToNewFile } from '../file-tools/write-file.mjs';
import { doDecompression } from '../compression/compression-use.mjs';
import { z } from 'zod';

export type NotificationHandler = (notification: ServerNotificationObject) => void;

export class ServerConnection {
  static connect(addr: string, notificationHandler: NotificationHandler): Promise<ServerConnection> {
    return new Promise((resolve, _reject) => {
      const ws = new WebSocket(addr);
      ws.on('open', () => {
        resolve(new ServerConnection(ws, notificationHandler));
      });
    });
  }

  ws: WebSocket;
  currentEmail: string | null = null;
  activeChannel: number | null = null;
  messageId = 0;
  pendingResponses = new Map<number, (result: ServerResponse) => void>();
  notificationHandler: NotificationHandler;

  constructor(ws: WebSocket, notificationHandler: NotificationHandler) {
    this.ws = ws;

    console.log('> Type \\help for a List of Commands');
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
    return await this.sendRequest('signUp', req);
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
      this.activeChannel = null;
    }
    return resp;
  }

  // TO FIX
  async lookupMessages(date: Date): Promise<{ result_code: ServerResultCode; messages: Message[] }> {
    const req = { date };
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
  // TO FIX
  async sendMessage(message: string): Promise<ServerResponse> {
    if (this.activeChannel !== null) {
      const req = {
        channel_id: this.activeChannel,
        message,
      };
      return await this.sendRequest('sendMessage', req);
    } else {
      // Only way I could make this work, since number || null gives problems with channel_id
      const req = {
        channel_id: -1,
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

  async channelJoin(channel_id: number): Promise<ServerResponse> {
    const req = {
      channel_id,
      email: String(this.currentEmail),
    };
    const resp = await this.sendRequest('channelJoin', req);
    if (resp.result_code === 'join_success') {
      this.activeChannel = req.channel_id;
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
  // TOFIX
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
            // switch (resp.result_code) {
            //   case 'login required': {
            //     debug('Login required');
            //     break;
            //   }
            //   case 'already logged in': {
            //     debug('Already logged in');
            //     break;
            //   }
            //   case 'email already registered': {
            //     debug('This email is already in use');
            //     break;
            //   }
            //   case 'unknown_user': {
            //     debug("User doesn't exist");
            //     break;
            //   }
            //   case 'invalid_password': {
            //     debug('Incorrect password');
            //     break;
            //   }
            //   case 'users do not match': {
            //     debug('Users do not match');
            //     break;
            //   }
            //   case 'invalid_channel_id': {
            //     if (resp.result === 'channel<0') {
            //       debug('Channels have an ID greater than 0');
            //       break;
            //     } else if (resp.result === 'ExistingChannel') {
            //       debug('ChannelID already corresponds to an existing channel');
            //       break;
            //     } else if (resp.result === 'nonExistingChannel') {
            //       debug("Cannot join this channel because it doesn't exist");
            //       break;
            //     } else if (resp.result === 'notJoined') {
            //       debug("You haven't joined this channel yet");
            //       break;
            //     } else if (resp.result === 'alreadyInChannel') {
            //       debug('You already joined this channel');
            //       break;
            //     } else if (resp.result === 'notInChannel') {
            //       debug('You are currently not in a channel');
            //       break;
            //     } else {
            //       debug('Request failed');
            //       break;
            //     }
            //   }
            //   case 'success': {
            //     // send message
            //     break;
            //   }
            //   case 'signup_success': {
            //     debug('Successfully signed up');
            //     break;
            //   }
            //   case 'login_success': {
            //     assert(typeof resp.result === 'string');
            //     debug(`Successfully logged in, hello ${resp.result}!`);
            //     break;
            //   }
            //   case 'logout_success': {
            //     debug('Successfully logged out');
            //     break;
            //   }
            //   case 'delete_success': {
            //     debug('Successfully deleted this account');
            //     break;
            //   }
            //   case 'create_success': {
            //     assert(typeof resp.result === 'number');
            //     debug(`Created and joined a new channel with channelID ${resp.result}`);
            //     break;
            //   }
            //   case 'join_success': {
            //     assert(typeof resp.result === 'number');
            //     debug(`Joined the channel with channelID ${resp.result}`);
            //     break;
            //   }
            //   case 'leave_success': {
            //     debug('Successfully left this channel');
            //     break;
            //   }
            //   case 'switch_success': {
            //     assert(typeof resp.result === 'number');
            //     debug(`Switched to channel ${resp.result}`);
            //     break;
            //   }
            //   case 'active_success': {
            //     if (typeof resp.result === 'number') {
            //       debug(`User is currently active in channel ${resp.result}`);
            //       break;
            //     } else {
            //       debug('User is currently not active in a channel');
            //       break;
            //     }
            //   }
            //   case 'alive_success': {
            //     if (resp.result === true) {
            //       debug('This channel is still alive');
            //       break;
            //     } else {
            //       debug('There is no channel with this channelID');
            //       break;
            //     }
            //   }
            //   case 'lookup_success': {
            //     debug(resp.result);
            //     break;
            //   }
            //   case 'sendfile_succes': {
            //     assert(typeof resp.result === 'number');
            //     debug(`Successfully sent your file. It can now be requested with ID ${resp.result}`);
            //     break;
            //   }
            //   case 'sendfile_fail': {
            //     debug('Failed to send your file.');
            //     break;
            //   }
            //   case 'askfile_succes': {
            //     // resp.result is of type [Uint8Array, number, [string, number][], string]
            //     // I have to do this weird if statement or typescript gives weird errors about possibly not having an iterator
            //     if (Array.isArray(resp.result) && resp.result.length === 4) {
            //       const [bytestream, bitstreamlength, frequencytable, filename] = resp.result as [
            //         Uint8Array,
            //         number,
            //         [string, number][],
            //         string,
            //       ];
            //       const text: string = doDecompression(bytestream, bitstreamlength, frequencytable)[0];
            //       writeToNewFile('assets/txtfiles/', String(filename).substring(0, String(filename).length - 4), text); // De .txt eraf kappen
            //       debug(`Succesfully retrieved your file. It is saved in the directory assets/txtfiles/.`);
            //     }
            //     break;
            //   }
            //   case 'askfile_fail': {
            //     if (resp.result === 'non-existent') {
            //       debug('There is no file with this ID.');
            //       break;
            //     } else if (resp.result === 'no permission') {
            //       debug("You don't have the authority to download this file");
            //       break;
            //     } else {
            //       debug('Request failed');
            //       break;
            //     }
            //   }
            // }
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
