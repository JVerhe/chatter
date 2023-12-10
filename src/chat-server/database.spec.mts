//author: Tom Schraepen
//date: 19/11/2023

import { Database } from './database.mjs';
import { it, expect, describe } from 'vitest';
import { User } from './user.mjs';

await Database.createTestDatabase();
const testemail = false;

describe('The Database', () => {
  it('loads and parses the JSON-files correctly', async () => {
    const DB = new Database();
    expect(await DB.loadUsers('assets/test/users.json')).toEqual(true);
    expect(await DB.loadMessages('assets/test/messages.json')).toEqual(true);
    expect(await DB.loadChannels('assets/test/channels.json')).toEqual(true);
    expect(await DB.loadDB('assets/test')).toEqual(true);

    expect(await DB.getUsersCount()).toEqual(2);
    expect(await DB.getChannelsCount()).toEqual(2);
    expect(await DB.getMessagesCount()).toEqual(3);
  });

  it('returns the attributes with primary getters correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);

    expect(await DB.getUsersArray()).toHaveLength(2);
    expect(await DB.getChannelsArray()).toHaveLength(2);
    expect(await DB.getMessagesArray()).toHaveLength(3);
    expect(await DB.getTextMessagesArray()).toHaveLength(3);
    expect(await DB.getFileMessagesArray()).toHaveLength(0);

    expect(await DB.getUsersCount()).toEqual(2);
    expect(await DB.getChannelsCount()).toEqual(2);
    expect(await DB.getMessagesCount()).toEqual(3);
    expect(await DB.getTextMessagesCount()).toEqual(3);
    expect(await DB.getFileMessagesCount()).toEqual(0);

    expect((await DB.getUsersArray())[0]!.email).toEqual('userA');
    expect((await DB.getUsersArray())[1]!.hashedPass).toEqual('hashedPassB');
    expect((await DB.getChannelsArray())[0]!.id).toEqual(1);
    expect((await DB.getChannelsArray())[1]!.displayName).toEqual('database');
    expect((await DB.getMessagesArray())[0]!.id).toEqual(0);
    expect((await DB.getMessagesArray())[1]!.channelID).toEqual(1);
  });

  it('returns copies of the internal objects with getters', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);

    let U1 = await DB.getUsersArray();
    let C1 = await DB.getChannelsArray();
    U1[0]!.setUsername('H4ck3d!');
    const U2 = await DB.getUsersArray();
    expect(U2[0]?.username).not.toEqual('H4ck3d!');
    U1 = [];
    expect(U2).toHaveLength(2);
    // Messages zijn (op het moment van schrijven) immutable
    C1[0]?.setDisplayName('H4ck3d!');
    const C2 = await DB.getChannelsArray();
    expect(C2[0]!.displayName).not.toEqual('H4ck3d!');
    C1 = [];
    expect(C2).toHaveLength(2);
  });

  it('saves itself correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    await DB.saveDB('assets/test');
    const DB2 = new Database();
    expect(await DB2.loadDB('assets/test')).toEqual(true);

    expect(await DB.getUsersArray()).toEqual(await DB2.getUsersArray());
    expect(await DB.getMessagesArray()).toEqual(await DB2.getMessagesArray());
    expect(await DB.getChannelsArray()).toEqual(await DB2.getChannelsArray());
  });

  it('can save in other folders for testing purposes', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);

    expect(DB.folderPath).toEqual('assets/test');
    DB.setFolderPath('assets/test/savedump');
    expect(DB.folderPath).toEqual('assets/test/savedump');
  });

  it('gets Users-attributes correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);

    expect(await DB.userExists('userA')).toEqual(true);
    expect(await DB.userExists('userNonExistant')).toEqual(false);

    expect(await DB.getUser('userA')).not.toBeUndefined();
    expect((await DB.getUser('userA'))!.hashedPass).toEqual('hashedPassA');
    expect(await DB.getUser('userNonExistant')).toBeUndefined();

    expect(await DB.getUsername('userA')).toEqual('userA');
    expect(await DB.getUsername('userNonExistant')).toBeUndefined();

    expect(await DB.getHashedPass('userB')).toEqual('hashedPassB');
    expect(await DB.getHashedPass('userNonExistant')).toBeUndefined();

    expect(await DB.getPermissions('userA')).toEqual(new Set([1, 2]));
    expect(await DB.getPermissions('userB')).toEqual(new Set([1]));
    expect(await DB.getPermissions('userNonExistant')).toBeUndefined();

    expect(await DB.hasPermission('userA', 2)).toEqual(true);
    expect(await DB.hasPermission('userB', 2)).toEqual(false);
    expect(await DB.hasPermission('userA', 369)).toEqual(false);
    expect(await DB.hasPermission('userNonExistant', 1)).toEqual(false);

    expect(await DB.getLastSeenDate('userA')).not.toBeUndefined();
    expect(await DB.getLastSeenDate('userNonExistant')).toBeUndefined();

    expect(await DB.getTerminationDate('userA')).not.toBeUndefined();
    expect(await DB.getTerminationDate('userNonExistant')).toBeUndefined();

    expect(await DB.getActiveChannel('userA')).toEqual(1);
    expect(await DB.getActiveChannel('userNonExistant')).toBeUndefined();
  });

  it('adds and mutates Users correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.addUser('userC', 'userC', 'hashedPassC', 2)).toEqual(true);
    expect(await DB.addUser('DezelfdeUserC', 'userC', 'hashedPassC', 2)).toEqual(false);
    expect(await DB.addUser('NieuweUserMetNegatieveExpiration', 'userD', 'hashedPassD', -2)).toEqual(false);

    expect(await DB.getUsersArray()).toHaveLength(3);
    expect(await DB.getUsersCount()).toEqual(3);
    const UserC: User = (await DB.getUser('userC'))!;
    expect(UserC.username).toEqual('userC');
    expect(UserC.hashedPass).toEqual('hashedPassC');
    expect(UserC.channelIDs).toEqual(new Set());
    expect(UserC.activeChannel).toBeNull();

    const LST: Date = new Date(5000000);
    expect(await DB.updateLastSeenDate('userA', LST)).toEqual(true);
    expect(await DB.getLastSeenDate('userA')).toEqual(LST);
    expect(await DB.updateLastSeenDate('userNonExistant', LST)).toEqual(false);

    expect(await DB.setTerminationDate('userA', 5)).toEqual(true);
    expect(await DB.setTerminationDate('userNonExistant', 5)).toEqual(false);
    expect(await DB.setTerminationDate('userB', -5)).toEqual(false);

    expect(await DB.setActiveChannel('userA', 2)).toEqual(true);
    expect(await DB.setActiveChannel('userNonExistant', 2)).toEqual(false);
    expect(await DB.setActiveChannel('userC', 369)).toEqual(false);
    expect(await DB.setActiveChannel('userB', 2)).toEqual(false);
  });

  it('removes Users correctly while preserving consistency', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.removeUser('userNonExistant')).toEqual(false);
    expect(await DB.removeUser('userA')).toEqual(true);

    expect(await DB.getUsersArray()).toHaveLength(1);
    expect(await DB.getMessagesArray()).toHaveLength(2);
    expect(await DB.getChannelsArray()).toHaveLength(1);

    expect(await DB.userExists('userA')).toEqual(false);
    expect(await DB.getMessage(0)).not.toBeUndefined();
    expect((await DB.getMessage(0))!._senderID).toEqual('deleted-user');
    expect((await DB.getMessage(1))!._senderID).toEqual('userB');
    expect(await DB.getChannelParticipants(1)).toEqual(new Set(['userB']));
    expect(await DB.getChannelMessages(1)).toHaveLength(2);
    expect(await DB.getChannelParticipants(2)).toBeUndefined();
    expect(await DB.getChannelMessages(2)).toBeUndefined();

    await DB.addUser('userC', 'userC', 'hashedPassC', 2500);
    await DB.addUserToJoinRequests('userC', 1);
    expect(await DB.getJoinRequests(1)).toEqual(new Set(['userC']));
    expect(await DB.removeUser('userC')).toEqual(true);
    expect(await DB.getJoinRequests(1)).toEqual(new Set());
  });

  it('purges Users correctly while preserving consistency', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.removeUser('userNonExistant', undefined, true)).toEqual(false);
    expect(await DB.removeUser('userA', undefined, true)).toEqual(true);

    expect(await DB.getUsersArray()).toHaveLength(1);
    expect(await DB.getMessagesArray()).toHaveLength(1);
    expect(await DB.getChannelsArray()).toHaveLength(1);

    expect(await DB.userExists('userA')).toEqual(false);
    expect(await DB.getMessage(0)).toBeUndefined();
    expect(await DB.getChannelParticipants(1)).toEqual(new Set(['userB']));
    expect(await DB.getChannelMessages(1)).toHaveLength(1);
    expect(await DB.getChannelParticipants(2)).toBeUndefined();
    expect(await DB.getChannelMessages(2)).toBeUndefined();
  });

  it('gets Channel-attributes correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);

    expect(await DB.channelExists(1)).toEqual(true);
    expect(await DB.channelExists(369)).toEqual(false);

    expect(await DB.getChannel(1)).not.toBeUndefined();
    expect((await DB.getChannel(1))!.displayName).toEqual('main');
    expect(await DB.getChannel(369)).toBeUndefined();

    expect(await DB.getChannelDisplay(1)).toEqual('main');
    expect(await DB.getChannelDisplay(369)).toBeUndefined();

    expect(await DB.getChannelParticipants(1)).toEqual(new Set(['userA', 'userB']));
    expect(await DB.getChannelParticipants(2)).toEqual(new Set(['userA']));
    expect(await DB.getChannelParticipants(369)).toBeUndefined();

    expect(await DB.getChannelMessages(369)).toBeUndefined();
    expect(await DB.getChannelMessages(1)).not.toBeUndefined();
    expect(await DB.getChannelMessages(1)).toHaveLength(2);
    expect((await DB.getChannelMessages(1))![0]!._id).toEqual(1);
    expect((await DB.getChannelMessages(1))![1]!._id).toEqual(0);
    expect(await DB.getChannelMessages(2)).toHaveLength(1);
    expect((await DB.getChannelMessages(2))![0]!._id).toEqual(2);

    expect(await DB.getChannelMessages(1, 0)).toBeUndefined();
    expect(await DB.getChannelMessages(1, -1)).toBeUndefined();
    expect(await DB.getChannelMessages(1, 1)).toHaveLength(1);
    expect((await DB.getChannelMessages(1, 1))![0]!._id).toEqual(1);
    expect(await DB.getChannelMessages(1, 20)).toHaveLength(2);
    expect((await DB.getChannelMessages(1, 20))![1]!._id).toEqual(0);
  });

  it('adds and mutates Channels correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.addChannel(1, 'nieuwe_main')).toEqual(false);
    expect(await DB.addChannel(3, 'server')).toEqual(true);
    expect(await DB.channelExists(3)).toEqual(true);
    expect(await DB.getChannelDisplay(3)).toEqual('server');
    expect(await DB.getChannelParticipants(3)).toEqual(new Set());
    expect(await DB.getChannelMessages(3)).toHaveLength(0);

    expect(await DB.addUserToJoinRequests('userNonExistant', 1)).toEqual(false);
    expect(await DB.addUserToJoinRequests('userB', 369)).toEqual(false);
    expect(await DB.addUserToJoinRequests('userB', 1)).toEqual(false);

    expect(await DB.getJoinRequests(2)).toEqual(new Set());
    expect(await DB.addUserToJoinRequests('userB', 2)).toEqual(true);
    expect(await DB.getJoinRequests(2)).toEqual(new Set(['userB']));

    expect(await DB.addUserToChannel('userNonInJoinRequest', 2)).toEqual(false);
    expect(await DB.addUserToChannel('userB', 369)).toEqual(false);

    expect(await DB.hasPermission('userB', 2)).toEqual(false);
    expect(await DB.getChannelParticipants(2)).toEqual(new Set(['userA']));
    expect(await DB.addUserToChannel('userB', 2)).toEqual(true);
    expect(await DB.hasPermission('userB', 2)).toEqual(true);
    expect(await DB.getChannelParticipants(2)).toEqual(new Set(['userA', 'userB']));
    expect(await DB.getJoinRequests(2)).toEqual(new Set());

    expect(await DB.removeUserFromChannel('userNonExistant', 1)).toEqual(false);
    expect(await DB.removeUserFromChannel('userA', 369)).toEqual(false);
    expect(await DB.hasPermission('userA', 1)).toEqual(true);
    expect(await DB.getChannelParticipants(1)).toEqual(new Set(['userA', 'userB']));
    expect(await DB.removeUserFromChannel('userA', 1)).toEqual(true);
    expect(await DB.hasPermission('userA', 1)).toEqual(false);
    expect(await DB.getChannelParticipants(1)).toEqual(new Set(['userB']));

    expect(await DB.changeChannelDisplay(369, 'nonExistant')).toEqual(false);
    expect(await DB.getChannelDisplay(2)).toEqual('database');
    expect(await DB.changeChannelDisplay(2, 'database v2')).toEqual(true);
    expect(await DB.getChannelDisplay(2)).toEqual('database v2');

    expect(await DB.channelExists(1)).toEqual(true);
    expect(await DB.removeUserFromChannel('userB', 1)).toEqual(true);
    expect(await DB.channelExists(1)).toEqual(false);
  });

  it('removes Channels correctly while preserving consistency', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    await DB.addUser('userC', 'userC', 'hashedPassC', 2500);

    await DB.addUserToJoinRequests('userC', 2);
    expect(await DB.getJoinRequests(2)).toEqual(new Set(['userC']));

    expect(await DB.removeChannel(369)).toEqual(false);
    expect(await DB.removeChannel(2)).toEqual(true);

    expect((await DB.getUser('userC'))!.joinRequests).toEqual(new Set());
    expect(await DB.channelExists(2)).toEqual(false);
    expect(await DB.getChannelDisplay(2)).toBeUndefined();
    expect(await DB.getMessagesArray()).toHaveLength(2);
    expect(await DB.getMessage(2)).toBeUndefined();
    expect((await DB.getUser('userA'))!.channelIDs).toEqual(new Set([1]));
  });

  it('gets Message-attributes correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);

    expect(await DB.getMessage(-1)).toBeUndefined();
    expect(await DB.getMessage(0)).not.toBeUndefined();
    expect((await DB.getMessage(0))!._senderID).toEqual('userA');
  });

  it('adds Text- and FileMessages correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.sendTextMessage('userA', 1, 'Ik ben er weer!')).toEqual(3);
    expect(await DB.sendTextMessage('userB', 1, 'Welkom terug :D')).toEqual(4);

    const file_name = 'funny_text.txt';
    const length = 7;
    const int8_array = new Uint8Array([1, 2, 2, 1, 3, 1, 2]);
    const freq_table = new Array<[string, number]>(['a', 1], ['b', 2], ['c', 3]);

    expect(
      await DB.sendFileMessage('userB', 1, int8_array, length, freq_table, file_name, 'assets/test/savedump/5.json'),
    ).toEqual(5);

    expect(await DB.getFileFromDatabase(369)).toBeUndefined();
    expect(await DB.getFileFromDatabase(0)).toBeUndefined();
    expect(await DB.getFileFromDatabase(5)).not.toBeUndefined();
    const result: [Uint8Array, number, [string, number][], string] = (await DB.getFileFromDatabase(5))!;

    expect(result[0]).toEqual(int8_array);
    expect(result[1]).toEqual(length);
    expect(result[2]).toEqual(freq_table);
    expect(result[3]).toEqual(file_name);
  });

  it('returns the correct Messages with MessageLookup', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);

    const result1 = await DB.messageLookup(new Date(1698849158000), 1, 1);
    expect(result1).toHaveLength(1);
    expect(result1[0]!._id).toEqual(0);
    const result2 = await DB.messageLookup(new Date(1698849158000), 1, 2);
    expect(result2).toHaveLength(1);
    expect(result2[0]!._id).toEqual(2);
    expect(await DB.messageLookup(new Date(1698849158000), -1000, 1)).toHaveLength(0);
    expect(await DB.messageLookup(new Date(1698849158000), 1, 369)).toHaveLength(0);
    const result3 = await DB.messageLookup(new Date(1698849158000), 500, 1);
    expect(result3).toHaveLength(2);
    expect(result3[0]!._id).toEqual(0);
    const result4 = await DB.messageLookup(new Date(1698849158000), 500, 1);
    expect(result4).toHaveLength(2);
    expect(result4[0]!._id).toEqual(0);
  });

  it('removes the correct empty channels and expired users', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.addChannel(3, 'server')).toEqual(true);
    expect(await DB.addUser('userC', 'userC', 'hashedPassC', 2)).toEqual(true);

    const userC1 = await DB.getUser('userC');
    expect(userC1!.notified).toEqual(false);

    expect(await DB.removeEmptyChannels()).toEqual(new Set([3]));
    expect(await DB.verifyUsers()).toEqual(new Set(['userB']));

    expect(await DB.channelExists(1)).toEqual(true);
    expect(await DB.channelExists(3)).toEqual(false);
    expect(await DB.userExists('userB')).toEqual(false);
    expect(await DB.userExists('userC')).toEqual(true);
    const userC2 = await DB.getUser('userC');
    expect(userC2!.notified).toEqual(true);
  });

  it('updates correctly with tick()', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.addChannel(3, 'server')).toEqual(true);
    expect(await DB.addUser('userC', 'userC', 'hashedPassC', 2)).toEqual(true);

    expect(await DB.tick());

    expect(await DB.channelExists(1)).toEqual(true);
    expect(await DB.channelExists(3)).toEqual(false);
    expect(await DB.userExists('userB')).toEqual(false);
    expect(await DB.userExists('userC')).toEqual(true);
  });

  //it('sends mails', async () => {
  //  const DB = new Database();

  //expect(await DB.sendTestMail()).toEqual(true);
  //});
  it('returns a username for deleted users', async () => {
    const db = new Database();

    expect(await db.getUsername('deleted-user')).not.toBeUndefined();
  });
  it('adds a moderator', async () => {
    const db = new Database();
    expect(await db.loadDB('assets/test')).toEqual(true);
    db.setFolderPath('assets/test/savedump');
    await db.addChannel(1, 'test');
    await db.addModeratorToChannel('test@', 1);

    expect((await db.getChannelModerators(1))!.has('test@'));
  });
});
