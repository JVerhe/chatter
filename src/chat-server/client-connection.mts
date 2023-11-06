// @author Briek Morel
// @date 2023-11-01

import type { RawData } from 'ws';
import type { IWebSocket } from '../protocol/ws-interface.mjs';
import { type ChatServer, debug } from './chat-server.mjs';
import {
  ClientRequest,
  MessageSendRequest,
  LoginRequest,
  LogoutRequest,
  BaseServerResponse,
  ChannelJoinRequest,
  ChannelLeaveRequest,
  ChannelCheckRequest,
  ChannelAliveRequest,
} from '../protocol/proto.mjs';

export class ClientConnection {
  ws: IWebSocket;
  server: ChatServer;

  constructor(server: ChatServer, ws: IWebSocket) {
    this.ws = ws;
    this.server = server;

    // Now install a listener for messages from this client:
    ws.on('message', (data: RawData, isBinary: boolean) => this.onClientRawMessage(ws, data, isBinary));
    ws.on('close', (code: number, reason: Buffer) => this.onClientClose(code, reason));
  }

  onClientRawMessage(ws: IWebSocket, data: RawData, _isBinary: boolean) {
    debug('Received raw message %o', data);
    try {
      if (!(data instanceof Buffer)) throw 'Expected nodejs Buffer';
      const json: unknown = JSON.parse(data.toString('utf-8'));
      const req = ClientRequest.parse(json);
      debug('Received request with method %s', req.method);
      debug('JSON object: %o', json);
      switch (req.method) {
        case 'login':
          this.onClientLoginRequest(ws, req);
          break;
        case 'logout':
          this.onClientLogoutRequest(ws, req);
          break;
        case 'sendMessage': {
          this.onClientMessage(ws, req);
          break;
        }
        case 'channelJoin': {
          this.onClientChannelJoinRequest(ws, req);
          break;
        }
        case 'channelLeave': {
          this.onClientChannelLeaveRequest(ws, req);
          break;
        }
        case 'channelCheck': {
          this.onChannelCheckRequest(ws, req);
          break;
        }
        case 'channelAlive': {
          this.onChannelAliveRequest(ws, req);
          break;
        }
      }
    } catch (e) {
      console.error('Client sent invalid message');
      console.error('Exception: %o', e);
    }
  }

  onClientMessage(_ws: IWebSocket, req: MessageSendRequest) {
    debug('Received message send request %o', req);
    this.sendResponse({ id: req.id, result: 'success' });
  }

  onClientLoginRequest(_ws: IWebSocket, req: LoginRequest) {
    debug('Received login request: %o', req);
    this.sendResponse({ id: req.id, result: 'success' });
  }

  onClientLogoutRequest(_ws: IWebSocket, req: LogoutRequest) {
    debug('Received login request: %o', req);
    this.sendResponse({ id: req.id, result: 'success' });
  }

  onClientChannelJoinRequest(_ws: IWebSocket, req: ChannelJoinRequest) {
    debug('Received channeljoin request: %o', req);
    this.sendResponse({ id: req.id, result: 'succes' });
  }

  onClientChannelLeaveRequest(_ws: IWebSocket, req: ChannelLeaveRequest) {
    debug('Received channelleave request: %o', req);
    this.sendResponse({ id: req.id, result: 'succes' });
  }

  onChannelCheckRequest(_ws: IWebSocket, req: ChannelCheckRequest) {
    debug('Received channelcheck request: %o', req);
    this.sendResponse({ id: req.id, result: 'succes' });
  }

  onChannelAliveRequest(_ws: IWebSocket, req: ChannelAliveRequest) {
    debug('Received channelalive request: %o', req);
    this.sendResponse({ id: req.id, result: 'succes' });
  }

  onClientClose(code: number, reason: Buffer) {
    debug('Client closed connection: %d: %s', code, reason.toString());
    this.server.connectedClients.delete(this);
  }

  sendResponse(resp: BaseServerResponse) {
    this.ws.send(JSON.stringify(resp));
  }
}
