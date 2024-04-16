// @author Borry Thomas
// @date 2024-04-02

import { it, expect, describe } from 'vitest';
import { Entry } from './entry.mjs';
import type { ChannelField, TextMessageField, UserField, ValueType } from './database-proto.mjs';

describe('The equals function works correctly', () => {
  it('for channels', () => {
    const values1 = new Map<ChannelField, ValueType>();
    values1.set('channelID', 1);
    values1.set('displayName', 'test');
    const entry1 = new Entry<ChannelField>(values1);

    const values2 = new Map<ChannelField, ValueType>();
    values2.set('channelID', 1);
    values2.set('displayName', 'test');
    const entry2 = new Entry<ChannelField>(values2);

    const values3 = new Map<ChannelField, ValueType>();
    values3.set('channelID', 1);
    values3.set('displayName', 't');
    const entry3 = new Entry<ChannelField>(values3);

    expect(entry1.equals(entry2)).toBe(true);
    expect(entry1.equals(entry3)).toBe(false);
  });
  it('for users', () => {
    const values1 = new Map<UserField, ValueType>();
    values1.set('email', 'userA');
    values1.set('username', 'userA');
    values1.set('selfDestructAtUtcTimestamp', new Date(10));
    values1.set('lastSeenUtcTimestamp', new Date(10));
    values1.set('password', 'secret');
    values1.set('notified', true);
    const entry1 = new Entry<UserField>(values1);

    const values2 = new Map<UserField, ValueType>();
    values2.set('email', 'userA');
    values2.set('username', 'userA');
    values2.set('selfDestructAtUtcTimestamp', new Date(10));
    values2.set('lastSeenUtcTimestamp', new Date(10));
    values2.set('password', 'secret');
    values2.set('notified', true);
    const entry2 = new Entry<UserField>(values2);

    const values3 = new Map<UserField, ValueType>();
    values3.set('email', 'userA');
    values3.set('username', 'userA');
    values3.set('selfDestructAtUtcTimestamp', new Date(10));
    values3.set('lastSeenUtcTimestamp', new Date(20));
    values3.set('password', 'secret');
    values3.set('notified', true);
    const entry3 = new Entry<UserField>(values3);

    expect(entry1.equals(entry2)).toBe(true);
    expect(entry1.equals(entry3)).toBe(false);
  });

  it('for text messages', () => {
    const values1 = new Map<TextMessageField, ValueType>();
    values1.set('messageID', 0);
    values1.set('content', 'test');
    values1.set('timestamp', new Date(0));
    const entry1 = new Entry<TextMessageField>(values1);

    const values2 = new Map<TextMessageField, ValueType>();
    values2.set('messageID', 0);
    values2.set('content', 'test');
    values2.set('timestamp', new Date(0));
    const entry2 = new Entry<TextMessageField>(values2);

    const values3 = new Map<TextMessageField, ValueType>();
    values3.set('messageID', 0);
    values3.set('content', 'test');
    values3.set('timestamp', new Date(10));
    const entry3 = new Entry<TextMessageField>(values3);

    expect(entry1.equals(entry2)).toBe(true);
    expect(entry1.equals(entry3)).toBe(false);
  });
});
