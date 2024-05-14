// @author: Schraepen Tom, Borry Thomas
// @date: 19/11/2023

import { Snowflake, generateSnowflake, uint8array } from '../protocol/common.mjs';
import { ChannelType } from '../database/database-proto.mjs';
import { ServerState } from './serverState.mjs';
import { it, expect, describe, assert } from 'vitest';
import { mkdtemp } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { getRandomValues } from 'node:crypto';

const filepath = await mkdtemp(join(tmpdir(), 'chatter-test-'));
const testemail = false;

describe('The Database', () => {
  it('loads and parses the JSON-files correctly', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    await DB.createTestDatabase();

    expect(await DB.getUsersCount()).toEqual(2);
    expect(await DB.getChannelsCount()).toEqual(2);
    expect(await DB.getMessagesCount()).toEqual(3);
    expect(await DB.getFileMessagesCount()).toEqual(0);
  });

  it('gets Users-attributes correctly', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;

    expect(await DB.userExists(userA)).toEqual(true);
    expect(await DB.userExists(userNonExistant)).toEqual(false);

    expect(await DB.getUsername(userA)).toEqual('userA');
    expect(await DB.getUsername(1n)).toBeUndefined();

    // Verify Public Key And Salt Are Empty Uint8Arrays
    expect(await DB.getPublicKey(userB)).toEqual(new Uint8Array(1));
    expect(await DB.getSalt(userB)).toEqual(new Uint8Array(1));
    //expect(await DB.getHashedPass('userNonExistant')).toBeUndefined();

    expect(await DB.getPermissions(userA)).toEqual(new Set([channel1, channel2]));
    expect(await DB.getPermissions(userB)).toEqual(new Set([channel1]));
    expect(await DB.getPermissions(1n)).toBeUndefined();

    expect(await DB.hasPermission(userA, channel2)).toEqual(true);
    expect(await DB.hasPermission(userB, channel2)).toEqual(false);
    expect(await DB.hasPermission(userA, channelNonExistant)).toEqual(false);
    expect(await DB.hasPermission(1n, channel1)).toEqual(false);

    expect(await DB.getLastSeenDate(userA)).not.toBeUndefined();
    expect(await DB.getLastSeenDate(1n)).toBeUndefined();

    expect(await DB.getTerminationDate(userA)).not.toBeUndefined();
    expect(await DB.getTerminationDate(1n)).toBeUndefined();
  });

  it('adds and mutates Users correctly', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;
    const publicKey = getRandomValues(new Uint8Array(16));
    const salt = getRandomValues(new Uint8Array(16));

    const userC = await DB.addUser('userC', 'userC', publicKey, salt, new Uint8Array(0), 0);
    assert(userC);
    //expect(await DB.addUser('DezelfdeUserC', 'userC', 'hashedPassC', 2)).toThrow(new Error());
    //expect(await DB.addUser('NieuweUserMetNegatieveExpiration', 'userD', 'hashedPassD', -2)).toEqual(false);

    expect(await DB.getUsersCount()).toEqual(3);

    expect(await DB.getUsername(userC)).toEqual('userC');
    expect(await DB.getPublicKey(userC)).toEqual(publicKey);
    expect(await DB.getSalt(userC)).toEqual(salt);
    expect(await DB.getChannelsOf(userC)).toEqual(new Set());

    const LST: Date = new Date(5000000);
    expect(await DB.updateLastSeenDate(userA, LST)).toEqual(true);
    expect(await DB.getLastSeenDate(userA)).toEqual(LST);
    expect(await DB.updateLastSeenDate(1n, LST)).toEqual(false);

    expect(await DB.setTerminationDate(userA, 5)).toEqual(true);
    expect(await DB.setTerminationDate(1n, 5)).toEqual(false);
    expect(await DB.setTerminationDate(userB, -5)).toEqual(false);
  });

  it('removes Users correctly while preserving consistency', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase();

    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;

    expect(await DB.removeUser(userNonExistant)).toEqual(false);
    expect(await DB.userExists(userA)).toEqual(true);
    expect(await DB.removeUser(userA)).toEqual(true);

    expect(await DB.getUsersCount()).toEqual(1);
    expect(await DB.getMessagesCount()).toEqual(2);
    expect(await DB.getChannelsCount()).toEqual(1);

    expect(await DB.userExists(userA)).toEqual(false);

    expect(await DB.channelExists(channel2)).toEqual(false);
    expect(await DB.getSender(message0)).toEqual(0n);
    expect(await DB.getSender(message1)).toEqual(userB);
    expect(await DB.getChannelParticipants(channel1)).toEqual(new Set([userB]));
    expect(await DB.getChannelMessages(channel1)).toHaveLength(2);

    const userC = await DB.addUser('userC', 'userC', new Uint8Array(0), new Uint8Array(0), new Uint8Array(0), 2500);
    assert(userC);
    await DB.addUserToJoinRequests(userC, channel1);
    expect(await DB.getChannelJoinRequests(channel1)).toEqual(new Set([userC]));
    expect(await DB.removeUser(userC)).toEqual(true);
    expect(await DB.getChannelJoinRequests(channel1)).toEqual(new Set());
  });

  it('purges Users correctly while preserving consistency', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;

    expect(await DB.removeUser(userNonExistant, true)).toEqual(false);
    expect(await DB.removeUser(userA, true)).toEqual(true);

    expect(await DB.getUsersCount()).toEqual(1);
    expect(await DB.getMessagesCount()).toEqual(1);
    expect(await DB.getChannelsCount()).toEqual(1);

    expect(await DB.userExists(userA)).toEqual(false);
    expect(await DB.channelExists(channel2)).toEqual(false);
    expect(await DB.messageExists(message0)).toEqual(false);
    expect(await DB.getChannelParticipants(channel1)).toEqual(new Set([userB]));
    expect(await DB.getChannelMessages(channel1)).toHaveLength(1);
  });

  it('gets Channel-attributes correctly', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;
    expect(await DB.channelExists(channel1)).toEqual(true);
    expect(await DB.channelExists(channelNonExistant)).toEqual(false);

    expect(await DB.getChannelDisplay(channel1)).toEqual('main');

    expect(await DB.getChannelParticipants(channel1)).toEqual(new Set([userA, userB]));
    expect(await DB.getChannelParticipants(channel2)).toEqual(new Set([userA]));

    expect(await DB.getChannelMessages(channel1)).toHaveLength(2);
    expect((await DB.getChannelMessages(channel1))![0]).toEqual(message1);
    expect((await DB.getChannelMessages(channel1))![1]).toEqual(message0);
    expect(await DB.getChannelMessages(channel2)).toHaveLength(1);
    expect((await DB.getChannelMessages(channel2))![0]).toEqual(message2);

    expect(await DB.getChannelMessages(channel1, 1)).toHaveLength(1);
    expect((await DB.getChannelMessages(channel1, 1))![0]).toEqual(message1);
    expect(await DB.getChannelMessages(channel1, 20)).toHaveLength(2);
    expect((await DB.getChannelMessages(channel1, 20))![1]).toEqual(message0);
  });

  it('adds and mutates Channels correctly', async () => {
    const DB = new ServerState(filepath);
    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;

    const channel3 = (await DB.addChannel('server', ChannelType.public)) as Snowflake;
    expect(await DB.channelExists(channel3)).toEqual(true);
    expect(await DB.getChannelDisplay(channel3)).toEqual('server');
    expect(await DB.getChannelParticipants(channel3)).toEqual(new Set());
    expect(await DB.getChannelMessages(channel3)).toHaveLength(0);

    expect(await DB.addUserToJoinRequests(userNonExistant, channel1)).toEqual(false);
    expect(await DB.addUserToJoinRequests(userB, channelNonExistant)).toEqual(false);
    expect(await DB.addUserToJoinRequests(userB, channel1)).toEqual(false);

    expect(await DB.getChannelJoinRequests(channel2)).toEqual(new Set());
    expect(await DB.addUserToJoinRequests(userB, channel2)).toEqual(true);
    expect(await DB.getChannelJoinRequests(channel2)).toEqual(new Set([userB]));

    expect(await DB.addUserToChannel(userNonExistant, channel2)).toEqual(false);
    expect(await DB.addUserToChannel(userB, channelNonExistant)).toEqual(false);

    expect(await DB.hasPermission(userB, channel2)).toEqual(false);
    expect(await DB.getChannelParticipants(channel2)).toEqual(new Set([userA]));
    expect(await DB.addUserToChannel(userB, channel2)).toEqual(true);
    expect(await DB.hasPermission(userB, channel2)).toEqual(true);
    expect(await DB.getChannelParticipants(channel2)).toEqual(new Set([userA, userB]));
    expect(await DB.getChannelJoinRequests(channel2)).toEqual(new Set());

    expect(await DB.removeUserFromChannel(userNonExistant, channel1)).toEqual(false);
    expect(await DB.removeUserFromChannel(userA, channelNonExistant)).toEqual(false);
    expect(await DB.hasPermission(userA, channel1)).toEqual(true);
    expect(await DB.getChannelParticipants(channel1)).toEqual(new Set([userA, userB]));
    expect(await DB.removeUserFromChannel(userA, channel1)).toEqual(true);
    expect(await DB.hasPermission(userA, channel1)).toEqual(false);
    expect(await DB.getChannelParticipants(channel1)).toEqual(new Set([userB]));

    expect(await DB.changeChannelDisplay(channelNonExistant, 'nonExistant')).toEqual(false);
    expect(await DB.getChannelDisplay(channel2)).toEqual('database');
    expect(await DB.changeChannelDisplay(channel2, 'database v2')).toEqual(true);
    expect(await DB.getChannelDisplay(channel2)).toEqual('database v2');

    expect(await DB.channelExists(channel1)).toEqual(true);
    expect(await DB.removeUserFromChannel(userB, channel1)).toEqual(true);
    expect(await DB.channelExists(channel1)).toEqual(false);
  });

  it('removes Channels correctly while preserving consistency', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;

    const userC = await DB.addUser('userC', 'userC', new Uint8Array(1), new Uint8Array(1), new Uint8Array(1), 2500);
    assert(userC);

    await DB.addUserToJoinRequests(userC, channel2);
    expect(await DB.getChannelJoinRequests(channel2)).toEqual(new Set([userC]));

    expect(await DB.removeChannel(channelNonExistant)).toEqual(false);
    expect(await DB.removeChannel(channel2)).toEqual(true);

    expect(await DB.getJoinRequestsOfUser(userC)).toEqual(new Set());
    expect(await DB.channelExists(channel2)).toEqual(false);
    expect(await DB.getChannelDisplay(channel2)).toBeUndefined();
    expect(await DB.getMessagesCount()).toBe(2);
    expect(await DB.messageExists(channel2)).toEqual(false);
    expect(await DB.getChannelsOf(userA)).toEqual(new Set([channel1]));
  });

  it('gets Message-attributes correctly', async () => {
    const DB = new ServerState(filepath);

    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;
    const messageNonExistant = generateSnowflake();

    expect(await DB.messageExists(messageNonExistant)).toEqual(false);
    expect(await DB.messageExists(message0)).toEqual(true);
    expect(await DB.getSender(message0)).toEqual(userA);
  });

  it('adds Text- and FileMessages correctly', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;
    const messageNonExistant = generateSnowflake();

    const message3 = (await DB.sendTextMessage(userA, channel1, 'Ik ben er weer!')) as Snowflake;
    const message4 = (await DB.sendTextMessage(userB, channel1, 'Welkom terug :D')) as Snowflake;

    expect(await DB.messageExists(message3)).toEqual(true);
    expect(await DB.messageExists(message4)).toEqual(true);

    const file_name = 'funny_text.txt';
    const length = 7;
    const int8_array = new Uint8Array([1, 2, 2, 1, 3, 1, 2]);
    const freq_table = new Array<[string, number]>(['a', 1], ['b', 2], ['c', 3]);

    const file5 = (await DB.sendFileMessage(
      userB,
      channel1,
      int8_array,
      length,
      freq_table,
      file_name,
      'assets/test/savedump/5.json',
    )) as Snowflake;
    expect(await DB.messageExists(file5)).toEqual(true);

    expect(await DB.getFileFromDatabase(1n)).toBeUndefined();
    const file: [Uint8Array, number, [string, number][], string] = (await DB.getFileFromDatabase(file5))!;

    expect(file[0]).toEqual(int8_array);
    expect(file[1]).toEqual(length);
    expect(file[2]).toEqual(freq_table);
    expect(file[3]).toEqual(file_name);
  });

  it('returns the correct Messages with MessageLookup', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;
    const messageNonExistant = generateSnowflake();

    const result1 = (await DB.messageLookup(channel1, 1, 'around', 1698849158000n))!;
    expect(result1).toHaveLength(1);
    expect(result1[0]!).toEqual(message0);
    const result2 = (await DB.messageLookup(channel2, 1, 'around', 1698849158000n))!;
    expect(result2).toHaveLength(1);
    expect(result2[0]!).toEqual(message2);
    expect(await DB.messageLookup(channel1, -1, 'around', 1698849158000n)).toHaveLength(0);
    expect(await DB.messageLookup(channelNonExistant, 1, 'around', 1698849158000n)).toHaveLength(0);
    const result3 = (await DB.messageLookup(channel1, 500, 'around', 1698849158000n))!;
    expect(result3).toHaveLength(2);
    expect(result3[0]!).toEqual(message0);
  });

  it('returns the correct Messages with MessageLookup - other database', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabaseLookup();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const queryValue = result[3]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channelNonExistant = generateSnowflake();
    const message1 = messageArray[0]!;
    const message2 = messageArray[1]!;
    const message3 = messageArray[2]!;
    const message4 = messageArray[3]!;
    const message5 = messageArray[4]!;
    const message6 = messageArray[5]!;
    const message7 = messageArray[6]!;
    const message8 = messageArray[7]!;
    const message9 = messageArray[8]!;
    const message10 = messageArray[9]!;
    const messageNonExistant = generateSnowflake();

    let result1 = (await DB.messageLookup(channel1, 1, 'before', message1))!;
    expect(result1).toHaveLength(0);

    result1 = (await DB.messageLookup(channel1, 1, 'before', message2))!;
    expect(result1).toHaveLength(1);
    expect(result1[0]!).toEqual(message1);

    result1 = (await DB.messageLookup(channel1, 3, 'before', message5))!;
    expect(result1).toHaveLength(3);
    expect(result1[0]!).toEqual(message2);
    expect(result1[1]!).toEqual(message3);
    expect(result1[2]!).toEqual(message4);

    let result2 = (await DB.messageLookup(channel1, 1, 'after', message10))!;
    expect(result2).toHaveLength(0);

    result2 = (await DB.messageLookup(channel1, 1, 'after', message9))!;
    expect(result2).toHaveLength(1);
    expect(result2[0]!).toEqual(message10);

    result2 = (await DB.messageLookup(channel1, 3, 'after', message5))!;
    expect(result2).toHaveLength(3);
    expect(result2[0]!).toEqual(message6);
    expect(result2[1]!).toEqual(message7);
    expect(result2[2]!).toEqual(message8);

    let result3 = (await DB.messageLookup(channel1, 1, 'around', message5))!;
    expect(result3).toHaveLength(1);
    expect(result3[0]!).toEqual(message5);

    result3 = (await DB.messageLookup(channel1, 2, 'around', message5))!;
    expect(result3).toHaveLength(2);
    expect(result3[0]!).toEqual(message4);
    expect(result3[1]!).toEqual(message5);

    result3 = (await DB.messageLookup(channel1, 4, 'around', message5))!;
    expect(result3).toHaveLength(4);
    expect(result3[0]!).toEqual(message3);
    expect(result3[1]!).toEqual(message4);
    expect(result3[2]!).toEqual(message5);
    expect(result3[3]!).toEqual(message6);

    result3 = (await DB.messageLookup(channel1, 3, 'around', message5))!;
    expect(result3).toHaveLength(3);
    expect(result3[0]!).toEqual(message4);
    expect(result3[1]!).toEqual(message5);
    expect(result3[2]!).toEqual(message6);

    // let result4 = (await DB.messageLookup(channel1, 3, 'before', queryValue))!;
    // expect(result4).toHaveLength(3);
    // expect(result4[0]!).toEqual(message3);
    // expect(result4[1]!).toEqual(message4);
    // expect(result4[2]!).toEqual(message5);

    // result4 = (await DB.messageLookup(channel1, 3, 'after', queryValue))!;
    // expect(result4).toHaveLength(3);
    // expect(result4[0]!).toEqual(message6);
    // expect(result4[1]!).toEqual(message7);
    // expect(result4[2]!).toEqual(message8);

    // const result4 = (await DB.messageLookup(channel1, 3, 'around', queryValue))!;
    // expect(result4).toHaveLength(3);
    // expect(result4[0]!).toEqual(message4);
    // expect(result4[1]!).toEqual(message5);
    // expect(result4[2]!).toEqual(message6);
  });

  it('returns the correct Messages with getChannelFileMessages and getChannelTextMessages', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase2();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;
    const message3 = messageArray[3]!;
    const message4 = messageArray[4]!;
    const message5 = messageArray[5]!;
    const messageNonExistant = generateSnowflake();

    const channelTextMessages = (await DB.getChannelTextMessages(channel1))!;
    expect(channelTextMessages).toHaveLength(3);
    expect(channelTextMessages[0]!).toEqual(message2);
    expect(channelTextMessages[1]!).toEqual(message1);
    expect(channelTextMessages[2]!).toEqual(message0);

    const channelFileMessages = (await DB.getChannelFileMessages(channel1))!;
    expect(channelFileMessages).toHaveLength(3);
    expect(channelFileMessages[0]![0]).toEqual(message5);
    expect(channelFileMessages[1]![0]).toEqual(message4);
    expect(channelFileMessages[2]![0]).toEqual(message3);
    expect(channelFileMessages[0]![1]).toEqual('funny_text6.txt');
    expect(channelFileMessages[1]![1]).toEqual('funny_text5.txt');
    expect(channelFileMessages[2]![1]).toEqual('funny_text4.txt');
  });

  it('removes the correct expired users', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;
    const messageNonExistant = generateSnowflake();

    const userC = await DB.addUser('userC', 'userC', new Uint8Array(1), new Uint8Array(1), new Uint8Array(1), 2);
    assert(userC);
    expect(await DB.userExists(userC)).toEqual(true);

    expect(await DB.isNotified(userC)).toEqual(false);

    expect(await DB.verifyUsers()).toEqual(new Set(['userB']));

    expect(await DB.userExists(userB)).toEqual(false);
    expect(await DB.userExists(userC)).toEqual(true);
    expect(await DB.isNotified(userC)).toEqual(true);
  });

  it('updates correctly with tick()', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;
    const messageNonExistant = generateSnowflake();
    const userC = await DB.addUser('userC', 'userC', new Uint8Array(1), new Uint8Array(1), new Uint8Array(1), 2);
    assert(userC);
    expect(await DB.userExists(userC)).toEqual(true);

    expect(await DB.tick());

    expect(await DB.userExists(userB)).toEqual(false);
    expect(await DB.userExists(userC)).toEqual(true);
  });

  //it('sends mails', async () => {
  //  const DB = new ServerState(filepath);

  //expect(await DB.sendTestMail()).toEqual(true);
  //});

  it('returns a username for deleted users', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    await DB.createTestDatabase();
    expect(await DB.getUsername(0n)).toEqual('deleted-user');
  });

  it('adds a moderator', async () => {
    const DB = new ServerState(filepath);
    //DB.setFolderPath('assets/test/testdatabase1.json');
    const result = await DB.createTestDatabase();
    const userArray = result[0]!;
    const channelArray = result[1]!;
    const messageArray = result[2]!;
    const userA = userArray[0]!;
    const userNonExistant = generateSnowflake();
    const userB = userArray[1]!;
    const channel1 = channelArray[0]!;
    const channel2 = channelArray[1]!;
    const channelNonExistant = generateSnowflake();
    const message0 = messageArray[0]!;
    const message1 = messageArray[1]!;
    const message2 = messageArray[2]!;
    const messageNonExistant = generateSnowflake();

    expect((await DB.getChannelModerators(channel1))!.size).toEqual(0);
    await DB.addModeratorToChannel(userA, channel1);

    expect((await DB.getChannelModerators(channel1))!.has(userA));
  });
});
