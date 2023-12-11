//author: Tom Schraepen, Laurens Lempens
//date: 30/10/2023

import { Channel } from './channel.mjs';
import { it, expect, describe } from 'vitest';

describe('Channel', () => {
  it('constructs succesfully', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);
    const bannedUsers: Set<string> = new Set(['k@be']);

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
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);
    const bannedUsers: Set<string> = new Set(['k@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);

    expect(channel.id).toEqual(id);
    expect(channel.userIDs).toEqual(user_id);
    expect(channel.messagesIDs).toEqual(message_id);
    expect(channel.displayName).toEqual(display_name);
    expect(channel.moderators).toEqual(moderator);
    expect(channel.bannedUsers).toEqual(bannedUsers);
  });
  it('stringifies correclty', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);
    const bannedUsers: Set<string> = new Set(['k@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);

    expect(JSON.stringify(channel)).toEqual(
      '{"id":500,"userIDs":["a@be","b@be","c@be"],"messageIDs":[1,2,3],"displayName":"main","moderators":["a@be","b@be"],"bannedUsers":["k@be"],"joinRequests":[]}',
    );
  });
  it('mutates the properties correctly', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);
    const bannedUsers: Set<string> = new Set(['k@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);

    expect(channel.addUser('gren@dine')).toEqual(true);
    channel.setDisplayName('database');
    expect(channel.addMessage(5500)).toEqual(true);
    expect(channel.addModerator('gren@dine')).toEqual(true);
    expect(channel.addBannedUser('l@be')).toEqual(true);

    expect(channel.messagesIDs).toEqual([1, 2, 3, 5500]);
    expect(channel.userIDs).toEqual(new Set(['a@be', 'b@be', 'c@be', 'gren@dine']));
    expect(channel.displayName).toEqual('database');
    expect(channel.moderators).toEqual(new Set(['a@be', 'b@be', 'gren@dine']));
    expect(channel.bannedUsers).toEqual(new Set(['k@be', 'l@be']));

    expect(channel.removeMessage(5500)).toEqual(true);
    expect(channel.removeUser('a@be')).toEqual(true);
    expect(channel.removeModerator('b@be')).toEqual(true);
    expect(channel.removeBannedUser('k@be')).toEqual(true);

    expect(channel.messagesIDs).toEqual([1, 2, 3]);
    expect(channel.userIDs).toEqual(new Set(['b@be', 'c@be', 'gren@dine']));
    expect(channel.moderators).toEqual(new Set(['gren@dine']));
    expect(channel.bannedUsers).toEqual(new Set(['l@be']));

    expect(channel.messagesIDs).toEqual([1, 2, 3]);
    expect(channel.userIDs).toEqual(new Set(['b@be', 'c@be', 'gren@dine']));
    expect(channel.joinRequests).toEqual(new Set());
    channel.addJoinRequest('Bart.Mertens@telenet.be');
    expect(channel.joinRequests).toEqual(new Set(['Bart.Mertens@telenet.be']));
    channel.removeJoinRequest('Bart.Mertens@telenet.be');
    expect(channel.joinRequests).toEqual(new Set());
  });
  it('makes a correct copy of itself', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);
    const bannedUsers: Set<string> = new Set(['k@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);
    const channel_v2 = channel.clone();

    expect(channel_v2.id).toEqual(id);
    expect(channel_v2.userIDs).toEqual(user_id);
    expect(channel_v2.messagesIDs).toEqual(message_id);
    expect(channel_v2.displayName).toEqual(display_name);
    expect(channel_v2.moderators).toEqual(moderator);
    expect(channel_v2.bannedUsers).toEqual(bannedUsers);

    // The attributes of the copies should be disconnected!
    user_id.delete('c@be');
    channel.addUser('d@be');
    channel_v2.addUser('e@be');
    channel.addModerator('f@be');
    channel_v2.addModerator('g@be');

    expect(channel.userIDs.has('c@be')).toEqual(true);
    expect(channel_v2.userIDs.has('c@be')).toEqual(true);
    expect(channel.userIDs.has('d@be')).toEqual(true);
    expect(channel_v2.userIDs.has('d@be')).toEqual(false);
    expect(channel.userIDs.has('e@be')).toEqual(false);
    expect(channel_v2.userIDs.has('e@be')).toEqual(true);
    expect(channel.moderators.has('f@be')).toEqual(true);
    expect(channel_v2.moderators.has('f@be')).toEqual(false);
    expect(channel.moderators.has('g@be')).toEqual(false);
    expect(channel_v2.moderators.has('g@be')).toEqual(true);
  });
  it('addUser returns false if userID is already in channel', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);
    const bannedUsers: Set<string> = new Set(['k@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);
    expect(channel.userIDs).toEqual(new Set(['a@be', 'b@be', 'c@be']));
    expect(channel.addUser('a@be')).toEqual(false);
    expect(channel.addUser('d@be')).toEqual(true);
    expect(channel.addModerator('a@be')).toEqual(false);
    expect(channel.addModerator('d@be')).toEqual(true);
  });
  it('addModerator and addBannedUser return false if user is already in moderators', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);
    const bannedUsers: Set<string> = new Set(['k@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);
    expect(channel.userIDs).toEqual(new Set(['a@be', 'b@be', 'c@be']));
    expect(channel.addUser('a@be')).toEqual(false);
    expect(channel.addUser('d@be')).toEqual(true);
    expect(channel.addModerator('a@be')).toEqual(false);
    expect(channel.addModerator('d@be')).toEqual(true);
    expect(channel.addBannedUser('k@be')).toEqual(false);
    expect(channel.addBannedUser('l@be')).toEqual(true);
  });
  it('addMessage returns false if messageID is already in channel', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);
    const bannedUsers: Set<string> = new Set(['k@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);
    expect(channel.messagesIDs).toEqual([1, 2, 3]);
    expect(channel.addMessage(2)).toEqual(false);
    expect(channel.addMessage(4)).toEqual(true);
  });

  it('delete message, when message does not exist returns false', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);
    const bannedUsers: Set<string> = new Set(['k@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator, bannedUsers);
    expect(channel.messagesIDs).toEqual([1, 2, 3]);
    expect(channel.removeMessage(4)).toEqual(false);
    expect(channel.removeMessage(2)).toEqual(true);
  });
  it('addJoinRequest returns false if userID is already in channel', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';

    const channel = new Channel(id, user_id, message_id, display_name, new Set(), new Set());

    channel.addJoinRequest('Bart.Mertens@telenet.be');
    expect(channel.joinRequests).toEqual(new Set(['Bart.Mertens@telenet.be']));
    expect(channel.addJoinRequest('Bart.Mertens@telenet.be')).toEqual(false);
    expect(channel.addUser('d@be')).toEqual(true);
  });
});
