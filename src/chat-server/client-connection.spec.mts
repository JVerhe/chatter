// author: Laurens Lempens, Kobus Michielsen
// date: 2022-11-13

import { expect, describe, it, vi } from 'vitest';
import { MockWebSocketServer, MockWebSocket } from '../protocol/__mock__/ws-mock.mjs';
import { ChatServer } from './chat-server.mjs';
import { ClientConnection } from './client-connection.mjs';
import { WebSocketServer } from 'ws';
import { request } from 'https';
import { LoginRequest, SignUpRequest } from '../protocol/proto.mjs';
import { Database } from './database.mjs';

const wsServer = new MockWebSocketServer('foo');
const chatServer = new ChatServer(wsServer);

const database = new Database();

describe('ChatServer', () => {
  it('Server handels request', () => {
    const fakeURL = 'ws://fake-url-1';
    const wss = new MockWebSocketServer(fakeURL);
    const chatServer = new ChatServer(wss);

    const signup: SignUpRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'signUp',
      password: 'password',
      nickname: 'fakeuser',
    };

    const database = new Database();
    database.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 100000);

    expect(1).toEqual(1);
    const ws = new MockWebSocket('foo');
    const testconnection = new ClientConnection(chatServer, ws);
    const req: LoginRequest = {
      email: 'test@example.com',
      id: 5,
      method: 'login',
      password: 'password',
    };
  });
});
