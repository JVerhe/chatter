// author: Laurens Lempens, Kobus Michielsen
// date: 2022-11-13

import { expect, describe, it, vi, test } from 'vitest';
import { MockWebSocketServer, MockWebSocket } from '../protocol/__mock__/ws-mock.mjs';
import { ChatServer } from './chat-server.mjs';
import { ClientConnection } from './client-connection.mjs';
import { WebSocketServer } from 'ws';
import { request } from 'https';
import { LoginRequest, LogoutRequest, SignUpRequest } from '../protocol/proto.mjs';
import { Database } from './database.mjs';
import { hashPassword } from '../password-hashing/hashing.mjs';

const wsServer = new MockWebSocketServer('foo');
const chatServer = new ChatServer(wsServer);

const database = new Database();

describe('ChatServer', () => {
  it('Server handels request', async () => {
    const fakeURL = 'ws://fake-url-1';
    const wss = new MockWebSocketServer(fakeURL);
    const chatServer = new ChatServer(wss);
    const ws = new MockWebSocket('foo');
    const testconnection = new ClientConnection(chatServer, ws);

    const signup: SignUpRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'signUp',
      password: 'password',
      nickname: 'fakeuser',
    };
    //await testconnection.onClientSignUpRequest(ws, signup);
    await testconnection.server.db.addUser('fakeuser', 'fakeuser@email.com', await hashPassword('password'), 30);

    const req: LoginRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'login',
      password: 'password',
    };
    await testconnection.onClientLoginRequest(ws, req);
    expect(testconnection.currentEmail).toEqual('fakeuser@email.com');
    expect(testconnection.server.connectedClients).toContain(testconnection);

    const logOutRequest: LogoutRequest = {
      id: 5,
      method: 'logout',
      email: 'fakeuser@email.com',
    };
    testconnection.onClientLogoutRequest(ws, logOutRequest);
    expect(testconnection.currentEmail).toEqual(null);
    expect(testconnection.server.connectedClients).not.toContain(testconnection);
  });
});
