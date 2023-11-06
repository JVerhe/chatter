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
  ServerResponse,
  ServerResultCode,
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
      }
    } catch (e) {
      console.error('Client sent invalid message');
      console.error('Exception: %o', e);
    }
  }

  onClientMessage(_ws: IWebSocket, req: MessageSendRequest) {
    debug('Received message send request %o', req);
    this.sendResponse(req.id, 'success');
  }

  onClientLoginRequest(_ws: IWebSocket, req: LoginRequest) {
    debug('Received login request: %o', req);
    this.sendResponse(req.id, 'success');
  }

  onClientLogoutRequest(_ws: IWebSocket, req: LogoutRequest) {
    debug('Received login request: %o', req);
    this.sendResponse(req.id, 'success');
  }

  onClientClose(code: number, reason: Buffer) {
    debug('Client closed connection: %d: %s', code, reason.toString());
    this.server.connectedClients.delete(this);
  }

  // the optional `result` parameter depends on the request being responded to
  sendResponse(id: number, result_code: ServerResultCode, result?: unknown) {
    const response: ServerResponse = { message_type: 'response', id, result_code, result };
    this.ws.send(JSON.stringify(response));
  }
}
