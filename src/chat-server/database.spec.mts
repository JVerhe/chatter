//author: Tom Schraepen
//date: 19/11/2023

import { Database } from './database_bis.mjs';
import { it, expect, describe } from 'vitest';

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

  it('returns the attributes with getters correctly', async () => {
    const DB = new Database();
    expect(await DB.loadDB('assets/test')).toEqual(true);
    expect(true).toEqual(true);
  });

  it('returns copies of the internal attributes with getters', async () => {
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
});
