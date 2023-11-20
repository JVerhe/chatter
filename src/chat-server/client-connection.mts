// @author Briek Morel, Kobus Michielsen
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
  ChannelJoinRequest,
  ChannelLeaveRequest,
  ChannelCheckRequest,
  ChannelAliveRequest,
  LookupRequest,
  SignUpRequest,
  DeleteUserRequest,
  SentFileRequest,
  ChannelSwitchRequest,
} from '../protocol/proto.mjs';
import { Database } from './database.mjs';
import { hashPassword, verifyPassword } from '../password-hashing/hashing.mjs';
import type { Message } from './message.mjs';

export class ClientConnection {
  ws: IWebSocket;
  server: ChatServer;
  currentEmail: string | null = null;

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
          void this.onClientLoginRequest(ws, req); // To DO: alles async maken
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
        case 'channelSwitch': {
          this.onClientChannelSwitchRequest(ws, req);
          break;
        }
        case 'channelCheck': {
          this.onClientChannelCheckRequest(ws, req);
          break;
        }
        case 'channelAlive': {
          this.onClientChannelAliveRequest(ws, req);
          break;
        }
        case 'sentFile': {
          this.onClientSentFileRequest(ws, req);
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
    if (this.currentEmail === null) {
      this.sendResponse(req.id, 'login required');
      return;
    }
    // message opslaan in database, email, time,... invullen
    this.sendResponse(req.id, 'success');
  }
  /**
   * Verwerkt LoginRequest: kijkt paswoord na. Bij een juist wachtwoord-user combinatie wordt de verbinding toegevoegd aan ConnectedClients
   * van de server en wordt currentEmail de email van de user dat heeft ingelogd.
   * @param _ws
   * @param req
   * @returns
   */
  async onClientLoginRequest(_ws: IWebSocket, req: LoginRequest) {
    debug('Received login request: %o', req);
    if (this.currentEmail !== null) {
      this.sendResponse(req.id, 'already logged in');
      return;
    }
    if (this.server.db.getHashedPass(req.email) === undefined) {
      this.sendResponse(req.id, 'unknown_user');
      return;
    } // afspreken of we meegeven dat email niet bestaat

    const hashedPass: string = this.server.db.getHashedPass(req.email)!;
    const password_correct: boolean = await verifyPassword(hashedPass, req.password);

    if (!password_correct) {
      this.sendResponse(req.id, 'invalid_password');
    }

    if (password_correct) {
      this.currentEmail = req.email; // op deze manier heeft inloggen een effect
      await this.server.db.setTerminationDate(req.email, 30); //terminationdate wotdt verlengd
      this.server.connectedClients.add(this);
      this.sendResponse(req.id, 'success');
    }
  }

  onClientLogoutRequest(_ws: IWebSocket, req: LogoutRequest) {
    debug('Received logout request: %o', req);
    if (this.currentEmail === null) {
      this.sendResponse(req.id, 'login required');
      return;
    }
    // Verwijderen user uit ingelogde users
    this.currentEmail = null;
    this.server.connectedClients.delete(this);
    // communiceren met database over laatst actieve tijdstip?

    this.sendResponse(req.id, 'success');
  }

  onClientChannelJoinRequest(_ws: IWebSocket, req: ChannelJoinRequest) {
    debug('Received channeljoin request: %o', req);
    this.sendResponse(req.id, 'success');
  }

  onClientChannelLeaveRequest(_ws: IWebSocket, req: ChannelLeaveRequest) {
    debug('Received channelleave request: %o', req);
    this.sendResponse(req.id, 'success');
  }

  onClientChannelSwitchRequest(_ws: IWebSocket, req: ChannelSwitchRequest) {
    debug('Received channelswitch request: %o', req);
    this.sendResponse(req.id, 'success');
  }

  onClientChannelCheckRequest(_ws: IWebSocket, req: ChannelCheckRequest) {
    debug('Received channelcheck request: %o', req);
    this.sendResponse(req.id, 'success');
  }

  onClientChannelAliveRequest(_ws: IWebSocket, req: ChannelAliveRequest) {
    debug('Received channelalive request: %o', req);
    this.sendResponse(req.id, 'success');
  }

  onClientClose(code: number, reason: Buffer) {
    debug('Client closed connection: %d: %s', code, reason.toString());

    this.server.connectedClients.delete(this);
  }

  onClientLookupRequest(_ws: IWebSocket, req: LookupRequest) {
    debug('Received lookup request %o', req);
    if (this.currentEmail === null) {
      this.sendResponse(req.id, 'login required');
      return;
    }
    const looked_up_message: Message[] = this.server.db.messageLookup(req.date, req.channel_id);
    this.sendResponse(req.id, 'success', looked_up_message);

    // aan database vragen om rond datum bericht terug te geven
  }

  /**
   * Verwerkt signuprequest:
   * -voegt de user toe aan de database, een user heeft een nickname, email, wachtwoord en termination date
   * @param req a request containing id, method, email of the sender, channel id and password
   */
  async onClientSignUpRequest(_ws: IWebSocket, req: SignUpRequest) {
    debug('Received sign up request %o', req);
    if (this.server.db.userExists(req.email) === false) {
      const hashedPassword = await hashPassword(req.password);
      const nickname = req.nickname;
      const terminationDate = new Date().getTime() + 24 * 60 * 60 * 1000 * 31;
      //this.server.db.addUser(nickname, req.email, hashedPassword, terminationDate);
    }
  }
  onClientSentFileRequest(_ws: IWebSocket, req: SentFileRequest) {
    debug('Received sent file request: %o', req);
    if (this.currentEmail === null) {
      this.sendResponse(req.id, 'login required');
      return;
    }
    // bestand opslaan in database +zenden?
  }
  /**
   * Verwerkt DeleteRequest:
   * -verwijderd de user en zijn berichen uit de database
   * @param req a request containing id, method, email of the sender, channel id and password TODO: add tag nickname
   */
  onClientDeleteUserRequest(_ws: IWebSocket, req: DeleteUserRequest) {
    debug('Received delete user request: %o', req);
    if (this.currentEmail === null) {
      this.sendResponse(req.id, 'login required');
      return;
    }
    //this.server.db.removeUser(req.email);
  }

  // the optional `result` parameter depends on the request being responded to
  sendResponse(id: number, result_code: ServerResultCode, result?: unknown) {
    const response: ServerResponse = { message_type: 'response', id, result_code, result };
    this.ws.send(JSON.stringify(response));
  }
}
