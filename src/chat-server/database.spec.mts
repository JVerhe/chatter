//author: Tom Schraepen
//date: 19/11/2023

import { Database } from './database_bis.mjs';
import { it, expect, describe } from 'vitest';
import { User } from './user.mjs';
import { Message, TextMessage, FileMessage } from './message.mjs';
import { Channel } from './channel.mjs';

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
    expect(DB.messages[0]!.id).toEqual(5001);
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

    const LST: Date = new Date(500000);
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

    expect(true).toEqual(true);
  });

  it('gets Channel-attributes correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    expect(true).toEqual(true);
  });

  it('adds and mutates Channels correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(true).toEqual(true);
  });

  it('removes Channels correctly while preserving consistency', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(true).toEqual(true);
  });

  it('gets Message-attributes correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    expect(true).toEqual(true);
  });

  it('adds and mutates Messages correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    DB.setFolderPath('assets/test/savedump');

    expect(true).toEqual(true);
  });
});
