//author: Florian De Smedt
//date: 30/10/2023

import { expect, describe, it } from 'vitest';
import { User } from './user.mjs';

describe('User', () => {
  it('works correctly', () => {
    const userName = 'Bart';
    const email = 'bart.mertens@telenet.be';
    const testDate1 = new Date(8.64e15);
    const testDate2 = new Date(6.64e15);
    const lastSeenUtcTimestamp = testDate1;
    const hashedPass = 'abc';
    const channelIds = [2, 3];
    const selfDestructAtUtcTimestamp = testDate2;
    const user: User = new User(
      userName,
      email,
      lastSeenUtcTimestamp,
      hashedPass,
      channelIds,
      selfDestructAtUtcTimestamp,
    );
    expect(user.username).toEqual('Bart');
    expect(user.email).toEqual('bart.mertens@telenet.be');
    expect(user.lastSeenUtcTimestamp).toEqual(testDate1);
    expect(user.hashedPass).toEqual('abc');
    expect(user.channelIDs).toEqual([2, 3]);
    expect(user.SelfDestructAtUtcTimestamp).toEqual(testDate2);

    user.setUsername('xX_Bart_Xx');
    expect(user.username).toEqual('xX_Bart_Xx');
    user.setLastSeenUtcTimestamp(new Date(5));
    expect(user.lastSeenUtcTimestamp).toEqual(new Date(5));
    user.setHashedPass('hashedPassWord');
    expect(user.hashedPass).toEqual('hashedPassWord');
    user.setSelfDestructAtUtcTimestamp(new Date(6));
    expect(user.SelfDestructAtUtcTimestamp).toEqual(new Date(6));
  });
  it('adds and removes ChannelIDs correctly', () => {
    const userName = 'Bart';
    const email = 'bart.mertens@telenet.be';
    const testDate1 = new Date(8.64e15);
    const testDate2 = new Date(6.64e15);
    const lastSeenUtcTimestamp = testDate1;
    const hashedPass = 'abc';
    const channelIds = [2, 3];
    const selfDestructAtUtcTimestamp = testDate2;
    const user: User = new User(
      userName,
      email,
      lastSeenUtcTimestamp,
      hashedPass,
      channelIds,
      selfDestructAtUtcTimestamp,
    );
    user.addChannelID(5);
    expect(user.channelIDs).toEqual([2, 3, 5]);
    user.removeChannelID(3);
    expect(user.channelIDs).toEqual([2, 5]);
    user.setChannelIDs([3, 4, 5]);
    expect(user.channelIDs).toEqual([3, 4, 5]);
  });
  it('stringifies correctly', () => {
    const userName = 'Bart';
    const email = 'bart.mertens@telenet.be';
    const testDate1 = new Date(8.64e15);
    const testDate2 = new Date(6.64e15);
    const lastSeenUtcTimestamp = testDate1;
    const hashedPass = 'abc';
    const channelIds = [2, 3];
    const selfDestructAtUtcTimestamp = testDate2;
    const user: User = new User(
      userName,
      email,
      lastSeenUtcTimestamp,
      hashedPass,
      channelIds,
      selfDestructAtUtcTimestamp,
    );
    expect(JSON.stringify(user)).toEqual(
      '{"username":"Bart","email":"bart.mertens@telenet.be","lastSeenUtcTimestamp":"+275760-09-13T00:00:00.000Z","hashedPass":"abc","channelIDs":[2,3],"selfDestructAtUtcTimestamp":"+212383-03-23T20:26:40.000Z"}',
    );
  });
});
