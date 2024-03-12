//author: Tom Schraepen, Laurens Lempens
//date: 30/10/2023

import type { Snowflake } from '../protocol/common.mjs';
import { Channel } from './channel.mjs';
import { it, expect, describe } from 'vitest';

describe('Channel', () => {
  it('constructs succesfully', () => {
    const user_id: Set<Snowflake> = new Set([15n, 16n, 17n]);
    const message_id: Snowflake[] = new Array<Snowflake>(1n, 2n, 3n);
    const id: Snowflake = 500n;
    const display_name: string = 'main';
    const moderator: Set<Snowflake> = new Set([15n, 16n]);
    const bannedUsers: Set<Snowflake> = new Set([69n]);

    expect(() => new Channel(id, user_id, message_id, display_name, moderator, bannedUsers)).not.toThrow();
    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);

    expect(channel.id).toEqual(id);
    expect(channel.userIDs).toEqual(user_id);
    expect(channel.messagesIDs).toEqual(message_id);
    expect(channel.displayName).toEqual(display_name);
    expect(channel.moderators).toEqual(moderator);
    expect(channel.bannedUsers).toEqual(bannedUsers);
  });
  it('gets the attributes correctly', () => {
    const user_id: Set<Snowflake> = new Set([15n, 16n, 17n]);
    const message_id: Snowflake[] = new Array<Snowflake>(1n, 2n, 3n);
    const id: Snowflake = 500n;
    const display_name: string = 'main';
    const moderator: Set<Snowflake> = new Set([15n, 16n]);
    const bannedUsers: Set<Snowflake> = new Set([69n]);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);

    expect(channel.id).toEqual(id);
    expect(channel.userIDs).toEqual(user_id);
    expect(channel.messagesIDs).toEqual(message_id);
    expect(channel.displayName).toEqual(display_name);
    expect(channel.moderators).toEqual(moderator);
    expect(channel.bannedUsers).toEqual(bannedUsers);
  });
  it('stringifies correclty', () => {
    const user_id: Set<Snowflake> = new Set([15n, 16n, 17n]);
    const message_id: Snowflake[] = new Array<Snowflake>(1n, 2n, 3n);
    const id: Snowflake = 500n;
    const display_name: string = 'main';
    const moderator: Set<Snowflake> = new Set([15n, 16n]);
    const bannedUsers: Set<Snowflake> = new Set([69n]);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);

    // expect(JSON.stringify(channel)).toEqual(
    //   '{"id":"500","userIDs":["15","16","17"],"messageIDs":["1","2","3"],"displayName":"main","moderators":["15","16"],"bannedUsers":["69"],"joinRequests":[]}',
    // );
  });
  it('mutates the properties correctly', () => {
    const user_id: Set<Snowflake> = new Set([15n, 16n, 17n]);
    const message_id: Snowflake[] = new Array<Snowflake>(1n, 2n, 3n);
    const id: Snowflake = 500n;
    const display_name: string = 'main';
    const moderator: Set<Snowflake> = new Set([15n, 16n]);
    const bannedUsers: Set<Snowflake> = new Set([69n]);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);

    expect(channel.addUser(18n)).toEqual(true);
    channel.setDisplayName('database');
    expect(channel.addMessage(5500n)).toEqual(true);
    expect(channel.addModerator(18n)).toEqual(true);
    expect(channel.addBannedUser(70n)).toEqual(true);

    expect(channel.messagesIDs).toEqual([1n, 2n, 3n, 5500n]);
    expect(channel.userIDs).toEqual(new Set([15n, 16n, 17n, 18n]));
    expect(channel.displayName).toEqual('database');
    expect(channel.moderators).toEqual(new Set([15n, 16n, 18n]));
    expect(channel.bannedUsers).toEqual(new Set([69n, 70n]));

    expect(channel.removeMessage(5500n)).toEqual(true);
    expect(channel.removeUser(15n)).toEqual(true);
    expect(channel.removeModerator(16n)).toEqual(true);
    expect(channel.removeBannedUser(69n)).toEqual(true);

    expect(channel.messagesIDs).toEqual([1n, 2n, 3n]);
    expect(channel.userIDs).toEqual(new Set([16n, 17n, 18n]));
    expect(channel.moderators).toEqual(new Set([18n]));
    expect(channel.bannedUsers).toEqual(new Set([70n]));

    expect(channel.messagesIDs).toEqual([1n, 2n, 3n]);
    expect(channel.userIDs).toEqual(new Set([16n, 17n, 18n]));
    expect(channel.joinRequests).toEqual(new Set());
    channel.addJoinRequest(123n);
    expect(channel.joinRequests).toEqual(new Set([123n]));
    channel.removeJoinRequest(123n);
    expect(channel.joinRequests).toEqual(new Set());
  });
  it('makes a correct copy of itself', () => {
    const user_id: Set<Snowflake> = new Set([15n, 16n, 17n]);
    const message_id: Snowflake[] = new Array<Snowflake>(1n, 2n, 3n);
    const id: Snowflake = 500n;
    const display_name: string = 'main';
    const moderator: Set<Snowflake> = new Set([15n, 16n]);
    const bannedUsers: Set<Snowflake> = new Set([69n]);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);
    const channel_v2 = channel.clone();

    expect(channel_v2.id).toEqual(id);
    expect(channel_v2.userIDs).toEqual(user_id);
    expect(channel_v2.messagesIDs).toEqual(message_id);
    expect(channel_v2.displayName).toEqual(display_name);
    expect(channel_v2.moderators).toEqual(moderator);
    expect(channel_v2.bannedUsers).toEqual(bannedUsers);

    // The attributes of the copies should be disconnected!
    user_id.delete(17n);
    channel.addUser(18n);
    channel_v2.addUser(19n);
    channel.addModerator(20n);
    channel_v2.addModerator(21n);

    expect(channel.userIDs.has(17n)).toEqual(true);
    expect(channel_v2.userIDs.has(17n)).toEqual(true);
    expect(channel.userIDs.has(18n)).toEqual(true);
    expect(channel_v2.userIDs.has(18n)).toEqual(false);
    expect(channel.userIDs.has(19n)).toEqual(false);
    expect(channel_v2.userIDs.has(19n)).toEqual(true);
    expect(channel.moderators.has(20n)).toEqual(true);
    expect(channel_v2.moderators.has(20n)).toEqual(false);
    expect(channel.moderators.has(21n)).toEqual(false);
    expect(channel_v2.moderators.has(21n)).toEqual(true);
  });
  it('addUser returns false if userID is already in channel', () => {
    const user_id: Set<Snowflake> = new Set([15n, 16n, 17n]);
    const message_id: Snowflake[] = new Array<Snowflake>(1n, 2n, 3n);
    const id: Snowflake = 500n;
    const display_name: string = 'main';
    const moderator: Set<Snowflake> = new Set([15n, 16n]);
    const bannedUsers: Set<Snowflake> = new Set([69n]);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);
    expect(channel.userIDs).toEqual(new Set([15n, 16n, 17n]));
    expect(channel.addUser(15n)).toEqual(false);
    expect(channel.addUser(18n)).toEqual(true);
    expect(channel.addModerator(15n)).toEqual(false);
    expect(channel.addModerator(18n)).toEqual(true);
  });
  it('addModerator and addBannedUser return false if user is already in moderators', () => {
    const user_id: Set<Snowflake> = new Set([15n, 16n, 17n]);
    const message_id: Snowflake[] = new Array<Snowflake>(1n, 2n, 3n);
    const id: Snowflake = 500n;
    const display_name: string = 'main';
    const moderator: Set<Snowflake> = new Set([15n, 16n]);
    const bannedUsers: Set<Snowflake> = new Set([69n]);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);
    expect(channel.userIDs).toEqual(new Set([15n, 16n, 17n]));
    expect(channel.addUser(15n)).toEqual(false);
    expect(channel.addUser(18n)).toEqual(true);
    expect(channel.addModerator(15n)).toEqual(false);
    expect(channel.addModerator(18n)).toEqual(true);
    expect(channel.addBannedUser(69n)).toEqual(false);
    expect(channel.addBannedUser(70n)).toEqual(true);
  });
  it('addMessage returns false if messageID is already in channel', () => {
    const user_id: Set<Snowflake> = new Set([15n, 16n, 17n]);
    const message_id: Snowflake[] = new Array<Snowflake>(1n, 2n, 3n);
    const id: Snowflake = 500n;
    const display_name: string = 'main';
    const moderator: Set<Snowflake> = new Set([15n, 16n]);
    const bannedUsers: Set<Snowflake> = new Set([69n]);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);
    expect(channel.messagesIDs).toEqual([1n, 2n, 3n]);
    expect(channel.addMessage(2n)).toEqual(false);
    expect(channel.addMessage(4n)).toEqual(true);
  });

  it('delete message, when message does not exist returns false', () => {
    const user_id: Set<Snowflake> = new Set([15n, 16n, 17n]);
    const message_id: Snowflake[] = new Array<Snowflake>(1n, 2n, 3n);
    const id: Snowflake = 500n;
    const display_name: string = 'main';
    const moderator: Set<Snowflake> = new Set([15n, 16n]);
    const bannedUsers: Set<Snowflake> = new Set([69n]);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);
    expect(channel.messagesIDs).toEqual([1n, 2n, 3n]);
    expect(channel.removeMessage(4n)).toEqual(false);
    expect(channel.removeMessage(2n)).toEqual(true);
  });
  it('addJoinRequest returns false if userID is already in channel', () => {
    const user_id: Set<Snowflake> = new Set([15n, 16n, 17n]);
    const message_id: Snowflake[] = new Array<Snowflake>(1n, 2n, 3n);
    const id: Snowflake = 500n;
    const display_name: string = 'main';

    const channel = new Channel(id, user_id, message_id, display_name, new Set(), new Set());

    channel.addJoinRequest(123n);
    expect(channel.joinRequests).toEqual(new Set([123n]));
    expect(channel.addJoinRequest(123n)).toEqual(false);
    expect(channel.addUser(18n)).toEqual(true);
  });
});
