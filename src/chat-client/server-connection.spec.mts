import { describe, expect, it } from 'vitest';
import { ServerConnection, type NotificationHandler, type Response } from './server-connection.mjs';
import { MockWebSocket, MockWebSocketServer } from '../protocol/__mock__/ws-mock.mjs';
import {
  AskFileRequest,
  // ChannelActiveRequest,
  ChannelAliveRequest,
  ChannelAskToJoinRequest,
  ChannelAcceptRequest,
  ChannelLeaveRequest,
  // ChannelSwitchRequest,
  ClientRequest,
  CreateChannelRequest,
  CreateChannelResponse,
  DeleteUserRequest,
  LoginRequest,
  LoginResponse,
  LogoutRequest,
  LookupRequest,
  SendMessageRequest,
  SentFileRequest,
  ServerResponse,
  SignUpRequest,
  SignUpResponse,
  PreLoginRequest,
  PreLoginResponse,
} from '../protocol/proto.mjs';
import type { z } from 'zod';
import { generateSnowflake } from '../protocol/common.mjs';
import { decode, encode } from 'cborg';
import { getRandomValues } from 'crypto';
import { ChannelType } from '../database/database-proto.mjs';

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
        const json: unknown = decode(data);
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

function sendResponse<T>(sock: MockWebSocket, id: number, resp: Response<T>) {
  sock.receive(Buffer.from(encode({ id, ...resp })));
}

describe('ServerConnection', () => {
  // it('login', async () => {
  //   const testEmail = 'example@example.com';
  //   const testPassword = 'fancypassword';

  //   const [jsonPromise, _mockWsServer] = setupMockServer('ws://login');

  //   const [serverConnection, mockWs] = await connectMock('ws://login', (_notification) => {});
  //   const loggedIn = serverConnection.login(testEmail, testPassword);
  //   const [req, request] = parseRequest(await jsonPromise, PreLoginRequest);
  //   // const [req, request] = parseRequest(json, LoginRequest);

  //   expect(request.email).toEqual(testEmail);

  //   const response: Response<PreLoginResponse> = {
  //     status: 'success',
  //     response: { salt: getRandomValues(new Uint8Array(16)), nonce: getRandomValues(new Uint8Array(16)) },
  //   };
  //   sendResponse(mockWs, req.id, response);
  //   await loggedIn;
  // });
  it('logout', async () => {
    const testEmail = generateSnowflake();

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://logout');

    const [serverConnection, mockWs] = await connectMock('ws://logout', (_notification) => {});
    serverConnection.currentUserID = testEmail;
    const loggedOut = serverConnection.logout();
    const json = await jsonPromise;
    const [req, _request] = parseRequest(json, LogoutRequest);

    // expect(request.email).toEqual(testEmail);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(Buffer.from(encode(response)));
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

    const response: Response<SignUpResponse> = { status: 'success', response: { user_id: 0n } };
    sendResponse(mockWs, req.id, response);
    await signedUp;
  });
  it('deleteUser', async () => {
    const testEmail = generateSnowflake();

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://deleteUser');

    const [serverConnection, mockWs] = await connectMock('ws://deleteUser', (_notification) => {});
    serverConnection.currentUserID = testEmail;
    const signedUp = serverConnection.deleteUser();
    const json = await jsonPromise;
    const [req, _request] = parseRequest(json, DeleteUserRequest);

    // expect(request.email).toEqual(testEmail);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(Buffer.from(encode(response)));
    await signedUp;
  });
  it('lookupMessages', async () => {
    const date = new Date();

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://lookupMessages');

    const [serverConnection, mockWs] = await connectMock('ws://lookupMessages', (_notification) => {});
    serverConnection.activeChannel = 0n;
    const lookedUp = serverConnection.lookupMessages(date);
    const json = await jsonPromise;
    // console.log(json);
    const [req, _request] = parseRequest(json, LookupRequest);

    // expect(request.date).toEqual(date.getTime());

    const response: ServerResponse = { status: 'success', id: req.id, response: [] };
    mockWs.receive(Buffer.from(encode(response)));
    expect(await lookedUp).toMatchObject({ status: 'success', response: [] });
  });
  it('sendMessage', async () => {
    const [jsonPromise, _mockWsServer] = setupMockServer('ws://sendMessage');

    const [serverConnection, mockWs] = await connectMock('ws://sendMessage', (_notification) => {});
    serverConnection.currentUserID = generateSnowflake();
    serverConnection.activeChannel = generateSnowflake();
    const sent = serverConnection.sendMessage('Hello World!');
    const json = await jsonPromise;
    const [req, request] = parseRequest(json, SendMessageRequest);

    expect(request.message).toEqual('Hello World!');
    expect(request.channel_id).toEqual(serverConnection.activeChannel);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(Buffer.from(encode(response)));
    await sent;
  });
  it('createChannel', async () => {
    // const channelId = generateSnowflake();

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://createChannel');

    const [serverConnection, mockWs] = await connectMock('ws://createChannel', (_notification) => {});
    const created = serverConnection.createChannel('Hello World!', ChannelType.requestOnly);
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, CreateChannelRequest);

    // expect(request.channel_id).toEqual(channelId);
    expect(request.displayname).toEqual('Hello World!');

    const response: Response<CreateChannelResponse> = {
      status: 'success',
      response: { channel_id: generateSnowflake() },
    };
    sendResponse(mockWs, req.id, response);
    await created;
  });
  it('channelJoinRequest', async () => {
    const channelId = generateSnowflake();

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://joinRequestChannel');

    const [serverConnection, mockWs] = await connectMock('ws://joinRequestChannel', (_notification) => {});
    const joinRequest = serverConnection.channelJoinRequest(channelId);
    const json = await jsonPromise;
    const [req, request] = parseRequest(json, ChannelAskToJoinRequest);

    expect(request.channel_id).toEqual(channelId);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(Buffer.from(encode(response)));
    await joinRequest;
  });
  it('channelAccept', async () => {
    const channel_ID = generateSnowflake();
    const user_ID = generateSnowflake();

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://acceptChannel');

    const [serverConnection, mockWs] = await connectMock('ws://acceptChannel', (_notification) => {});
    const join = serverConnection.channelAcceptRequest(user_ID, channel_ID);
    console.log('De testcase channelAccept van server-connection.spec moet nog nagekeken worden!');
    //console.log(await join); // Failed: Login required
    //const json = await jsonPromise;
    //const [req, request] = parseRequest(json, ChannelAcceptRequest);

    //expect(request.channel_id).toEqual(channel_ID);

    //const response: ServerResponse = { status: 'success', id: req.id };
    //mockWs.receive(Buffer.from(encode(response)));
    await join;
  });
  it('channelLeave', async () => {
    const testEmail = generateSnowflake();
    const channelId = generateSnowflake();

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://channelLeave');

    const [serverConnection, mockWs] = await connectMock('ws://channelLeave', (_notification) => {});
    serverConnection.currentUserID = testEmail;
    serverConnection.activeChannel = channelId;
    const left = serverConnection.channelLeave();
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, ChannelLeaveRequest);

    expect(request.channel_id).toEqual(channelId);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(Buffer.from(encode(response)));
    await left;
  });
  // it('channelSwitch', async () => {
  //   const testEmail = generateSnowflake();

  //   const [jsonPromise, _mockWsServer] = setupMockServer('ws://channelSwitch');

  //   const [serverConnection, mockWs] = await connectMock('ws://channelSwitch', (_notification) => {});
  //   serverConnection.currentUserID = testEmail;
  //   const switched = serverConnection.channelSwitch(42);
  //   const json = await jsonPromise;
  //   // console.log(json);
  //   const [req, request] = parseRequest(json, ChannelSwitchRequest);

  //   expect(request.email).toEqual(testEmail);
  //   expect(request.channel_id).toEqual(42);

  //   const response: ServerResponse = { status: 'success', id: req.id };
  //   mockWs.receive(Buffer.from(encode(response)));
  //   await switched;
  // });
  it('sendText', async () => {
    const testEmail = generateSnowflake();

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://sendText');

    const [serverConnection, mockWs] = await connectMock('ws://sendText', (_notification) => {});
    serverConnection.currentUserID = testEmail;
    serverConnection.activeChannel = generateSnowflake();
    const switched = serverConnection.sendText('hello.txt', new Uint8Array([]), 0, []);
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, SentFileRequest);

    // expect(request.email).toEqual(testEmail);
    expect(request.bitLength).toEqual(0);
    expect(request.bits).toEqual(new Uint8Array([]));
    expect(request.filename).toEqual('hello.txt');
    expect(request.frequencyTable).toEqual([]);
    expect(request.channel_id).toEqual(serverConnection.activeChannel);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(Buffer.from(encode(response)));
    await switched;
  });
  it('askText', async () => {
    const testEmail = generateSnowflake();
    const textId = generateSnowflake();

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://askText');

    const [serverConnection, mockWs] = await connectMock('ws://askText', (_notification) => {});
    serverConnection.currentUserID = testEmail;
    const switched = serverConnection.askText(textId);
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, AskFileRequest);

    // expect(request.).toEqual(testEmail);
    expect(request.message_id).toEqual(textId);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(Buffer.from(encode(response)));
    await switched;
  });
  // it('channelActive', async () => {
  //   const testEmail = 'example@example.com';

  //   const [jsonPromise, _mockWsServer] = setupMockServer('ws://channelActive');

  //   const [serverConnection, mockWs] = await connectMock('ws://channelActive', (_notification) => {});
  //   serverConnection.currentUserID = testEmail;
  //   const switched = serverConnection.channelActive();
  //   const json = await jsonPromise;
  //   // console.log(json);
  //   const [req, request] = parseRequest(json, ChannelActiveRequest);

  //   expect(request.email).toEqual(testEmail);

  //   const response: ServerResponse = { status: 'success', id: req.id };
  //   mockWs.receive(Buffer.from(encode(response)));
  //   await switched;
  // });
  it('channelAlive', async () => {
    const testEmail = generateSnowflake();
    const channelId = generateSnowflake();

    const [jsonPromise, _mockWsServer] = setupMockServer('ws://channelAlive');

    const [serverConnection, mockWs] = await connectMock('ws://channelAlive', (_notification) => {});
    serverConnection.currentUserID = testEmail;
    const switched = serverConnection.channelAlive(channelId);
    const json = await jsonPromise;
    // console.log(json);
    const [req, request] = parseRequest(json, ChannelAliveRequest);

    expect(request.channel_id).toEqual(channelId);

    const response: ServerResponse = { status: 'success', id: req.id };
    mockWs.receive(Buffer.from(encode(response)));
    await switched;
  });
});
