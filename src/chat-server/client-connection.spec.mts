// author: Laurens Lempens, Kobus Michielsen
// date: 2022-11-13

import { expect, describe, it, vi, test } from 'vitest';
import { MockWebSocketServer, MockWebSocket } from '../protocol/__mock__/ws-mock.mjs';
import { ChatServer } from './chat-server.mjs';
import { ClientConnection } from './client-connection.mjs';
import { WebSocketServer } from 'ws';
import { request } from 'https';
import { Database } from './database.mjs';
import { hashPassword } from '../password-hashing/hashing.mjs';
import {
  ChannelActiveRequest,
  ChannelAliveRequest,
  ChannelJoinRequest,
  ChannelLeaveRequest,
  ChannelSwitchRequest,
  DeleteUserRequest,
  LogoutRequest,
  SignUpRequest,
} from '../protocol/proto.mjs';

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

// describe('ChatServer', () => {
//   it('Server handels request', async () => {
//     const fakeURL = 'ws://fake-url-1';
//     const wss = new MockWebSocketServer(fakeURL);
//     const chatServer = new ChatServer(wss);
//     const ws = new MockWebSocket('foo');
//     const testconnection = new ClientConnection(chatServer, ws);
//     //TODO make changes when userExists becomes async
//     expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(false);

//     const signup: SignUpRequest = {
//       email: 'fakeuser@email.com',
//       id: 5,
//       method: 'signUp',
//       password: 'password',
//       nickname: 'fakeuser',
//     };
//     //await testconnection.onClientSignUpRequest(ws, signup);
//     await testconnection.server.db.addUser('fakeuser', 'fakeuser@email.com', await hashPassword('password'), 30);
//     expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);
//   });
//
//   it('Server handels invalid signup request', async () => {
//     const ws = new MockWebSocket('foo2');
//     const wsServer = new MockWebSocketServer('foo2');
//     const chatServer = new ChatServer(wsServer);

//     await chatServer.db.loadDB('assets/test');
//     chatServer.db.setFolderPath('assets/test/savedump');

//     const testconnection = new ClientConnection(chatServer, ws);
//     testconnection.currentEmail = 'fakeuser@email.com';

//     await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
//     //TODO make changes when userExists becomes async
//     expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

//     const signup: SignUpRequest = {
//       email: 'fakeuser@email.com',
//       id: 5,
//       method: 'signUp',
//       password: 'newpass',
//       nickname: 'fakeuser',
//     };
//     await testconnection.onClientSignUpRequest(ws, signup);
//     expect(testconnection.currentEmail).toEqual('fakeuser@email.com');
//     expect(testconnection.server.connectedClients).toContain(testconnection);

//     const logOutRequest: LogoutRequest = {
//       id: 5,
//       method: 'logout',
//       email: 'fakeuser@email.com',
//     };

//     testconnection.onClientLogoutRequest(ws, logOutRequest);
//     expect(testconnection.currentEmail).toEqual(null);
//     expect(testconnection.server.connectedClients).not.toContain(testconnection);
//     await expect(testconnection.onClientSignUpRequest(ws, signup)).rejects.toThrowError();
//   });
// });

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

describe('channelJoin', () => {
  it('handles joinchannel requests', async () => {
    const ws = new MockWebSocket('join1');
    const wsServer = new MockWebSocketServer('join1');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const joinChannel: ChannelJoinRequest = {
      id: 1,
      method: 'channelJoin',
      email: 'fakeuser@email.com',
      channel_id: 2,
    };

    expect(chatServer.db.getUser('fakeuser@email.com')?.channelIDs.has(2)).toBe(false);
    expect(chatServer.db.getChannel(2)?.userIDs.has('fakeuser@email.com')).toBe(false);
    await testconnection.onClientChannelJoinRequest(ws, joinChannel);
    expect(chatServer.db.getUser('fakeuser@email.com')?.channelIDs.has(2)).toBe(true);
    expect(chatServer.db.getChannel(2)?.userIDs.has('fakeuser@email.com')).toBe(true);
  });

  it('handles incorrect joinchannel requests', async () => {
    const ws = new MockWebSocket('join2');
    const wsServer = new MockWebSocketServer('join2');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    // Invalid channel_id
    const joinChannel1: ChannelJoinRequest = {
      id: 1,
      method: 'channelJoin',
      email: 'fakeuser@email.com',
      channel_id: -1,
    };

    // Non-existing channel
    const joinChannel2: ChannelJoinRequest = {
      id: 1,
      method: 'channelJoin',
      email: 'fakeuser@email.com',
      channel_id: 789,
    };

    // Already in channel
    const joinChannel3: ChannelJoinRequest = {
      id: 1,
      method: 'channelJoin',
      email: 'userA',
      channel_id: 1,
    };

    await expect(testconnection.onClientChannelJoinRequest(ws, joinChannel1)).rejects.toThrowError();
    await expect(testconnection.onClientChannelJoinRequest(ws, joinChannel2)).rejects.toThrowError();
    await expect(testconnection.onClientChannelJoinRequest(ws, joinChannel3)).rejects.toThrowError();
  });
});

describe('channelLeave', () => {
  it('handles leavechannel requests', async () => {
    const ws = new MockWebSocket('leave1');
    const wsServer = new MockWebSocketServer('leave1');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const leavechannel: ChannelLeaveRequest = {
      id: 1,
      method: 'channelLeave',
      email: 'userA',
    };

    expect(chatServer.db.getUser('userA')?.channelIDs.has(1)).toBe(true);
    expect(chatServer.db.getChannel(1)?.userIDs.has('userA')).toBe(true);
    await testconnection.onClientChannelLeaveRequest(ws, leavechannel);
    expect(chatServer.db.getUser('userA')?.channelIDs.has(1)).toBe(false);
    expect(chatServer.db.getChannel(1)?.userIDs.has('userA')).toBe(false);
  });

  it('handles incorrect joinchannel requests', async () => {
    const ws = new MockWebSocket('leave2');
    const wsServer = new MockWebSocketServer('leave2');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    // User has no Active Channel
    const leavechannel1: ChannelLeaveRequest = {
      id: 1,
      method: 'channelLeave',
      email: 'fakeuser@email.com',
    };

    await expect(testconnection.onClientChannelLeaveRequest(ws, leavechannel1)).rejects.toThrowError();
  });
});

describe('channelSwitch', () => {
  it('handles channelswitch requests', async () => {
    const ws = new MockWebSocket('switch1');
    const wsServer = new MockWebSocketServer('switch1');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const switchChannel: ChannelSwitchRequest = {
      id: 1,
      method: 'channelSwitch',
      email: 'userA',
      channel_id: 2,
    };

    await chatServer.db.setActiveChannel('userA', 1);
    expect(chatServer.db.getActiveChannel('userA')).toBe(1);
    expect(chatServer.db.getActiveChannel('userA')).not.toBe(2);
    await testconnection.onClientChannelSwitchRequest(ws, switchChannel);
    expect(chatServer.db.getActiveChannel('userA')).not.toBe(1);
    expect(chatServer.db.getActiveChannel('userA')).toBe(2);
  });

  it('handles incorrect channelswitch requests', async () => {
    const ws = new MockWebSocket('switch2');
    const wsServer = new MockWebSocketServer('switch2');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    // Invalid channelID
    const switchChannel1: ChannelSwitchRequest = {
      id: 1,
      method: 'channelSwitch',
      email: 'userA',
      channel_id: -1,
    };

    // Non existing channel
    const switchChannel2: ChannelSwitchRequest = {
      id: 1,
      method: 'channelSwitch',
      email: 'userA',
      channel_id: 789,
    };

    // User not in target channel
    const switchChannel3: ChannelSwitchRequest = {
      id: 1,
      method: 'channelSwitch',
      email: 'userB',
      channel_id: 2,
    };

    await expect(testconnection.onClientChannelSwitchRequest(ws, switchChannel1)).rejects.toThrowError();
    await expect(testconnection.onClientChannelSwitchRequest(ws, switchChannel2)).rejects.toThrowError();
    await expect(testconnection.onClientChannelSwitchRequest(ws, switchChannel3)).rejects.toThrowError();
  });
});

describe('channelActive', () => {
  it('handles channelactive requests', async () => {
    const ws = new MockWebSocket('active1');
    const wsServer = new MockWebSocketServer('active1');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    await chatServer.db.setActiveChannel('userA', 1);
    expect(chatServer.db.getActiveChannel('userA')).toBe(1);
    expect(chatServer.db.getActiveChannel('userA')).not.toBe(2);
    await chatServer.db.setActiveChannel('userA', 2);
    expect(chatServer.db.getActiveChannel('userA')).not.toBe(1);
    expect(chatServer.db.getActiveChannel('userA')).toBe(2);
  });

  it('handles incorrect channelactive requests', async () => {
    const ws = new MockWebSocket('active2');
    const wsServer = new MockWebSocketServer('active2');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const activeChannel: ChannelActiveRequest = {
      id: 1,
      method: 'channelActive',
      email: 'userB',
    };

    // Client's active channel is null
    await chatServer.db.setActiveChannel('userA', null);
    expect(function () {
      testconnection.onClientActiveChannelRequest(ws, activeChannel);
    }).toThrowError();
  });
});

describe('channelAlive', () => {
  it('handles channelalive requests', async () => {
    const ws = new MockWebSocket('alive1');
    const wsServer = new MockWebSocketServer('alive1');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const aliveChannel1: ChannelAliveRequest = {
      id: 1,
      method: 'channelAlive',
      channel_id: 1,
    };

    const aliveChannel2: ChannelAliveRequest = {
      id: 1,
      method: 'channelAlive',
      channel_id: 789,
    };

    expect(function () {
      testconnection.onClientChannelAliveRequest(ws, aliveChannel1);
    }).not.toThrowError();

    expect(function () {
      testconnection.onClientChannelAliveRequest(ws, aliveChannel2);
    }).toThrowError();
  });

  it('handles incorrect channelalive requests', async () => {
    const ws = new MockWebSocket('alive2');
    const wsServer = new MockWebSocketServer('alive2');
    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    // Invalid channel_id
    const aliveChannel1: ChannelAliveRequest = {
      id: 1,
      method: 'channelAlive',
      channel_id: -1,
    };

    expect(function () {
      testconnection.onClientChannelAliveRequest(ws, aliveChannel1);
    }).toThrowError();
  });
});
