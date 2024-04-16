// author: Dirk Nuyens, Briek Morel
// date: 2023-10-30

import type { IncomingMessage } from 'node:http';
// import { type ChannelId, type ChannelName } from '../protocol/proto.mjs';
import type { IWebSocket, IWebSocketServer } from '../protocol/ws-interface.mjs';
import { ClientConnection } from './client-connection.mjs';
import { type ServerStateInterface } from './serverState-interface.mjs';

import Debug from 'debug';
import type { ServerState } from './serverState.mjs';
export const debug = Debug('chatter:ChatServer');

export class ChatServer {
  ended: Promise<void>;
  server: IWebSocketServer;
  // channels = new Map<ChannelId, ChannelName>();
  connectedClients = new Set<ClientConnection>();
  db: ServerStateInterface;

  constructor(server: IWebSocketServer, database: ServerStateInterface) {
    this.server = server;
    this.db = database;
    this.ended = new Promise<void>((resolve, _reject) => {
      this.server.on('close', () => resolve());
    });
    this.server.on('error', (error: Error) => this.onServerError(error));
    this.server.on('connection', (ws: IWebSocket, request: IncomingMessage | string | undefined) =>
      this.onConnection(ws, request),
    );
    this.server.on('close', () => this.onServerClose());
  }

  onServerError(error: Error) {
    debug('WebSocketServer error: %o', error);
  }

  onServerClose() {
    debug('WebSocketServer closed');
  }

  /**
   * Install listeners when a new client connects.
   * @param ws The WebSocket of the new client.
   * @param request
   */
  onConnection(ws: IWebSocket, request: IncomingMessage | string | undefined) {
    const ip = typeof request === 'string' ? request : request?.socket?.remoteAddress ?? '{unknown IP}';
    debug(`Connection from ${ip}, current number of connected clients is ${this.server.clients.size}`);

    const conn = new ClientConnection(this, ws);
    this.connectedClients.add(conn);
  }
}
