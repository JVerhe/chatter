import { describe, expect, it } from 'vitest';
import { ServerConnection, type NotificationHandler } from './server-connection.mjs';
import { MockWebSocket, MockWebSocketServer } from '../protocol/__mock__/ws-mock.mjs';
import {
  AskFileRequest,
  ChannelActiveRequest,
  ChannelAliveRequest,
  ChannelAskToJoinRequest,
  ChannelJoinRequest,
  ChannelLeaveRequest,
  ChannelSwitchRequest,
  ClientRequest,
  CreateChannelRequest,
  DeleteUserRequest,
  LoginRequest,
  LogoutRequest,
  LookupRequest,
  SendMessageRequest,
  SentFileRequest,
  ServerResponse,
  SignUpRequest,
} from '../protocol/proto.mjs';
import type { z } from 'zod';

function connectMock(url: string, notification: NotificationHandler): Promise<[ServerConnection, MockWebSocket]> {
  return new Promise((resolve, _reject) => {
    const sock = new MockWebSocket(url);
    sock.on('open', () => {
      resolve([new ServerConnection(sock, notification), sock]);
    });
  });
}

function receiveJson(serverSock: MockWebSocketServer) {
  return new Promise((resolve, _reject) => {
    serverSock.on('connection', (ws) => {
      ws.on('message', (data) => {
        if (!(data instanceof Buffer)) throw 'Expected nodejs buffer';
        const json: unknown = JSON.parse(data.toString('utf-8'));
        resolve(json);
      });
    });
  });
}

function setupMockServer(url: string): [Promise<unknown>, MockWebSocketServer] {
  const server = new MockWebSocketServer(url);
  return [receiveJson(server), server];
}

function parseRequest<T>(req_obj: unknown, req_schema: z.ZodType<T>): [ClientRequest, T] {
  const req = ClientRequest.parse(req_obj);
  return [req, req_schema.parse(req.request)];
}

describe('ServerConnection', () => {
  it('login', async () => {
    const testEmail = 'example@example.com';
    const testPassword = 'fancypassword';

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://login');

    const [serverConnection, mockWs] = await connectMock('ws://login', (_notification) => {});
    const loggedIn = serverConnection.login(testEmail, testPassword);
    const [req, request] = parseRequest(await jsonPromise, LoginRequest);
    // const [req, request] = parseRequest(json, LoginRequest);

    expect(request.email).toEqual(testEmail);
    expect(request.hashedPassword).toEqual(testPassword);

    const response: ServerResponse = { status: 'success', id: req.id, response: {} };
    mockWs.receive(JSON.stringify(response));
    await loggedIn;
  });
  it('logout', async () => {
    const testEmail = 'example@example.com';

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://logout');

    const [serverConnection, mockWs] = await connectMock('ws://logout', (_notification) => {});
    serverConnection.currentEmail = testEmail;
    const loggedOut = serverConnection.logout();
    const json = await jsonPromise;
    const [req, request] = parseRequest(json, LogoutRequest);

    // expect(request.email).toEqual(testEmail);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await loggedOut;
  });
  it('signUp', async () => {
    const testEmail = 'example@example.com';
    const testNick = 'Example';
    const testPassword = 'fancypassword';

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://signup');

    const [serverConnection, mockWs] = await connectMock('ws://signup', (_notification) => {});
    const signedUp = serverConnection.signUp(testEmail, testNick, testPassword);
    const json = await jsonPromise;
    const [req, request] = parseRequest(json, SignUpRequest);

    expect(request.email).toEqual(testEmail);
    expect(request.nickname).toEqual(testNick);
    expect(request.password).toEqual(testPassword);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await signedUp;
  });
  it('deleteUser', async () => {
    const testEmail = 'example@example.com';

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://deleteUser');

    const [serverConnection, mockWs] = await connectMock('ws://deleteUser', (_notification) => {});
    serverConnection.currentEmail = testEmail;
    const signedUp = serverConnection.deleteUser();
    const json = await jsonPromise;
    const [req, request] = parseRequest(json, DeleteUserRequest);

    // expect(request.email).toEqual(testEmail);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await signedUp;
  });
  it('lookupMessages', async () => {
    const date = new Date();

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://lookupMessages');

    const [serverConnection, mockWs] = await connectMock('ws://lookupMessages', (_notification) => {});
    const lookedUp = serverConnection.lookupMessages(date);
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, LookupRequest);

    expect(request.date).toEqual(date.getTime());

    const response: ServerResponse = { status: 'success', id: req.id, response: [] };
    mockWs.receive(JSON.stringify(response));
    expect(await lookedUp).toMatchObject({ status: 'success', response: [] });
  });
  it('sendMessage', async () => {
    const [jsonPromise, _mockWsServer] = setupMockServer('ws://sendMessage');

    const [serverConnection, mockWs] = await connectMock('ws://sendMessage', (_notification) => {});
    serverConnection.currentEmail = 'hello@world';
    const sent = serverConnection.sendMessage('Hello World!');
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, SendMessageRequest);

    expect(request.message).toEqual('Hello World!');

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await sent;
  });
  it('createChannel', async () => {
    const channelId = 42;

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://createChannel');

    const [serverConnection, mockWs] = await connectMock('ws://createChannel', (_notification) => {});
    const created = serverConnection.createChannel(channelId, 'Hello World!');
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, CreateChannelRequest);

    expect(request.channel_id).toEqual(channelId);
    expect(request.displayname).toEqual('Hello World!');

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await created;
  });
  it('channelJoinRequest', async () => {
    const channelId = 42;

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://joinRequestChannel');

    const [serverConnection, mockWs] = await connectMock('ws://joinRequestChannel', (_notification) => {});
    const joinRequest = serverConnection.channelJoinRequest(channelId);
    const json = await jsonPromise;
    const [req, request] = parseRequest(json, ChannelAskToJoinRequest);

    expect(request.channel_id).toEqual(channelId);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await joinRequest;
  });
  it('channelJoin', async () => {
    const channelId = 42;
    const email = 'userA@';

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://joinChannel');

    const [serverConnection, mockWs] = await connectMock('ws://joinChannel', (_notification) => {});
    const join = serverConnection.channelJoin(channelId, email);
    const json = await jsonPromise;
    const [req, request] = parseRequest(json, ChannelJoinRequest);

    expect(request.joiningEmail).toEqual(email);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await join;
  });
  it('channelLeave', async () => {
    const testEmail = 'example@example.com';

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://channelLeave');

    const [serverConnection, mockWs] = await connectMock('ws://channelLeave', (_notification) => {});
    serverConnection.currentEmail = testEmail;
    const left = serverConnection.channelLeave();
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, ChannelLeaveRequest);

    expect(request.email).toEqual(testEmail);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await left;
  });
  it('channelSwitch', async () => {
    const testEmail = 'example@example.com';

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://channelSwitch');

    const [serverConnection, mockWs] = await connectMock('ws://channelSwitch', (_notification) => {});
    serverConnection.currentEmail = testEmail;
    const switched = serverConnection.channelSwitch(42);
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, ChannelSwitchRequest);

    expect(request.email).toEqual(testEmail);
    expect(request.channel_id).toEqual(42);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await switched;
  });
  it('sendText', async () => {
    const testEmail = 'example@example.com';

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://sendText');

    const [serverConnection, mockWs] = await connectMock('ws://sendText', (_notification) => {});
    serverConnection.currentEmail = testEmail;
    const switched = serverConnection.sendText('hello.txt', [], 0, []);
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, SentFileRequest);

    expect(request.email).toEqual(testEmail);
    expect(request.bitLength).toEqual(0);
    expect(request.bitsToNumbers).toEqual([]);
    expect(request.filename).toEqual('hello.txt');
    expect(request.frequencyTable).toEqual([]);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await switched;
  });
  it('askText', async () => {
    const testEmail = 'example@example.com';

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://askText');

    const [serverConnection, mockWs] = await connectMock('ws://askText', (_notification) => {});
    serverConnection.currentEmail = testEmail;
    const switched = serverConnection.askText(0);
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, AskFileRequest);

    expect(request.email).toEqual(testEmail);
    expect(request.message_id).toEqual(0);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await switched;
  });
  it('channelActive', async () => {
    const testEmail = 'example@example.com';

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://channelActive');

    const [serverConnection, mockWs] = await connectMock('ws://channelActive', (_notification) => {});
    serverConnection.currentEmail = testEmail;
    const switched = serverConnection.channelActive();
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, ChannelActiveRequest);

    expect(request.email).toEqual(testEmail);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await switched;
  });
  it('channelAlive', async () => {
    const testEmail = 'example@example.com';

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://channelAlive');

    const [serverConnection, mockWs] = await connectMock('ws://channelAlive', (_notification) => {});
    serverConnection.currentEmail = testEmail;
    serverConnection.currentEmail = testEmail;
    const switched = serverConnection.channelAlive(0);
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, ChannelAliveRequest);

    expect(request.channel_id).toEqual(0);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(JSON.stringify(response));
    await switched;
  });
});
