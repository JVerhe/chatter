//author: Tom Schraepen
//date: 19/11/2023

import { Database } from './database.mjs';
import { it, expect, describe } from 'vitest';
import { User } from './user.mjs';
import { doCompression } from '../compression/compression-use.mjs';

// await Database.createTestDatabase();

describe('The Database', () => {
  it('loads and parses the JSON-files correctly', async () => {
    const DB = new Database();
    expect(await DB.loadUsers('assets/test/users.json')).toEqual(true);
    expect(await DB.loadMessages('assets/test/messages.json')).toEqual(true);
    expect(await DB.loadChannels('assets/test/channels.json')).toEqual(true);
    expect(await DB.loadDB('assets/test')).toEqual(true);

    expect(DB.users).toHaveLength(2);
    expect(DB.channels).toHaveLength(2);
    expect(DB.messages).toHaveLength(3);
  });

  it('returns the attributes with primary getters correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);

    expect(DB.users).toHaveLength(2);
    expect(DB.channels).toHaveLength(2);
    expect(DB.messages).toHaveLength(3);
    expect(DB.textMessages).toHaveLength(3);
    expect(DB.fileMessages).toHaveLength(0);

    expect(DB.users[0]!.email).toEqual('userA');
    expect(DB.users[1]!.hashedPass).toEqual('hashedPassB');
    expect(DB.channels[0]!.id).toEqual(1);
    expect(DB.channels[1]!.displayName).toEqual('database');
    expect(DB.messages[0]!.id).toEqual(0);
    expect(DB.messages[1]!.channelID).toEqual(1);
  });

  it('returns copies of the internal objects with getters', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);

    let U1 = DB.users;
    let C1 = DB.channels;
    U1[0]?.setUsername('H4ck3d!');
    const U2 = DB.users;
    expect(U2[0]?.username).not.toEqual('H4ck3d!');
    U1 = [];
    expect(U2).toHaveLength(2);
    // Messages zijn (op het moment van schrijven) immutable
    C1[0]?.setDisplayName('H4ck3d!');
    const C2 = DB.channels;
    expect(C2[0]?.displayName).not.toEqual('H4ck3d!');
    C1 = [];
    expect(C2).toHaveLength(2);
  });

  it('saves itself correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    await DB.saveDB('assets/test');
    const DB2 = new Database();
    expect(await DB2.loadDB('assets/test')).toEqual(true);

    expect(DB.users).toEqual(DB2.users);
    expect(DB.messages).toEqual(DB2.messages);
    expect(DB.channels).toEqual(DB2.channels);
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

    expect(DB.userExists('userA')).toEqual(true);
    expect(DB.userExists('userNonExistant')).toEqual(false);

    expect(DB.getUser('userA')).not.toBeUndefined();
    expect(DB.getUser('userA')!.hashedPass).toEqual('hashedPassA');
    expect(DB.getUser('userNonExistant')).toBeUndefined();

    expect(DB.getUsername('userA')).toEqual('userA');
    expect(DB.getUsername('userNonExistant')).toBeUndefined();

    expect(DB.getHashedPass('userB')).toEqual('hashedPassB');
    expect(DB.getHashedPass('userNonExistant')).toBeUndefined();

    expect(DB.getPermissions('userA')).toEqual(new Set([1, 2]));
    expect(DB.getPermissions('userB')).toEqual(new Set([1]));
    expect(DB.getPermissions('userNonExistant')).toBeUndefined();

    expect(DB.hasPermission('userA', 2)).toEqual(true);
    expect(DB.hasPermission('userB', 2)).toEqual(false);
    expect(DB.hasPermission('userA', 369)).toEqual(false);
    expect(DB.hasPermission('userNonExistant', 1)).toEqual(false);

    expect(DB.getLastSeenDate('userA')).not.toBeUndefined();
    expect(DB.getLastSeenDate('userNonExistant')).toBeUndefined();

    expect(DB.getTerminationDate('userA')).not.toBeUndefined();
    expect(DB.getTerminationDate('userNonExistant')).toBeUndefined();

    expect(DB.getActiveChannel('userA')).toEqual(1);
    expect(DB.getActiveChannel('userNonExistant')).toBeUndefined();
  });

  it('adds and mutates Users correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.addUser('userC', 'userC', 'hashedPassC', 2)).toEqual(true);
    expect(await DB.addUser('DezelfdeUserC', 'userC', 'hashedPassC', 2)).toEqual(false);
    expect(await DB.addUser('NieuweUserMetNegatieveExpiration', 'userD', 'hashedPassD', -2)).toEqual(false);

    expect(DB.users).toHaveLength(3);
    const UserC: User = DB.getUser('userC')!;
    expect(UserC.username).toEqual('userC');
    expect(UserC.hashedPass).toEqual('hashedPassC');
    expect(UserC.channelIDs).toEqual(new Set());
    expect(UserC.activeChannel).toBeNull();

    const LST: Date = new Date(5000000);
    expect(await DB.updateLastSeenDate('userA', LST)).toEqual(true);
    expect(DB.getLastSeenDate('userA')).toEqual(LST);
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

    expect(DB.users).toHaveLength(1);
    expect(DB.messages).toHaveLength(1);
    expect(DB.channels).toHaveLength(2);

    expect(DB.userExists('userA')).toEqual(false);
    expect(DB.getMessage(0)).toBeUndefined();
    expect(DB.getChannelParticipants(1)).toEqual(new Set(['userB']));
    expect(DB.getChannelMessages(1)).toHaveLength(1);
    expect(DB.getChannelParticipants(2)).toHaveLength(0);
    expect(DB.getChannelMessages(2)).toHaveLength(0);
  });

  it('gets Channel-attributes correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);

    expect(DB.channelExists(1)).toEqual(true);
    expect(DB.channelExists(369)).toEqual(false);

    expect(DB.getChannel(1)).not.toBeUndefined();
    expect(DB.getChannel(1)!.displayName).toEqual('main');
    expect(DB.getChannel(369)).toBeUndefined();

    expect(DB.getChannelDisplay(1)).toEqual('main');
    expect(DB.getChannelDisplay(369)).toBeUndefined();

    expect(DB.getChannelParticipants(1)).toEqual(new Set(['userA', 'userB']));
    expect(DB.getChannelParticipants(2)).toEqual(new Set(['userA']));
    expect(DB.getChannelParticipants(369)).toBeUndefined();

    expect(DB.getChannelMessages(369)).toBeUndefined();
    expect(DB.getChannelMessages(1)).not.toBeUndefined();
    expect(DB.getChannelMessages(1)).toHaveLength(2);
    expect(DB.getChannelMessages(1)![0]!._id).toEqual(1);
    expect(DB.getChannelMessages(1)![1]!._id).toEqual(0);
    expect(DB.getChannelMessages(2)).toHaveLength(1);
    expect(DB.getChannelMessages(2)![0]!._id).toEqual(2);

    expect(DB.getChannelMessages(1, 0)).toBeUndefined();
    expect(DB.getChannelMessages(1, -1)).toBeUndefined();
    expect(DB.getChannelMessages(1, 1)).toHaveLength(1);
    expect(DB.getChannelMessages(1, 1)![0]!._id).toEqual(1);
    expect(DB.getChannelMessages(1, 20)).toHaveLength(2);
    expect(DB.getChannelMessages(1, 20)![1]!._id).toEqual(0);
  });

  it('adds and mutates Channels correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.addChannel(1, 'nieuwe_main')).toEqual(false);
    expect(await DB.addChannel(3, 'server')).toEqual(true);
    expect(DB.channelExists(3)).toEqual(true);
    expect(DB.getChannelDisplay(3)).toEqual('server');
    expect(DB.getChannelParticipants(3)).toEqual(new Set());
    expect(DB.getChannelMessages(3)).toHaveLength(0);

    expect(await DB.addUserToChannel('userNonExistant', 1)).toEqual(false);
    expect(await DB.addUserToChannel('userB', 369)).toEqual(false);
    expect(DB.hasPermission('userB', 3)).toEqual(false);
    expect(DB.getChannelParticipants(3)).toEqual(new Set());
    expect(await DB.addUserToChannel('userB', 3)).toEqual(true);
    expect(DB.hasPermission('userB', 3)).toEqual(true);
    expect(DB.getChannelParticipants(3)).toEqual(new Set(['userB']));

    expect(await DB.removeUserFromChannel('userNonExistant', 1)).toEqual(false);
    expect(await DB.removeUserFromChannel('userA', 369)).toEqual(false);
    expect(DB.hasPermission('userA', 1)).toEqual(true);
    expect(DB.getChannelParticipants(1)).toEqual(new Set(['userA', 'userB']));
    expect(await DB.removeUserFromChannel('userA', 1)).toEqual(true);
    expect(DB.hasPermission('userA', 1)).toEqual(false);
    expect(DB.getChannelParticipants(1)).toEqual(new Set(['userB']));

    expect(await DB.changeChannelDisplay(369, 'nonExistant')).toEqual(false);
    expect(DB.getChannelDisplay(2)).toEqual('database');
    expect(await DB.changeChannelDisplay(2, 'database v2')).toEqual(true);
    expect(DB.getChannelDisplay(2)).toEqual('database v2');
  });

  it('removes Channels correctly while preserving consistency', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.removeChannel(369)).toEqual(false);
    expect(await DB.removeChannel(2)).toEqual(true);

    expect(DB.channelExists(2)).toEqual(false);
    expect(DB.getChannelDisplay(2)).toBeUndefined();
    expect(DB.messages).toHaveLength(2);
    expect(DB.getMessage(2)).toBeUndefined();
    expect(DB.getUser('userA')!.channelIDs).toEqual(new Set([1]));
  });

  it('gets Message-attributes correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);

    expect(DB.getMessage(-1)).toBeUndefined();
    expect(DB.getMessage(0)).not.toBeUndefined();
    expect(DB.getMessage(0)!._senderID).toEqual('userA');
  });

  it('adds Messages correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.sendTextMessage('userA', 1, 'Ik ben er weer!')).toEqual(3);
    expect(await DB.sendTextMessage('userB', 1, 'Welkom terug :D')).toEqual(4);

    const content: string =
      'Database II: Channel en User gebruiken nu terug Sets, aanpassing is doorgevoerd naar Database. We werken met Sets omdat de volgorde van Users of Channels niet uitmaakt, en sneller zijn om op te zoeken. Voor Messages behouden we wel de Array, gezien we dan makkelijker in volgorde kunnen teruggeven. De Database Interface is uitgebreid (op vraag van Jens) met getChannel(), getUser(), getActiveChannel(), etc, en is gepusht naar database-interface';
    const result = doCompression(content);
    const freq_table = new Map<string, number>();
    result[2]!.forEach((entry) => freq_table.set(entry[0]!, entry[1]!));

    expect(await DB.sendFileMessage('userB', 1, result[0]!, freq_table, 'assets/test/savedump/5.json')).toEqual(5);
  });

  it('removes the correct empty channels and expired users', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.addChannel(3, 'server')).toEqual(true);
    expect(await DB.addUser('userC', 'userC', 'hashedPassC', 2)).toEqual(true);

    expect(await DB.removeEmptyChannels()).toEqual(new Set([3]));
    expect(await DB.removeExpiredUsers()).toEqual(new Set(['userB']));

    expect(DB.channelExists(1)).toEqual(true);
    expect(DB.channelExists(3)).toEqual(false);
    expect(DB.userExists('userB')).toEqual(false);
    expect(DB.userExists('userC')).toEqual(true);
  });

  it('updates correctly with tick()', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(await DB.addChannel(3, 'server')).toEqual(true);
    expect(await DB.addUser('userC', 'userC', 'hashedPassC', 2)).toEqual(true);

    expect(await DB.tick());

    expect(DB.channelExists(1)).toEqual(true);
    expect(DB.channelExists(3)).toEqual(false);
    expect(DB.userExists('userB')).toEqual(false);
    expect(DB.userExists('userC')).toEqual(true);
  });
});
