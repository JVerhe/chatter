//author: Florian De Smedt
//date: 30/10/2023

import { expect, describe, it, vi } from 'vitest';
import { User } from './user.mjs';

describe('ChatServer', () => {
  it('Constructor, getters and setters of user works correctly', async () => {});

  const userName = 'Bart';
  const email = 'bart.mertens@telenet.be';
  const testDate1 = new Date(8.64e15);
  const testDate2 = new Date(6.64e15);
  const lastSeenUtcTimestamp = testDate1;
  const hashedPass = 'abc';
  const channelIds = new Set([2, 3]);
  const selfDestructAtUtcTimestamp = testDate2;
  const user: User = new User(
    userName,
    email,
    lastSeenUtcTimestamp,
    hashedPass,
    channelIds,
    selfDestructAtUtcTimestamp,
  );
  expect(user.getUserName()).toEqual('Bart');
  expect(user.getEmail()).toEqual('bart.mertens@telenet.be');
  expect(user.getLastSeenUtcTimestamp()).toEqual(testDate1);
  expect(user.getHashedPass()).toEqual('abc');
  expect(user.getChannelIds()).toEqual(new Set([2, 3]));
  expect(user.getSelfDestructAtUtcTimestamp()).toEqual(testDate2);

  it('Add and remove Channel ID works', async () => {});
  user.addChannelId(5);
  expect(user.getChannelIds()).toEqual(new Set([2, 3, 5]));
  user.removeChannelId(3);
  expect(user.getChannelIds()).toEqual(new Set([2, 5]));
});
