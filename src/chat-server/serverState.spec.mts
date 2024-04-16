//author: Tom Schraepen
//date: 19/11/2023

import { generateSnowflake } from '../protocol/common.mjs';
import { ServerState } from './serverState.mjs';
import { it, expect, describe } from 'vitest';
import { mkdtemp } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';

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
    //expect(await DB.getUsername('userNonExistant')).toBeUndefined();

    expect(await DB.getHashedPass(userB)).toEqual('hashedPassB');
    //expect(await DB.getHashedPass('userNonExistant')).toBeUndefined();

    expect(await DB.getPermissions(userA)).toEqual(new Set([channel1, channel2]));
    expect(await DB.getPermissions(userB)).toEqual(new Set([channel1]));
    //expect(await DB.getPermissions('userNonExistant')).toBeUndefined();

    expect(await DB.hasPermission(userA, channel2)).toEqual(true);
    expect(await DB.hasPermission(userB, channel2)).toEqual(false);
    expect(await DB.hasPermission(userA, channelNonExistant)).toEqual(false);
    //expect(await DB.hasPermission('userNonExistant', 1)).toEqual(false);

    expect(await DB.getLastSeenDate(userA)).not.toBeUndefined();
    //expect(await DB.getLastSeenDate('userNonExistant')).toBeUndefined();

    expect(await DB.getTerminationDate(userA)).not.toBeUndefined();
    //expect(await DB.getTerminationDate('userNonExistant')).toBeUndefined();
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

    const userC = await DB.addUser('userC', 'userC', 'hashedPassC', 2);
    //expect(await DB.addUser('DezelfdeUserC', 'userC', 'hashedPassC', 2)).toThrow(new Error());
    //expect(await DB.addUser('NieuweUserMetNegatieveExpiration', 'userD', 'hashedPassD', -2)).toEqual(false);

    expect(await DB.getUsersCount()).toEqual(3);

    expect(await DB.getUsername(userC)).toEqual('userC');
    expect(await DB.getHashedPass(userC)).toEqual('hashedPassC');
    expect(await DB.getChannelsOf(userC)).toEqual(new Set());

    const LST: Date = new Date(5000000);
    expect(await DB.updateLastSeenDate(userA, LST)).toEqual(true);
    expect(await DB.getLastSeenDate(userA)).toEqual(LST);
    //expect(await DB.updateLastSeenDate('userNonExistant', LST)).toEqual(false);

    expect(await DB.setTerminationDate(userA, 5)).toEqual(true);
    //expect(await DB.setTerminationDate('userNonExistant', 5)).toEqual(false);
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

    const userC = await DB.addUser('userC', 'userC', 'hashedPassC', 2500);
    await DB.addUserToJoinRequests(userC, channel1);
    expect(await DB.getJoinRequests(channel1)).toEqual(new Set([userC]));
    expect(await DB.removeUser(userC)).toEqual(true);
    expect(await DB.getJoinRequests(channel1)).toEqual(new Set());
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
    expect((await DB.getChannelMessages(channel1))[0]).toEqual(message1);
    expect((await DB.getChannelMessages(channel1))![1]).toEqual(message0);
    expect(await DB.getChannelMessages(channel2)).toHaveLength(1);
    expect((await DB.getChannelMessages(channel2))[0]).toEqual(message2);

    expect(await DB.getChannelMessages(channel1, 1)).toHaveLength(1);
    expect((await DB.getChannelMessages(channel1, 1))[0]).toEqual(message1);
    expect(await DB.getChannelMessages(channel1, 20)).toHaveLength(2);
    expect((await DB.getChannelMessages(channel1, 20))[1]).toEqual(message0);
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
    //expect(await DB.addChannel(1, 'nieuwe_main')).toEqual(false);

    const channel3 = await DB.addChannel('server');
    //expect(await DB.addChannel('server')).toEqual(true);
    expect(await DB.channelExists(channel3)).toEqual(true);
    expect(await DB.getChannelDisplay(channel3)).toEqual('server');
    expect(await DB.getChannelParticipants(channel3)).toEqual(new Set());
    expect(await DB.getChannelMessages(channel3)).toHaveLength(0);

    expect(await DB.addUserToJoinRequests(userNonExistant, channel1)).toEqual(false);
    expect(await DB.addUserToJoinRequests(userB, channelNonExistant)).toEqual(false);
    expect(await DB.addUserToJoinRequests(userB, channel1)).toEqual(false);

    expect(await DB.getJoinRequests(channel2)).toEqual(new Set());
    expect(await DB.addUserToJoinRequests(userB, channel2)).toEqual(true);
    expect(await DB.getJoinRequests(channel2)).toEqual(new Set([userB]));

    expect(await DB.addUserToChannel(userNonExistant, channel2)).toEqual(false);
    expect(await DB.addUserToChannel(userB, channelNonExistant)).toEqual(false);

    expect(await DB.hasPermission(userB, channel2)).toEqual(false);
    expect(await DB.getChannelParticipants(channel2)).toEqual(new Set([userA]));
    expect(await DB.addUserToChannel(userB, channel2)).toEqual(true);
    expect(await DB.hasPermission(userB, channel2)).toEqual(true);
    expect(await DB.getChannelParticipants(channel2)).toEqual(new Set([userA, userB]));
    expect(await DB.getJoinRequests(channel2)).toEqual(new Set());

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
    const userC = await DB.addUser('userC', 'userC', 'hashedPassC', 2500);

    await DB.addUserToJoinRequests(userC, channel2);
    expect(await DB.getJoinRequests(channel2)).toEqual(new Set([userC]));

    expect(await DB.removeChannel(channelNonExistant)).toEqual(false);
    expect(await DB.removeChannel(channel2)).toEqual(true);

    expect(await DB.getJoinRequestsOfUser(userC)).toEqual(new Set());
    expect(await DB.channelExists(channel2)).toEqual(false);
    //expect(await DB.getChannelDisplay(2)).toBeUndefined();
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

    const message3 = await DB.sendTextMessage(userA, channel1, 'Ik ben er weer!');
    const message4 = await DB.sendTextMessage(userB, channel1, 'Welkom terug :D');

    expect(await DB.messageExists(message3)).toEqual(true);
    expect(await DB.messageExists(message4)).toEqual(true);

    const file_name = 'funny_text.txt';
    const length = 7;
    const int8_array = new Uint8Array([1, 2, 2, 1, 3, 1, 2]);
    const freq_table = new Array<[string, number]>(['a', 1], ['b', 2], ['c', 3]);

    const file5 = await DB.sendFileMessage(
      userB,
      channel1,
      int8_array,
      length,
      freq_table,
      file_name,
      'assets/test/savedump/5.json',
    );
    expect(await DB.messageExists(file5)).toEqual(true);

    //expect(await DB.getFileFromDatabase(369)).toBeUndefined();
    //expect(await DB.getFileFromDatabase(0)).toBeUndefined();
    //expect(await DB.getFileFromDatabase(5)).not.toBeUndefined();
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

    const result1 = await DB.messageLookup(channel1, 1, 'around', 1698849158000n);
    expect(result1).toHaveLength(1);
    expect(result1[0]!).toEqual(message0);
    const result2 = await DB.messageLookup(channel2, 1, 'around', 1698849158000n);
    expect(result2).toHaveLength(1);
    expect(result2[0]!).toEqual(message2);
    expect(await DB.messageLookup(channel1, -1, 'around', 1698849158000n)).toHaveLength(0);
    expect(await DB.messageLookup(channelNonExistant, 1, 'around', 1698849158000n)).toHaveLength(0);
    const result3 = await DB.messageLookup(channel1, 500, 'around', 1698849158000n);
    expect(result3).toHaveLength(2);
    expect(result3[0]!).toEqual(message0);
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
    const userC = await DB.addUser('userC', 'userC', 'hashedPassC', 2);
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
    const userC = await DB.addUser('userC', 'userC', 'hashedPassC', 2);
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

    expect((await DB.getChannelModerators(channel1)).size).toEqual(0);
    await DB.addModeratorToChannel(userA, channel1);

    expect((await DB.getChannelModerators(channel1))!.has(userA));
  });
});
