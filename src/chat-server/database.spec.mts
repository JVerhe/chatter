//author: Tom Schraepen
//date: 19/11/2023

import { Database } from './database.mjs';
import { it, expect, describe } from 'vitest';
import { User } from './user.mjs';
import { Snowflake, generateSnowflake } from '../protocol/common.mjs';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const db_path = await Database.createTestDatabase();
const DB0 = new Database();
await DB0.loadDB(db_path);
const savedump = await mkdtemp(join(tmpdir(), 'chatter-db-savedump-'));
DB0.setFolderPath(savedump);

//Read some Snowflake IDs from the TestDatabase to compare Results
const UserObjectA: User = (await DB0.getUserByEmail('userA'))!;
const UserA_ID = UserObjectA.id;
const UserObjectB: User = (await DB0.getUserByEmail('userB'))!;
const UserB_ID = UserObjectB.id;
const NonExistantID = generateSnowflake();

const Messages = await DB0.getMessagesArray();
const M0_ID = Messages[0]!.id;
const M1_ID = Messages[1]!.id;
const M2_ID = Messages[2]!.id;

const Channels = await DB0.getChannelsArray();
const C1_ID = Channels[0]!.id;
const C2_ID = Channels[1]!.id;

describe('The Database', () => {
  it('loads and parses the JSON-files correctly', async () => {
    const DB = new Database();
    expect(await DB.loadUsers(`${db_path}/users.json`)).toEqual(true);
    expect(await DB.loadMessages(`${db_path}/messages.json`)).toEqual(true);
    expect(await DB.loadChannels(`${db_path}/channels.json`)).toEqual(true);
    expect(await DB.loadDB(db_path)).toEqual(true);

    expect(await DB.getUsersCount()).toEqual(2);
    expect(await DB.getChannelsCount()).toEqual(2);
    expect(await DB.getMessagesCount()).toEqual(3);
  });

  it('returns the attributes with primary getters correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);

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
    expect((await DB.getChannelsArray())[0]!.displayName).toEqual('main');
    expect((await DB.getChannelsArray())[1]!.displayName).toEqual('database');
    //expect(((await DB.getMessagesArray())[0]!)).toEqual(0); Cast to TextMessage?
    expect((await DB.getChannel((await DB.getMessagesArray())[1]!.channelID))!.displayName).toEqual('main');
  });

  it('returns copies of the internal objects with getters', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);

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
    expect(await DB.loadDB(db_path)).toEqual(true);
    await DB.saveDB(db_path);
    const DB2 = new Database();
    expect(await DB2.loadDB(db_path)).toEqual(true);

    expect(await DB.getUsersArray()).toEqual(await DB2.getUsersArray());
    expect(await DB.getMessagesArray()).toEqual(await DB2.getMessagesArray());
    expect(await DB.getChannelsArray()).toEqual(await DB2.getChannelsArray());
  });

  it('can save in other folders for testing purposes', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);

    expect(DB.folderPath).toEqual(db_path);
    DB.setFolderPath(savedump);
    expect(DB.folderPath).toEqual(savedump);
  });

  it('gets Users-attributes correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);

    expect(await DB.getUserByEmail('userA')).not.toBeUndefined();
    expect(await DB.userExists(UserObjectA.id)).toEqual(true);
    expect(await DB.userExists(NonExistantID)).toEqual(false);

    expect(await DB.getUser(UserObjectA.id)).not.toBeUndefined();
    expect((await DB.getUser(UserObjectA.id))!.hashedPass).toEqual('hashedPassA');
    expect(await DB.getUser(NonExistantID)).toBeUndefined();

    expect(await DB.getUsername(UserObjectA.id)).toEqual('userA');
    expect(await DB.getUsername(NonExistantID)).toBeUndefined();

    expect(await DB.getUserByEmail('userB')).not.toBeUndefined();

    expect(await DB.getHashedPass(UserObjectB.id)).toEqual('hashedPassB');
    expect(await DB.getHashedPass(NonExistantID)).toBeUndefined();

    expect(await DB.getPermissions(UserObjectA.id)).toEqual(new Set([C1_ID, C2_ID]));
    expect(await DB.getPermissions(UserObjectB.id)).toEqual(new Set([C1_ID]));
    expect(await DB.getPermissions(NonExistantID)).toBeUndefined();

    expect(await DB.hasPermission(UserObjectA.id, C1_ID)).toEqual(true);
    expect(await DB.hasPermission(UserObjectB.id, C2_ID)).toEqual(false);
    expect(await DB.hasPermission(UserObjectA.id, NonExistantID)).toEqual(false);
    expect(await DB.hasPermission(NonExistantID, C1_ID)).toEqual(false);

    expect(await DB.getLastSeenDate(UserObjectA.id)).not.toBeUndefined();
    expect(await DB.getLastSeenDate(NonExistantID)).toBeUndefined();

    expect(await DB.getTerminationDate(UserObjectA.id)).not.toBeUndefined();
    expect(await DB.getTerminationDate(NonExistantID)).toBeUndefined();

    //expect(await DB.getActiveChannel(UserObjectA.id)).toEqual(1);
    //expect(await DB.getActiveChannel('userNonExistant')).toBeUndefined();
  });

  it('adds and mutates Users correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);
    DB.setFolderPath(savedump);

    const UserC_ID: undefined | Snowflake = await DB.addUser('userC', 'userC', 'hashedPassC', 2);
    expect(UserC_ID).not.toBeUndefined();
    expect(await DB.addUser('DezelfdeUserC', 'userC', 'hashedPassC', 2)).toBeUndefined();
    expect(await DB.addUser('NieuweUserMetNegatieveExpiration', 'userD', 'hashedPassD', -2)).toBeUndefined();

    expect(await DB.getUsersArray()).toHaveLength(3);
    expect(await DB.getUsersCount()).toEqual(3);

    const UserC: User = (await DB.getUser(UserC_ID!))!;
    expect(UserC.username).toEqual('userC');
    expect(UserC.hashedPass).toEqual('hashedPassC');
    expect(UserC.channelIDs).toEqual(new Set());
    //expect(UserC.activeChannel).toBeNull();

    const LST: Date = new Date(5000000);
    expect(await DB.updateLastSeenDate(UserA_ID, LST)).toEqual(true);
    expect(await DB.getLastSeenDate(UserA_ID)).toEqual(LST);
    expect(await DB.updateLastSeenDate(NonExistantID, LST)).toEqual(false);

    expect(await DB.setTerminationDate(UserA_ID, 5)).toEqual(true);
    expect(await DB.setTerminationDate(NonExistantID, 5)).toEqual(false);
    expect(await DB.setTerminationDate(UserA_ID, -5)).toEqual(false);

    //expect(await DB.setActiveChannel('userA', 2)).toEqual(true);
    //expect(await DB.setActiveChannel('userNonExistant', 2)).toEqual(false);
    //expect(await DB.setActiveChannel('userC', 369)).toEqual(false);
    //expect(await DB.setActiveChannel('userB', 2)).toEqual(false);
  });

  it('removes Users correctly while preserving consistency', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);
    DB.setFolderPath(savedump);

    expect(await DB.removeUser(NonExistantID)).toEqual(false);
    expect(await DB.removeUser(UserA_ID)).toEqual(true);

    expect(await DB.getUsersArray()).toHaveLength(1);
    expect(await DB.getMessagesArray()).toHaveLength(2);
    expect(await DB.getChannelsArray()).toHaveLength(1);

    expect(await DB.userExists(UserA_ID)).toEqual(false);
    expect(await DB.getMessage(M0_ID)).not.toBeUndefined();
    expect((await DB.getMessage(M0_ID))!._senderID).toEqual(0n);
    expect((await DB.getMessage(M1_ID))!._senderID).toEqual(UserB_ID);
    expect(await DB.getChannelParticipants(C1_ID)).toEqual(new Set([UserB_ID]));
    expect(await DB.getChannelMessages(C1_ID)).toHaveLength(2);
    expect(await DB.getChannelParticipants(C2_ID)).toBeUndefined();
    expect(await DB.getChannelMessages(C2_ID)).toBeUndefined();

    const UserC_ID = (await DB.addUser('userC', 'userC', 'hashedPassC', 2500))!;
    await DB.addUserToJoinRequests(UserC_ID, C1_ID);
    expect(await DB.getJoinRequests(C1_ID)).toEqual(new Set([UserC_ID]));
    expect(await DB.removeUser(UserC_ID)).toEqual(true);
    expect(await DB.getJoinRequests(C1_ID)).toEqual(new Set());
  });

  it('purges Users correctly while preserving consistency', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);
    DB.setFolderPath(savedump);

    expect(await DB.removeUser(NonExistantID, undefined, true)).toEqual(false);
    expect(await DB.removeUser(UserA_ID, undefined, true)).toEqual(true);

    expect(await DB.getUsersArray()).toHaveLength(1);
    expect(await DB.getMessagesArray()).toHaveLength(1);
    expect(await DB.getChannelsArray()).toHaveLength(1);

    expect(await DB.userExists(UserA_ID)).toEqual(false);
    expect(await DB.getMessage(M0_ID)).toBeUndefined();
    expect(await DB.getChannelParticipants(C1_ID)).toEqual(new Set([UserB_ID]));
    expect(await DB.getChannelMessages(C1_ID)).toHaveLength(1);
    expect(await DB.getChannelParticipants(C2_ID)).toBeUndefined();
    expect(await DB.getChannelMessages(C2_ID)).toBeUndefined();
  });

  it('gets Channel-attributes correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);

    expect(await DB.channelExists(C1_ID)).toEqual(true);
    expect(await DB.channelExists(NonExistantID)).toEqual(false);

    expect(await DB.getChannel(C1_ID)).not.toBeUndefined();
    expect((await DB.getChannel(C1_ID))!.displayName).toEqual('main');
    expect(await DB.getChannel(NonExistantID)).toBeUndefined();

    expect(await DB.getChannelDisplay(C1_ID)).toEqual('main');
    expect(await DB.getChannelDisplay(NonExistantID)).toBeUndefined();

    expect(await DB.getChannelParticipants(C1_ID)).toEqual(new Set([UserA_ID, UserB_ID]));
    expect(await DB.getChannelParticipants(C2_ID)).toEqual(new Set([UserA_ID]));
    expect(await DB.getChannelParticipants(NonExistantID)).toBeUndefined();

    expect(await DB.getChannelUserCount(C1_ID)).toEqual(2);
    expect(await DB.getChannelUserCount(C2_ID)).toEqual(1);
    expect(await DB.getChannelUserCount(NonExistantID)).toBeUndefined();

    expect(await DB.getChannelMessageCount(C1_ID)).toEqual(2);
    expect(await DB.getChannelMessageCount(C2_ID)).toEqual(1);
    expect(await DB.getChannelMessageCount(NonExistantID)).toBeUndefined();

    expect(await DB.getChannelMessages(NonExistantID)).toBeUndefined();
    expect(await DB.getChannelMessages(C1_ID)).not.toBeUndefined();
    expect(await DB.getChannelMessages(C1_ID)).toHaveLength(2);
    expect((await DB.getChannelMessages(C1_ID))![0]!._id).toEqual(M1_ID);
    expect((await DB.getChannelMessages(C1_ID))![1]!._id).toEqual(M0_ID);
    expect(await DB.getChannelMessages(C2_ID)).toHaveLength(1);
    expect((await DB.getChannelMessages(C2_ID))![0]!._id).toEqual(M2_ID);

    expect(await DB.getChannelMessages(C1_ID, 0)).toBeUndefined();
    expect(await DB.getChannelMessages(C1_ID, -1)).toBeUndefined();
    expect(await DB.getChannelMessages(C1_ID, 1)).toHaveLength(1);
    expect((await DB.getChannelMessages(C1_ID, 1))![0]!._id).toEqual(M1_ID);
    expect(await DB.getChannelMessages(C1_ID, 20)).toHaveLength(2);
    expect((await DB.getChannelMessages(C1_ID, 20))![1]!._id).toEqual(M0_ID);
  });

  it('adds and mutates Channels correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);
    DB.setFolderPath(savedump);

    //expect(await DB.addChannel(1, 'nieuwe_main')).toEqual(false);
    const C3_ID = await DB.addChannel('server');
    expect(C3_ID).not.toBeUndefined();
    expect(await DB.channelExists(C3_ID)).toEqual(true);
    expect(await DB.getChannelDisplay(C3_ID)).toEqual('server');
    expect(await DB.getChannelParticipants(C3_ID)).toEqual(new Set());
    expect(await DB.getChannelMessages(C3_ID)).toHaveLength(0);

    expect(await DB.addUserToJoinRequests(NonExistantID, C1_ID)).toEqual(false);
    expect(await DB.addUserToJoinRequests(UserB_ID, NonExistantID)).toEqual(false);
    expect(await DB.addUserToJoinRequests(UserB_ID, C1_ID)).toEqual(false);

    expect(await DB.getJoinRequests(C2_ID)).toEqual(new Set());
    expect(await DB.addUserToJoinRequests(UserB_ID, C2_ID)).toEqual(true);
    expect(await DB.getJoinRequests(C2_ID)).toEqual(new Set([UserB_ID]));

    expect(await DB.addUserToChannel(NonExistantID, C2_ID)).toEqual(false);
    expect(await DB.addUserToChannel(UserB_ID, NonExistantID)).toEqual(false);

    expect(await DB.hasPermission(UserB_ID, C2_ID)).toEqual(false);
    expect(await DB.getChannelParticipants(C2_ID)).toEqual(new Set([UserA_ID]));
    expect(await DB.addUserToChannel(UserB_ID, C2_ID)).toEqual(true);
    expect(await DB.hasPermission(UserB_ID, C2_ID)).toEqual(true);
    expect(await DB.getChannelParticipants(C2_ID)).toEqual(new Set([UserA_ID, UserB_ID]));
    expect(await DB.getJoinRequests(C2_ID)).toEqual(new Set());

    expect(await DB.removeUserFromChannel(NonExistantID, C1_ID)).toEqual(false);
    expect(await DB.removeUserFromChannel(UserA_ID, NonExistantID)).toEqual(false);
    expect(await DB.hasPermission(UserA_ID, C1_ID)).toEqual(true);
    expect(await DB.getChannelParticipants(C1_ID)).toEqual(new Set([UserA_ID, UserB_ID]));
    expect(await DB.removeUserFromChannel(UserA_ID, C1_ID)).toEqual(true);
    expect(await DB.hasPermission(UserA_ID, C1_ID)).toEqual(false);
    expect(await DB.getChannelParticipants(C1_ID)).toEqual(new Set([UserB_ID]));

    expect(await DB.changeChannelDisplay(NonExistantID, 'whyamIeventryingthis?!')).toEqual(false);
    expect(await DB.getChannelDisplay(C2_ID)).toEqual('database');
    expect(await DB.changeChannelDisplay(C2_ID, 'database v2')).toEqual(true);
    expect(await DB.getChannelDisplay(C2_ID)).toEqual('database v2');

    expect(await DB.channelExists(C1_ID)).toEqual(true);
    expect(await DB.removeUserFromChannel(UserB_ID, C1_ID)).toEqual(true);
    expect(await DB.channelExists(C1_ID)).toEqual(false);
  });

  it('removes Channels correctly while preserving consistency', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);
    DB.setFolderPath(savedump);

    const UserC_ID = (await DB.addUser('userC', 'userC', 'hashedPassC', 2500))!;

    await DB.addUserToJoinRequests(UserC_ID, C2_ID);
    expect(await DB.getJoinRequests(C2_ID)).toEqual(new Set([UserC_ID]));

    expect(await DB.removeChannel(NonExistantID)).toEqual(false);
    expect(await DB.removeChannel(C2_ID)).toEqual(true);

    expect((await DB.getUser(UserC_ID))!.joinRequests).toEqual(new Set());
    expect(await DB.channelExists(C2_ID)).toEqual(false);
    expect(await DB.getChannelDisplay(C2_ID)).toBeUndefined();
    expect(await DB.getMessagesArray()).toHaveLength(2);
    expect(await DB.getMessage(M2_ID)).toBeUndefined();
    expect((await DB.getUser(UserA_ID))!.channelIDs).toEqual(new Set([C1_ID]));
  });

  it('gets Message-attributes correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);

    expect(await DB.getMessage(NonExistantID)).toBeUndefined();
    expect(await DB.getMessage(M0_ID)).not.toBeUndefined();
    expect((await DB.getMessage(M0_ID))!._senderID).toEqual(UserA_ID);
  });

  it('adds Text- and FileMessages correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);
    DB.setFolderPath(savedump);

    const M3_ID = await DB.sendTextMessage(UserA_ID, C1_ID, 'Ik ben er weer!');
    expect(M3_ID).not.toBeUndefined();
    const M4_ID = await DB.sendTextMessage(UserB_ID, C1_ID, 'Welkom terug :D');
    expect(M4_ID).not.toBeUndefined();

    const file_name = 'funny_text.txt';
    const length = 7;
    const int8_array = new Uint8Array([1, 2, 2, 1, 3, 1, 2]);
    const freq_table = new Array<[string, number]>(['a', 1], ['b', 2], ['c', 3]);

    const M5_ID = await DB.sendFileMessage(
      UserB_ID,
      C1_ID,
      int8_array,
      length,
      freq_table,
      file_name,
      `${savedump}/5.json`,
    );
    expect(M5_ID).not.toBeUndefined();
    expect(M5_ID! > M4_ID!).toBeTruthy();

    expect(await DB.getFileFromDatabase(NonExistantID)).toBeUndefined();
    expect(await DB.getFileFromDatabase(M0_ID)).toBeUndefined();
    expect(await DB.getFileFromDatabase(M5_ID!)).not.toBeUndefined();
    const result: [Uint8Array, number, [string, number][], string] = (await DB.getFileFromDatabase(M5_ID!))!;

    expect(result[0]).toEqual(int8_array);
    expect(result[1]).toEqual(length);
    expect(result[2]).toEqual(freq_table);
    expect(result[3]).toEqual(file_name);
  });

  it('returns the correct Messages with MessageLookup', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);

    const result1 = await DB.messageLookup(C1_ID, 1, 'around', 1698849158000n);
    expect(result1).toHaveLength(1);
    expect(result1[0]!._id).toEqual(M0_ID);
    const result2 = await DB.messageLookup(C2_ID, 1, 'around', 1698849158000n);
    expect(result2).toHaveLength(1);
    expect(result2[0]!._id).toEqual(M2_ID);
    expect(await DB.messageLookup(C1_ID, -1, 'around', 1698849158000n)).toHaveLength(0);
    expect(await DB.messageLookup(NonExistantID, 1, 'around', 1698849158000n)).toHaveLength(0);
    const result3 = await DB.messageLookup(C1_ID, 500, 'around', 1698849158000n);
    expect(result3).toHaveLength(2);
    expect(result3[0]!._id).toEqual(M0_ID);
  });

  it('removes the correct empty channels and expired users', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);
    DB.setFolderPath(savedump);

    const C3_ID = (await DB.addChannel('server'))!;
    const UserC_ID = (await DB.addUser('userC', 'userC', 'hashedPassC', 2))!;
    expect(UserC_ID).not.toBeUndefined();

    const userC1 = await DB.getUserByEmail('userC');
    expect(userC1!.notified).toEqual(false);

    expect(await DB.removeEmptyChannels()).toEqual(new Set([C3_ID]));
    expect(await DB.verifyUsers()).toEqual(new Set(['userB']));

    expect(await DB.channelExists(C1_ID)).toEqual(true);
    expect(await DB.channelExists(C3_ID)).toEqual(false);
    expect(await DB.userExists(UserB_ID)).toEqual(false);
    expect(await DB.userExists(UserC_ID)).toEqual(true);
    const userC2 = await DB.getUser(UserC_ID);
    expect(userC2!.notified).toEqual(true);
  });

  it('updates correctly with tick()', async () => {
    const DB = new Database();
    expect(await DB.loadDB(db_path)).toEqual(true);
    DB.setFolderPath(savedump);

    const C3_ID = (await DB.addChannel('server'))!;
    const UserC_ID = (await DB.addUser('userC', 'userC', 'hashedPassC', 2))!;
    expect(UserC_ID).not.toBeUndefined();

    expect(await DB.tick());

    expect(await DB.channelExists(C1_ID)).toEqual(true);
    expect(await DB.channelExists(C3_ID)).toEqual(false);
    expect(await DB.userExists(UserB_ID)).toEqual(false);
    expect(await DB.userExists(UserC_ID)).toEqual(true);
  });

  //it('sends mails', async () => {
  //  const DB = new Database();

  //expect(await DB.sendTestMail()).toEqual(true);
  //});

  it('returns a username for deleted users', async () => {
    const db = new Database();

    expect(await db.getUsername(0n)).not.toBeUndefined();
  });
  it('adds a moderator', async () => {
    const db = new Database();
    expect(await db.loadDB(db_path)).toEqual(true);
    db.setFolderPath(savedump);

    const C5_ID = await db.addChannel('test')!;
    expect(await db.addModeratorToChannel(UserA_ID, C5_ID));

    expect((await db.getChannelModerators(C5_ID))!.has(UserA_ID));
  });
});
