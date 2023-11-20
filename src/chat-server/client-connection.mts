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
  ChannelActiveRequest,
  ChannelAliveRequest,
  LookupRequest,
  SignUpRequest,
  DeleteUserRequest,
  SentFileRequest,
  ChannelSwitchRequest,
} from '../protocol/proto.mjs';
import { Database } from './database.mjs';
import { hashPassword, verifyPassword } from '../password-hashing/hashing.mjs';
import { number } from 'zod';

//TODO, copy implementation of sisterbranch
const database = new Database();

export class ClientConnection {
  ws: IWebSocket;
  server: ChatServer;
  currentEmail: string | null = null;

  constructor(server: ChatServer, ws: IWebSocket) {
    this.ws = ws;
    this.server = server;

    // Now install a listener for messages from this client:
    // eslint-disable-next-line @typescript-eslint/no-misused-promises
    ws.on('message', (data: RawData, isBinary: boolean) => this.onClientRawMessage(ws, data, isBinary));
    ws.on('close', (code: number, reason: Buffer) => this.onClientClose(code, reason));
  }

  async onClientRawMessage(ws: IWebSocket, data: RawData, _isBinary: boolean) {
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
          await this.onClientChannelJoinRequest(ws, req);
          break;
        }
        case 'channelLeave': {
          await this.onClientChannelLeaveRequest(ws, req);
          break;
        }
        case 'channelSwitch': {
          await this.onClientChannelSwitchRequest(ws, req);
          break;
        }
        case 'channelActive': {
          this.onClientActiveChannelRequest(ws, req);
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

  onClientLoginRequest(_ws: IWebSocket, req: LoginRequest) {
    debug('Received login request: %o', req);
    if (this.currentEmail !== null) {
      this.sendResponse(req.id, 'already logged in');
      return;
    }

    //if (!this.server.database.exists(req.email)) {
    //this.sendResponse(req.id, 'unknown_user');
    //} // functie moet in database kunnen kijken of email bestaat
    //1.kijk na of er een user met deze email bestaat
    // geef foutmelding indien niet bestaat
    //2.verify password
    //if (!this.server.database.verify(req.password)) {
    // this.sendResponse(req.id, 'invalid_password');
    //} //verify moet password controlleren; geeft false terug indien onjuist password

    // geef foutmelding indien password fout
    //3.extend termination date
    //this.server.database.ExtendTerminationDate(req.email);
    //4.Toevoegen aan ingelogde users--> anders is inloggen overbodig, nog te implementeren
    this.currentEmail = req.email;
    this.sendResponse(req.id, 'success');
  }

  onClientLogoutRequest(_ws: IWebSocket, req: LogoutRequest) {
    debug('Received logout request: %o', req);
    if (this.currentEmail === null) {
      this.sendResponse(req.id, 'login required');
      return;
    }
    // Verwijderen user uit ingelogde users
    this.currentEmail = null;
    // communiceren met database over laatst actieve tijdstip

    this.sendResponse(req.id, 'success');
  }

  async onClientChannelJoinRequest(_ws: IWebSocket, req: ChannelJoinRequest): Promise<void> {
    debug('Received channeljoin request: %o', req);
    if (req.channel_id === -1) {
      this.sendResponse(req.id, 'failure');
    }
    // The target channel must exist. The user is also not in the channel
    if (
      this.server.db.channelExists(req.channel_id) &&
      !this.server.db.getChannelParticipants(req.channel_id)?.has(req.email)
    ) {
      await this.server.db.addUserToChannel(req.email, req.channel_id);
      await this.server.db.setActiveChannel(req.email, req.channel_id);
      this.sendResponse(req.id, 'success');
    } else {
      this.sendResponse(req.id, 'failure');
    }
  }

  /**
   * Unsubscribe user from a channel
   */
  async onClientChannelLeaveRequest(_ws: IWebSocket, req: ChannelLeaveRequest) {
    debug('Received channelleave request: %o', req);
    if (this.server.db.getChannelParticipants(req.channel_id)?.has(req.email)) {
      await this.server.db.removeUserFromChannel(req.email, req.channel_id);
      this.sendResponse(req.id, 'success');
    } else {
      this.sendResponse(req.id, 'failure');
    }
  }

  /**
   * Change active channel of the user (ie the one where he is sending a message)
   */
  async onClientChannelSwitchRequest(_ws: IWebSocket, req: ChannelSwitchRequest) {
    debug('Received channelswitch request: %o', req);
    if (req.channel_id === -1) {
      this.sendResponse(req.id, 'failure');
    }
    if (this.server.db.channelExists(req.id) && this.server.db.getChannelParticipants(req.channel_id)?.has(req.email)) {
      await this.server.db.setActiveChannel(req.email, req.channel_id);
      this.sendResponse(req.id, 'success');
    } else {
      this.sendResponse(req.id, 'failure');
    }
  }

  /**
   * Get client active channel (will replace later by list of Joinedchannels)
   * NOTE: rename this to onClientActiveChannelRequest(), name new function onClientListChannelsReqeust()
   */
  onClientActiveChannelRequest(_ws: IWebSocket, req: ChannelActiveRequest) {
    debug('Received channelactive request: %o', req);
    if (req.channel_id === -1) {
      this.sendResponse(req.id, 'failure');
    }
    if (typeof this.server.db.getActiveChannel(req.email) === 'number') {
      this.sendResponse(req.id, 'success', this.server.db.getActiveChannel(req.email));
    } else {
      this.sendResponse(req.id, 'failure');
    }
  }

  /**
   * Check if a certain channel still has users in it
   */
  onClientChannelAliveRequest(_ws: IWebSocket, req: ChannelAliveRequest) {
    debug('Received channelalive request: %o', req);
    if (req.channel_id === -1) {
      this.sendResponse(req.id, 'failure');
    }
    const result = this.server.db.channelExists(req.channel_id);
    switch (result) {
      case true: {
        this.sendResponse(req.id, 'success', true);
        break;
      }
      case false: {
        this.sendResponse(req.id, 'success', false);
        break;
      }
      default: {
        this.sendResponse(req.id, 'failure');
        break;
      }
    }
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
    // aan database vragen om rond datum bericht terug te geven
  }

  /**
   * Verwerkt signuprequest:
   * -voegt de user toe aan de database, een user heeft een nickname, email, wachtwoord en termination date
   * @param req a request containing id, method, email of the sender, channel id and password
   */
  async onClientSignUpRequest(_ws: IWebSocket, req: SignUpRequest) {
    debug('Received sign up request %o', req);
    if (database.userExists(req.email) === false) {
      const hashedPassword = await hashPassword(req.password);
      const nickname = req.nickname;
      const terminationDate = new Date().getTime() + 24 * 60 * 60 * 1000 * 31;
      await database.addUser(nickname, req.email, hashedPassword, terminationDate);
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
  async onClientDeleteUserRequest(_ws: IWebSocket, req: DeleteUserRequest) {
    debug('Received delete user request: %o', req);
    if (this.currentEmail === null) {
      this.sendResponse(req.id, 'login required');
      return;
    }
    await database.removeUser(req.email);
  }

  // the optional `result` parameter depends on the request being responded to
  sendResponse(id: number, result_code: ServerResultCode, result?: unknown) {
    const response: ServerResponse = { message_type: 'response', id, result_code, result };
    this.ws.send(JSON.stringify(response));
  }
}
