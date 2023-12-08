//author: Florian De Smedt, Schraepen Tom
//date: 30/10/2023

import { expect, describe, it } from 'vitest';
import { User } from './user.mjs';

describe('User', () => {
  it('constructs and gets attributes correctly', () => {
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
      true,
      new Set(),
      5,
    );
    expect(user.username).toEqual('Bart');
    expect(user.email).toEqual('bart.mertens@telenet.be');
    expect(user.lastSeenUtcTimestamp).toEqual(testDate1);
    expect(user.hashedPass).toEqual('abc');
    expect(user.channelIDs).toEqual(new Set([2, 3]));
    expect(user.activeChannel).toEqual(null);
    expect(user.selfDestructAtUtcTimestamp).toEqual(testDate2);
    expect(user.notified).toEqual(true);

    expect(user.setActiveChannel(2)).toEqual(true);
    expect(user.activeChannel).toEqual(2);
    expect(user.setActiveChannel(200)).toEqual(false);
    expect(user.activeChannel).toEqual(2);
    expect(user.setActiveChannel(null)).toEqual(true);
    expect(user.activeChannel).toEqual(null);

    expect(user.setNotified(false));
    expect(user.notified).toEqual(false);

    user.setUsername('xX_Bart_Xx');
    expect(user.username).toEqual('xX_Bart_Xx');
    user.setLastSeenUtcTimestamp(new Date(5));
    expect(user.lastSeenUtcTimestamp).toEqual(new Date(5));
    user.setHashedPass('hashedPassWord');
    expect(user.hashedPass).toEqual('hashedPassWord');
    user.setSelfDestructAtUtcTimestamp(new Date(6));
    expect(user.selfDestructAtUtcTimestamp).toEqual(new Date(6));
  });
  it('adds and removes ChannelIDs correctly', () => {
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
      false,
      new Set(),
      3,
    );
    user.addChannelID(5);
    expect(user.channelIDs).toEqual(new Set([2, 3, 5]));
    expect(user.activeChannel).toEqual(3);
    user.removeChannelID(3);
    expect(user.channelIDs).toEqual(new Set([2, 5]));
    expect(user.activeChannel).toEqual(null);
    user.setChannelIDs(new Set([3, 4, 5]));
    expect(user.channelIDs).toEqual(new Set([3, 4, 5]));
    expect(user.activeChannel).toEqual(null);
  });
  it('stringifies correctly', () => {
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
      true,
      new Set(),
      2,
    );
    expect(JSON.stringify(user)).toEqual(
      '{"username":"Bart","email":"bart.mertens@telenet.be","lastSeenUtcTimestamp":"+275760-09-13T00:00:00.000Z","hashedPass":"abc","channelIDs":[2,3],"selfDestructAtUtcTimestamp":"+212383-03-23T20:26:40.000Z","notified":true,"activeChannel":2,"joinRequests":[]}',
    );
    user.setActiveChannel(null);
    expect(JSON.stringify(user)).toEqual(
      '{"username":"Bart","email":"bart.mertens@telenet.be","lastSeenUtcTimestamp":"+275760-09-13T00:00:00.000Z","hashedPass":"abc","channelIDs":[2,3],"selfDestructAtUtcTimestamp":"+212383-03-23T20:26:40.000Z","notified":true,"activeChannel":null,"joinRequests":[]}',
    );
  });
  it('clones correctly', () => {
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
      true,
      new Set(),
    );

    const user_v2: User = user.clone();

    expect(user_v2.username).toEqual('Bart');
    expect(user_v2.email).toEqual('bart.mertens@telenet.be');
    expect(user_v2.lastSeenUtcTimestamp).toEqual(testDate1);
    expect(user_v2.hashedPass).toEqual('abc');
    expect(user_v2.channelIDs).toEqual(new Set([2, 3]));
    expect(user_v2.activeChannel).toEqual(null);
    expect(user_v2.notified).toEqual(true);
    expect(user_v2.selfDestructAtUtcTimestamp).toEqual(testDate2);
  });

  it('changes the activeChannel to NULL if it is missing from the new Set', () => {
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
      false,
      new Set(),
    );

    user.setActiveChannel(2);
    expect(user.activeChannel).toEqual(2);
    expect(user.channelIDs).toEqual(new Set([2, 3]));

    user.setChannelIDs(new Set([1, 3]));

    expect(user.channelIDs).toEqual(new Set([1, 3]));
    expect(user.activeChannel).toEqual(null);
  });
  it('add user to channel that he is already a part of returns false', () => {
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
      false,
      new Set(),
    );
    expect(user.channelIDs).toEqual(new Set([2, 3]));
    expect(user.addChannelID(2)).toEqual(false);
    expect(user.addChannelID(4)).toEqual(true);
  });
  it('add and removes join request correctly', () => {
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
      false,
      new Set(),
      3,
    );
    user.addJoinRequest(1);
    expect(user.joinRequests).toEqual(new Set([1]));
    user.addJoinRequest(4);
    expect(user.joinRequests).toEqual(new Set([1, 4]));
    user.removeJoinRequest(1);
    expect(user.joinRequests).toEqual(new Set([4]));
    user.removeJoinRequest(4);
    expect(user.joinRequests).toEqual(new Set());
  });
});
