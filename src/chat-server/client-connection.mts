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
import { hashPassword, verifyPassword } from '../password-hashing/hashing.mjs';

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
        case 'signUp': {
          //TODO make async
          void this.onClientSignUpRequest(ws, req);
          break;
        }
        case 'deleteUser': {
          //TODO make async
          void this.onClientDeleteUserRequest(ws, req);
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
    // aan database vragen om rond datum bericht terug te geven
  }

  /**
   * Verwerkt signuprequest:
   * -voegt de user toe aan de database, een user heeft een nickname, email, wachtwoord en termination date
   * @param req a request containing id, method, email of the sender, channel id and password
   */
  async onClientSignUpRequest(_ws: IWebSocket, req: SignUpRequest) {
    debug('Received sign up request %o', req);
    if (this.server.db.userExists(req.email) === true) {
      this.sendResponse(req.id, 'email already registered');
    }
    const hashedPassword = await hashPassword(req.password);
    const nickname = req.nickname;
    const terminationDate = new Date().getTime() + 24 * 60 * 60 * 1000 * 31;
    await this.server.db.addUser(nickname, req.email, hashedPassword, terminationDate);
  }

  /**
   * Verwerkt sentFileRequest:
   * -slaagt de file op in de database en installeert dit .txt file bij de andere users van dit channel.
   * @param req a request containing an id, method, channel id, email of the sender, and the attributes of the compressed file
   */
  onClientSentFileRequest(_ws: IWebSocket, req: SentFileRequest) {
    debug('Received sent file request: %o', req);
    if (this.currentEmail === null) {
      this.sendResponse(req.id, 'login required');
      return;
    }
    // const id = database.sendFileMessage(req.email, req.id, req.bitsToNumbers, req.bitLength, req.frequencyTable);
    // sendEveryoneInChannel(req.email + ' sent a .txt file in your channel. Download the file with \'\\askfile\'' + id)
  }
  /**
   * Verwerkt DeleteRequest:
   * -verwijderd de user en zijn berichten uit de database
   * @param req a request containing id, method, email of the sender, channel id and password TODO: add tag nickname
   */
  async onClientDeleteUserRequest(_ws: IWebSocket, req: DeleteUserRequest) {
    debug('Received delete user request: %o', req);
    if (this.currentEmail === null) {
      this.sendResponse(req.id, 'login required');
      return;
    }
    if (this.currentEmail !== req.email) {
      this.sendResponse(req.id, 'users do not match');
      return;
    }
    //TODO: add clause so not every user can delete every other user
    await this.server.db.removeUser(req.email);
  }

  // the optional `result` parameter depends on the request being responded to
  sendResponse(id: number, result_code: ServerResultCode, result?: unknown) {
    const response: ServerResponse = { message_type: 'response', id, result_code, result };
    this.ws.send(JSON.stringify(response));
  }
}
