//@author Titeca Robbe, Borry Thomas

import { it, expect, describe, assert } from 'vitest';
import { Table } from './table.mjs';
import { Entry } from './entry.mjs';

import type { ValueType, UserField, ChannelField } from './database-proto.mjs';
import { Database } from './database.mjs';
import { generateSnowflake } from '../protocol/common.mjs';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

describe('Table', () => {
  it('Correctly constructs and saves a database', async () => {
    const tempdir = await mkdtemp(join(tmpdir(), 'chatter-testdb-'));
    const database = new Database(join(tempdir, 'database.cbor'));

    // Users
    const userValues1 = new Map<UserField, ValueType>();
    const userID = generateSnowflake();
    userValues1.set('userID', userID);
    userValues1.set('email', 'test@email.com');
    userValues1.set('username', 'testusername');
    userValues1.set('selfDestructAtUtcTimestamp', 'timestamp1');
    userValues1.set('lastSeenUtcTimestamp', 'timestamp2');
    userValues1.set('password', 'w8woord');
    userValues1.set('notified', true);

    database.getTable('users').insert(userID, new Entry<UserField>(userValues1));

    const userValues2 = new Map<UserField, ValueType>();
    const userID2 = generateSnowflake();
    userValues1.set('userID', userID2);
    userValues2.set('email', 'test2@email.com');
    userValues2.set('username', 'testusername2');
    userValues2.set('selfDestructAtUtcTimestamp', 'timestamp2.1');
    userValues2.set('lastSeenUtcTimestamp', 'timestamp2.2');
    userValues2.set('password', 'w8woord2');
    userValues2.set('notified', true);

    database.getTable('users').insert(userID2, new Entry<UserField>(userValues2));

    // Channels
    const channelValues1 = new Map<ChannelField, ValueType>();
    const channelID = generateSnowflake();
    channelValues1.set('channelID', channelID);
    channelValues1.set('displayName', 'testChannel');

    database.getTable('channels').insert(channelID, new Entry<ChannelField>(channelValues1));

    // Commit Database To File
    await database.commit();
  });
});
