// author: Laurens Lempens, Kobus Michielsen, Jens Verherstraeten
// date: 2022-11-13

import { expect, describe, it, assert } from 'vitest';
import { MockWebSocketServer, MockWebSocket } from '../protocol/__mock__/ws-mock.mjs';
import { ChatServer } from './chat-server.mjs';
import { ClientConnection, type Response } from './client-connection.mjs';
import { ServerState } from './serverState.mjs';
import { hashPassword } from '../password-hashing/hashing.mjs';
import {
  BanUserRequest,
  ChannelAliveRequest,
  ChannelAcceptRequest,
  ChannelLeaveRequest,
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
  ChannelAskToJoinRequest,
  ChannelRejectRequest,
  PreLoginRequest,
} from '../protocol/proto.mjs';
import { mkdtemp } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { Snowflake, generateSnowflake } from '../protocol/common.mjs';
import { AssertionError } from 'assert';
import { ed25519 } from '@noble/curves/ed25519';
import { getRandomValues } from 'crypto';
import { arrayEqual } from '../lib/utils.mjs';
import { ChannelType } from '../database/database-proto.mjs';

async function setupTestServer(): Promise<[MockWebSocket, ChatServer]> {
  const dir = await mkdtemp(join(tmpdir(), 'chatter-test-'));
  const ws = new MockWebSocket(`${dir}-client`);
  const wsServer = new MockWebSocketServer(`${dir}-server`);
  wsServer.connectClient(ws);
  const db = new ServerState(dir);

  const chatServer = new ChatServer(wsServer, db);

  return [ws, chatServer];
}

// async function setupDatabaseTemplate()

function assertSuccess<T>(r: Response<T>): T {
  if (r.status === 'success') {
    return r.response;
  } else {
    throw new AssertionError({ message: `response error ${r.pretty_error}` });
  }
}

function assertFailed<T>(r: Response<T>): asserts r is { status: 'failed'; pretty_error: string } {
  assert(r.status === 'failed');
}

describe('Signup', () => {
  it('Server handels signup request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const signup: SignUpRequest = {
      email: 'fakeuser@email.com',
      salt: new Uint8Array(1),
      publicKey: new Uint8Array(1),
      nickname: 'fakeuser',
      privateKey: new Uint8Array(1),
      encryptionPublicKey: new Uint8Array(1),
    };

    const response = await testconnection.onClientSignUpRequest(ws, signup);

    const { user_id } = assertSuccess(response);

    expect(await chatServer.db.userExists(user_id)).toEqual(true);
    //expect(await chatServer.db.getUserByEmail(signup.email)).not.toBeUndefined();
  });
  it('Server handels invalid signup request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const signup1: SignUpRequest = {
      email: 'fakeuser@email.com',
      salt: new Uint8Array(1),
      publicKey: new Uint8Array(1),
      nickname: 'fakeuser',
      privateKey: new Uint8Array(1),
      encryptionPublicKey: new Uint8Array(1),
    };

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(1),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(user_id !== undefined);
    assert((await testconnection.onClientSignUpRequest(ws, signup1)).status === 'failed');
    expect(await chatServer.db.userExists(user_id)).toEqual(true);

    testconnection.currentUserID = user_id;

    const signup2: SignUpRequest = {
      email: 'fakeuser@email.com',
      salt: new Uint8Array(1),
      publicKey: new Uint8Array(1),
      nickname: 'fakeuser',
      privateKey: new Uint8Array(1),
      encryptionPublicKey: new Uint8Array(1),
    };

    assert((await testconnection.onClientSignUpRequest(ws, signup2)).status === 'failed');
    expect(await chatServer.db.userExists(user_id)).toEqual(true);
  });
});

describe('DeleteUser', () => {
  it('Server handels deleteUser request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(1),
      new Uint8Array(1),
      new Uint8Array(1),
      10000,
    );
    assert(user_id !== undefined);

    const testconnection = new ClientConnection(chatServer, ws);
    testconnection.currentUserID = user_id;

    const deleteUser: DeleteUserRequest = {
      id: user_id,
    };

    await testconnection.onClientDeleteUserRequest(ws, deleteUser);
    //TODO make changes when userExists becomes async
    expect(await chatServer.db.userExists(user_id)).toEqual(false);
  });

  it('Server handels invalid deleteUser request, user does not exist', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const user_id = (testconnection.currentUserID = generateSnowflake());

    expect(await chatServer.db.userExists(user_id)).toEqual(false);
    const userAmount = await chatServer.db.getUsersCount();

    const deleteUser: DeleteUserRequest = {
      id: user_id,
    };

    assert((await testconnection.onClientDeleteUserRequest(ws, deleteUser)).status === 'failed');
    expect(await chatServer.db.getUsersCount()).toEqual(userAmount);
  });

  it('Server handels invalid deleteUser request, user does not match', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const current_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(current_id !== undefined);
    testconnection.currentUserID;
    const other_id = await chatServer.db.addUser(
      'otherfakeuser',
      'otherfakeuser@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(other_id !== undefined);

    const userAmount = await chatServer.db.getUsersCount();

    const deleteUser: DeleteUserRequest = {
      id: other_id,
    };
    await testconnection.onClientDeleteUserRequest(ws, deleteUser);
    expect(await chatServer.db.getUsersCount()).toEqual(userAmount);
  });

  it('Server handels invalid deleteUser request, user not logged in', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(user_id !== undefined);
    const userAmount = await chatServer.db.getUsersCount();

    const deleteUser: DeleteUserRequest = {
      id: user_id,
    };

    await testconnection.onClientDeleteUserRequest(ws, deleteUser);
    expect(await chatServer.db.getUsersCount()).toEqual(userAmount);
  });
});

describe('createChannel', () => {
  it('handles createchannel requests', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(user_id);
    testconnection.currentUserID = user_id;

    const createChannel: CreateChannelRequest = {
      displayname: 'coolclub',
      channelType: ChannelType.requestOnly,
    };

    const response = await testconnection.onClientCreateChannelRequest(ws, createChannel);
    assert(response.status === 'success');
    const { channel_id } = response.response;
    assert(await chatServer.db.channelExists(channel_id));
    assert(await chatServer.db.hasPermission(user_id, channel_id));
    assert(await chatServer.db.isModerator(user_id, channel_id));
  });

  it('handles incorrect createchannel requests', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const createChannel: CreateChannelRequest = {
      displayname: 'coolclub',
      channelType: ChannelType.requestOnly,
    };

    //User not logged in
    assertFailed(await testconnection.onClientCreateChannelRequest(ws, createChannel));

    // expect(await chatServer.db.channelExists(95)).toBe(false);
    // expect(await chatServer.db.getActiveChannel('fakeuser@email.com')).toBeUndefined();

    // const user_id = await chatServer.db.addUser('fakeuser', 'fakeuser@email.com', 'hashedpass', 10000);
    // assert(user_id);
    // testconnection.currentUserID = user_id;

    // const channel_id = await chatServer.db.addChannel('uncoolclub');
    // const createChannel2: CreateChannelRequest = {
    //   displayname: 'coolclub',
    // };
    // assertFailed(await testconnection.onClientCreateChannelRequest(ws, createChannel2));
  });
});

describe('ChannelAcceptRequest, channelJoin and rejectRequest', () => {
  it('handles joinchannel requests', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(user_id);

    const moderator_id = await chatServer.db.addUser(
      'moderator',
      'moderator@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(moderator_id);

    testconnection.currentUserID = user_id;

    const channel_id = (await chatServer.db.addChannel('some name', ChannelType.requestOnly)) as Snowflake;
    assert(await chatServer.db.addUserToChannel(moderator_id, channel_id));
    assert(await chatServer.db.addModeratorToChannel(moderator_id, channel_id));

    const askToJoinChannel: ChannelAskToJoinRequest = {
      channel_id,
    };
    const joinChannel: ChannelAcceptRequest = {
      channel_id,
      joining_id: user_id,
    };

    assertSuccess(await testconnection.onClientChannelAskToJoinRequest(ws, askToJoinChannel));
    assert(!(await chatServer.db.hasPermission(user_id, channel_id)));
    assert(await chatServer.db.hasJoinRequest(user_id, channel_id));

    testconnection.currentUserID = moderator_id;

    assertSuccess(await testconnection.onClientChannelAcceptRequest(ws, joinChannel));
    assert(await chatServer.db.hasPermission(user_id, channel_id));
    assert(!(await chatServer.db.hasJoinRequest(user_id, channel_id)));
  });

  it('handles incorrect joinRequestchannel and joinChannel requests', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(user_id);

    const channel_id = (await chatServer.db.addChannel('some name', ChannelType.requestOnly)) as Snowflake;
    assert(await chatServer.db.addUserToChannel(user_id, channel_id));
    assert(await chatServer.db.addModeratorToChannel(user_id, channel_id));

    const askToJoinChannel: ChannelAskToJoinRequest = {
      channel_id,
    };

    //User not logged in
    assertFailed(await testconnection.onClientChannelAskToJoinRequest(ws, askToJoinChannel));
    assert(!(await chatServer.db.hasJoinRequest(user_id, channel_id)));

    testconnection.currentUserID = user_id;

    const join_request_no_channel: ChannelAskToJoinRequest = {
      channel_id: generateSnowflake(),
    };

    const join_request_already_in_channel: ChannelAskToJoinRequest = {
      channel_id,
    };

    assertFailed(await testconnection.onClientChannelAskToJoinRequest(ws, join_request_no_channel));
    assert(!(await chatServer.db.hasPermission(user_id, BigInt(join_request_no_channel.channel_id))));
    assert(!(await chatServer.db.hasJoinRequest(user_id, BigInt(join_request_no_channel.channel_id))));

    assertFailed(await testconnection.onClientChannelAskToJoinRequest(ws, join_request_already_in_channel));
    assert(await chatServer.db.hasPermission(user_id, channel_id));
    assert(!(await chatServer.db.hasJoinRequest(user_id, channel_id)));

    // Not in join requests
    const joinChannel1: ChannelAcceptRequest = {
      channel_id,
      joining_id: generateSnowflake(),
    };
    const joining_id = BigInt(joinChannel1.joining_id);

    assert(!(await chatServer.db.hasPermission(joining_id, channel_id)));
    assert(!(await chatServer.db.hasJoinRequest(joining_id, channel_id)));

    assertFailed(await testconnection.onClientChannelAcceptRequest(ws, joinChannel1));

    assert(!(await chatServer.db.hasPermission(joining_id, channel_id)));
    assert(!(await chatServer.db.hasJoinRequest(joining_id, channel_id)));
  });
  it('handles rejectRequest', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(user_id);
    const joining_id = await chatServer.db.addUser(
      'joininguser',
      'joininguser@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(joining_id);

    const channel_id = (await chatServer.db.addChannel('some name', ChannelType.requestOnly)) as Snowflake;
    assert(await chatServer.db.addUserToChannel(user_id, channel_id));
    assert(await chatServer.db.addModeratorToChannel(user_id, channel_id));

    const askToJoinChannel: ChannelAskToJoinRequest = {
      channel_id,
    };
    const rejectJoin: ChannelRejectRequest = {
      channel_id,
      joining_id,
    };
    testconnection.currentUserID = joining_id;

    assert(!(await chatServer.db.hasPermission(joining_id, channel_id)));
    assert(!(await chatServer.db.hasJoinRequest(joining_id, channel_id)));

    assertSuccess(await testconnection.onClientChannelAskToJoinRequest(ws, askToJoinChannel));

    assert(!(await chatServer.db.hasPermission(joining_id, channel_id)));
    assert(await chatServer.db.hasJoinRequest(joining_id, channel_id));

    testconnection.currentUserID = user_id;
    assertSuccess(await testconnection.onClientChannelRejectRequest(ws, rejectJoin));
    assert(!(await chatServer.db.hasPermission(joining_id, channel_id)));
    assert(!(await chatServer.db.hasJoinRequest(joining_id, channel_id)));
  });
});

describe('channelLeave', () => {
  it('handles leavechannel requests', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(user_id);

    testconnection.currentUserID = user_id;

    const channel_id = (await chatServer.db.addChannel('a channel', ChannelType.public)) as Snowflake;
    await chatServer.db.addUserToChannel(user_id, channel_id);

    const leavechannel: ChannelLeaveRequest = {
      channel_id,
    };

    assert(await chatServer.db.hasPermission(user_id, channel_id));
    assertSuccess(await testconnection.onClientChannelLeaveRequest(ws, leavechannel));
    assert(!(await chatServer.db.hasPermission(user_id, channel_id)));

    // User is not in channel
    assertFailed(await testconnection.onClientChannelLeaveRequest(ws, leavechannel));
    assert(!(await chatServer.db.hasPermission(user_id, channel_id)));

    leavechannel.channel_id = generateSnowflake();
    // Channel does not exist
    assertFailed(await testconnection.onClientChannelLeaveRequest(ws, leavechannel));
    assert(!(await chatServer.db.hasPermission(user_id, channel_id)));
  });
});

describe('channelAlive', () => {
  it('handles channelalive requests', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(user_id);
    testconnection.currentUserID = user_id;

    const channel_id = (await chatServer.db.addChannel('some name', ChannelType.requestOnly)) as Snowflake;

    // Channel exists -> true
    const aliveChannel1: ChannelAliveRequest = {
      channel_id,
    };

    // channel doesnt exist -> false
    const aliveChannel2: ChannelAliveRequest = {
      channel_id: generateSnowflake(),
    };

    assertSuccess(await testconnection.onClientChannelAliveRequest(ws, aliveChannel1));
    assertFailed(await testconnection.onClientChannelAliveRequest(ws, aliveChannel2));
  });
});

/**
async function makeUser(db: Database, name: string, pass: string = ''): Promise<Snowflake> {
  const user_id = await db.addUser(name, `${name}@email`, await hashPassword(pass), 100000);
  assert(user_id);
  return user_id;
}
*/

describe('Login', () => {
  it('Server handels login request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const privateKey = getRandomValues(new Uint8Array(32));
    const stored_salt = getRandomValues(new Uint8Array(16));
    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      ed25519.getPublicKey(privateKey),
      stored_salt,
      new Uint8Array(1),
      30,
    );
    assert(user_id);

    const prelogin: PreLoginRequest = {
      email: 'fakeuser@email.com',
    };

    const { nonce, salt } = assertSuccess(await testconnection.onClientPreLoginRequest(ws, prelogin));

    assert(arrayEqual(salt, stored_salt));

    const signature = ed25519.sign(nonce, privateKey);

    const login: LoginRequest = {
      email: 'fakeuser@email.com',
      signature: signature,
    };

    const { id } = assertSuccess(await testconnection.onClientLoginRequest(ws, login));
    expect(id).toEqual(user_id);

    expect(chatServer.connectedClients.has(testconnection));
    expect(testconnection.currentUserID === user_id);

    const logout: LogoutRequest = {
      email: 'fakeuser@email.com',
    };
    assertSuccess(await testconnection.onClientLogoutRequest(ws, logout));
    expect(!chatServer.connectedClients.has(testconnection));
    expect(testconnection.currentUserID === null);
  });

  it('Server handels incorrect login request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const login: LoginRequest = {
      email: 'fakeuser@email.com',
      signature: new Uint8Array(),
    };

    // user doesn't exist in database
    assertFailed(await testconnection.onClientLoginRequest(ws, login));
    expect(testconnection.currentUserID === null);
    expect(!chatServer.connectedClients.has(testconnection));

    const correctlogin: LoginRequest = {
      email: 'fakeuser@email.com',
      signature: new Uint8Array(),
    };

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(1),
      new Uint8Array(1),
      new Uint8Array(1),
      30,
    );
    assert(user_id);
    // user exists, wrong password
    assertFailed(await testconnection.onClientLoginRequest(ws, login));
    expect(testconnection.currentUserID === null);
    expect(!chatServer.connectedClients.has(testconnection));

    //User already logged in
    testconnection.currentUserID = user_id;
    await testconnection.onClientLoginRequest(ws, correctlogin);
    expect(testconnection.currentUserID === user_id);
    expect(!chatServer.connectedClients.has(testconnection));
  });

  it('Server handels incorrect logout request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    //User not logged in
    const logout: LogoutRequest = {
      email: 'fakeuser@email.com',
    };

    await testconnection.onClientLogoutRequest(ws, logout);
    expect(chatServer.connectedClients.has(testconnection));
    assertFailed(await testconnection.onClientLogoutRequest(ws, logout));
  });
});

describe('Client close', () => {
  it('Server handels client that closes', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    testconnection.server.connectedClients.add(testconnection);
    expect(testconnection.server.connectedClients).contains(testconnection);

    testconnection.onClientClose(999, Buffer.from('foo'));
    expect(testconnection.server.connectedClients).not.contains(testconnection);
  });
});

describe('Sending a file', () => {
  it('Server handels sendfile request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(1),
      new Uint8Array(1),
      new Uint8Array(1),
      10000,
    );
    assert(user_id);

    testconnection.currentUserID = user_id;

    const channel_id = (await chatServer.db.addChannel('a channel', ChannelType.requestOnly)) as Snowflake;
    await chatServer.db.addUserToChannel(user_id, channel_id);

    const sendfile: SentFileRequest = {
      channel_id,
      filename: 'test.txt',
      bits: new Uint8Array([1]),
      bitLength: 1,
      frequencyTable: [['a', 1]],
    };
    expect(await chatServer.db.getFileMessagesCount()).toBe(0);
    assertSuccess(await testconnection.onClientSentFileRequest(ws, sendfile));
    expect(await chatServer.db.getFileMessagesCount()).toBe(1);
  });
  it('Server handels incorrect sendfile request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    testconnection.currentUserID = generateSnowflake();

    const sendfile: SentFileRequest = {
      channel_id: generateSnowflake(),
      filename: 'test.txt',
      bits: new Uint8Array([1]),
      bitLength: 1,
      frequencyTable: [['a', 1]],
    };
    expect(await chatServer.db.getFileMessagesCount()).toBe(0);
    assertFailed(await testconnection.onClientSentFileRequest(ws, sendfile));
    expect(await chatServer.db.getFileMessagesCount()).toBe(0);
  });
});

describe('Asking a file', () => {
  it('Server handels askfile request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(1),
      new Uint8Array(1),
      new Uint8Array(1),
      10000,
    );
    assert(user_id);

    testconnection.currentUserID = user_id;

    const channel_id = (await chatServer.db.addChannel('a channel', ChannelType.requestOnly)) as Snowflake;
    await chatServer.db.addUserToChannel(user_id, channel_id);

    const message_id = await chatServer.db.sendFileMessage(user_id, channel_id, new Uint8Array(), 0, [], '');
    assert(message_id);

    const askfile: AskFileRequest = { message_id };
    assertSuccess(await testconnection.onClientAskFileRequest(ws, askfile));
  });
  it('Server handels incorrect askfile request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(1),
      new Uint8Array(1),
      new Uint8Array(1),
      10000,
    );
    assert(user_id);

    testconnection.currentUserID = user_id;

    const channel_id = (await chatServer.db.addChannel('a channel', ChannelType.requestOnly)) as Snowflake;
    await chatServer.db.addUserToChannel(user_id, channel_id);

    const askfile: AskFileRequest = { message_id: 4367n };
    expect(await testconnection.onClientAskFileRequest(ws, askfile)).toMatchObject({ status: 'failed' });
  });
});

describe('Client make moderator', () => {
  it('Server handels makeModeratorRequest', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const channel_id = await chatServer.db.addChannel('a channel', ChannelType.requestOnly);
    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(1),
      new Uint8Array(1),
      new Uint8Array(1),
      10000,
    );
    assert(channel_id);
    assert(user_id);

    await chatServer.db.addUserToChannel(user_id, channel_id);
    await chatServer.db.addModeratorToChannel(user_id, channel_id);

    testconnection.currentUserID = user_id;

    const new_moderator_id = await chatServer.db.addUser(
      'mod',
      'mod@email.com',
      new Uint8Array(1),
      new Uint8Array(1),
      new Uint8Array(1),
      10000,
    );
    assert(new_moderator_id);

    await chatServer.db.addUserToChannel(new_moderator_id, channel_id);

    const req: MakeModeratorRequest = {
      channel_id,
      new_moderator_id,
    };

    assertSuccess(await testconnection.onClientMakeModeratorRequest(ws, req));

    assert(await chatServer.db.isModerator(new_moderator_id, channel_id));
  });
  it('ban request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const channel_id = await chatServer.db.addChannel('a channel', ChannelType.requestOnly);
    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(1),
      new Uint8Array(1),
      new Uint8Array(1),
      10000,
    );
    assert(channel_id);
    assert(user_id);

    await chatServer.db.addUserToChannel(user_id, channel_id);
    await chatServer.db.addModeratorToChannel(user_id, channel_id);

    testconnection.currentUserID = user_id;

    const user_to_ban = await chatServer.db.addUser(
      'mod',
      'mod@email.com',
      new Uint8Array(1),
      new Uint8Array(1),
      new Uint8Array(1),
      10000,
    );
    assert(user_to_ban);

    assert(await chatServer.db.addUserToChannel(user_to_ban, channel_id));

    const req: BanUserRequest = {
      channel_id,
      user_to_ban,
    };

    assertSuccess(await testconnection.onClientBanUserRequest(ws, req));
    assert((await chatServer.db.getChannelBannedUsers(channel_id))?.has(user_to_ban));
  });
  it('unban request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const channel_id = await chatServer.db.addChannel('a channel', ChannelType.requestOnly);
    const user_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(1),
      new Uint8Array(1),
      new Uint8Array(1),
      10000,
    );
    assert(user_id);
    assert(channel_id);

    await chatServer.db.addUserToChannel(user_id, channel_id);
    await chatServer.db.addModeratorToChannel(user_id, channel_id);

    testconnection.currentUserID = user_id;

    const user_to_unban = await chatServer.db.addUser(
      'mod',
      'mod@email.com',
      new Uint8Array(1),
      new Uint8Array(1),
      new Uint8Array(1),
      10000,
    );
    assert(user_to_unban);

    await chatServer.db.addBannedUserToChannel(user_to_unban, channel_id);

    const req: UnbanUserRequest = {
      channel_id,
      user_to_unban,
    };

    assertSuccess(await testconnection.onClientUnBanUserRequest(ws, req));
    assert(!(await chatServer.db.getChannelBannedUsers(channel_id))?.has(user_to_unban));
  });

  it('remove messages request', async () => {
    const [ws, chatServer] = await setupTestServer();
    const testconnection = new ClientConnection(chatServer, ws);

    const channel_id = await chatServer.db.addChannel('a channel', ChannelType.requestOnly);
    const moderator_id = await chatServer.db.addUser(
      'fakeuser',
      'fakeuser@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(moderator_id);
    assert(channel_id);

    await chatServer.db.addUserToChannel(moderator_id, channel_id);
    await chatServer.db.addModeratorToChannel(moderator_id, channel_id);

    testconnection.currentUserID = moderator_id;

    const user_id = await chatServer.db.addUser(
      'mod',
      'mod@email.com',
      new Uint8Array(),
      new Uint8Array(),
      new Uint8Array(1),
      10000,
    );
    assert(user_id);

    await chatServer.db.sendTextMessage(moderator_id, channel_id, 'This will be deleted');

    await chatServer.db.addUserToChannel(moderator_id, channel_id);

    const req: RemoveMessagesRequest = {
      channel_id,
      user_id,
    };

    assertSuccess(await testconnection.onClientRemoveMessagesRequest(ws, req));
    assert((await chatServer.db.getChannelMessages(channel_id))?.every((msg) => msg !== user_id));
  });
});
