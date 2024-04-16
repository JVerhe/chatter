// @author Borry Thomas
// @date 2024-04-02

import { it, expect, describe } from 'vitest';
import { Table } from './table.mjs';
import type { ChannelField, TextMessageField, UserField, ValueType } from './database-proto.mjs';
import { EntityChannel } from './entity-channel.mjs';
import { Entry } from './entry.mjs';
import type { TextMessage } from '../protocol/proto.mjs';
import { generateSnowflake } from '../protocol/common.mjs';

describe('Tables', () => {
  it('have correctly working getters and insert methods for channels', () => {
    const table = new Table<ChannelField>('channels');

    const values = new Map<ChannelField, ValueType>();
    const channelID = generateSnowflake();
    values.set('channelID', channelID);
    values.set('displayName', 'channelA');
    const entry1 = new Entry<ChannelField>(values);

    table.insert(channelID, entry1);

    const values2 = new Map<ChannelField, ValueType>();
    const channelID2 = channelID;
    values2.set('channelID', channelID2);
    values2.set('displayName', 'channelA');
    const entry2 = new Entry<ChannelField>(values2);

    const values3 = new Map<ChannelField, ValueType>();
    const channelID3 = generateSnowflake();
    values3.set('channelID', channelID3);
    values3.set('displayName', 'channelA');
    const entry3 = new Entry<ChannelField>(values3);

    for (const entry of table.get(channelID)!) expect(entry.equals(entry1)).toBe(true);
    for (const entry of table.get(channelID)!) expect(entry.equals(entry2)).toBe(true);
    for (const entry of table.get(channelID)!) expect(entry.equals(entry3)).toBe(false);
  });

  it('have correctly working getters and insert methods for text messages', () => {
    const table = new Table<TextMessageField>('channels');

    const values = new Map<TextMessageField, ValueType>();
    const messageID = generateSnowflake();
    values.set('messageID', messageID);
    values.set('content', 'test');
    values.set('timestamp', new Date(0));
    const entry1 = new Entry<TextMessageField>(values);

    table.insert(messageID, entry1);

    const values2 = new Map<TextMessageField, ValueType>();
    const messageID2 = messageID;
    values2.set('messageID', messageID2);
    values2.set('content', 'test');
    values2.set('timestamp', new Date(0));
    const entry2 = new Entry<TextMessageField>(values2);

    const values3 = new Map<TextMessageField, ValueType>();
    const messageID3 = generateSnowflake();
    values3.set('messageID', messageID3);
    values3.set('content', 'test');
    values3.set('timestamp', new Date(10));
    const entry3 = new Entry<TextMessageField>(values3);

    for (const entry of table.get(messageID)!) expect(entry.equals(entry1)).toBe(true);
    for (const entry of table.get(messageID)!) expect(entry.equals(entry2)).toBe(true);
    for (const entry of table.get(messageID)!) expect(entry.equals(entry3)).toBe(false);
  });

  it('have correctly working delete methods for channels', () => {
    const table = new Table<ChannelField>('channels');

    const values = new Map<ChannelField, ValueType>();
    const channelID = generateSnowflake();
    values.set('channelID', channelID);
    values.set('displayName', 'channelA');
    const entry1 = new Entry<ChannelField>(values);

    const values2 = new Map<ChannelField, ValueType>();
    const channelID2 = generateSnowflake();
    values2.set('channelID', channelID2);
    values2.set('displayName', 'channelB');
    const entry2 = new Entry<ChannelField>(values2);

    const valuesNonExisting = new Map<ChannelField, ValueType>();
    const channelIDNonExisting = 0n;
    valuesNonExisting.set('channelID', channelIDNonExisting);
    valuesNonExisting.set('displayName', 'nonExisting');
    const entryNonExisting = new Entry<ChannelField>(valuesNonExisting);

    const valuesNonExistingSameKey = new Map<ChannelField, ValueType>();
    const channelIDNonExistingSameKey = channelID2;
    valuesNonExistingSameKey.set('channelID', channelIDNonExistingSameKey);
    valuesNonExistingSameKey.set('displayName', 'nonExisting');
    const entryNonExistingSameKey = new Entry<ChannelField>(valuesNonExistingSameKey);

    const values3 = new Map<ChannelField, ValueType>();
    const channelID3 = generateSnowflake();
    values3.set('channelID', channelID3);
    values3.set('displayName', 'channelC');
    const entry3 = new Entry<ChannelField>(values3);

    const values3Copy = new Map<ChannelField, ValueType>();
    const channelID3Copy = channelID3;
    values3Copy.set('channelID', channelID3Copy);
    values3Copy.set('displayName', 'channelC');
    const entry3Copy = new Entry<ChannelField>(values3Copy);

    table.insert(channelID, entry1);
    table.insert(channelID2, entry2);
    table.insert(channelID3, entry3);

    for (const entry of table.get(channelID)!) expect(entry.equals(entry1)).toBe(true);
    for (const entry of table.get(channelID2)!) expect(entry.equals(entry2)).toBe(true);
    for (const entry of table.get(channelID3)!) expect(entry.equals(entry3)).toBe(true);

    table.delete(channelID, entry1);

    expect(table.get(channelID)).toBe(undefined);
    for (const entry of table.get(channelID2)!) expect(entry.equals(entry2)).toBe(true);
    for (const entry of table.get(channelID3)!) expect(entry.equals(entry3)).toBe(true);

    table.delete(channelIDNonExisting, entryNonExisting);

    expect(table.get(channelID)).toBe(undefined);
    for (const entry of table.get(channelID2)!) expect(entry.equals(entry2)).toBe(true);
    for (const entry of table.get(channelID3)!) expect(entry.equals(entry3)).toBe(true);

    table.delete(channelIDNonExistingSameKey, entryNonExistingSameKey);

    expect(table.get(channelID)).toBe(undefined);
    for (const entry of table.get(channelID2)!) expect(entry.equals(entry2)).toBe(true);
    for (const entry of table.get(channelID3)!) expect(entry.equals(entry3)).toBe(true);

    table.delete(channelID3Copy, entry3Copy);

    expect(table.get(channelID)).toBe(undefined);
    for (const entry of table.get(channelID2)!) expect(entry.equals(entry2)).toBe(true);
    expect(table.get(channelID3)).toBe(undefined);
  });

  it('have correctly working delete methods for text messages', () => {
    const table = new Table<TextMessageField>('channels');

    const values = new Map<TextMessageField, ValueType>();
    const messageID = generateSnowflake();
    values.set('messageID', messageID);
    values.set('content', 'test1');
    values.set('timestamp', new Date(0));
    const entry1 = new Entry<TextMessageField>(values);

    const values2 = new Map<TextMessageField, ValueType>();
    const messageID2 = generateSnowflake();
    values2.set('messageID', messageID2);
    values2.set('content', 'test2');
    values2.set('timestamp', new Date(5));
    const entry2 = new Entry<TextMessageField>(values2);

    const valuesNonExisting = new Map<TextMessageField, ValueType>();
    const messageIDNonExisting = 0n;
    valuesNonExisting.set('messageID', messageIDNonExisting);
    valuesNonExisting.set('content', 'nonExisting');
    valuesNonExisting.set('timestamp', new Date(5));
    const entryNonExisting = new Entry<TextMessageField>(valuesNonExisting);

    const valuesNonExistingSameKey = new Map<TextMessageField, ValueType>();
    const messageIDNonExistingSameKey = messageID2;
    valuesNonExistingSameKey.set('messageID', messageIDNonExistingSameKey);
    valuesNonExistingSameKey.set('content', 'nonExisting');
    valuesNonExistingSameKey.set('timestamp', new Date(5));
    const entryNonExistingSameKey = new Entry<TextMessageField>(valuesNonExistingSameKey);

    const values3 = new Map<TextMessageField, ValueType>();
    const messageID3 = generateSnowflake();
    values3.set('messageID', messageID3);
    values3.set('content', 'test3');
    values3.set('timestamp', new Date(10));
    const entry3 = new Entry<TextMessageField>(values3);

    const values3Copy = new Map<TextMessageField, ValueType>();
    const messageID3Copy = messageID3;
    values3Copy.set('messageID', messageID3Copy);
    values3Copy.set('content', 'test3');
    values3Copy.set('timestamp', new Date(10));
    const entry3Copy = new Entry<TextMessageField>(values3Copy);

    table.insert(messageID, entry1);
    table.insert(messageID2, entry2);
    table.insert(messageID3, entry3);

    for (const entry of table.get(messageID)!) expect(entry.equals(entry1)).toBe(true);
    for (const entry of table.get(messageID2)!) expect(entry.equals(entry2)).toBe(true);
    for (const entry of table.get(messageID3)!) expect(entry.equals(entry3)).toBe(true);

    table.delete(messageID, entry1);

    expect(table.get(messageID)).toBe(undefined);
    for (const entry of table.get(messageID2)!) expect(entry.equals(entry2)).toBe(true);
    for (const entry of table.get(messageID3)!) expect(entry.equals(entry3)).toBe(true);

    table.delete(messageIDNonExisting, entryNonExisting);

    expect(table.get(messageID)).toBe(undefined);
    for (const entry of table.get(messageID2)!) expect(entry.equals(entry2)).toBe(true);
    for (const entry of table.get(messageID3)!) expect(entry.equals(entry3)).toBe(true);

    table.delete(messageIDNonExistingSameKey, entryNonExistingSameKey);

    expect(table.get(messageID)).toBe(undefined);
    for (const entry of table.get(messageID2)!) expect(entry.equals(entry2)).toBe(true);
    for (const entry of table.get(messageID3)!) expect(entry.equals(entry3)).toBe(true);

    table.delete(messageID3Copy, entry3Copy);

    expect(table.get(messageID)).toBe(undefined);
    for (const entry of table.get(messageID2)!) expect(entry.equals(entry2)).toBe(true);
    expect(table.get(messageID3)).toBe(undefined);
  });
});
