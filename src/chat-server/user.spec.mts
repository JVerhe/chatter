//author: Florian De Smedt
//date: 30/10/2023

import { expect, describe, it, vi } from 'vitest';
import { User } from './user.mjs';

describe('ChatServer', () => {
  it('Constructor, getters and setters of user works correctly', async () => {});

  const user_name = 'Bart';
  const email = 'bart.mertens@telenet.be';
  const last_seen_utc_timestamp = new Date(8.64e15);
  const hashed_pass = 'abc';
  const channelIds = [2, 3];
  const self_destruct_at_utc_timestamp = new Date(6.64e15);
  const user: User = new User(
    user_name,
    email,
    last_seen_utc_timestamp,
    hashed_pass,
    channelIds,
    self_destruct_at_utc_timestamp,
  );
  expect(user.getUserName()).toEqual('Bart');
});
