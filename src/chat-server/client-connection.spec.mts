// author: Laurens Lempens, Kobus Michielsen
// date: 2022-11-13

import { expect, describe, it, vi } from 'vitest';
import { MockWebSocketServer, MockWebSocket } from '../protocol/__mock__/ws-mock.mjs';
import { ChatServer } from './chat-server.mjs';
import { ClientConnection } from './client-connection.mjs';
import { DeleteUserRequest, SignUpRequest } from '../protocol/proto.mjs';

describe('SIgnup', () => {
  it('Server handels signup request', async () => {
    const ws = new MockWebSocket('foo1');
    const wsServer = new MockWebSocketServer('foo1');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    //TODO make changes when userExists becomes async
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(false);

    const signup: SignUpRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'signUp',
      password: 'password',
      nickname: 'fakeuser',
    };

    await testconnection.onClientSignUpRequest(ws, signup);
    //TODO make changes when userExists becomes async
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);
  });

  it('Server handels invalid signup request', async () => {
    const ws = new MockWebSocket('foo2');
    const wsServer = new MockWebSocketServer('foo2');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    //TODO make changes when userExists becomes async
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const signup: SignUpRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'signUp',
      password: 'newpass',
      nickname: 'fakeuser',
    };

    await expect(testconnection.onClientSignUpRequest(ws, signup)).rejects.toThrowError();
  });
});

describe('DeleteUser', () => {
  it('Server handels deleteUser request', async () => {
    const ws = new MockWebSocket('bar1');
    const wsServer = new MockWebSocketServer('bar1');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const deleteUser: DeleteUserRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'deleteUser',
    };

    await testconnection.onClientDeleteUserRequest(ws, deleteUser);
    //TODO make changes when userExists becomes async
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(false);
  });

  it('Server handels invalid deleteUser request, user does not exist', async () => {
    const ws = new MockWebSocket('bar2');
    const wsServer = new MockWebSocketServer('bar2');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(false);
    const userAmount = chatServer.db.users.length;

    const deleteUser: DeleteUserRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'deleteUser',
    };

    await testconnection.onClientDeleteUserRequest(ws, deleteUser);
    expect(chatServer.db.users.length).toEqual(userAmount);
  });

  it('Server handels invalid deleteUser request, user does not match', async () => {
    const ws = new MockWebSocket('bar3');
    const wsServer = new MockWebSocketServer('bar3');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('otherfakeuser', 'otherfakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('otherfakeuser@email.com')).toEqual(true);

    const deleteUser: DeleteUserRequest = {
      email: 'otherfakeuser@email.com',
      id: 5,
      method: 'deleteUser',
    };

    await expect(testconnection.onClientDeleteUserRequest(ws, deleteUser)).rejects.toThrowError();
  });

  it('Server handels invalid deleteUser request, user not logged in', async () => {
    const ws = new MockWebSocket('bar4');
    const wsServer = new MockWebSocketServer('bar4');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const deleteUser: DeleteUserRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'deleteUser',
    };

    await expect(testconnection.onClientDeleteUserRequest(ws, deleteUser)).rejects.toThrowError();
  });
});
