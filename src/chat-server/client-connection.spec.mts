// author: Laurens Lempens, Kobus Michielsen, Jens Verherstraeten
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
  BanUserRequest,
  ChannelActiveRequest,
  ChannelAliveRequest,
  ChannelJoinRequest,
  ChannelLeaveRequest,
  ChannelSwitchRequest,
  CreateChannelRequest,
  DeleteUserRequest,
  LoginRequest,
  LogoutRequest,
  MakeModeratorRequest,
  SignUpRequest,
  SentFileRequest,
  AskFileRequest,
  UnbanUserRequest,
  RemoveMessagesRequest,
  MessageSendRequest,
  ChannelAskToJoinRequest,
  ChannelRejectRequest,
} from '../protocol/proto.mjs';
import exp from 'constants';
import { undefined } from 'zod';

describe('Signup', () => {
  it('Server handels signup request', async () => {
    const ws = new MockWebSocket('foo1.1');
    const wsServer = new MockWebSocketServer('foo1.2');
    wsServer.connectClient(ws);

    const chatServer = new ChatServer(wsServer);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws);
    //TODO make changes when userExists becomes async
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(false);

    const signup: SignUpRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'signUp',
      password: 'password',
      nickname: 'fakeuser',
    };

    await testconnection.onClientSignUpRequest(ws, signup);
    //TODO make changes when userExists becomes async
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);
  });
  it('Server handels invalid signup request', async () => {
    const ws2 = new MockWebSocket('foo2.1');
    const wsServer2 = new MockWebSocketServer('foo2.2');
    wsServer2.connectClient(ws2);
    const chatServer = new ChatServer(wsServer2);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws2);
    const signup1: SignUpRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'signUp',
      password: 'newpass',
      nickname: 'fakeuser',
    };
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(false);
    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    await testconnection.onClientSignUpRequest(ws2, signup1);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);
    expect((await chatServer.db.getUser('fakeuser@email.com'))?.hashedPass).toEqual('hashedpass');

    testconnection.currentEmail = 'fakeuser@email.com';

    //TODO make changes when userExists becomes async
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const signup2: SignUpRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'signUp',
      password: 'newerpass',
      nickname: 'fakeuser',
    };

    await testconnection.onClientSignUpRequest(ws2, signup2);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);
    expect((await chatServer.db.getUser('fakeuser@email.com'))?.hashedPass).toEqual('hashedpass');
  });
});

describe('DeleteUser', () => {
  it('Server handels deleteUser request', async () => {
    const ws3 = new MockWebSocket('bar1.1');
    const wsServer3 = new MockWebSocketServer('bar1.2');
    wsServer3.connectClient(ws3);
    const chatServer = new ChatServer(wsServer3);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws3);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const deleteUser: DeleteUserRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'deleteUser',
    };

    await testconnection.onClientDeleteUserRequest(ws3, deleteUser);
    //TODO make changes when userExists becomes async
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(false);
  });

  it('Server handels invalid deleteUser request, user does not exist', async () => {
    const ws4 = new MockWebSocket('bar2.1');
    const wsServer4 = new MockWebSocketServer('bar2.2');
    wsServer4.connectClient(ws4);
    const chatServer = new ChatServer(wsServer4);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws4);
    testconnection.currentEmail = 'fakeuser@email.com';

    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(false);
    const userAmount = await chatServer.db.getUsersCount();

    const deleteUser: DeleteUserRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'deleteUser',
    };

    await testconnection.onClientDeleteUserRequest(ws4, deleteUser);
    expect(await chatServer.db.getUsersCount()).toEqual(userAmount);
  });

  it('Server handels invalid deleteUser request, user does not match', async () => {
    const ws5 = new MockWebSocket('bar3.1');
    const wsServer5 = new MockWebSocketServer('bar3.2');
    wsServer5.connectClient(ws5);
    const chatServer = new ChatServer(wsServer5);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws5);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('otherfakeuser', 'otherfakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('otherfakeuser@email.com')).toEqual(true);
    const userAmount = await chatServer.db.getUsersCount();

    const deleteUser: DeleteUserRequest = {
      email: 'otherfakeuser@email.com',
      id: 5,
      method: 'deleteUser',
    };
    await testconnection.onClientDeleteUserRequest(ws5, deleteUser);
    expect(await chatServer.db.getUsersCount()).toEqual(userAmount);
  });

  it('Server handels invalid deleteUser request, user not logged in', async () => {
    const ws6 = new MockWebSocket('bar4.1');
    const wsServer6 = new MockWebSocketServer('bar4.2');
    wsServer6.connectClient(ws6);
    const chatServer = new ChatServer(wsServer6);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws6);

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);
    const userAmount = await chatServer.db.getUsersCount();

    const deleteUser: DeleteUserRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'deleteUser',
    };

    await testconnection.onClientDeleteUserRequest(ws6, deleteUser);
    expect(await chatServer.db.getUsersCount()).toEqual(userAmount);
  });
});

describe('createChannel', () => {
  it('handles createchannel requests', async () => {
    const ws99 = new MockWebSocket('create1.1');
    const wsServer99 = new MockWebSocketServer('create1.2');
    wsServer99.connectClient(ws99);
    const chatServer = new ChatServer(wsServer99);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws99);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const createChannel: CreateChannelRequest = {
      id: 1,
      method: 'createChannel',
      email: 'fakeuser@email.com',
      channel_id: 95,
      displayname: 'coolclub',
    };

    expect(await chatServer.db.channelExists(95)).toBe(false);
    expect(await chatServer.db.getActiveChannel('fakeuser@email.com')).not.toBe(95);
    await testconnection.onClientCreateChannelRequest(ws99, createChannel);
    expect(await chatServer.db.channelExists(95)).toBe(true);
    expect(await chatServer.db.getActiveChannel('fakeuser@email.com')).toBe(95);
  });

  it('handles incorrect createchannel requests', async () => {
    const ws98 = new MockWebSocket('create1.3');
    const wsServer98 = new MockWebSocketServer('create1.4');
    wsServer98.connectClient(ws98);
    const chatServer = new ChatServer(wsServer98);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws98);

    const createChannel: CreateChannelRequest = {
      id: 1,
      method: 'createChannel',
      email: 'fakeuser@email.com',
      channel_id: 95,
      displayname: 'coolclub',
    };

    //User not logged in
    await testconnection.onClientCreateChannelRequest(ws98, createChannel);
    expect(await chatServer.db.channelExists(95)).toBe(false);
    expect(await chatServer.db.getActiveChannel('fakeuser@email.com')).toBeUndefined();

    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    // Invalid channel ID
    const createChannel1: CreateChannelRequest = {
      id: 1,
      method: 'createChannel',
      email: 'userA',
      channel_id: -1,
      displayname: 'coolclub',
    };

    await testconnection.onClientCreateChannelRequest(ws98, createChannel1);

    // Tests takes more than 5 seconds so these automatically fail
    expect(await chatServer.db.channelExists(-1)).toBe(false);

    await chatServer.db.addChannel(96, 'uncoolclub');
    const createChannel2: CreateChannelRequest = {
      id: 1,
      method: 'createChannel',
      email: 'userA',
      channel_id: 96,
      displayname: 'coolclub',
    };
    await testconnection.onClientCreateChannelRequest(ws98, createChannel2);

    expect((await chatServer.db.getChannel(96))?.displayName).toEqual('uncoolclub');
  });
});

describe('channelJoinRequest, channelJoin and rejectRequest', () => {
  it('handles joinchannel requests', async () => {
    const ws7 = new MockWebSocket('join1.1');
    const wsServer7 = new MockWebSocketServer('join1.2');
    wsServer7.connectClient(ws7);
    const chatServer = new ChatServer(wsServer7);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws7);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const askToJoinChannel: ChannelAskToJoinRequest = {
      id: 1,
      method: 'channelJoinRequest',
      channel_id: 2,
      email: 'fakeuser@email.com',
    };
    const joinChannel: ChannelJoinRequest = {
      id: 2,
      method: 'channelJoin',
      activeEmail: 'userA',
      channel_id: 2,
      joiningEmail: 'fakeuser@email.com',
    };

    expect((await chatServer.db.getUser('fakeuser@email.com'))?.channelIDs.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('fakeuser@email.com')).toBe(false);
    expect((await chatServer.db.getUser('fakeuser@email.com'))?.joinRequests.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.joinRequests.has('fakeuser@email.com')).toBe(false);

    await testconnection.onClientChannelAskToJoinRequest(ws7, askToJoinChannel);
    expect((await chatServer.db.getUser('fakeuser@email.com'))?.channelIDs.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('fakeuser@email.com')).toBe(false);
    expect((await chatServer.db.getJoinRequests(2))?.has('fakeuser@email.com')).toBe(true);
    await testconnection.onClientChannelJoinRequest(ws7, joinChannel);
    expect((await chatServer.db.getUser('fakeuser@email.com'))?.channelIDs.has(2)).toBe(true);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('fakeuser@email.com')).toBe(true);

    expect((await chatServer.db.getUser('fakeuser@email.com'))?.joinRequests.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.joinRequests.has('fakeuser@email.com')).toBe(false);
  });

  it('handles incorrect joinRequestchannel and joinChannel requests', async () => {
    const ws8 = new MockWebSocket('join2.1');
    const wsServer8 = new MockWebSocketServer('join2.2');
    wsServer8.connectClient(ws8);
    const chatServer = new ChatServer(wsServer8);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws8);

    const askToJoinChannel: ChannelAskToJoinRequest = {
      id: 1,
      method: 'channelJoinRequest',
      email: 'fakeuser@email.com',
      channel_id: 2,
    };

    const joinChannel: ChannelJoinRequest = {
      id: 1,
      method: 'channelJoin',
      joiningEmail: 'fakeuser@email.com',
      channel_id: 2,
      activeEmail: 'userA',
    };

    //User not logged in
    await testconnection.onClientChannelAskToJoinRequest(ws8, askToJoinChannel);

    //expect((await chatServer.db.getUser('fakeuser@email.com'))?.joinRequests.has(2)).toBe(undefined);
    expect((await chatServer.db.getChannel(2))?.joinRequests.has('fakeuser@email.com')).toBe(false);
    //expect((await chatServer.db.getUser('fakeuser@email.com'))?.channelIDs.has(2)).toBe(undefined);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('fakeuser@email.com')).toBe(false);

    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    // Invalid channel_id
    const joinRequestChannel1: ChannelAskToJoinRequest = {
      id: 1,
      method: 'channelJoinRequest',
      email: 'fakeuser@email.com',
      channel_id: -1,
    };

    // Non-existing channel
    const joinRequestChannel2: ChannelAskToJoinRequest = {
      id: 1,
      method: 'channelJoinRequest',
      email: 'fakeuser@email.com',
      channel_id: 789,
    };

    // Already in channel
    const joinRequestChannel3: ChannelAskToJoinRequest = {
      id: 1,
      method: 'channelJoinRequest',
      email: 'userA',
      channel_id: 1,
    };

    await testconnection.onClientChannelAskToJoinRequest(ws8, joinRequestChannel1);
    //expect((await chatServer.db.getUser('fakeuser@email.com'))?.joinRequests.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.joinRequests.has('fakeuser@email.com')).toBe(false);
    //expect((await chatServer.db.getUser('fakeuser@email.com'))?.channelIDs.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('fakeuser@email.com')).toBe(false);

    await testconnection.onClientChannelAskToJoinRequest(ws8, joinRequestChannel2);
    //expect((await chatServer.db.getUser('fakeuser@email.com'))?.joinRequests.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.joinRequests.has('fakeuser@email.com')).toBe(false);
    //expect((await chatServer.db.getUser('fakeuser@email.com'))?.channelIDs.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('fakeuser@email.com')).toBe(false);

    await testconnection.onClientChannelAskToJoinRequest(ws8, joinRequestChannel3);
    //expect((await chatServer.db.getUser('userA'))?.joinRequests.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.joinRequests.has('userA')).toBe(false);
    //expect((await chatServer.db.getUser('userA'))?.channelIDs.has(2)).toBe(true);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('userA')).toBe(true);

    // Not in join requests
    const joinChannel1: ChannelJoinRequest = {
      id: 1,
      method: 'channelJoin',
      channel_id: 1,
      joiningEmail: 'notInJoinRequests',
      activeEmail: 'userA',
    };

    //expect((await chatServer.db.getUser('notInJoinRequests'))?.joinRequests.has(2)).toBe(undefined);
    expect((await chatServer.db.getChannel(2))?.joinRequests.has('notInJoinRequests')).toBe(false);
    //expect((await chatServer.db.getUser('notInJoinRequests'))?.channelIDs.has(2)).toBe(undefined);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('notInJoinRequests')).toBe(false);

    await testconnection.onClientChannelJoinRequest(ws8, joinChannel1);
    //expect((await chatServer.db.getUser('notInJoinRequests'))?.joinRequests.has(2)).toBe(undefined);
    expect((await chatServer.db.getChannel(2))?.joinRequests.has('notInJoinRequests')).toBe(false);
    //expect((await chatServer.db.getUser('notInJoinRequests'))?.channelIDs.has(2)).toBe(undefined);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('notInJoinRequests')).toBe(false);
  });
  it('handles rejectRequest', async () => {
    const ws8 = new MockWebSocket('join2503.1');
    const wsServer8 = new MockWebSocketServer('join2503.2');
    wsServer8.connectClient(ws8);
    const chatServer = new ChatServer(wsServer8);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws8);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const askToJoinChannel: ChannelAskToJoinRequest = {
      id: 1,
      method: 'channelJoinRequest',
      channel_id: 2,
      email: 'fakeuser@email.com',
    };
    const rejectJoin: ChannelRejectRequest = {
      id: 2,
      method: 'channelReject',
      activeEmail: 'userA',
      channel_id: 2,
      joiningEmail: 'fakeuser@email.com',
    };

    expect((await chatServer.db.getUser('fakeuser@email.com'))?.channelIDs.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('fakeuser@email.com')).toBe(false);
    expect((await chatServer.db.getUser('fakeuser@email.com'))?.joinRequests.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.joinRequests.has('fakeuser@email.com')).toBe(false);

    await testconnection.onClientChannelAskToJoinRequest(ws8, askToJoinChannel);
    expect((await chatServer.db.getUser('fakeuser@email.com'))?.channelIDs.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('fakeuser@email.com')).toBe(false);
    expect((await chatServer.db.getJoinRequests(2))?.has('fakeuser@email.com')).toBe(true);
    await testconnection.onClientChannelRejectRequest(ws8, rejectJoin);
    expect((await chatServer.db.getUser('fakeuser@email.com'))?.channelIDs.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.userIDs.has('fakeuser@email.com')).toBe(false);

    expect((await chatServer.db.getUser('fakeuser@email.com'))?.joinRequests.has(2)).toBe(false);
    expect((await chatServer.db.getChannel(2))?.joinRequests.has('fakeuser@email.com')).toBe(false);
  });
});

describe('channelLeave', () => {
  it('handles leavechannel requests', async () => {
    const ws9 = new MockWebSocket('leave1.1');
    const wsServer9 = new MockWebSocketServer('leave1.2');
    wsServer9.connectClient(ws9);
    const chatServer = new ChatServer(wsServer9);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws9);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const leavechannel: ChannelLeaveRequest = {
      id: 1,
      method: 'channelLeave',
      email: 'userA',
    };

    expect((await chatServer.db.getUser('userA'))?.channelIDs.has(1)).toBe(true);
    expect((await chatServer.db.getChannel(1))?.userIDs.has('userA')).toBe(true);
    await testconnection.onClientChannelLeaveRequest(ws9, leavechannel);
    expect((await chatServer.db.getUser('userA'))?.channelIDs.has(1)).toBe(false);
    expect((await chatServer.db.getChannel(1))?.userIDs.has('userA')).toBe(false);
  });

  it('handles incorrect joinchannel requests', async () => {
    const ws10 = new MockWebSocket('leave2.1');
    const wsServer10 = new MockWebSocketServer('leave2.2');
    wsServer10.connectClient(ws10);
    const chatServer = new ChatServer(wsServer10);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws10);

    const leavechannel: ChannelLeaveRequest = {
      id: 1,
      method: 'channelLeave',
      email: 'userA',
    };

    //User not logged in
    await testconnection.onClientChannelLeaveRequest(ws10, leavechannel);
    expect((await chatServer.db.getUser('userA'))?.channelIDs.has(1)).toBe(true);
    expect((await chatServer.db.getChannel(1))?.userIDs.has('userA')).toBe(true);

    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);
    expect(await chatServer.db.getActiveChannel('fakeuser@email.com')).toEqual(null);

    // User has no Active Channel
    const leavechannel1: ChannelLeaveRequest = {
      id: 1,
      method: 'channelLeave',
      email: 'fakeuser@email.com',
    };

    await testconnection.onClientChannelLeaveRequest(ws10, leavechannel1);
    expect(await chatServer.db.getActiveChannel('fakeuser@email.com')).toEqual(null);
  });
});

describe('channelSwitch', () => {
  it('handles channelswitch requests', async () => {
    const ws11 = new MockWebSocket('switch1.1');
    const wsServer11 = new MockWebSocketServer('switch1.2');
    wsServer11.connectClient(ws11);
    const chatServer = new ChatServer(wsServer11);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws11);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    const switchChannel: ChannelSwitchRequest = {
      id: 1,
      method: 'channelSwitch',
      email: 'userA',
      channel_id: 2,
    };

    await chatServer.db.setActiveChannel('userA', 1);
    expect(await chatServer.db.getActiveChannel('userA')).toBe(1);
    expect(await chatServer.db.getActiveChannel('userA')).not.toBe(2);
    await testconnection.onClientChannelSwitchRequest(ws11, switchChannel);
    expect(await chatServer.db.getActiveChannel('userA')).not.toBe(1);
    expect(await chatServer.db.getActiveChannel('userA')).toBe(2);
  });

  it('handles incorrect channelswitch requests', async () => {
    const ws12 = new MockWebSocket('switch2.1');
    const wsServer12 = new MockWebSocketServer('switch2.2');
    wsServer12.connectClient(ws12);
    const chatServer = new ChatServer(wsServer12);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws12);

    const switchChannel: ChannelSwitchRequest = {
      id: 1,
      method: 'channelSwitch',
      email: 'userA',
      channel_id: 2,
    };

    //User not logged in
    await chatServer.db.setActiveChannel('userA', 1);
    await testconnection.onClientChannelSwitchRequest(ws12, switchChannel);
    expect(await chatServer.db.getActiveChannel('userA')).toBe(1);
    expect(await chatServer.db.getActiveChannel('userA')).not.toBe(2);

    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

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

    await testconnection.onClientChannelSwitchRequest(ws12, switchChannel1);
    expect(await chatServer.db.getActiveChannel('fakeuser@email.com')).toEqual(null);
    await testconnection.onClientChannelSwitchRequest(ws12, switchChannel2);
    expect(await chatServer.db.getActiveChannel('fakeuser@email.com')).toEqual(null);
    await testconnection.onClientChannelSwitchRequest(ws12, switchChannel3);
    expect(await chatServer.db.getActiveChannel('fakeuser@email.com')).toEqual(null);
  });
});

describe('channelActive', () => {
  it('handles channelactive requests', async () => {
    const ws13 = new MockWebSocket('active1.1');
    const wsServer13 = new MockWebSocketServer('active1.2');
    wsServer13.connectClient(ws13);
    const chatServer = new ChatServer(wsServer13);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws13);
    testconnection.currentEmail = 'fakeuser@email.com';

    const activeChannel: ChannelActiveRequest = {
      id: 1,
      method: 'channelActive',
      email: 'userA',
    };

    await chatServer.db.setActiveChannel('userA', 1);
    expect(await testconnection.onClientActiveChannelRequest(ws13, activeChannel)).toBe(1);
    expect(await testconnection.onClientActiveChannelRequest(ws13, activeChannel)).not.toBe(2);

    await chatServer.db.setActiveChannel('userA', 2);
    expect(await testconnection.onClientActiveChannelRequest(ws13, activeChannel)).toBe(2);
    expect(await testconnection.onClientActiveChannelRequest(ws13, activeChannel)).not.toBe(1);
  });

  it('handles incorrect channelactive requests', async () => {
    const ws14 = new MockWebSocket('active2.1');
    const wsServer14 = new MockWebSocketServer('active2.2');
    wsServer14.connectClient(ws14);
    const chatServer = new ChatServer(wsServer14);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws14);

    const activeChannel1: ChannelActiveRequest = {
      id: 1,
      method: 'channelActive',
      email: 'userC',
    };

    //user not logged in
    expect(await testconnection.onClientActiveChannelRequest(ws14, activeChannel1)).toBeUndefined();

    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    // User not in Database
    const activeChannel2: ChannelActiveRequest = {
      id: 1,
      method: 'channelActive',
      email: 'userC',
    };

    // This line causes a zod error but doesnt break the testsuite
    expect(await testconnection.onClientActiveChannelRequest(ws14, activeChannel2)).toBe(null);
  });
});

describe('channelAlive', () => {
  it('handles channelalive requests', async () => {
    const ws15 = new MockWebSocket('alive1.1');
    const wsServer15 = new MockWebSocketServer('alive1.2');
    wsServer15.connectClient(ws15);
    const chatServer = new ChatServer(wsServer15);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws15);
    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    // Channel exists -> true
    const aliveChannel1: ChannelAliveRequest = {
      id: 1,
      method: 'channelAlive',
      channel_id: 1,
    };

    // channel doesnt exist -> false
    const aliveChannel2: ChannelAliveRequest = {
      id: 1,
      method: 'channelAlive',
      channel_id: 789,
    };

    expect(await testconnection.onClientChannelAliveRequest(ws15, aliveChannel1)).toBe(true);
    expect(await testconnection.onClientChannelAliveRequest(ws15, aliveChannel2)).toBe(false);
  });

  it('handles incorrect channelalive requests', async () => {
    const ws16 = new MockWebSocket('alive2.1');
    const wsServer16 = new MockWebSocketServer('alive2.2');
    wsServer16.connectClient(ws16);
    const chatServer = new ChatServer(wsServer16);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws16);

    //User not logged in
    const aliveChannel1: ChannelAliveRequest = {
      id: 1,
      method: 'channelAlive',
      channel_id: -1,
    };
    expect(await testconnection.onClientChannelAliveRequest(ws16, aliveChannel1)).toBeUndefined();

    testconnection.currentEmail = 'fakeuser@email.com';

    await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    expect(await chatServer.db.userExists('fakeuser@email.com')).toEqual(true);

    // Invalid channel_id
    const aliveChannel2: ChannelAliveRequest = {
      id: 1,
      method: 'channelAlive',
      channel_id: -1,
    };

    expect(await testconnection.onClientChannelAliveRequest(ws16, aliveChannel2)).toBe(false);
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

describe('Login', () => {
  it('Server handels login request', async () => {
    const ws17 = new MockWebSocket('login1.1');
    const wsServer17 = new MockWebSocketServer('login1.2');
    wsServer17.connectClient(ws17);

    const chatServer17 = new ChatServer(wsServer17);

    await chatServer17.db.loadDB('assets/test');
    chatServer17.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer17, ws17);

    await chatServer17.db.addUser('fakeuser', 'fakeuser@email.com', await hashPassword('newpass'), 30);
    expect(await chatServer17.db.userExists('fakeuser@email.com')).toEqual(true);

    const login: LoginRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'login',
      password: 'newpass',
    };

    await testconnection.onClientLoginRequest(ws17, login);

    expect(chatServer17.connectedClients.has(testconnection));
    expect(testconnection.currentEmail === 'fakeuser@email.com');

    const logout: LogoutRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'logout',
    };
    testconnection.onClientLogoutRequest(ws17, logout);
    expect(!chatServer17.connectedClients.has(testconnection));
    expect(testconnection.currentEmail === null);
  });

  it('Server handels incorrect login request', async () => {
    const ws18 = new MockWebSocket('login2.1');
    const wsServer18 = new MockWebSocketServer('login2.2');
    wsServer18.connectClient(ws18);

    const chatServer18 = new ChatServer(wsServer18);

    await chatServer18.db.loadDB('assets/test');
    chatServer18.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer18, ws18);
    //TODO make changes when userExists becomes async
    expect(await chatServer18.db.userExists('fakeuser@email.com')).toEqual(false);

    const login: LoginRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'login',
      password: 'false_password',
    };

    //User does not exist in database yet
    await testconnection.onClientLoginRequest(ws18, login);
    expect(testconnection.currentEmail === null);
    expect(!chatServer18.connectedClients.has(testconnection));

    await chatServer18.db.addUser('fakeuser', 'fakeuser@email.com', await hashPassword('newpass'), 30);
    expect(await chatServer18.db.userExists('fakeuser@email.com')).toEqual(true);

    await testconnection.onClientLoginRequest(ws18, login);

    expect(testconnection.currentEmail === null);
    expect(!chatServer18.connectedClients.has(testconnection));

    const correctlogin: LoginRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'login',
      password: 'newpass',
    };

    //User does not exist in database yet
    await testconnection.onClientLoginRequest(ws18, login);
    expect(testconnection.currentEmail === null);
    expect(!chatServer18.connectedClients.has(testconnection));

    await chatServer18.db.addUser('fakeuser', 'fakeuser@email.com', await hashPassword('newpass'), 30);
    expect(await chatServer18.db.userExists('fakeuser@email.com')).toEqual(true);

    //User does not exist in database yet
    await testconnection.onClientLoginRequest(ws18, login);
    expect(testconnection.currentEmail === null);
    expect(!chatServer18.connectedClients.has(testconnection));

    await chatServer18.db.addUser('fakeuser', 'fakeuser@email.com', await hashPassword('newpass'), 30);
    expect(await chatServer18.db.userExists('fakeuser@email.com')).toEqual(true);

    //User already logged in
    testconnection.currentEmail = 'noneuser';
    await testconnection.onClientLoginRequest(ws18, correctlogin);
    expect(testconnection.currentEmail === 'noneuser');
    expect(!chatServer18.connectedClients.has(testconnection));

    //User already logged in
    testconnection.currentEmail = 'noneuser';
    await testconnection.onClientLoginRequest(ws18, correctlogin);
    expect(testconnection.currentEmail === 'noneuser');
    expect(!chatServer18.connectedClients.has(testconnection));
  });

  it('Server handels incorrect logout request', async () => {
    const ws19 = new MockWebSocket('logout2.1');
    const wsServer19 = new MockWebSocketServer('logout2.2');
    wsServer19.connectClient(ws19);

    const chatServer = new ChatServer(wsServer19);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws19);

    //User not logged in
    const logout: LogoutRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'logout',
    };

    testconnection.onClientLogoutRequest(ws19, logout);
    expect(chatServer.connectedClients.has(testconnection));
    expect(testconnection.onClientLogoutRequest(ws19, logout)).toBeUndefined();

    testconnection.currentEmail = 'fakeuser@email.com';
  });
});

describe('Client close', () => {
  it('Server handels client that closes', async () => {
    const ws19 = new MockWebSocket('close1.1');
    const wsServer19 = new MockWebSocketServer('close1.2');
    wsServer19.connectClient(ws19);

    const chatServer = new ChatServer(wsServer19);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws19);

    testconnection.server.connectedClients.add(testconnection);
    expect(testconnection.server.connectedClients).contains(testconnection);

    testconnection.onClientClose(999, new Buffer('foo'));
    expect(testconnection.server.connectedClients).not.contains(testconnection);
  });
});

describe('Sending a file', () => {
  it('Server handels sendfile request', async () => {
    const ws30 = new MockWebSocket('login6.9');
    const wsServer30 = new MockWebSocketServer('login6.10');
    wsServer30.connectClient(ws30);
    const chatServer30 = new ChatServer(wsServer30);
    await chatServer30.db.loadDB('assets/test');
    chatServer30.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer30, ws30);
    testconnection.currentEmail = 'userA';

    const sendfile: SentFileRequest = {
      email: 'userA',
      id: 5,
      method: 'sentFile',
      filename: 'test.txt',
      bitsToNumbers: [1],
      bitLength: 1,
      frequencyTable: [['a', 1]],
    };
    expect(chatServer30.db.getFileMessagesArray.length).toBe(0);
    await testconnection.onClientSentFileRequest(ws30, sendfile);
    expect((await chatServer30.db.getFileMessagesArray()).length).toBe(1);
  });
  it('Server handels incorrect sendfile request', async () => {
    const ws50 = new MockWebSocket('login10.9');
    const wsServer50 = new MockWebSocketServer('login10.10');
    wsServer50.connectClient(ws50);
    const chatServer50 = new ChatServer(wsServer50);
    await chatServer50.db.loadDB('assets/test');
    chatServer50.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer50, ws50);
    testconnection.currentEmail = 'nonexistinguser';

    const sendfile: SentFileRequest = {
      email: 'nonexistinguser',
      id: 5,
      method: 'sentFile',
      filename: 'test.txt',
      bitsToNumbers: [1],
      bitLength: 1,
      frequencyTable: [['a', 1]],
    };
    expect(chatServer50.db.getFileMessagesArray.length).toBe(0);
    await testconnection.onClientSentFileRequest(ws50, sendfile);
    expect((await chatServer50.db.getFileMessagesArray()).length).toBe(0);
  });
});

describe('Asking a file', () => {
  it('Server handels askfile request', async () => {
    const ws31 = new MockWebSocket('login7.9');
    const wsServer31 = new MockWebSocketServer('login7.10');
    wsServer31.connectClient(ws31);
    const chatServer31 = new ChatServer(wsServer31);
    await chatServer31.db.loadDB('assets/test');
    chatServer31.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer31, ws31);
    testconnection.currentEmail = 'userA';

    const sendfile: SentFileRequest = {
      email: 'userA',
      id: 5,
      method: 'sentFile',
      filename: 'test.txt',
      bitsToNumbers: [1],
      bitLength: 1,
      frequencyTable: [['a', 1]],
    };
    await testconnection.onClientSentFileRequest(ws31, sendfile);

    const askfile: AskFileRequest = { id: 6, method: 'askFile', message_id: 3, email: 'userA' };
    expect(await testconnection.onClientAskFileRequest(ws31, askfile));
  });
  it('Server handels incorrect askfile request', async () => {
    const ws32 = new MockWebSocket('login8.9');
    const wsServer32 = new MockWebSocketServer('login8.10');
    wsServer32.connectClient(ws32);
    const chatServer31 = new ChatServer(wsServer32);
    await chatServer31.db.loadDB('assets/test');
    chatServer31.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer31, ws32);
    testconnection.currentEmail = 'userA';

    const sendfile: SentFileRequest = {
      email: 'userA',
      id: 5,
      method: 'sentFile',
      filename: 'test.txt',
      bitsToNumbers: [1],
      bitLength: 1,
      frequencyTable: [['a', 1]],
    };
    await testconnection.onClientSentFileRequest(ws32, sendfile);

    const askfile: AskFileRequest = { id: 6, method: 'askFile', message_id: 100, email: 'userA' };
    expect(await testconnection.onClientAskFileRequest(ws32, askfile)).toBe(false);
  });
});

describe('Client make moderator', () => {
  it('Server handels makeModeratorRequest', async () => {
    const ws20 = new MockWebSocket('mod1.1');
    const wsServer20 = new MockWebSocketServer('mod1.2');
    const ws21 = new MockWebSocket('mod 2.1');
    const ws22 = new MockWebSocket('mod 3.1');
    wsServer20.connectClient(ws20);
    wsServer20.connectClient(ws21);
    wsServer20.connectClient(ws22);

    const chatServer = new ChatServer(wsServer20);

    await chatServer.db.loadDB('assets/test');
    chatServer.db.setFolderPath('assets/test/savedump');

    const testconnection = new ClientConnection(chatServer, ws20);
    const testconnection2 = new ClientConnection(chatServer, ws21);
    const testconnection3 = new ClientConnection(chatServer, ws22);
    const signup: SignUpRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'signUp',
      password: 'newpass',
      nickname: 'fakeuser',
    };

    await testconnection.onClientSignUpRequest(ws20, signup);

    const login: LoginRequest = {
      email: 'fakeuser@email.com',
      id: 5,
      method: 'login',
      password: 'newpass',
    };
    await testconnection.onClientLoginRequest(ws20, login);

    const createChannel: CreateChannelRequest = {
      id: 1,
      method: 'createChannel',
      email: 'fakeuser@email.com',
      channel_id: 95,
      displayname: 'coolclub',
    };

    await testconnection.onClientCreateChannelRequest(ws20, createChannel);
    const channelModerators = await testconnection.server.db.getChannelModerators(95);
    expect(await testconnection.server.db.getChannelModerators(95)).not.toEqual(undefined);

    expect((await testconnection.server.db.getChannelModerators(95))!.has('fakeuser@email.com')).toEqual(true);

    const signup2: SignUpRequest = {
      email: 'user@email.com',
      id: 4,
      method: 'signUp',
      password: '123',
      nickname: 'fakeuser',
    };

    await testconnection2.onClientSignUpRequest(ws20, signup2);

    const login2: LoginRequest = {
      email: 'user@email.com',
      id: 5,
      method: 'login',
      password: '123',
    };
    await testconnection2.onClientLoginRequest(ws20, login2);

    const joinRequest: ChannelAskToJoinRequest = {
      id: 6,
      method: 'channelJoinRequest',
      email: 'user@email.com',
      channel_id: 95,
    };

    const join: ChannelJoinRequest = {
      id: 6,
      method: 'channelJoin',
      joiningEmail: 'user@email.com',
      activeEmail: 'userA',
      channel_id: 95,
    };

    await testconnection2.onClientChannelAskToJoinRequest(ws20, joinRequest);
    await testconnection2.onClientChannelJoinRequest(ws20, join);
    //expect((await testconnection.server.db.getChannelParticipants(95))?.has('user@email.com')).toEqual(true);
    testconnection.currentEmail = 'fakeuser@email.com';

    const mod: MakeModeratorRequest = {
      id: 7,
      method: 'makeModerator',
      email: 'user@email.com',
      channel_id: 95,
    };

    await testconnection.onClientMakeModeratorRequest(ws20, mod);

    expect((await testconnection.server.db.getChannelModerators(95))!.has(testconnection.currentEmail)).toEqual(true);
    expect((await testconnection.server.db.getChannelModerators(95))!.has('user@email.com')).toEqual(true);

    const leaveMod: ChannelLeaveRequest = {
      id: 12,
      method: 'channelLeave',
      email: 'user@email.com',
    };

    await testconnection2.onClientChannelLeaveRequest(ws20, leaveMod);
    expect((await testconnection.server.db.getChannelModerators(95))!.has('user@email.com')).toEqual(false);

    const signup3: SignUpRequest = {
      email: 'test@email.com',
      id: 8,
      method: 'signUp',
      password: '123',
      nickname: 'fakeuser',
    };

    await testconnection3.onClientSignUpRequest(ws20, signup3);

    const login3: LoginRequest = {
      email: 'test@email.com',
      id: 9,
      method: 'login',
      password: '123',
    };

    await testconnection3.onClientLoginRequest(ws20, login3);

    const joinRequest2: ChannelAskToJoinRequest = {
      id: 6,
      method: 'channelJoinRequest',
      email: 'test@email.com',
      channel_id: 95,
    };

    const join2: ChannelJoinRequest = {
      id: 10,
      method: 'channelJoin',
      joiningEmail: 'test@email.com',
      activeEmail: 'userA',
      channel_id: 95,
    };
    await testconnection3.onClientChannelAskToJoinRequest(ws22, joinRequest2);
    await testconnection3.onClientChannelJoinRequest(ws22, join2);
    expect((await testconnection.server.db.getChannelParticipants(95))?.has('test@email.com')).toEqual(true);

    const ban2: BanUserRequest = {
      id: 13,
      method: 'banUser',
      email: 'fakeuser@email.com',
      channel_id: 95,
    };
    expect((await testconnection3.server.db.getChannelParticipants(95))?.has('fakeuser@email.com')).toEqual(true);
    await testconnection3.onClientBanUserRequest(ws20, ban2);
    expect(await testconnection.server.db.getChannelModerators(95)).toBeDefined();
    expect(testconnection3.currentEmail).toEqual('test@email.com');
    expect((await testconnection.server.db.getChannelModerators(95))!.has(testconnection3.currentEmail!)).toEqual(
      false,
    );
    expect((await testconnection3.server.db.getChannelParticipants(95))?.has('fakeuser@email.com')).toEqual(true);

    const ban: BanUserRequest = {
      id: 11,
      method: 'banUser',
      email: 'test@email.com',
      channel_id: 95,
    };
    await testconnection3.onClientBanUserRequest(ws20, ban); //eigen bannen mag niet lukken
    expect((await testconnection.server.db.getChannelParticipants(95))?.has('test@email.com')).toEqual(true);
    expect((await testconnection.server.db.getChannelBannedUsers(95))?.has('test@email.com')).toEqual(false);

    const ban3: BanUserRequest = {
      id: 11,
      method: 'banUser',
      email: 'test@email.com',
      channel_id: 97,
    };

    await testconnection.onClientBanUserRequest(ws20, ban3); //banrequest met ongeldig channelID
    expect((await testconnection.server.db.getChannelParticipants(95))?.has('test@email.com')).toEqual(true);
    expect((await testconnection.server.db.getChannelBannedUsers(95))?.has('test@email.com')).toEqual(false);

    await testconnection.onClientBanUserRequest(ws20, ban); //correct banrequest
    expect((await testconnection.server.db.getChannelParticipants(95))!.has('test@email.com')).toEqual(false);
    expect((await testconnection.server.db.getChannelBannedUsers(95))?.has('test@email.com')).toEqual(true);

    const joinRequestBannedUser: ChannelAskToJoinRequest = {
      id: 14,
      method: 'channelJoinRequest',
      email: 'test@email.com',
      channel_id: 95,
    };
    await testconnection3.onClientChannelAskToJoinRequest(ws20, joinRequestBannedUser);
    expect((await testconnection.server.db.getJoinRequests(95))!.has('test@email.com')).toEqual(false);
    expect((await testconnection.server.db.getChannelBannedUsers(95))?.has('test@email.com')).toEqual(true);

    const channelSwitchBanned: ChannelSwitchRequest = {
      id: 15,
      method: 'channelSwitch',
      email: 'test@email.com',
      channel_id: 95,
    };

    await testconnection3.onClientChannelSwitchRequest(ws20, channelSwitchBanned);
    expect((await testconnection.server.db.getChannelParticipants(95))!.has('test@email.com')).toEqual(false);
    expect((await testconnection.server.db.getChannelBannedUsers(95))?.has('test@email.com')).toEqual(true);

    const unban: UnbanUserRequest = {
      id: 15,
      method: 'unBanUser',
      email: 'test@email.com',
      channel_id: 95,
    };

    await testconnection.onClientUnBanUserRequest(ws20, unban);
    expect((await testconnection.server.db.getChannelBannedUsers(95))?.has('test@email.com')).toEqual(false);

    await testconnection.onClientChannelAskToJoinRequest(ws20, joinRequestBannedUser); //zou nu wel moeten werken want unbanned
    expect((await testconnection.server.db.getJoinRequests(95))!.has('test@email.com')).toEqual(true);

    const sendMessage: MessageSendRequest = {
      method: 'sendMessage',
      id: 17,
      email: 'test@email.com',
      message: 'test',
    };
    const sendMessage2: MessageSendRequest = {
      method: 'sendMessage',
      id: 18,
      email: 'fakeuser@email.com',
      message: 'test!',
    };
    await testconnection3.server.db.setActiveChannel('test@email.com', 95);
    await testconnection2.server.db.setActiveChannel('user@email.com', 95);
    await testconnection.server.db.setActiveChannel('fakeuser@email.com', 95);

    await testconnection3.onClientMessage(ws20, sendMessage);
    await testconnection.onClientMessage(ws20, sendMessage2);
    await testconnection3.onClientMessage(ws20, sendMessage);
    const channelmessages0 = (await testconnection.server.db.getChannel(95))!.messagesIDs;

    const removemessages: RemoveMessagesRequest = {
      id: 16,
      method: 'removeMessages',
      email: 'test@email.com',
      channel_id: 95,
    };

    await testconnection.onClientRemoveMessagesRequest(ws20, removemessages);
    const channelmessages = (await testconnection.server.db.getChannel(95))!.messagesIDs;
    for (const messageID of channelmessages) {
      expect((await testconnection.server.db.getMessage(messageID))?._senderID === 'test@email.com').toEqual(false);
    }
  });
});
