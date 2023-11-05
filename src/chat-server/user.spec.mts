//author: Florian De Smedt
//date: 30/10/2023

import { expect, describe, it, vi } from 'vitest';
import { User } from './user.mjs';

describe('ChatServer', () => {
  it('Constructor, getters and setters of user works correctly', async () => {});

  const user_name = 'Bart';
  const email = 'bart.mertens@telenet.be';
  const testDate1 = new Date(8.64e15);
  const testDate2 = new Date(6.64e15);
  const last_seen_utc_timestamp = testDate1;
  const hashed_pass = 'abc';
  const channelIds = [2, 3];
  const self_destruct_at_utc_timestamp = testDate2;
  const user: User = new User(
    user_name,
    email,
    last_seen_utc_timestamp,
    hashed_pass,
    channelIds,
    self_destruct_at_utc_timestamp,
  );
  expect(user.getUserName()).toEqual('Bart');
  expect(user.getEmail()).toEqual('bart.mertens@telenet.be');
  expect(user.getLastSeenUtcTimestamp()).toEqual(testDate1);
  expect(user.getHashedPass()).toEqual('abc');
  expect(user.getChannelIds()).toEqual([2, 3]);
  expect(user.getSelfDestructAtUtcTimestamp()).toEqual(testDate2);
});
